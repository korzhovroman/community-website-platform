import { editorialRole, supabaseAuth, verifyEditorialToken, type SupabaseUser } from "../../../supabase-server";
import { homepageReadBody, HomepageSizeError } from "../../../homepage-server";
import { sameOriginPrayerRequest as sameOriginRequest } from "../../../prayer-request";
import { parseEmailChange, EmailValidationError } from "../../../email-change-model";

export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers: { "cache-control": "private, no-store", ...headers } });
const attempts = new Map<string, { count: number; until: number; busy: boolean }>();
function reserveAttempt(userId: string): Response | (() => void) {
  const now = Date.now();
  for (const [id, entry] of attempts) if (!entry.busy && entry.until <= now) attempts.delete(id);
  const entry = attempts.get(userId) ?? { count: 0, until: now + 15 * 60 * 1000, busy: false };
  if (entry.busy) return reply({ error: "Zmiana adresu e-mail już trwa. Poczekaj na wynik." }, 409);
  if (entry.count >= 5 || (!attempts.has(userId) && attempts.size >= 1000)) return reply({ error: "Zbyt wiele prób. Spróbuj ponownie później." }, 429, { "retry-after": String(Math.max(1, Math.ceil((entry.until - now) / 1000))) });
  entry.count++; entry.busy = true; attempts.set(userId, entry);
  return () => { entry.busy = false; };
}
async function logout(token: string, scope: "local" | "global") {
  try { return (await supabaseAuth(`logout?scope=${scope}`, { method: "POST", headers: { authorization: `Bearer ${token}` } })).ok; }
  catch { return false; }
}
function authFailure(response: Response, error: string, field?: "currentPassword" | "email") {
  if (response.status === 429) return reply({ error: "Zbyt wiele prób. Spróbuj ponownie później." }, 429, { "retry-after": "60" });
  return response.status >= 500 ? reply({ error: "Serwis kont jest chwilowo niedostępny. Spróbuj później." }, 503) : reply({ error, field }, 400);
}

export async function POST(request: Request) {
  const bearer = /^Bearer\s+(\S+)$/i.exec(request.headers.get("authorization") ?? "");
  if (!bearer) return reply({ error: "Zaloguj się ponownie, aby zmienić adres e-mail." }, 401);
  if (!sameOriginRequest(request)) return reply({ error: "Niedozwolone źródło formularza." }, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return reply({ error: "Nieprawidłowy formularz." }, 415);
  let fields;
  try {
    const bytes = await homepageReadBody(request, 4096);
    fields = parseEmailChange(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
  } catch (error) {
    if (error instanceof HomepageSizeError) return reply({ error: "Formularz jest zbyt duży." }, 413);
    if (error instanceof EmailValidationError) return reply({ error: error.message, field: error.field }, 400);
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
      updated = await supabaseAuth("user", { method: "PUT", headers: { authorization: `Bearer ${temporaryToken}` }, body: JSON.stringify({ email: fields.email }) });
    } catch {
      return reply({ error: "Nie udało się potwierdzić zmiany adresu e-mail. Sprawdź wiadomości potwierdzające i ustawienia konta przed ponowieniem.", unconfirmed: true }, 503);
    }
    if (updated.status >= 500) return reply({ error: "Nie udało się potwierdzić zmiany adresu e-mail. Sprawdź wiadomości potwierdzające i ustawienia konta przed ponowieniem.", unconfirmed: true }, 503);
    if (!updated.ok) return authFailure(updated, "Adres e-mail nie został zmieniony. Sprawdź dostępność adresu i konfigurację poczty; jeśli konto wymaga MFA, potwierdź je przed zmianą.", "email");
    const changed = await updated.json() as { email?: string; new_email?: string };
    return reply({ changed: changed.email?.toLowerCase() === fields.email, confirmationRequired: changed.email?.toLowerCase() !== fields.email });
  } catch { return reply({ error: "Serwis kont jest chwilowo niedostępny. Spróbuj później." }, 503); }
  finally {
    if (temporaryToken) await logout(temporaryToken, "local");
    release?.();
  }
}
