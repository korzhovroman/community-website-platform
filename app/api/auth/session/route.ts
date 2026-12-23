import { refreshSupabaseSession, verifyEditorialToken, verifySupabaseToken, supabaseRest } from "../../../supabase-server";
import { readAuthSessionRequest } from "../../../auth-session-request";
import { editorialEmailRequired, editorialSessionId } from "../../../editorial-email-session";
import { editorialSessionResponse } from "../../../editorial-session-response";
import { sameOriginPrayerRequest } from "../../../prayer-request";

export const dynamic = "force-dynamic";
const cookieName = "news_author_session";

export async function POST(request: Request) {
  const body = await readAuthSessionRequest(request);
  if (body instanceof Response) return body;
  let token = body.token;
  let nextRefreshToken = body.refreshToken;
  let editor = await verifyEditorialToken(token);
  if (!editor && body.refreshToken) {
    const session = await refreshSupabaseSession(body.refreshToken);
    if (session) { token = session.access_token; nextRefreshToken = session.refresh_token; editor = await verifyEditorialToken(token); }
  }
  if (!editor || !token) return Response.json({ error: "Brak dostępu do panelu lub sesja wygasła." }, { status: 401 });
  return editorialSessionResponse(editor, token, nextRefreshToken);
}

export async function DELETE(request: Request) {
  if (await editorialEmailRequired()) {
    if (!request || !sameOriginPrayerRequest(request)) return Response.json({ error: "Niedozwolone źródło formularza." }, { status: 403 });
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    const user = await verifySupabaseToken(token);
    const id = token && user ? editorialSessionId(token, user.id) : null;
    if (!id || !user) return Response.json({ error: "Sesja wygasła." }, { status: 401 });
    const revoked = await supabaseRest(`editorial_email_sessions?session_id=eq.${id}&user_id=eq.${user.id}`, { method: "DELETE", signal: AbortSignal.timeout(5000) });
    if (!revoked.ok) return Response.json({ error: "Nie udało się potwierdzić wylogowania." }, { status: 503 });
  }
  return Response.json({ authenticated: false }, {
    headers: { "cache-control": "private, no-store", "set-cookie": `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` },
  });
}
