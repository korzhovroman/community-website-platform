import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedHomepage } from "../public-content-server";
import { SocialNewsPage } from "../social-news-public";
import { homeBlockVisible } from "../homepage-model";
import { serverLocale } from "../locale-server";
import { getPageMetadata } from "../page-metadata";
export async function generateMetadata(): Promise<Metadata> {
  const locale = await serverLocale();
  return getPageMetadata("/aktualnosci", locale);
}
export default async function Page() {
  const blocks = await getCachedHomepage();
  const block = blocks.find(item => item.id === "social-news")!;
  if (!homeBlockVisible(block)) notFound();
  return <SocialNewsPage block={block} locale={await serverLocale()} fallback={blocks.find(item => item.id === "footer")}/>;
}
