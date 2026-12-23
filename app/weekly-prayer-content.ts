import { sanitizeNewsBody } from "./rich-text";
import { prayerImagePath } from "./weekly-prayer-model";
import { responsiveBodyImages } from "./site-image";

export function prayerBodyHtml(body: string, id: string) {
  const safe = sanitizeNewsBody(body).replace(/<img\b[^>]*>/gi, image => {
    const src = /\bsrc="([^"]+)"/.exec(image)?.[1] ?? "";
    return prayerImagePath(id, src) ? image : "";
  });
  return responsiveBodyImages(safe, "(max-width: 700px) calc(100vw - 100px), 540px");
}
