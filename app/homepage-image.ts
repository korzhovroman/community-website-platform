import type { HomeBlock, HomeImageVariant } from "./homepage-model";
import type { Locale } from "./news-model";

export function resolveHomeImage(block: HomeBlock, slot: string, locale: Locale, original: string): { url: string; credit: string; source: HomeImageVariant | "original" } {
  const variants = block.images[slot] ?? {};
  for (const source of [locale, "common", "PL", "UA", "EN", "DE", "ES"] as HomeImageVariant[]) {
    const image = variants[source];
    if (image?.url) return { url: image.url, credit: image.credit, source };
  }
  return { url: original, credit: "", source: "original" };
}
