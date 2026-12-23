import { getPageMetadata } from "./page-metadata";
import { getPublishedHomePage } from "./site-pages/server";
import { BuilderPublic } from "./site-pages/public";
import { homepageSections } from "./homepage-sections";
import { PublicHomepage } from "./homepage-public";
import { getHomepageForRender } from "./public-content-server";
import { HomepageUnavailable } from "./homepage-unavailable";
import { serverLocale } from "./locale-server";

export const dynamic = "force-dynamic";
export async function generateMetadata(){return getPageMetadata("/",await serverLocale());}
export default async function Home() {
  const builder=await getPublishedHomePage();
  if(builder)return <BuilderPublic page={builder}/>;
  const [blocks, locale] = await Promise.all([getHomepageForRender().catch(() => null), serverLocale()]);
  return blocks ? <PublicHomepage blocks={blocks} locale={locale} sections={homepageSections(blocks, locale)}/> : <HomepageUnavailable/>;
}
