import { HomepageResponsiveImage } from "./homepage-responsive-image";
import { responsiveBodyImages } from "./site-image";
import { ArrowRight, Heart } from "lucide-react";
import Link from "./localized-link";
import { CopyField } from "./support-copy-field";
import { supportCopy } from "./support-display";
import type { SupportItem } from "./support-model";
import {languageNames} from "./installation-model";
import { translate,localeTag } from "./i18n";
import type { Locale } from "./news-model";
import { supportText } from "./support-copy";
export function SupportCard({ item, locale, prominent = false, detail = false, preview = false }: { item: SupportItem; locale: Locale; prominent?: boolean; detail?: boolean; preview?: boolean }) {
  const { copy, fallback,locale:actual } = supportCopy(item, locale);
  const account = item.payment.account;
  const href = item.id === "general" ? "/wesprzyj-nas" : `/wesprzyj-nas/${item.slug}`;
  return <article className={`support-card${prominent ? " support-card-prominent" : ""}`} lang={fallback ? localeTag(actual) : undefined}>
    {item.imageUrl && <figure><HomepageResponsiveImage src={item.imageUrl} alt={copy.imageAlt} priority={prominent} width={960} height={640} sizes={prominent ? "(max-width: 759px) calc(100vw - 42px), (max-width: 1279px) calc(45vw - 36px), 540px" : "(max-width: 759px) calc(100vw - 42px), (max-width: 1279px) calc(50vw - 54px), 580px"}/>{item.imageCredit && <figcaption>{item.imageCredit}</figcaption>}</figure>}
    <div className="support-card-content"><p className="eyebrow"><Heart size={15} aria-hidden="true"/>{supportText(item.id === "general" ? "general" : item.projectStatus === "completed" ? "completed" : "title", locale)}</p>{detail ? <h1>{copy.title}</h1> : <h2>{copy.title}</h2>}<p className="support-description">{copy.excerpt}</p>
      {fallback && <small className="translation-fallback">{translate("Język materiału",locale)}: {languageNames[actual]}</small>}
      {detail && copy.body && <div className="article-body" dangerouslySetInnerHTML={{ __html: responsiveBodyImages(copy.body, prominent ? "(max-width: 759px) calc(100vw - 82px), (max-width: 1279px) calc(55vw - 110px), 596px" : "(max-width: 759px) calc(100vw - 82px), (max-width: 1279px) calc(50vw - 114px), 520px") }}/>}
      {item.projectStatus === "completed" ? <p className="support-closed">{supportText("closed", locale)}</p> : <dl className="support-payment">
        <div className="support-recipient"><dt>{supportText("recipient", locale)}</dt><dd>{item.payment.recipient}{item.payment.address && <small>{item.payment.address}</small>}</dd></div>
        <CopyField key={`${item.id}:account:${account}`} label={supportText("bank", locale)} value={account} display={/^\d{26}$/.test(account) ? account.replace(/^(\d{2})(\d{4})(\d{4})(\d{4})(\d{4})(\d{4})(\d{4})$/, "$1 $2 $3 $4 $5 $6 $7") : account.replace(/(.{4})(?=.)/g, "$1 ")} locale={locale}/>
        {item.payment.bank && <div className="support-bank-name"><dt className="sr-only">{supportText("bank", locale)}</dt><dd>{item.payment.bank}</dd></div>}
        <CopyField key={`${item.id}:reference:${item.payment.reference}`} label={supportText("reference", locale)} value={item.payment.reference} locale={locale}/>
        {item.payment.blik && <><CopyField key={`${item.id}:blik:${item.payment.blik}`} label={supportText("blik", locale)} value={item.payment.blik} locale={locale}/><div className="support-blik-help"><dt className="sr-only">BLIK</dt><dd>{supportText("blikHelp", locale)}</dd></div></>}
      </dl>}
      {!detail && !preview && <Link className="support-more" href={href}>{supportText(item.id === "general" ? "all" : "more", locale)}<ArrowRight size={17}/></Link>}
    </div>
  </article>;
}
