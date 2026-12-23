import { siteImageSource } from "./site-image-source";
import { isSiteImage, bundledImage, variantUrl, siteImageSrcSet } from "./site-image-render";
export { siteImageSource } from "./site-image-source";
const escapeAttribute = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Editors sanitize HTML before this step; their serialized img attributes are double-quoted.
export function responsiveBodyImages(html: string, sizes = "(max-width: 700px) calc(100vw - 40px), 740px"): string {
  return html.replace(/<img\b[^>]*>/gi, image => {
    const attributes = Object.fromEntries([...image.matchAll(/\b(src|alt|title|width|height)="([^"]*)"/gi)].map(match => [match[1].toLowerCase(), match[2]]));
    const src = siteImageSource(attributes.src ?? "");
    if (!isSiteImage(src) && !bundledImage(src)) return image;
    // Existing alt/title are already escaped by the content sanitizer; preserve them verbatim.
    const original = ["alt", "title", "width", "height"].filter(key => key in attributes && (!["width", "height"].includes(key) || /^[1-9][0-9]{0,4}$/.test(attributes[key]))).map(key => `${key}="${attributes[key]}"`).join(" ");
    return `<img src="${escapeAttribute(variantUrl(src, 960))}" ${original} loading="lazy" decoding="async" srcset="${escapeAttribute(siteImageSrcSet(src))}" sizes="${escapeAttribute(sizes)}" />`;
  });
}
