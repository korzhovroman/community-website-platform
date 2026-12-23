import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutPage } from "../about-public";
import { homeBlockVisible } from "../homepage-model";
import { getCachedHomepage } from "../public-content-server";
import { serverLocale } from "../locale-server";
import { getPageMetadata } from "../page-metadata";
export async function generateMetadata(): Promise<Metadata> {
  const locale = await serverLocale();
  return getPageMetadata("/o-nas", locale);
}
export default async function Page() {
  const block = (await getCachedHomepage()).find(item => item.id === "about")!;
  if (!homeBlockVisible(block)) notFound();
  return <AboutPage block={block} locale={await serverLocale()}/>;
}
