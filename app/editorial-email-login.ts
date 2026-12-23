import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { editorialRole, supabaseAuth, supabaseRest, type SupabaseUser } from "./supabase-server";
import { editorialEmailRequired, editorialSessionId } from "./editorial-email-session";
import { editorialSessionResponse } from "./editorial-session-response";
import { getSmtp, sendSmtpCode } from "./smtp/server";
const challengeCookie = "church_editorial_challenge";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const cookie = (value: string, seconds: number) => `${challengeCookie}=${value}; Path=/api/auth/login; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`;
export const loginReply = (body: unknown, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers: { "cache-control": "private, no-store", ...headers } });
function challengeHash(request: Request) {
  const value = request.headers.get("cookie")?.split(";").map(part => part.trim()).find(part => part.startsWith(challengeCookie + "="))?.slice(challengeCookie.length + 1) ?? "";
  return /^[a-f0-9]{64}$/.test(value) ? hash(value) : null;
}
async function rpc(name: string, values: object) {
  const response = await supabaseRest("rpc/" + name, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(values), signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw Error("Session store unavailable");
  return response.json();
}
async function localLogout(token: string) {
  try { await supabaseAuth("logout?scope=local", { method: "POST", headers: { authorization: `Bearer ${token}` } }); } catch { /* The unverified session still cannot open editorial APIs. */ }
}
function editor(user?: SupabaseUser) {
  const role = user ? editorialRole(user) : null;
  return user?.email && role && !(user.banned_until && Date.parse(user.banned_until) > Date.now()) ? { ...user, email: user.email, role } : null;
}
async function sendChallenge(user: { id: string; email: string }) {
  const secret = randomBytes(32).toString("hex");
  if (await rpc("editorial_begin_email_challenge", { p_hash: hash(secret), p_user: user.id, p_email: user.email }) !== true) return loginReply({ error: "Poczekaj minutę przed ponowną wysyłką. Maksymalnie 3 kody w ciągu 15 minut." }, 429, { "retry-after": "60" });
  try { await sendSmtpCode(await getSmtp(), user.email); }
  catch { return loginReply({ error: "Nie udało się wysłać kodu. Skontaktuj się z administratorem." }, 503); }
  const [name, domain] = user.email.split("@");
  return loginReply({ requiresEmailCode: true, email: `${name.slice(0, 2)}***@${domain}`, expiresIn: 300, retryAfter: 60 }, 200, { "set-cookie": cookie(secret, 300) });
}
export async function beginEditorialLogin(request: Request, email: string, password: string) {
  if (await editorialEmailRequired()) {
    // The production proxy overwrites X-Real-IP; the app port is bound to loopback.
    const client = request.headers.get("x-real-ip") ?? "unknown";
    if (await rpc("editorial_login_reserve", { p_key: hash(client) }) !== true) return loginReply({ error: "Zbyt wiele prób logowania. Spróbuj ponownie za 15 minut." }, 429, { "retry-after": "900" });
  }
  const response = await supabaseAuth("token?grant_type=password", { method: "POST", body: JSON.stringify({ email, password }) });
  if (!response.ok) return loginReply({ error: "Nieprawidłowy e-mail lub hasło, albo brak dostępu do panelu." }, response.status === 429 ? 429 : response.status >= 500 ? 503 : 401);
  const session = await response.json() as { access_token?: string; refresh_token?: string; user?: SupabaseUser };
  if (!session.access_token) return loginReply({ error: "Nie udało się potwierdzić konta." }, 503);
  const user = editor(session.user);
  if (!user) { await localLogout(session.access_token); return loginReply({ error: "Nieprawidłowy e-mail lub hasło, albo brak dostępu do panelu." }, 401); }
  if (!await editorialEmailRequired()) return editorialSessionResponse(user, session.access_token, session.refresh_token);
  try { return await sendChallenge(user); } finally { await localLogout(session.access_token); }
}
export async function verifyEditorialEmail(request: Request, code: string) {
  const key = challengeHash(request);
  if (!key) return loginReply({ error: "Rozpocznij logowanie ponownie." }, 401);
  const challenge = await rpc("editorial_email_attempt", { p_hash: key }) as { userId: string; email: string } | null;
  if (!challenge) return loginReply({ error: "Kod wygasł lub przekroczono limit prób. Zaloguj się ponownie." }, 401, { "set-cookie": cookie("", 0) });
  const response = await supabaseAuth("verify", { method: "POST", body: JSON.stringify({ email: challenge.email, token: code, type: "email" }) });
  if (!response.ok) return loginReply({ error: "Kod jest nieprawidłowy lub wygasł." }, response.status >= 500 ? 503 : 401);
  const session = await response.json() as { access_token?: string; refresh_token?: string; user?: SupabaseUser };
  const user = editor(session.user);
  const id = session.access_token && user ? editorialSessionId(session.access_token, user.id) : null;
  let granted = false;
  try {
    if (!user || user.id !== challenge.userId || !id || !session.access_token) return loginReply({ error: "Nie udało się potwierdzić konta. Zaloguj się ponownie." }, 401);
    granted = await rpc("editorial_finish_email_challenge", { p_hash: key, p_user: user.id, p_session: id }) === true;
    if (!granted) return loginReply({ error: "Kod został już wykorzystany lub wygasł. Zaloguj się ponownie." }, 401);
    const result = editorialSessionResponse(user, session.access_token, session.refresh_token);
    result.headers.append("set-cookie", cookie("", 0));
    return result;
  } finally { if (!granted && session.access_token) await localLogout(session.access_token); }
}
export async function resendEditorialEmail(request: Request) {
  const key = challengeHash(request);
  if (!key) return loginReply({ error: "Rozpocznij logowanie ponownie." }, 401);
  const response = await supabaseRest(`editorial_email_challenges?token_hash=eq.${key}&consumed=eq.false&attempts=lt.5&expires_at=gt.${encodeURIComponent(new Date().toISOString())}&select=user_id,email&limit=1`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw Error("Session store unavailable");
  const rows = await response.json() as { user_id: string; email: string }[];
  return rows[0] ? sendChallenge({ id: rows[0].user_id, email: rows[0].email }) : loginReply({ error: "Kod wygasł. Rozpocznij logowanie ponownie." }, 401);
}
