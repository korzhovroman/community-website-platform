import type { ReactNode } from "react";
import { PublicFooter, PublicHeader } from "./public-layout";
import { HomepageBlock } from "./homepage-block";
import { homeBlockVisible, homePartVisible, type HomeBlock } from "./homepage-model";
import { type Locale } from "./news-model";
import { translate } from "./i18n";
import { GatheringsGrid } from "./gatherings";

type HomepageSections = { announcement?: ReactNode; sermons?: ReactNode; prayer?: ReactNode; news?: ReactNode; support?: ReactNode };

export function PublicHomepage({ blocks, locale, sections = {} }: { blocks: HomeBlock[]; locale: Locale; sections?: HomepageSections }) {
  const block = (id: HomeBlock["id"]) => blocks.find(item => item.id === id)!;
  return <div className="site-shell" id="start">
    <a className="skip-link" href="#main">{translate("Przejdź do treści", locale)}</a>
    {homePartVisible(block("news"), "announcement") && sections.announcement}
    <PublicHeader homepageVisibility={{ visit: homePartVisible(block("hero"), "service"), about: homeBlockVisible(block("community")) }}/>
    <main id="main">
      <HomepageBlock block={block("hero")} locale={locale} aboutVisible={homeBlockVisible(block("community"))}/>
      <HomepageBlock block={block("facts")} locale={locale}/>
      {homeBlockVisible(block("sermons")) && (sections.sermons ?? <HomepageBlock block={block("sermons")} locale={locale}/>)}
      <HomepageBlock block={block("community")} locale={locale}/>
      <HomepageBlock block={block("events")} locale={locale}>
        <GatheringsGrid locale={locale} blocks={blocks}/>
      </HomepageBlock>
      <HomepageBlock block={block("news")} locale={locale}>{homePartVisible(block("news"), "list") && sections.news}</HomepageBlock>
      <HomepageBlock block={block("newsletter")} locale={locale}/>
      {sections.support}
      {homeBlockVisible(block("prayer")) && sections.prayer}
    </main><PublicFooter/>
  </div>;
}
