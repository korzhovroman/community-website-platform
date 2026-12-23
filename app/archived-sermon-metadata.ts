import "server-only";
import type { Metadata } from "next";
import type { Locale } from "./news-model";
import { findArchivedSermon, archivedSermonDescription } from "./archived-sermon-data";
import { languageAlternates } from "./locale-server";

export async function getArchivedSermonMetadata(slug: string, locale: Locale): Promise<Metadata | null> {
  const item = findArchivedSermon(slug);
  if (!item) return null;
  const description = archivedSermonDescription(item, locale);
  const alternates = await languageAlternates(`/kazania/${item.slug}`, locale);
  return { title: item.title, description, alternates, openGraph: { type: "article", title: item.title, description, url: alternates.canonical }, twitter: { card: "summary", title: item.title, description } };
}
