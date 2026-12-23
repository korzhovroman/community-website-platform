import { PublicHeader, PublicFooter } from "./public-layout";
import { localizedHref } from "./locale-routing";
import { dateLocale } from "./i18n";
import { archivedSermonCopy, type ArchivedSermon } from "./archived-sermon-data";
import type { Locale } from "./news-model";

export function ArchivedSermonContent({ item, locale }: { item: ArchivedSermon; locale: Locale }) {
  const copy = archivedSermonCopy[locale];
  return <article aria-labelledby="archived-sermon-title">
    <p className="eyebrow">{copy.archive}</p>
    <h1 id="archived-sermon-title" lang="pl">{item.title}</h1>
    <div className="article-body">
      <p>{copy.date}: <time dateTime={item.date}>{new Intl.DateTimeFormat(dateLocale(locale)).format(new Date(`${item.date}T12:00:00Z`))}</time></p>
      <p>{copy.preacher}: {item.preacher}</p>
      <p>{copy.passage}: <span lang="pl">{item.bibleReference}</span></p>
      <h2>{copy.unavailable}</h2>
      <p>{copy.notice}</p>
      <h2>{copy.related}</h2>
      <ul>{item.related.map(recording => <li key={recording.id}><a href={localizedHref(`/kazania?sermon=${recording.id}#sermon-title-${recording.id}`, locale)} lang="pl">{recording.title}</a></li>)}</ul>
    </div>
  </article>;
}

export function ArchivedSermonPage({ item, locale }: { item: ArchivedSermon; locale: Locale }) {
  return <div className="article-shell"><PublicHeader/><main className="article-page legal-page">
    <a className="article-back" href={localizedHref("/kazania", locale)}>{archivedSermonCopy[locale].library}</a>
    <ArchivedSermonContent item={item} locale={locale}/>
  </main><PublicFooter/></div>;
}
