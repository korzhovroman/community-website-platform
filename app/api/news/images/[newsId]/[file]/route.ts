import { supabaseRest, verifyNewsAuthor } from "../../../../../supabase-server";
import { siteImageSource } from "../../../../../site-image-source";
import { validNewsId, newsImagePaths } from "../../../../../news-media";
import { optimizedSiteImage, privateImageHeaders as headers } from "../../../../../site-image-server";
import type { StoredItem } from "../../../../../news-data";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request, context: { params: Promise<{ newsId: string; file: string }> }) {
  const { newsId, file } = await context.params;
  if (!validNewsId(newsId) || !/^[A-Za-z0-9_-][A-Za-z0-9._-]{0,179}\.(jpg|jpeg|png|webp|avif)$/.test(file)) return new Response(null, { status: 404, headers });
  const key = `news/${newsId}/${file}`;
  try {
    const editor = await verifyNewsAuthor(request);
    if (!editor) {
      const response = await supabaseRest(`news_items?id=eq.${newsId}&status=eq.Opublikowane&audience=eq.publiczne&archived=eq.false&select=*,news_translations(body)&limit=1`, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) return new Response(null, { status: 503, headers });
      const row = (await response.json() as StoredItem[])[0], now = Date.now();
      if (!row || row.status !== "Opublikowane" || row.audience !== "publiczne" || row.archived || (row.publish_at && Date.parse(row.publish_at) > now) || (row.unpublish_at && Date.parse(row.unpublish_at) <= now)) return new Response(null, { status: 404, headers });
      const cover = row.image_rights_confirmed ? [row.image_url] : [];
      const inline = (row.news_translations ?? []).flatMap(copy => [...(copy.body ?? "").matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1]));
      const references = [...cover, ...inline].map(siteImageSource).filter(url => url.startsWith(`/api/news/images/${newsId}/`));
      if (!newsImagePaths(newsId, references).includes(key)) return new Response(null, { status: 404, headers });
    }
    return optimizedSiteImage(request, key, Boolean(editor));
  } catch { return new Response(null, { status: 503, headers }); }
}
