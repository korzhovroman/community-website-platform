import "server-only";
import { supabaseRest } from "./supabase-server";
import { parseInstallationSettings } from "./installation-model";
export async function installationState() {
  const response = await supabaseRest("platform_installation?singleton=eq.true&select=settings,installed_at");
  if (!response.ok) throw Error("Installation storage is unavailable. Apply the installation migration to a dedicated database.");
  const rows = await response.json() as { settings: unknown; installed_at: string | null }[];
  const row = rows[0];
  return row ? { installed: !!row.installed_at, pending: !row.installed_at, settings: parseInstallationSettings(row.settings) } : { installed: false, pending: false, settings: null };
}
export async function installationStorageReady() {
  const { supabaseBuckets } = await import("./supabase-server");
  const response = await supabaseBuckets();
  if (!response.ok) return false;
  const buckets = await response.json() as { id: string; public: boolean }[];
  return ["site-media", "news", "homepage", "event-media", "support", "sermons", "prayer-media"].every(id => buckets.some(bucket => bucket.id === id && bucket.public === false));
}
