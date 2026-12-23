import { notFound } from "next/navigation";
import { ContactPage } from "../contact-public";
import { getCachedHomepage } from "../public-content-server";
import { serverLocale } from "../locale-server";
import { homeBlockVisible } from "../homepage-model";
import { getPageMetadata } from "../page-metadata";
export async function generateMetadata() { return getPageMetadata("/kontakt", await serverLocale()); }
export default async function Page() {
  const blocks = await getCachedHomepage();
  const block = blocks.find(item => item.id === "contact")!;
  if (!homeBlockVisible(block)) notFound();
  return <ContactPage block={block} locale={await serverLocale()}/>;
}
