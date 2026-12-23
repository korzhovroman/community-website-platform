import { homeImageFile, type HomeBlock } from "./homepage-model";

// Track inline uploads just like cover images: drafts are private until publication.
export function aboutImageFiles(blocks: HomeBlock[]) {
  return blocks.filter(block => block.id === "about").flatMap(block => Object.values(block.translations).flatMap(copy => [...(copy.body ?? "").matchAll(/<img\b[^>]*\bsrc=["']\/api\/homepage\/images\/([0-9a-f-]{36}\.(?:jpg|png|webp|avif))["']/gi)].map(match => match[1]).filter(homeImageFile)));
}
