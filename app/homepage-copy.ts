import type { HomeBlock } from "./homepage-model";
import type { Locale } from "./news-model";

// Kept separate from the editor's complete field definitions so interactive
// public components only ship the text lookup they use.
export function homeText(block: HomeBlock, locale: Locale, key: string) {
  return block.translations[locale]?.[key]?.trim() || block.translations[block.defaultLocale ?? "PL"]?.[key] || Object.values(block.translations).find(copy => copy[key]?.trim())?.[key] || "";
}

// Preserve editorial line breaks; split existing single-line copy into two lines.
export function twoLineText(value: string) {
  if (value.includes("\n")) return value;
  const words = value.trim().split(/\s+/);
  const middle = Math.ceil(words.length / 2);
  return [words.slice(0, middle).join(" "), words.slice(middle).join(" ")].filter(Boolean).join("\n");
}
