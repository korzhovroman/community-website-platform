import { homepageImageWidths, siteStaticImagePaths } from "./homepage-image-sizes";
export const isSiteImage = (src: string): boolean => /^\/api\/(homepage|support|events|news|weekly-prayers)\/images\//.test(src);
export const bundledImage = (src: string) => siteStaticImagePaths.includes(src);
export const variantUrl = (src: string, width: number) => bundledImage(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75` : `${src}?w=${width}`;
export function siteImageSrcSet(src: string): string {
  return homepageImageWidths.map(width => `${variantUrl(src, width)} ${width}w`).join(", ");
}
