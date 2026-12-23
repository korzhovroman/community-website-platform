"use client";
import {useLocale} from "../locale-provider";
import {useEditorialText} from "../editorial-ui-text";
import {localeTag} from "../i18n";
import type {ConsentEvidence} from "./model";
import "./consent.css";
export function AttendeeConsent({evidence}:{evidence?:ConsentEvidence}) {
 const t=useEditorialText(),{locale}=useLocale();
 if(!evidence)return <span className="ca-consent-proof">{t("Brak zapisanego potwierdzenia zgody")}</span>;
 return <details className="ca-consent-proof"><summary>{t("Potwierdzona zgoda")}</summary><p lang={localeTag(evidence.textLocale)}>{evidence.text}</p><time dateTime={evidence.confirmedAt}>{new Intl.DateTimeFormat(localeTag(locale),{dateStyle:'medium',timeStyle:'medium'}).format(new Date(evidence.confirmedAt))}</time><p>{t("Wersja polityki")}: <code>{evidence.policyVersion}</code></p><p>{t("Język treści")}: {evidence.locale} · {t("Tekst zgody")}: {evidence.textLocale} · {t("Polityka prywatności")}: {evidence.policyLocale}</p></details>;
}
