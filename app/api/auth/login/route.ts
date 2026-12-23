import { homepageReadBody, HomepageSizeError } from "../../../homepage-server";
import { sameOriginPrayerRequest } from "../../../prayer-request";
import { beginEditorialLogin, verifyEditorialEmail, resendEditorialEmail, loginReply } from "../../../editorial-email-login";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  if (!sameOriginPrayerRequest(request)) return loginReply({ error: "Niedozwolone źródło formularza." }, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return loginReply({ error: "Nieprawidłowy formularz." }, 415);
  let body: Record<string, unknown>;
  try {
    const value: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await homepageReadBody(request, 8192)));
    if (!value || typeof value !== "object" || Array.isArray(value)) throw Error();
    body = value as Record<string, unknown>;
  } catch (error) { return loginReply({ error: "Nieprawidłowy formularz." }, error instanceof HomepageSizeError ? 413 : 400); }
  try {
    const keys = Object.keys(body);
    if (body.action === "start" && keys.every(key => ["action", "email", "password"].includes(key)) && typeof body.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) && body.email.length <= 254 && typeof body.password === "string" && body.password.length >= 1 && body.password.length <= 128) return await beginEditorialLogin(request, body.email.trim(), body.password);
    if (body.action === "verify" && keys.every(key => ["action", "code"].includes(key)) && typeof body.code === "string" && /^\d{6,10}$/.test(body.code)) return await verifyEditorialEmail(request, body.code);
    if (body.action === "resend" && keys.length === 1) return await resendEditorialEmail(request);
    return loginReply({ error: "Nieprawidłowy formularz." }, 400);
  } catch { return loginReply({ error: "Logowanie jest chwilowo niedostępne. Spróbuj ponownie później." }, 503); }
}
