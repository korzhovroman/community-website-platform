"use client";
import {useEditorialText} from "./editorial-ui-text";
import { useState, useRef, useEffect, type FormEvent } from "react";
import { parseEmailChange, type EmailChangeFields } from "./email-change-model";
const empty: EmailChangeFields = { currentPassword: "", email: "", confirmEmail: "" };
export function AccountEmailSettings({ token, onDirtyChange, onBusyChange }: { token: string; onDirtyChange: (dirty: boolean) => void; onBusyChange: (busy: boolean) => void }) {
  const t=useEditorialText();
  const [fields, setFields] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const sending = useRef(false);
  const dirty = Object.values(fields).some(Boolean);
  useEffect(() => { onDirtyChange(dirty); return () => onDirtyChange(false); }, [dirty, onDirtyChange]);
  async function submit(event: FormEvent) {
    event.preventDefault(); if (sending.current) return;
    setNotice(""); let body;
    try { body = parseEmailChange(fields); } catch (error) { setNotice(error instanceof Error ? error.message : t("Nieprawidłowy formularz.")); return; }
    sending.current = true; setBusy(true); onBusyChange(true);
    try {
      const response = await fetch("/api/auth/email", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw Error(result.error || "Nie udało się potwierdzić zmiany adresu e-mail.");
      setFields(empty);
      setNotice(result.changed ? t("Adres e-mail został zmieniony. Przy następnym logowaniu użyj nowego adresu.") : t("Potwierdź zmianę zgodnie z wiadomościami wysłanymi przez serwer kont. Do potwierdzenia używaj obecnego adresu. Wymaga skonfigurowanej poczty SMTP."));
    } catch (error) { setNotice(error instanceof Error ? error.message : "Nie udało się potwierdzić zmiany adresu e-mail."); }
    finally { sending.current = false; setBusy(false); onBusyChange(false); }
  }
  return <form className="user-create account-password" onSubmit={submit} aria-busy={busy}><h2>{t("Zmień adres e-mail")}</h2><p>{t("Email jest Twoim loginem. Zmiana może wymagać potwierdzenia pocztą SMTP zgodnie z ustawieniami Supabase Auth.")}</p><fieldset disabled={busy}>
    <label>{t("Obecne hasło")}<input type="password" autoComplete="current-password" required maxLength={128} value={fields.currentPassword} onChange={event => setFields({ ...fields, currentPassword: event.target.value })}/></label>
    <label>{t("Nowy adres e-mail")}<input type="email" autoComplete="email" required maxLength={254} value={fields.email} onChange={event => setFields({ ...fields, email: event.target.value })}/></label>
    <label>{t("Powtórz nowy adres e-mail")}<input type="email" autoComplete="off" required maxLength={254} value={fields.confirmEmail} onChange={event => setFields({ ...fields, confirmEmail: event.target.value })}/></label>
    <button className="button button-primary" type="submit">{busy ? t("Zapisywanie…") : t("Zmień adres e-mail")}</button></fieldset>{notice && <p role="status">{t(notice)}</p>}</form>;
}
