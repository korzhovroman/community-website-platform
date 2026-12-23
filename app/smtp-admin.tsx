"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale } from "./locale-provider";
import type { Smtp } from "./smtp/model";
import type { PublicSmtp } from "./smtp/server";
const initial: Smtp = { host: "", security: "starttls", port: 587, user: "", password: "", from: "website@example.invalid" };
export function SmtpAdmin({ token, onDirtyChange, onBusyChange, onSessionReset }: { token: string; onDirtyChange: (dirty: boolean) => void; onBusyChange: (busy: boolean) => void; onSessionReset: (notice: string) => void }) {
  const { t } = useLocale();
  const [settings, setSettings] = useState<PublicSmtp>();
  const [fields, setFields] = useState(initial), [savedFields, setSavedFields] = useState(initial);
  const [code, setCode] = useState(""), [message, setMessage] = useState(""), [busy, setBusy] = useState(false), [stale, setStale] = useState(false);
  const lock = useRef(false);
  const dirty = JSON.stringify(fields) !== JSON.stringify(savedFields);
  useEffect(() => { onDirtyChange(dirty); return () => onDirtyChange(false); }, [dirty, onDirtyChange]);
  function accept(value: PublicSmtp) {
    setSettings(value); const next = { ...(value.config ?? initial), password: "" };
    setFields(next); setSavedFields(next); setCode(""); setStale(false);
  }
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/smtp", { headers: { authorization: `Bearer ${token}` }, signal: controller.signal }).then(async response => {
      const result = await response.json(); if (!response.ok) throw Error(); if (!controller.signal.aborted) accept(result.settings);
    }).catch(() => { if (!controller.signal.aborted) setMessage("Nie można odczytać ustawień SMTP."); });
    return () => controller.abort();
  }, [token]);
  async function action(action: "save" | "test" | "verify" | "enable" | "disable") {
    if (!settings || lock.current || stale) return;
    lock.current = true; setBusy(true); onBusyChange(true); setMessage("");
    try {
      const response = await fetch("/api/smtp", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ action, revision: settings.revision, ...(action === "save" ? { smtp: fields } : {}), ...(action === "verify" ? { testId: settings.testId, code } : {}) }), signal: AbortSignal.timeout(20000) });
      const result = await response.json();
      if (!response.ok) { if (response.status === 409) setStale(true); throw Error(result.error || "Operacja SMTP nie powiodła się."); }
      accept(result.settings);
      if (result.reauthenticate) { onDirtyChange(false); onSessionReset(t("Drugi etap włączony. Zaloguj się ponownie, używając kodu.")); return; }
      setMessage(action === "test" ? "Kod wysłano na adres Twojego konta. Wpisz go w ciągu 5 minut." : action === "verify" ? "Dostarczenie kodu potwierdzone. Możesz włączyć drugi etap." : action === "disable" ? "Drugi etap wyłączony." : "Ustawienia zapisane.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Operacja SMTP nie powiodła się."); }
    finally { lock.current = false; setBusy(false); onBusyChange(false); }
  }
  async function reload() {
    if (lock.current || dirty && !window.confirm(t("Odrzucić niezapisane zmiany?"))) return;
    lock.current = true; setBusy(true); onBusyChange(true);
    try { const response = await fetch("/api/smtp", { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10000) }); const result = await response.json(); if (!response.ok) throw Error(); accept(result.settings); setMessage("Wczytano aktualne ustawienia."); }
    catch { setMessage("Nie można odczytać ustawień SMTP."); }
    finally { lock.current = false; setBusy(false); onBusyChange(false); }
  }
  function save(event: FormEvent) { event.preventDefault(); void action("save"); }
  return <main className="admin-content account-settings smtp-settings"><div className="admin-heading"><div><p className="eyebrow">{t("Ustawienia")}</p><h1>{t("Poczta i logowanie")}</h1><p>{t(settings?.localOnly ? "Tryb lokalny: wiadomości pozostają w lokalnym odbiorniku poczty." : "Skonfiguruj serwer poczty i potwierdź kod przed włączeniem drugiego etapu.")}</p></div></div>
    <p>{t("Drugi etap")}: <strong>{settings ? t(settings.enabled ? "włączony" : "wyłączony") : "—"}</strong></p><p>{t("Zapis zmiany SMTP wyłącza drugi etap i wymaga ponownego testu.")}</p>
    <form className="user-create account-password" onSubmit={save} aria-busy={busy}><fieldset disabled={busy || !settings || stale}><legend>{t("Ustawienia SMTP")}</legend>
      <label>{t("Zabezpieczenie połączenia")}<select value={fields.security} onChange={event => {const security=event.target.value as Smtp["security"];setFields({...fields,security,host:security==="local"?"127.0.0.1":fields.host,port:security==="local"?55885:security==="tls"?465:587});}}><option value="starttls">{t("STARTTLS (wymagany)")}</option><option value="tls">{t("TLS od początku")}</option><option value="local">{t("Lokalny odbiornik — bez TLS")}</option></select></label>
      <label>{t("Host SMTP")}<input value={fields.host} maxLength={253} required readOnly={fields.security==="local"} onChange={event => setFields({...fields,host:event.target.value})}/></label>
      <label>{t("Port SMTP")}<input type="number" required min={fields.security==="local"?1024:1} max={65535} value={fields.port} onChange={event => setFields({ ...fields, port: Number(event.target.value) })}/></label>
      <label>{t("Użytkownik SMTP")}<input autoComplete="off" maxLength={254} value={fields.user} onChange={event => setFields({ ...fields, user: event.target.value })}/></label>
      <label>{t("Hasło SMTP")}<input type="password" autoComplete="new-password" maxLength={512} value={fields.password} onChange={event => setFields({ ...fields, password: event.target.value })}/></label>
      <p>{t("Hasło nie jest odsyłane z serwera. Przy zapisie wpisz je ponownie, jeśli serwer go wymaga.")}</p>
      <label>{t("Adres nadawcy")}<input type="email" required maxLength={254} value={fields.from} onChange={event => setFields({ ...fields, from: event.target.value })}/></label>
      <p>{t(settings?.localOnly || fields.security==="local" ? "Tryb lokalny: tylko lokalny odbiornik i adresy @example.invalid." : "TLS jest wymagany. Certyfikat i nazwa serwera są sprawdzane. Podaj użytkownika i hasło lub pozostaw oba puste dla przekaźnika.")}</p><button className="button button-primary">{t("Zapisz SMTP")}</button>
    </fieldset></form>
    <section className="user-create account-password"><h2>{t("Sprawdź dostarczenie kodu")}</h2><p>{t("Test trafia wyłącznie na adres zalogowanego administratora. Maksymalnie 5 prób, kolejna wysyłka po minucie.")}</p><button type="button" className="button button-secondary" disabled={busy || dirty || stale || !settings?.config} onClick={() => void action("test")}>{t("Wyślij kod testowy")}</button>
      <form onSubmit={event => { event.preventDefault(); void action("verify"); }}><fieldset disabled={busy || dirty || stale || !settings?.testId}><label>{t("Kod testowy")}<input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" minLength={6} maxLength={10} value={code} onChange={event => setCode(event.target.value.replace(/\D/g, ""))} required/></label><button className="button button-secondary">{t("Potwierdź kod testowy")}</button></fieldset></form>
    </section>
    <div className="profile-actions"><button className="button button-primary" disabled={busy || dirty || stale || !settings?.verified || settings.enabled} onClick={() => void action("enable")}>{t("Włącz dwuetapowe logowanie")}</button>{settings?.enabled && <button className="button button-secondary" disabled={busy || dirty || stale} onClick={() => void action("disable")}>{t("Wyłącz dwuetapowe logowanie")}</button>}<button className="button button-secondary" disabled={busy} onClick={() => void reload()}>{t("Wczytaj aktualne ustawienia")}</button></div><p role="status">{t(message)}</p>
  </main>;
}
