import {PageLanguageNote} from "../builder-languages";
import {localeTag, translate} from "../i18n";
import type {InstallationLocale as Locale} from "../installation-model";
import {resolvePrivacy, type PrivacyDocument} from "./model";
import {privacyPublicCopy} from "./public-copy";
export function PrivacyContent({document, locale, defaultLocale}: {document: PrivacyDocument | null; locale: Locale; defaultLocale: Locale}) {
  const resolved = document ? resolvePrivacy(document, locale, defaultLocale) : null;
  if (!resolved) return <article><h1>{translate("Polityka prywatności", locale)}</h1><p>{privacyPublicCopy[locale].missing}</p></article>;
  return <article><PageLanguageNote locale={resolved.locale}/><div lang={localeTag(resolved.locale)}><h1>{resolved.copy.title}</h1><div className="rich-text-surface" dangerouslySetInnerHTML={{__html: resolved.copy.body}}/></div></article>;
}
