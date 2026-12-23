import { verifyNewsAuthor } from "../../../../../supabase-server";
import { prayerImagePath, prayerImagePaths, prayerIsCurrent } from "../../../../../weekly-prayer-model";
import { findWeeklyPrayer, weeklyPrayerDto } from "../../../../../weekly-prayer-server";
import { optimizedSiteImage, privateImageHeaders as headers } from "../../../../../site-image-server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request, context: { params: Promise<{ prayerId: string; file: string }> }) {
  const { prayerId, file } = await context.params;
  const path = prayerImagePath(prayerId, `/api/weekly-prayers/images/${prayerId}/${file}`);
  if (!path) return new Response(null, { status: 404, headers });
  try {
    const editor = await verifyNewsAuthor(request);
    if (!editor) {
      const row = await findWeeklyPrayer(prayerId);
      const item = row && weeklyPrayerDto(row);
      if (!item || !prayerIsCurrent(item) || !prayerImagePaths(item).includes(path)) return new Response(null, { status: 404, headers });
    }
    return await optimizedSiteImage(request, `prayer-media/${path}`, Boolean(editor));
  } catch { return new Response(null, { status: 503, headers }); }
}
