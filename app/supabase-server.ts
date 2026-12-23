import "server-only";
import { validStoragePath } from "./storage-path";
import { editorialEmailRequired, editorialSessionId } from "./editorial-email-session";

export type SupabaseUser = { id: string; email?: string; app_metadata?: Record<string, unknown>; user_metadata?: Record<string, unknown>; created_at?: string; last_sign_in_at?: string; banned_until?: string };
type SupabaseSession = { access_token: string; refresh_token: string; expires_in?: number };
export type EditorialRole = "administrator" | "author";
export type EditorialUser = SupabaseUser & { role: EditorialRole };

function config() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anonKey || !serviceKey) throw new Error("Brak konfiguracji Supabase na serwerze.");
  return { url: url.replace(/\/$/, ""), anonKey, serviceKey };
}

export function supabasePublicUrl(path: string) {
  if (!validStoragePath(path)) throw new Error("Nieprawidłowa ścieżka Storage.");
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || config().url).replace(/\/$/, "");
  return `${url}/storage/v1/object/public/${path}`;
}

export async function verifySupabaseToken(token?: string | null): Promise<SupabaseUser | null> {
  if (!token) return null;
  const { url, anonKey } = config();
  const response = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anonKey, authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(10000), redirect: "error" });
  if (!response.ok) return null;
  const user = await response.json() as SupabaseUser;
  return user.app_metadata?.church_disabled === true || (user.banned_until && Date.parse(user.banned_until) > Date.now()) ? null : user;
}

function cookieToken(request: Request, name: string) {
  const value = request.headers.get("cookie")?.split(";").map(part => part.trim()).find(part => part.startsWith(`${name}=`))?.slice(name.length + 1);
  return value ? decodeURIComponent(value) : "";
}

const emailList = (name: "ADMIN_EMAILS" | "CONTENT_AUTHOR_EMAILS" | "NEWS_AUTHOR_EMAILS") =>
  (process.env[name] ?? "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean);

export function editorialRole(user: SupabaseUser): EditorialRole | null {
  const email = user?.email?.toLowerCase();
  if (!email || user.app_metadata?.church_disabled === true) return null;
  // app_metadata is writable only by the Auth admin API, unlike user_metadata.
  if (Object.hasOwn(user.app_metadata ?? {}, "church_role")) {
    const role = user.app_metadata?.church_role;
    return role === "administrator" || role === "author" ? role : null;
  }
  if (emailList("ADMIN_EMAILS").includes(email)) return "administrator";
  const authors = [...emailList("CONTENT_AUTHOR_EMAILS"), ...emailList("NEWS_AUTHOR_EMAILS")];
  return authors.includes(email) ? "author" : null;
}

export async function verifyEditorialToken(token?: string | null): Promise<EditorialUser | null> {
  const user = await verifySupabaseToken(token);
  const role = user ? editorialRole(user) : null;
  if (!user || !role) return null;
  if (await editorialEmailRequired()) {
    const sessionId = editorialSessionId(token!, user.id);
    if (!sessionId) return null;
    try {
      const proof = await supabaseRest("rpc/editorial_email_session_valid", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ p_user: user.id, p_session: sessionId }), signal: AbortSignal.timeout(5000) });
      if (!proof.ok || await proof.json() !== true) return null;
    } catch { return null; }
  }
  return { ...user, role };
}

/** Backwards-compatible name for content routes. Both editorial roles may publish. */
export async function verifyNewsAuthorToken(token?: string | null): Promise<EditorialUser | null> {
  return verifyEditorialToken(token);
}

export async function verifyChurchUser(request: Request): Promise<SupabaseUser | null> {
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const token = bearer || cookieToken(request, "church_session") || cookieToken(request, "news_author_session");
  return verifySupabaseToken(token);
}

export async function refreshSupabaseSession(refreshToken: string): Promise<SupabaseSession | null> {
  const { url, anonKey } = config();
  const response = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST", headers: { apikey: anonKey, "content-type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }), cache: "no-store",
  });
  if (!response.ok) return null;
  return response.json() as Promise<SupabaseSession>;
}

export async function verifyNewsAuthor(request: Request): Promise<EditorialUser | null> {
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const token = bearer || cookieToken(request, "news_author_session");
  return verifyEditorialToken(token);
}

export async function verifyAdministrator(request: Request): Promise<EditorialUser | null> {
  const user = await verifyNewsAuthor(request);
  return user?.role === "administrator" ? user : null;
}

export async function supabaseRest(path: string, init: RequestInit = {}) {
  const { url, serviceKey } = config();
  return fetch(`${url}/rest/v1/${path}`, { ...init, headers: { apikey: serviceKey, authorization: `Bearer ${serviceKey}`, ...(init.headers ?? {}) }, cache: "no-store" });
}

export async function supabaseStorage(path: string, init: RequestInit = {}) {
  if (!validStoragePath(path)) throw new Error("Nieprawidłowa ścieżka Storage.");
  const { url, serviceKey } = config();
  return fetch(`${url}/storage/v1/object/${path}`, { ...init, headers: { apikey: serviceKey, authorization: `Bearer ${serviceKey}`, ...(init.headers ?? {}) }, cache: "no-store" });
}

export async function supabaseAuthAdmin(path: string, init: RequestInit = {}) {
  const { url, serviceKey } = config();
  return fetch(`${url}/auth/v1/admin/${path}`, { ...init, headers: { apikey: serviceKey, authorization: `Bearer ${serviceKey}`, "content-type": "application/json", ...(init.headers ?? {}) }, cache: "no-store" });
}

export async function supabaseAuth(path: string, init: RequestInit = {}) {
  const { url, anonKey } = config();
  return fetch(`${url}/auth/v1/${path}`, {
    ...init,
    headers: { apikey: anonKey, "content-type": "application/json", ...(init.headers ?? {}) },
    cache: "no-store", signal: AbortSignal.timeout(10000), redirect: "error",
  });
}

export async function supabaseBuckets() {
  const { url, serviceKey } = config();
  return fetch(`${url}/storage/v1/bucket`, { headers: { apikey: serviceKey, authorization: `Bearer ${serviceKey}` }, cache: "no-store", signal: AbortSignal.timeout(10000), redirect: "error" });
}
