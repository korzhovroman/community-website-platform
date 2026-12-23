import { editorialRole, supabaseAuth, verifyEditorialToken, type SupabaseUser } from "../../../supabase-server";
import { homepageReadBody, HomepageSizeError } from "../../../homepage-server";
import { sameOriginPrayerRequest as sameOriginRequest } from "../../../prayer-request";
import { parsePasswordChange, PasswordValidationError } from "../../../password-change-model";

export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers: { "cache-control": "private, no-store", ...headers } });
const attempts = new Map<string, { count: number; until: number; busy: boolean }>();
function reserveAttempt(userId: string): Response | (() => void) {
  const now = Date.now();
  for (const [id, entry] of attempts) if (!entry.busy && entry.until <= now) attempts.delete(id);
  const entry = attempts.get(userId) ?? { count: 0, until: now + 15 * 60 * 1000, busy: false };
  if (entry.busy) return reply({ error: "Zmiana hasła już trwa. Poczekaj na wynik." }, 409);
  if (entry.count >= 5 || (!attempts.has(userId) && attempts.size >= 1000)) return reply({ error: "Zbyt wiele prób. Spróbuj ponownie później." }, 429, { "retry-after": String(Math.max(1, Math.ceil((entry.until - now) / 1000))) });
  entry.count++; entry.busy = true; attempts.set(userId, entry);
  return () => { entry.busy = false; };
}
async function logout(token: string, scope: "local" | "global") {
  try { return (await supabaseAuth(`logout?scope=${scope}`, { method: "POST", headers: { authorization: `Bearer ${token}` } })).ok; }
  catch { return false; }
}
function authFailure(response: Response, error: string, field?: "currentPassword" | "newPassword") {
  if (response.status === 429) return reply({ error: "Zbyt wiele prób. Spróbuj ponownie później." }, 429, { "retry-after": "60" });
  return response.status >= 500 ? reply({ error: "Serwis kont jest chwilowo niedostępny. Spróbuj później." }, 503) : reply({ error, field }, 400);
}

export async function POST(request: Request) {
  const bearer = /^Bearer\s+(\S+)$/i.exec(request.headers.get("authorization") ?? "");
  if (!bearer) return reply({ error: "Zaloguj się ponownie, aby zmienić hasło." }, 401);
  if (!sameOriginRequest(request)) return reply({ error: "Niedozwolone źródło formularza." }, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return reply({ error: "Nieprawidłowy formularz." }, 415);
  let fields;
  try {
    const bytes = await homepageReadBody(request, 4096);
    fields = parsePasswordChange(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
  } catch (error) {
    if (error instanceof HomepageSizeError) return reply({ error: "Formularz jest zbyt duży." }, 413);
    if (error instanceof PasswordValidationError) return reply({ error: error.message, field: error.field }, 400);
    return reply({ error: "Nieprawidłowy formularz." }, 400);
  }
  let release: (() => void) | undefined;
  let temporaryToken = "";
  try {
    const user = await verifyEditorialToken(bearer[1]);
    if (!user?.email) return reply({ error: "Sesja wygasła lub konto nie ma dostępu do panelu. Zaloguj się ponownie." }, 401);
    const reservation = reserveAttempt(user.id);
    if (reservation instanceof Response) return reservation;
    release = reservation;
    // A fresh password session also meets Supabase's recent-sign-in requirement without email.
    const signedIn = await supabaseAuth("token?grant_type=password", { method: "POST", body: JSON.stringify({ email: user.email, password: fields.currentPassword }) });
    if (!signedIn.ok) return authFailure(signedIn, "Obecne hasło jest nieprawidłowe.", "currentPassword");
    const session = await signedIn.json() as { access_token?: string; user?: SupabaseUser };
    if (typeof session.access_token !== "string" || !session.access_token) return reply({ error: "Nie udało się potwierdzić konta." }, 503);
    temporaryToken = session.access_token;
    if (session.user?.id !== user.id || !editorialRole(session.user) || (session.user.banned_until && Date.parse(session.user.banned_until) > Date.now())) return reply({ error: "Nie udało się potwierdzić konta. Zaloguj się ponownie." }, 401);
    let updated;
    try {
      updated = await supabaseAuth("user", { method: "PUT", headers: { authorization: `Bearer ${temporaryToken}` }, body: JSON.stringify({ password: fields.newPassword, current_password: fields.currentPassword }) });
    } catch {
      return reply({ error: "Nie udało się potwierdzić zmiany hasła. Przed ponowieniem spróbuj zalogować się nowym hasłem.", unconfirmed: true }, 503);
    }
    if (updated.status >= 500) return reply({ error: "Nie udało się potwierdzić zmiany hasła. Przed ponowieniem spróbuj zalogować się nowym hasłem.", unconfirmed: true }, 503);
    if (!updated.ok) return authFailure(updated, "Hasło nie zostało zmienione. Sprawdź wymagania hasła; jeśli konto wymaga MFA, potwierdź je przed zmianą.", "newPassword");
    const sessionsRevoked = await logout(temporaryToken, "global");
    if (sessionsRevoked) temporaryToken = "";
    const response = reply({ changed: true, sessionsRevoked });
    for (const name of ["news_author_session", "church_session"]) response.headers.append("set-cookie", `${name}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
    return response;
  } catch { return reply({ error: "Serwis kont jest chwilowo niedostępny. Spróbuj później." }, 503); }
  finally {
    if (temporaryToken) await logout(temporaryToken, "local");
    release?.();
  }
}
