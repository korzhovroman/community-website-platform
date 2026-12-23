import "server-only";
export const editorialEmailRequired = async () => {
  const { getSmtp } = await import("./smtp/server");
  return (await getSmtp()).enabled;
};
export function editorialSessionId(token: string, userId: string): string | null {
  try {
    const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return claims.sub === userId && typeof claims.session_id === "string" && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(claims.session_id) ? claims.session_id : null;
  } catch { return null; }
}
