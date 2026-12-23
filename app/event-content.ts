import { sanitizeNewsBody } from "./rich-text";
import { eventImagePath } from "./event-media";

// Same text formatting as news; event media always uses its private proxy.
export function sanitizeEventDescription(value: string, id: string): string {
  return sanitizeNewsBody(value).replace(/<img\b[^>]*>/gi, image => {
    const src = /\bsrc="([^"]+)"/.exec(image)?.[1] ?? "";
    return eventImagePath(id, src) ? image : "";
  });
}
