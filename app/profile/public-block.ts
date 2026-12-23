import { locales } from "../news-model";
import type { HomeBlock } from "../homepage-model";
import type { CommunityProfile } from "./model";
// Keep authored drafts intact; only the public projection uses canonical contact facts.
export function profilePublicBlock(block: HomeBlock, profile: CommunityProfile | null): HomeBlock {
  if (!profile || block.id !== "hero") return block;
  const translations = { ...block.translations };
  for (const locale of locales) translations[locale] = { ...translations[locale], address: profile.address, entrance: "", frequency: profile.worshipTimes, time: "" };
  return { ...block, translations, profileFacts: true };
}
