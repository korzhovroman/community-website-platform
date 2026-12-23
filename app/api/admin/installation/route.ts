import { verifyAdministrator, supabaseRest } from "../../../supabase-server";
import { parseInstallationSettings } from "../../../installation-model";
import { homepageReadBody } from "../../../homepage-server";
import { sameOriginPrayerRequest } from "../../../prayer-request";
export const dynamic = "force-dynamic";
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "private, no-store" } });
export async function GET(request: Request) {
  try {
    if (!await verifyAdministrator(request)) return reply({ error: "Administrator access required." }, 403);
    const response = await supabaseRest("platform_installation?installed_at=not.is.null&select=settings,revision");
    if (!response.ok) throw Error();
    const rows = await response.json();
    return rows[0] ? reply(rows[0]) : reply({ error: "Complete installation first." }, 409);
  } catch { return reply({ error: "Settings are unavailable." }, 503); }
}
export async function PUT(request: Request) {
  if (!sameOriginPrayerRequest(request)) return reply({ error: "Invalid origin." }, 403);
  try {
    if (!await verifyAdministrator(request)) return reply({ error: "Administrator access required." }, 403);
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") ?? "")) return reply({ error: "JSON required." }, 415);
    let body, settings;
    try {
      body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await homepageReadBody(request, 8192)));
      settings = parseInstallationSettings(body.settings);
      if (!Number.isSafeInteger(body.revision) || body.revision < 1) throw Error();
    } catch { return reply({ error: "Invalid installation settings." }, 400); }
    if(settings.glassEnabled===undefined||settings.timeZone===undefined){
      const current=await supabaseRest(`platform_installation?singleton=eq.true&installed_at=not.is.null&revision=eq.${body.revision}&select=settings`);
      if(!current.ok)throw Error();const [row]=await current.json();
      if(!row)return reply({error:"Settings changed in another window. Reload before saving."},409);
      if(settings.glassEnabled===undefined&&typeof row.settings.glassEnabled==='boolean')settings.glassEnabled=row.settings.glassEnabled;
      settings.timeZone??=row.settings.timeZone??'Europe/Warsaw';
    }
    const response = await supabaseRest(`platform_installation?singleton=eq.true&installed_at=not.is.null&revision=eq.${body.revision}`, { method: "PATCH", headers: { "content-type": "application/json", prefer: "return=representation" }, body: JSON.stringify({ settings, revision: body.revision + 1 }) });
    if (!response.ok) throw Error();
    const rows = await response.json();
    return rows[0] ? reply({ settings: rows[0].settings, revision: rows[0].revision }) : reply({ error: "Settings changed in another window. Reload before saving." }, 409);
  } catch { return reply({ error: "Settings were not confirmed. Reload before retrying." }, 503); }
}
