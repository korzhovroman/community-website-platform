import "server-only";
import { publicRows } from "./public-cache";
import { defaultSiteSettings, parseSiteSettings } from "./site-settings-model";
export async function getPublicSiteSettings() {
  try {
    const rows = await publicRows<{ settings: unknown }>("site-settings", "site_settings?id=eq.google&select=settings");
    return rows.length ? parseSiteSettings(rows[0].settings) : defaultSiteSettings;
  } catch { return defaultSiteSettings; }
}
