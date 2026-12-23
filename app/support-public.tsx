import { ArrowLeft } from "lucide-react";
import Link from "./localized-link";
import { PublicFooter, PublicHeader } from "./public-layout";
import { SupportCard } from "./support-card";
import type { SupportItem } from "./support-model";
import { supportText } from "./support-copy";
import type { Locale } from "./news-model";
import { translate } from "./i18n";

export function SupportHomepageBlock({ item, locale }: { item: SupportItem; locale: Locale }) {
  return <section className="support-home" aria-label={supportText("title", locale)}><SupportCard item={item} locale={locale} prominent/></section>;
}
export function SupportPage({ general, projects, unavailable = false, item, locale, status = "active", page: requestedPage = 1 }: { general: SupportItem | null; projects: SupportItem[]; unavailable?: boolean; item?: SupportItem; locale: Locale; status?: string; page?: number }) {
  const tab = status === "completed" ? "completed" : "active";
  const filtered = projects.filter(project => project.projectStatus === tab), pages = Math.max(1, Math.ceil(filtered.length / 6));
  const page = Math.min(pages, Math.max(1, Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1));
  const href = (value: string, number = 1) => `/wesprzyj-nas?status=${value}&page=${number}#support-projects-title`;
  return <div className="article-shell"><a className="skip-link" href="#support-main">{translate("Przejdź do treści", locale)}</a><PublicHeader/><main id="support-main" className="support-page">
    {item ? <><Link className="article-back" href="/wesprzyj-nas"><ArrowLeft/>{supportText("back", locale)}</Link><SupportCard item={item} locale={locale} detail prominent/></> : <>
      <header className="support-page-heading"><p className="eyebrow">{supportText("title", locale)}</p><h1>{supportText("lead", locale)}</h1><p>{supportText("intro", locale)}</p></header>
      {unavailable ? <p role="alert">{supportText("unavailable", locale)}</p> : <>
        {general ? <SupportCard item={general} locale={locale} prominent/> : <p className="support-empty">{supportText("notPublished", locale)}</p>}
        <section className="support-projects" aria-labelledby="support-projects-title"><h2 id="support-projects-title">{supportText("projects", locale)}</h2><nav className="support-tabs" aria-label={supportText("projects", locale)}>{(["active", "completed"] as const).map(value => <Link key={value} aria-current={tab === value ? "page" : undefined} href={href(value)}>{supportText(value, locale)}<span>{projects.filter(project => project.projectStatus === value).length}</span></Link>)}</nav>
        {filtered.length ? <div className="support-grid">{filtered.slice((page - 1) * 6, page * 6).map(project => <SupportCard key={project.id} item={project} locale={locale}/>)}</div> : <p className="support-empty">{supportText("empty", locale)}</p>}
        {pages > 1 && <nav className="support-pagination" aria-label={supportText("page", locale)}>{page > 1 && <Link className="button button-secondary" href={href(tab, page - 1)}>{supportText("previous", locale)}</Link>}<span>{page} / {pages}</span>{page < pages && <Link className="button button-secondary" href={href(tab, page + 1)}>{supportText("next", locale)}</Link>}</nav>}
        </section>
      </>}
    </>}
  </main><PublicFooter/></div>;
}
