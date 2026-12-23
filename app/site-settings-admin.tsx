"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { InstallationSettingsAdmin } from "./installation-settings-admin";
import { defaultSiteSettings, parseSiteSettings, type SiteSettings } from "./site-settings-model";
import {useEditorialText} from "./editorial-ui-text";
type Item = { settings: SiteSettings; revision: number };
export function SiteSettingsAdmin({ token, onDirtyChange, onBusyChange }: { token: string; onDirtyChange: (dirty: boolean) => void; onBusyChange: (busy: boolean) => void }) {
  const t=useEditorialText();
  const [installationDirty, setInstallationDirty] = useState(false);
  const [item, setItem] = useState<Item>();
  const [fields, setFields] = useState(defaultSiteSettings);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const lock = useRef(false);
  const dirty = !!item && JSON.stringify(fields) !== JSON.stringify(item.settings);
  useEffect(() => { onDirtyChange(dirty || installationDirty); return () => onDirtyChange(false); }, [dirty, installationDirty, onDirtyChange]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/site-settings", { headers: { authorization: `Bearer ${token}` }, signal: controller.signal }).then(async response => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setItem(result.item); setFields(result.item.settings);
    }).catch(error => { if (!controller.signal.aborted) setMessage(error.message || "Nie udało się wczytać ustawień."); });
    return () => controller.abort();
  }, [token]);
  async function save(event: FormEvent) {
    event.preventDefault(); if (!item || lock.current) return;
    let settings;
    try { settings = parseSiteSettings(fields); } catch (error) { setMessage((error as Error).message); return; }
    lock.current = true; setBusy(true); onBusyChange(true); setMessage("");
    try {
      const response = await fetch("/api/admin/site-settings", { method: "PUT", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ settings, revision: item.revision }), signal: AbortSignal.timeout(15000) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setItem(result.item); setFields(result.item.settings); setMessage("Zapisano. Zmiany będą widoczne po odświeżeniu publicznej strony.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Nie potwierdzono zapisu. Wczytaj ustawienia ponownie."); }
    finally { lock.current = false; setBusy(false); onBusyChange(false); }
  }
  return <main className="admin-content account-settings"><div className="admin-heading"><div><p className="eyebrow">{t("Ustawienia witryny")}</p><h1>{t("Ustawienia witryny")}</h1><p>{t("Nazwa, języki, wygląd i integracje.")}</p></div></div>
    <InstallationSettingsAdmin token={token} onDirtyChange={setInstallationDirty} onBusyChange={onBusyChange}/>
    {message && <p role="status">{t(message)}</p>}
    <form className="user-create account-password" onSubmit={save} aria-busy={busy} aria-label={t("Ustawienia Google")}><fieldset disabled={!item || busy}><legend>{t("Google i statystyki")}</legend>
      <label htmlFor="google-verification">{t("Search Console — kod weryfikacyjny")}<input id="google-verification" value={fields.googleSiteVerification} maxLength={256} autoComplete="off" spellCheck={false} onChange={e => setFields({ ...fields, googleSiteVerification: e.target.value })} aria-describedby="google-verification-help" /></label>
      <p id="google-verification-help">{t("Dla usługi z prefiksem URL wybierz „Tag HTML” i skopiuj samą wartość content. Usługa domenowa wymaga osobnego rekordu DNS. Pozostaw kod po potwierdzeniu własności.")}</p>
      <label htmlFor="google-ga4">{t("Google Analytics 4 — identyfikator pomiaru")}<input id="google-ga4" placeholder={t("G-…")} maxLength={22} autoComplete="off" spellCheck={false} value={fields.ga4MeasurementId} onChange={e => setFields({ ...fields, ga4MeasurementId: e.target.value })} /></label>
      <p>{t("W GA4: Administracja → Strumienie danych → Twój strumień WWW → wyłącz „Pomiar zaawansowany” (Enhanced measurement), w tym historię przeglądarki i formularze. Strona steruje odsłonami publicznych podstron po zgodzie; GA4 rejestruje także podstawowe zdarzenia sesji. Nie wklejaj JavaScript ani tagów HTML.")}</p>
      <label className="site-settings-checkbox"><input type="checkbox" checked={fields.enhancedMeasurementDisabled} onChange={e => setFields({ ...fields, enhancedMeasurementDisabled: e.target.checked })} />  {t("Potwierdzam wyłączenie pomiaru zaawansowanego w GA4.")}</label>
      <label className="site-settings-checkbox"><input type="checkbox" checked={fields.analyticsEnabled} onChange={e => setFields({ ...fields, analyticsEnabled: e.target.checked })} />  {t("Włącz Analytics po zgodzie odwiedzającego.")}</label>
      <p>{t("Przed włączeniem uzupełnij politykę prywatności o Google Analytics, cel i okres przechowywania danych. Odmowa nie ogranicza działania strony.")}</p>
      <button type="submit" className="button button-primary" disabled={!dirty}>{busy ? t("Zapisywanie…") : t("Zapisz ustawienia")}</button>
    </fieldset></form></main>;
}
