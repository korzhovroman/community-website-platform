import { verifyAdministrator } from "../../../../supabase-server";
import { homeImageFile } from "../../../../homepage-model";
import { getHomepageBlocks, homepageBucket, homepageImageFiles } from "../../../../homepage-server";
import { optimizedSiteImage } from "../../../../site-image-server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };
export async function GET(request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  if (!homeImageFile(file)) return new Response(null, { status: 404, headers });
  try {
    const administrator = await verifyAdministrator(request);
    // Never consult derivatives or validators until current access has been checked.
    if (!administrator && !homepageImageFiles(await getHomepageBlocks()).includes(file)) return new Response(null, { status: 404, headers });
    return optimizedSiteImage(request, `${homepageBucket}/${file}`, Boolean(administrator));
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
