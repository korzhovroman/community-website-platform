import { timingSafeEqual } from "node:crypto";
import { installationState, installationStorageReady } from "../../installation-server";
import { parseSetup } from "../../installation-model";
import { supabaseAuth, supabaseAuthAdmin, supabaseRest } from "../../supabase-server";
import { homepageReadBody } from "../../homepage-server";
import { sameOriginPrayerRequest } from "../../prayer-request";
export const dynamic = "force-dynamic";
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });
function authorized(request: Request) {
  const secret = process.env.SETUP_TOKEN ?? "";
  const supplied = request.headers.get("x-setup-token") ?? "";
  return secret.length >= 32 && Buffer.byteLength(supplied) === Buffer.byteLength(secret) && timingSafeEqual(Buffer.from(secret), Buffer.from(supplied));
}
export async function GET() {
  try { const state = await installationState(); return reply({ installed: state.installed, settings: state.installed ? state.settings : null }); }
  catch { return reply({ error: "Configure a dedicated Supabase and apply migrations before installation." }, 503); }
}
export async function POST(request: Request) {
  if (!sameOriginPrayerRequest(request)) return reply({ error: "Invalid request origin." }, 403);
  if (!authorized(request)) return reply({ error: "A server owner installation token is required (at least 32 characters)." }, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return reply({ error: "JSON required." }, 415);
  let input;
  try { input = parseSetup(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await homepageReadBody(request, 8192)))); }
  catch { return reply({ error: "Check the name, languages, email and password (12 characters minimum, 72 bytes maximum)." }, 400); }
  try {
    if (!await installationStorageReady()) return reply({ error: "Private Storage is unavailable or required buckets are public. Apply all migrations and check Storage before retrying." }, 503);
    const { email, password, ...settings } = input;
    const reserved = await supabaseRest("rpc/platform_setup_reserve", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ p_email: email, p_settings: settings }) });
    if (!reserved.ok) return reply({ error: "Setup is already complete, a different setup is pending, or the database contains existing accounts. Use a clean dedicated instance or resume the same settings." }, 409);
    const { attempt, pendingUser } = await reserved.json() as { attempt: string; pendingUser: string | null };
    if (!pendingUser) {
      const created = await supabaseAuthAdmin("users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true, app_metadata: { platform_setup: attempt, church_role: "setup_pending" } }) });
      // A concurrent request may have created the same pending account. Retry safely.
      if (!created.ok) return reply({ error: "Account creation was not confirmed. Resume installation with the same email, password and settings. Existing accounts are never replaced." }, 409);
    }
    // A resumed attempt retains its original password. Confirm it before finalizing.
    const proof = await supabaseAuth("token?grant_type=password", { method: "POST", body: JSON.stringify({ email, password }) });
    if (!proof.ok) return reply({ error: "Use the original password to resume this installation." }, 409);
    const session = await proof.json() as { access_token?: string; user?: { app_metadata?: { platform_setup?: string; church_role?: string } } };
    if (session.access_token) await supabaseAuth("logout?scope=local", { method: "POST", headers: { authorization: `Bearer ${session.access_token}` } });
    // Another request may have finalized this exact attempt while Auth was responding.
    if (session.user?.app_metadata?.platform_setup !== attempt && session.user?.app_metadata?.church_role !== "administrator") return reply({ error: "Pending account could not be verified." }, 409);
    const completed = await supabaseRest("rpc/platform_setup_complete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ p_attempt: attempt }) });
    if (!completed.ok || await completed.json() !== true) return reply({ error: "Installation is pending. Retry with the same settings; do not delete accounts or restart with another email." }, 503);
    return reply({ installed: true });
  } catch { return reply({ error: "Setup was not confirmed. Resume with the same settings. No credentials have been returned." }, 503); }
}
