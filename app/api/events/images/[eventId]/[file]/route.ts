import { supabaseRest, verifyNewsAuthor } from "../../../../../supabase-server";
import { eventUuid, eventImageFile, eventImagePaths } from "../../../../../event-media";
import { mapEvent, type StoredEvent } from "../../../../../event-data";
import { optimizedSiteImage } from "../../../../../site-image-server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };
export async function GET(request: Request, context: { params: Promise<{ eventId: string; file: string }> }) {
  const { eventId, file } = await context.params;
  if (!eventUuid(eventId) || !eventImageFile(file)) return new Response(null, { status: 404, headers });
  try {
    const editor = await verifyNewsAuthor(request);
    if (!editor) {
      // Fresh authorization on every image read: no cached draft/private media.
      const response = await supabaseRest(`event_items?id=eq.${eventId}&status=eq.Opublikowane&audience=eq.publiczne&archived=eq.false&select=*,event_translations(locale,title,summary,description,image_alt,translation_status)&limit=1`, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) return new Response(null, { status: 503, headers });
      const row = (await response.json() as StoredEvent[])[0];
      if (!row || !row.image_rights_confirmed || !eventImagePaths(mapEvent(row)).includes(`${eventId}/${file}`)) return new Response(null, { status: 404, headers });
    }
    return await optimizedSiteImage(request, `event-media/${eventId}/${file}`, Boolean(editor));
  } catch { return new Response(null, { status: 503, headers }); }
}
