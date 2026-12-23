import { configuredInstallation } from "../../locale-server";
import { getCurrentPrayer } from "../../public-content-server";
import { invalidatePublicContent } from "../../public-cache";
import { supabaseRest, supabaseStorage, verifyNewsAuthor } from "../../supabase-server";
import { findWeeklyPrayer, getWeeklyPrayers, getPublicPrayerCount, weeklyPrayerDto } from "../../weekly-prayer-server";
import { prayerImagePaths, validPrayerId, validateWeeklyPrayer } from "../../weekly-prayer-model";

import { sanitizeNewsBody } from "../../rich-text";

export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function GET(request: Request) {
  try {
    const editor = new URL(request.url).searchParams.get("scope") === "editor";
    if (editor && !await verifyNewsAuthor(request)) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
    if (editor) return reply({ items: await getWeeklyPrayers(true) });
    const item = await getCurrentPrayer();
    return reply({ item, count: item ? await getPublicPrayerCount(item.id) : null });
  } catch { return reply({ error: "Modlitwa tygodnia jest chwilowo niedostępna." }, 503); }
}
export async function PUT(request: Request) {
  const author = await verifyNewsAuthor(request).catch(() => null);
  if (!author) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
  if (Number(request.headers.get("content-length")) > 65536) return reply({ error: "Formularz jest zbyt duży." }, 413);
  let item;
  try {
    const body = await request.text();
    if (body.length > 65536) return reply({ error: "Formularz jest zbyt duży." }, 413);
    item = validateWeeklyPrayer(JSON.parse(body), (await configuredInstallation()).defaultLocale);
  } catch (reason) { return reply({ error: reason instanceof SyntaxError ? "Nieprawidłowy formularz." : reason instanceof Error ? reason.message : "Sprawdź formularz." }, 400); }
  try {
    for (const copy of Object.values(item.translations)) copy.body = /<\/?[a-z][\s\S]*>/i.test(copy.body) ? sanitizeNewsBody(copy.body) : copy.body;
    const paths = prayerImagePaths(item);
    if (paths.length > 16) return reply({ error: "Modlitwa może zawierać maksymalnie 16 obrazów." }, 400);
    for (const path of paths) {
      if (!(await supabaseStorage(`prayer-media/${path}`, { method: "HEAD" })).ok) return reply({ error: "Obraz jest niedostępny. Prześlij go ponownie." }, 400);
    }
    const existing = await findWeeklyPrayer(item.id);
    const row = { id: item.id, starts_on: item.startsOn, ends_on: item.endsOn, status: item.status, translations: item.translations, image_url: item.imageUrl, image_alt: item.imageAlt, image_position: item.imagePosition,
      created_by: existing?.created_by ?? author.id, updated_by: author.id, updated_at: new Date().toISOString() };
    const response = await supabaseRest("weekly_prayers?on_conflict=id", { method: "POST", headers: { "content-type": "application/json", prefer: "resolution=merge-duplicates" }, body: JSON.stringify(row) });
    if (!response.ok) {
      const failure = await response.json().catch(() => ({})) as { code?: string };
      if (failure.code === "23P01") return reply({ error: "W tym okresie jest już opublikowana modlitwa. Zmień daty lub zarchiwizuj poprzednią pozycję." }, 409);
      return reply({ error: "Nie udało się zapisać modlitwy." }, 502);
    }
    invalidatePublicContent("weekly-prayers");
    return reply({ item: weeklyPrayerDto(row) });
  } catch { return reply({ error: "Nie udało się zapisać modlitwy." }, 503); }
}
export async function DELETE(request: Request) {
  try {
    if (!await verifyNewsAuthor(request)) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
    const { id } = await request.json() as { id?: string };
    if (!validPrayerId(id)) return reply({ error: "Nieprawidłowy identyfikator modlitwy." }, 400);
    const response = await supabaseRest(`weekly_prayers?id=eq.${id}`, { method: "DELETE" });
    if (response.ok) invalidatePublicContent("weekly-prayers");
    return response.ok ? reply({ deleted: true }) : reply({ error: "Nie udało się usunąć modlitwy." }, 502);
  } catch { return reply({ error: "Nie udało się usunąć modlitwy." }, 503); }
}
