import { verifyNewsAuthor } from "../../../../supabase-server";
import { homeImageFile } from "../../../../homepage-model";
import { optimizedSiteImage } from "../../../../site-image-server";
export const runtime = "nodejs";
import { getPublicSupport } from "../../../../support-server";
import { supportImageUrls } from "../../../../support-model";
export const dynamic = "force-dynamic";
const headers = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };
export async function GET(request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  if (!homeImageFile(file)) return new Response(null, { status: 404, headers });
  try {
    const editor = await verifyNewsAuthor(request);
    if (!editor) {
      const data = await getPublicSupport();
      if (![...(data.general ? [data.general] : []), ...data.projects].some(item => supportImageUrls(item).includes(`/api/support/images/${file}`))) return new Response(null, { status: 404, headers });
    }
    return await optimizedSiteImage(request, `support/${file}`, Boolean(editor));
  } catch { return new Response(null, { status: 503, headers }); }
}
