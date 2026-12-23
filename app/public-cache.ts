import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import { supabaseRest } from "./supabase-server";

export type PublicContent = "homepage" | "news" | "events" | "sermons" | "weekly-prayers" | "site-settings";
export const publicTag = (kind: PublicContent) => `church-public-v1:${kind}`;

// Cache only explicitly public projections. Auth, drafts and mutations continue
// to use supabaseRest directly. Never cache a failed read as empty content.
export async function publicRows<T>(kind: PublicContent, path: string): Promise<T[]> {
  const origin = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return unstable_cache(async () => {
    const response = await supabaseRest(path, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Public content unavailable (${response.status}).`);
    return response.json() as Promise<T[]>;
  }, ["church-public-v1", origin, kind, path], { tags: [publicTag(kind)], revalidate: 60 })();
}

export function invalidatePublicContent(kind: PublicContent) {
  // Route Handlers need immediate expiry, especially on unpublish/delete.
  revalidateTag(publicTag(kind), { expire: 0 });
}
