import { verifySupabaseToken } from "../../../supabase-server";
import { readAuthSessionRequest } from "../../../auth-session-request";

export const dynamic = "force-dynamic";
const cookieName = "church_session";

export async function POST(request: Request) {
  const body = await readAuthSessionRequest(request);
  if (body instanceof Response) return body;
  const user = await verifySupabaseToken(body.token);
  if (!user || !body.token) return Response.json({ error: "Nieprawidłowy e-mail lub hasło." }, { status: 401 });
  return Response.json({ authenticated: true, email: user.email ?? "" }, {
    headers: {
      "cache-control": "private, no-store",
      "set-cookie": `${cookieName}=${encodeURIComponent(body.token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600`,
    },
  });
}

export async function DELETE() {
  return Response.json({ authenticated: false }, {
    headers: {
      "cache-control": "private, no-store",
      "set-cookie": `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    },
  });
}
