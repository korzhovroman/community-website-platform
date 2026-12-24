"use client";
import {setupText,setupErrorKey,type SetupMessage} from "./messages";
import {LocaleScope} from "../locale-provider";
import {EditorialFormBoundary} from "../editorial-validation";
import {localeTag} from "../i18n";
import {TimeZoneField} from "../time-zone-field";
import {legacyTimeZone} from "../time-zone";
import { useState, useEffect, type FormEvent } from "react";
import { defaultInstallation, installationLocales, languageNames, type InstallationLocale } from "../installation-model";
import "./setup.css";
export function SetupForm({initialLocale="PL"}:{initialLocale?:InstallationLocale}) {
  const [settings, setSettings] = useState({...defaultInstallation,adminLocale:initialLocale});
  const [secret, setSecret] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<SetupMessage|null>(null);
  const [check,setCheck]=useState(0),[checking,setChecking]=useState(true),[checkFailed,setCheckFailed]=useState(false);
  const locale=settings.adminLocale,t=(key:SetupMessage)=>setupText(key,locale);
  useEffect(()=>{document.documentElement.setAttribute("lang",localeTag(locale));document.querySelector("title")?.replaceChildren(setupText("installation",locale)+" · Community Website Platform");},[locale]);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/setup", { signal: AbortSignal.any([controller.signal,AbortSignal.timeout(10000)]) }).then(async response => {
      if(!response.ok)throw Error();const result=await response.json();if(typeof result.installed!=="boolean")throw Error();
      if(!controller.signal.aborted){setDone(result.installed);setChecking(false);}
    }).catch(() => {if(!controller.signal.aborted){setNotice("configuration");setCheckFailed(true);setChecking(false);}});
    return () => controller.abort();
  }, [check]);
  async function submit(event: FormEvent) {
    event.preventDefault(); if (busy||checking||checkFailed) return;
    setBusy(true); setNotice(null);
    try {
      const response = await fetch("/api/setup", { method: "POST", headers: { "content-type": "application/json", "x-setup-token": secret }, body: JSON.stringify({ ...settings, email, password }),signal:AbortSignal.timeout(20000) });
      const result = await response.json();
      if (!response.ok){setNotice(setupErrorKey(result.error));return;}
      if(result.installed!==true)throw Error();
      setSecret(""); setPassword(""); setDone(true);
    } catch { setNotice("unconfirmed"); }
    finally { setBusy(false); }
  }
  return <main className="setup-shell" lang={localeTag(locale)}><label>{t(done?"displayLanguage":"language")}<select disabled={busy} value={locale} onChange={event=>setSettings({...settings,adminLocale:event.target.value as InstallationLocale})}>{installationLocales.map(language=><option key={language} value={language}>{languageNames[language]}</option>)}</select></label><h1>{t("heading")}</h1><p>{t("lead")}</p>{checking&&<p role="status">{t("checking")}</p>}{checkFailed&&<><p role="alert">{t("configuration")}</p><button type="button" onClick={()=>{setChecking(true);setCheckFailed(false);setNotice(null);setCheck(value=>value+1);}}>{t("retry")}</button></>}
    {done ? <section role="status"><h2>{t("complete")}</h2><p>{t("completeHelp")}</p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- A full navigation loads the newly installed server language settings. */}
      <a href="/redakcja">{t("open")}</a>
    </section> : <LocaleScope locale={locale}><EditorialFormBoundary className="setup-validation"><form onSubmit={submit} aria-busy={busy}>
      <fieldset disabled={busy||checking||checkFailed}><legend>{t("installation")}</legend>
        <label>{t("token")}<input type="password" autoComplete="off" required minLength={32} value={secret} onChange={event => setSecret(event.target.value)}/></label>
        <label>{t("name")}<input required maxLength={120} value={settings.siteName} onChange={event => setSettings({ ...settings, siteName: event.target.value })}/></label>
        <fieldset><legend>{t("languages")}</legend>{installationLocales.map(locale => <label key={locale} className="setup-choice"><input type="checkbox" checked={settings.siteLanguages.includes(locale)} onChange={event => {
          const selected = event.target.checked ? [...settings.siteLanguages, locale] : settings.siteLanguages.filter(value => value !== locale);
          if (!selected.length) return;
          setSettings({ ...settings, siteLanguages: selected, defaultLocale: selected.includes(settings.defaultLocale) ? settings.defaultLocale : selected[0] });
        }}/>{languageNames[locale]}</label>)}</fieldset>
        <label>{t("default")}<select value={settings.defaultLocale} onChange={event => setSettings({ ...settings, defaultLocale: event.target.value as InstallationLocale })}>{settings.siteLanguages.map(locale => <option key={locale} value={locale}>{languageNames[locale]}</option>)}</select></label>

        <TimeZoneField value={settings.timeZone??legacyTimeZone} locale={settings.adminLocale} onChange={timeZone=>setSettings({...settings,timeZone})}/>
        <label>{t("email")}<input type="email" autoComplete="username" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)}/></label>
        <label>{t("password")}<input type="password" autoComplete="new-password" required minLength={12} maxLength={72} aria-describedby="password-help" value={password} onChange={event => setPassword(event.target.value)}/></label><p id="password-help">{t("passwordHelp")}</p>
        <button type="submit">{t(busy?"installing":"create")}</button>
      </fieldset>{notice&&!checkFailed&&<p role="alert">{t(notice)}</p>}
    </form></EditorialFormBoundary></LocaleScope>}
  </main>;
}
