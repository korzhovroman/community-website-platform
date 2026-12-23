import { verifyAdministrator, supabaseRest } from "../../../supabase-server";
import { optimizedSiteImage, privateImageHeaders } from "../../../site-image-server";
import { isProfileLogoId } from "../../../profile/model";
import { logoStoragePath } from "../../../profile/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const empty = (status: number) => new Response(null, { status, headers: privateImageHeaders });
export async function GET(request: Request, { params }: { params: Promise<{ logoId: string }> }) {
  const { logoId } = await params;
  if (!isProfileLogoId(logoId)) return empty(404);
  try {
    const administrator = await verifyAdministrator(request).catch(() => null);
    if (!administrator) {
      const response = await supabaseRest("church_site_profile?select=published&id=eq.site&limit=1", { signal: AbortSignal.any([request.signal, AbortSignal.timeout(5000)]) });
      if (!response.ok) return empty(503);
      const [row] = await response.json();
      if (row?.published?.logoId !== logoId) return empty(404);
    }
    return optimizedSiteImage(request, logoStoragePath(logoId), Boolean(administrator));
  } catch { return empty(503); }
}
