import { createHash } from "node:crypto";
import { supabaseRest, verifyNewsAuthor } from "../../../supabase-server";
import { getPublicPrayerCount } from "../../../weekly-prayer-server";
import { validPrayerId } from "../../../weekly-prayer-model";
import { sameOriginPrayerRequest } from "../../../prayer-request";

export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function GET(request: Request) {
  try {
    const id = new URL(request.url).searchParams.get("id");
    if (id !== null) {
      if (!validPrayerId(id)) return reply({ error: "Nieprawidłowa modlitwa." }, 400);
      const count = await getPublicPrayerCount(id);
      return count === null ? reply({ error: "Modlitwa niedostępna." }, 404) : reply({ id, count });
    }
    if (!await verifyNewsAuthor(request)) return reply({ error: "Brak uprawnień." }, 403);
    const response = await supabaseRest("rpc/weekly_prayer_counts", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    if (!response.ok) throw new Error("unavailable");
    const rows = await response.json() as { prayer_id: string; marks: number }[];
    return reply({ counts: Object.fromEntries(rows.map(row => [row.prayer_id, Number(row.marks)])) });
  } catch { return reply({ error: "Nie udało się pobrać statystyk." }, 503); }
}
export async function POST(request: Request) {
  // Browser-only, same-origin JSON writes; no credentials or identifiers in URLs.
  if (!sameOriginPrayerRequest(request)) return reply({ error: "Niedozwolone żądanie." }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "Nieprawidłowy formularz." }, 415);
  if (Number(request.headers.get("content-length")) > 1024) return reply({ error: "Formularz jest zbyt duży." }, 413);
  try {
    const raw = await request.text();
    if (raw.length > 1024) return reply({ error: "Formularz jest zbyt duży." }, 413);
    const { id, token, marked } = JSON.parse(raw);
    if (!validPrayerId(id) || typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token) || (marked !== undefined && typeof marked !== "boolean")) return reply({ error: "Nieprawidłowy formularz." }, 400);
    const hash = createHash("sha256").update(id + ":" + token).digest("hex");
    if (marked === undefined) {
      const response = await supabaseRest(`weekly_prayer_marks?prayer_id=eq.${id}&token_hash=eq.${hash}&select=prayer_id&limit=1`);
      if (!response.ok) return reply({ error: "Nie udało się odczytać oznaczenia." }, 503);
      return reply({ marked: (await response.json() as unknown[]).length > 0, count: await getPublicPrayerCount(id) });
    }
    const response = await supabaseRest("rpc/set_weekly_prayer_mark", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ p_id: id, p_hash: hash, p_marked: marked }) });
    if (!response.ok) {
      const failure = await response.json().catch(() => ({})) as { code?: string };
      return reply({ error: "Nie udało się zapisać oznaczenia." }, failure.code === "P0002" ? 409 : 503);
    }
    return reply({ marked, count: await getPublicPrayerCount(id) });
  } catch { return reply({ error: "Nie udało się zapisać oznaczenia." }, 400); }
}
