"use client";
import {useEffect, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useInstallation} from "../locale-provider";
import {useEditorialText} from "../editorial-ui-text";
import {installationLocales, languageNames, type InstallationLocale as Locale} from "../installation-model";
import {RichTextEditor} from "../rich-text-editor";
import {emptyPrivacy, privacyCopyComplete, type PrivacyCopy, type PrivacyEntry} from "./model";
import "./privacy.css";

export function PrivacyAdmin({token, onDirtyChange, onBusyChange}: {token: string; onDirtyChange: (dirty: boolean) => void; onBusyChange: (busy: boolean) => void}) {
  const t = useEditorialText(), router = useRouter(), {defaultLocale} = useInstallation();
  const [entry, setEntry] = useState<PrivacyEntry>();
  const [document, setDocument] = useState(() => emptyPrivacy(defaultLocale));
  const [locale, setLocale] = useState<Locale>(defaultLocale);
  const [busy, setBusy] = useState(false), [stale, setStale] = useState(false), [message, setMessage] = useState("");
  const lock = useRef(false);
  const dirty = Boolean(entry && JSON.stringify(document) !== JSON.stringify(entry.draft));
  useEffect(() => {onDirtyChange(dirty); return () => onDirtyChange(false);}, [dirty, onDirtyChange]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/privacy", {headers: {authorization: `Bearer ${token}`}, signal: controller.signal}).then(async response => {
      const result = await response.json();
      if (!response.ok) throw Error(result.error);
      if (!controller.signal.aborted) {setEntry(result.policy); setDocument(result.policy.draft);}
    }).catch(() => {if (!controller.signal.aborted) setMessage("Nie można odczytać polityki prywatności.");});
    return () => controller.abort();
  }, [token]);
  function update(patch: Partial<PrivacyCopy>) {
    setDocument(previous => ({...previous, translations: {...previous.translations, [locale]: {...previous.translations[locale], ...patch}}}));
  }
  async function perform(job: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true; setBusy(true); onBusyChange(true); setMessage("");
    try {await job();}
    catch (error) {setMessage(error instanceof Error ? error.message : "Nie można potwierdzić zapisu polityki.");}
    finally {lock.current = false; setBusy(false); onBusyChange(false);}
  }
  async function read(response: Response) {
    const result = await response.json();
    if (!response.ok) {if (response.status === 409) setStale(true); throw Error(result.error || "Nie można potwierdzić zapisu polityki.");}
    return result.policy as PrivacyEntry;
  }
  async function save(action: "draft" | "publish") {
    if (!entry || stale) return;
    await perform(async () => {
      const value = await read(await fetch("/api/privacy", {method: "PUT", headers: {authorization: `Bearer ${token}`, "content-type": "application/json"}, body: JSON.stringify({policy: document, revision: entry.revision, action}), signal: AbortSignal.timeout(15000)}));
      setEntry(value); setDocument(value.draft);
      setMessage(action === "publish" ? "Opublikowano politykę we wszystkich językach." : "Zapisano szkic. Strona publiczna pozostaje bez zmian.");
      if (action === "publish") router.refresh();
    });
  }
  async function reload() {
    if (dirty && !window.confirm(t("Odrzucić niezapisane zmiany?"))) return;
    await perform(async () => {
      const value = await read(await fetch("/api/privacy", {headers: {authorization: `Bearer ${token}`}, signal: AbortSignal.timeout(10000)}));
      setEntry(value); setDocument(value.draft); setStale(false); setMessage("Wczytano aktualną politykę.");
    });
  }
  const copy = document.translations[locale];
  return <main className="admin-content privacy-admin"><div className="admin-heading"><div><p className="eyebrow">{t("Witryna")}</p><h1>{t("Polityka prywatności")}</h1><p>{t("Przygotuj własny dokument. Zapis szkicu nie zmienia opublikowanej polityki.")}</p></div></div>
    <form className="user-create profile-form" onSubmit={event => {event.preventDefault(); void save("draft");}} aria-label={t("Edytor polityki prywatności")} aria-busy={busy || (!entry && !message)}>
      {entry && <div className="privacy-document-state"><strong>{t(dirty ? "Niezapisane zmiany" : "Wszystkie zmiany zapisane")}</strong><span>{t(entry?.published ? "Polityka ma wersję opublikowaną." : "Polityka nie została jeszcze opublikowana.")}</span></div>}
      {!entry && !message && <p role="status">{t("Trwa operacja…")}</p>}
      <fieldset disabled={busy || !entry}><legend>{t("Wersje językowe")}</legend>
        <label>{t("Język treści")}<select value={locale} onChange={event => setLocale(event.target.value as Locale)}>{installationLocales.map(language => <option key={language} value={language}>{languageNames[language]} · {t(privacyCopyComplete(document.translations[language]) ? "Gotowe" : "Brak")}</option>)}</select></label>
        <p>{t("Język wymagany przy publikacji:")} <strong>{languageNames[defaultLocale]}</strong>. {t("Brakujący przekład korzysta z głównego języka z wyraźnym oznaczeniem. Ukrycie języka witryny nie usuwa tekstu.")}</p>
        <label>{t("Tytuł polityki")} — {locale}<input value={copy.title} maxLength={140} onChange={event => update({title: event.target.value})}/></label>
        <div><p className="privacy-body-label">{t("Treść polityki")} — {locale}</p><RichTextEditor key={locale} label={`${t("Treść polityki")} — ${locale}`} value={copy.body} onChange={body => update({body})} disabled={busy}/></div>
        <p>{t("Wszystkie języki zapisujesz i publikujesz razem. Rozpoczęte tłumaczenie musi mieć tytuł i treść. Aby użyć języka głównego, wyczyść oba pola.")}</p>
        <div className="profile-actions"><button className="button button-secondary" disabled={stale}>{t("Zapisz szkic")}</button><button type="button" className="button button-primary" disabled={stale} onClick={() => void save("publish")}>{t("Opublikuj politykę")}</button></div>
      </fieldset>
    </form>
    <div className="privacy-secondary-actions"><button type="button" className="button button-secondary" disabled={busy} onClick={() => void reload()}>{t("Wczytaj aktualną wersję")}</button>{entry && entry.revision > 0 && !dirty && !busy ? <a className="button button-secondary" href={`/redakcja/privacy-preview?lang=${locale}`} target="_blank" rel="noopener noreferrer">{t("Podgląd zapisanego szkicu")} · {locale}</a> : <span>{t("Zapisz szkic, aby otworzyć jego prywatny podgląd.")}</span>}</div>
    <p role="status">{t(message)}</p>
    <p className="privacy-scope-note">{t("Link w formularzu zapisów prowadzi wyłącznie do opublikowanej polityki. Ten edytor nie ustawia zgód, okresu przechowywania ani usuwania danych.")}</p>
  </main>;
}
