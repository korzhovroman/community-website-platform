import { gatheringContactParts, socialContactParts } from "./contact-channels-model";
import { footerParts } from "./footer-model";
import { gatheringSeeds, gallerySlots, isGatheringId, type CustomGatheringId, type GatheringId } from "./gathering-data";
import type { HomeBlock, HomeBlockId } from "./homepage-model";

// Public rendering only needs keys, never the editor labels or field definitions.
export const homePartKeys: Record<Exclude<HomeBlockId, CustomGatheringId>, string[]> = {
  about: ["content"],
  "social-news": ["content"],
  prayer: ["content"],
  footer: footerParts.map(part => part.key),
  ...Object.fromEntries(gatheringSeeds.map(item => [item.slug, ["heading", "description", ...gatheringContactParts.map(part => part.key), ...gallerySlots]])) as Record<GatheringId, string[]>,
  contact: ["heading", "details", "appointment", "visit", "directions", ...socialContactParts.map(part => part.key)],
  hero: ["heading", "lead", "primary", "secondary", "photo", "caption", "service", "schedule", "duration", "address", "transport", "parking", "directions"],
  facts: ["first", "second", "third"],
  sermons: ["heading", "quote", "featured", "list", "all"],
  community: ["intro", "first", "second"],
  events: ["heading", "list", "all"],
  news: ["heading", "list", "announcement"],
  newsletter: ["heading", "form"],
};
const serviceParts = ["schedule", "duration", "address", "transport", "parking", "directions"];
export function homePartVisible(block: HomeBlock, key: string): boolean {
  if (block.deleted || block.enabled === false || block.parts?.[key] === false) return false;
  if (block.id === "footer" && ["whatsapp", "telegram"].includes(key) && block.parts?.socials === false) return false;
  if (key.startsWith("contact-") && block.parts?.[block.id === "contact" ? "socials" : "contact"] === false) return false;
  if (block.id === "contact") {
    if (key === "appointment") return block.parts?.details !== false;
    if (key === "directions") return block.parts?.visit !== false;
  }
  if (block.id === "hero") {
    if (key === "caption") return block.parts?.photo !== false;
    if (key === "service" || serviceParts.includes(key)) {
      return block.parts?.service !== false && serviceParts.some(part => block.parts?.[part] !== false);
    }
  }
  return true;
}
export function homeBlockVisible(block: HomeBlock): boolean {
  const keys = block.id === "events" ? ["heading", "list"] : homePartKeys[isGatheringId(block.id) ? "grupy-biblijne" : block.id as Exclude<HomeBlockId, CustomGatheringId>];
  return keys.some(key => homePartVisible(block, key));
}
