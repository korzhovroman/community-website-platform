"use client";
import {TimeZoneField} from "./time-zone-field";
import {useLocale} from "./locale-provider";
import {legacyTimeZone} from "./time-zone";
import { useState, useEffect, type FormEvent } from "react";
import { defaultInstallation, installationLocales, languageNames, type InstallationLocale } from "./installation-model";
import {useRouter} from "next/navigation";
import {useEditorialText} from "./editorial-ui-text";
import "./glass-settings.css";
export function InstallationSettingsAdmin({ token, onDirtyChange, onBusyChange }: { token: string; onDirtyChange: (dirty: boolean) => void; onBusyChange: (busy: boolean) => void }) {
  const t=useEditorialText(),router=useRouter(),{locale}=useLocale();
  const [settings, setSettings] = useState(defaultInstallation);
  const [savedSettings, setSavedSettings] = useState(defaultInstallation);
  const [revision, setRevision] = useState<number>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const dirty = !!revision && JSON.stringify(settings) !== JSON.stringify(savedSettings);
  useEffect(() => { onDirtyChange(dirty); return () => onDirtyChange(false); }, [dirty, onDirtyChange]);
  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/admin/installation", { headers: { authorization: `Bearer ${token}` }, signal: abort.signal }).then(async response => {
      const result = await response.json(); if (!response.ok) throw Error(result.error);
      setSettings(result.settings); setSavedSettings(result.settings); setRevision(result.revision);
    }).catch(error => { if (!abort.signal.aborted) setNotice(error.message); });
    return () => abort.abort();
  }, [token]);
  async function save(event: FormEvent) {
    event.preventDefault(); if (busy || !revision) return; setBusy(true); onBusyChange(true); setNotice("");
    try {
      const response = await fetch("/api/admin/installation", { method: "PUT", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ settings, revision }) });
      const result = await response.json(); if (!response.ok) throw Error(result.error);
      setRevision(result.revision); setSettings(result.settings);setSavedSettings(result.settings);router.refresh(); setNotice("Zapisano. Odśwież panel, aby zastosować język.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Nie udało się zapisać ustawień."); }
    finally { setBusy(false); onBusyChange(false); }
  }
  return <form className="user-create account-password" onSubmit={save} aria-busy={busy}><h2>{t("Nazwa i języki")}</h2><fieldset disabled={busy || !revision}>
    <label>{t("Nazwa wspólnoty")}<input value={settings.siteName} required maxLength={120} onChange={event => setSettings({ ...settings, siteName: event.target.value })}/></label>
    <fieldset><legend>{t("Języki strony")}</legend>{installationLocales.map(locale => <label key={locale} className="site-settings-checkbox"><input type="checkbox" checked={settings.siteLanguages.includes(locale)} onChange={event => {
      const selected = event.target.checked ? [...settings.siteLanguages, locale] : settings.siteLanguages.filter(item => item !== locale);
      if (selected.length) setSettings({ ...settings, siteLanguages: selected, defaultLocale: selected.includes(settings.defaultLocale) ? settings.defaultLocale : selected[0] });
    }}/>{languageNames[locale]}</label>)}</fieldset>
    <label>{t("Domyślny język strony")}<select value={settings.defaultLocale} onChange={event => setSettings({ ...settings, defaultLocale: event.target.value as InstallationLocale })}>{settings.siteLanguages.map(locale => <option key={locale} value={locale}>{languageNames[locale]}</option>)}</select></label>
    <label>{t("Język panelu")}<select value={settings.adminLocale} onChange={event => setSettings({ ...settings, adminLocale: event.target.value as InstallationLocale })}>{installationLocales.map(locale => <option key={locale} value={locale}>{languageNames[locale]}</option>)}</select></label>
    <TimeZoneField value={settings.timeZone??legacyTimeZone} locale={locale} onChange={timeZone=>setSettings({...settings,timeZone})}/>
    <fieldset><legend>{t("Wygląd witryny")}</legend><label className="site-settings-checkbox"><input type="checkbox" checked={settings.glassEnabled??true} onChange={event=>setSettings({...settings,glassEnabled:event.target.checked})}/>{t("Używaj efektu glass")}</label><p>{t("Przezroczystość i rozmycie publicznych paneli. Wyłączenie daje jednolite tła. Zmiana obowiązuje po zapisaniu ustawień.")}</p><div className="settings-glass-preview" data-enabled={settings.glassEnabled??true}><div><strong>{t("Podgląd wyglądu")}</strong><p>{t(settings.glassEnabled===false?"Jednolite tło":"Efekt glass")}</p></div></div></fieldset>
    <p>{t("Ukrycie języka nie usuwa jego treści.")}</p><button className="button button-primary" type="submit">{t(busy ? "Zapisywanie…" : "Zapisz ustawienia")}</button>
  </fieldset>{notice && <p role="status">{t(notice)}</p>}</form>;
}
