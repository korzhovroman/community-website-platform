import type { EditorialUser } from "./supabase-server";
export function editorialSessionResponse(editor: EditorialUser, accessToken: string, refreshToken?: string) {
  return Response.json({ authenticated: true, role: editor.role, accessToken, refreshToken }, {
    headers: { "cache-control": "private, no-store", "set-cookie": `news_author_session=${encodeURIComponent(accessToken)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600` },
  });
}
