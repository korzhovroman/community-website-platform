import { homepageReadBody, HomepageSizeError } from "./homepage-server";

type SessionBody = { token?: string; refreshToken?: string };
export async function readAuthSessionRequest(request: Request): Promise<SessionBody | Response> {
  const failure = (status: number, error: string) => Response.json({ error }, { status, headers: { "cache-control": "private, no-store" } });
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return failure(415, "Nieprawidłowy formularz sesji.");
  try {
    const bytes = await homepageReadBody(request, 8192);
    const body: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!body || typeof body !== "object" || Array.isArray(body)) return failure(400, "Nieprawidłowy formularz sesji.");
    const { token, refreshToken } = body as Record<string, unknown>;
    if ((token !== undefined && typeof token !== "string") || (refreshToken !== undefined && typeof refreshToken !== "string")) return failure(400, "Nieprawidłowy formularz sesji.");
    return { token, refreshToken } as SessionBody;
  } catch (error) {
    return error instanceof HomepageSizeError ? failure(413, "Formularz sesji przekracza 8 KiB.") : failure(400, "Nieprawidłowy formularz sesji.");
  }
}
