import {configuredInstallation} from "./locale-server";
import {getPublishedPrivacy} from "./privacy/server";
import {PrivacyContent} from "./privacy/view";
import {privacyPublicCopy} from "./privacy/public-copy";
import { ArrowLeft } from "lucide-react";
import Link from "./localized-link";
import { PublicFooter, PublicHeader } from "./public-layout";
import { translate } from "./i18n";
import type { Locale } from "./news-model";
export const legalPages = { privacy: { title: "Polityka prywatności", path: "/polityka-prywatnosci" } };
export async function LegalPage({kind,locale}:{kind:keyof typeof legalPages;locale:Locale}) {
  const settings = await configuredInstallation();
  let document = null, failed = false;
  try { document = await getPublishedPrivacy(); }
  catch { failed = true; }
  return <div className="article-shell"><PublicHeader/><main id="legal-main" className="article-page legal-page"><Link className="article-back" href="/"><ArrowLeft/>{translate("Wróć na stronę główną",locale)}</Link>{failed ? <article><h1>{translate(legalPages[kind].title,locale)}</h1><p role="alert">{privacyPublicCopy[locale].unavailable}</p></article> : <PrivacyContent document={document} locale={locale} defaultLocale={settings.defaultLocale}/>}</main><PublicFooter/></div>;
}
