"use client";
import {useEditorialText} from "./editorial-ui-text";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AccountEmailSettings } from "./account-email-settings";
import { parsePasswordChange, PasswordValidationError, type PasswordChangeFields } from "./password-change-model";

type Props = { token: string; onPasswordChanged: (notice: string) => void; onDirtyChange: (dirty: boolean) => void; onBusyChange: (busy: boolean) => void };
const emptyFields: PasswordChangeFields = { currentPassword: "", newPassword: "", confirmPassword: "" };

export function AccountSettings({ token, onPasswordChanged, onDirtyChange, onBusyChange }: Props) {
  const t=useEditorialText();
  const [passwordDirty, setPasswordDirty] = useState(false);
  const [emailDirty, setEmailDirty] = useState(false);
  useEffect(() => { onDirtyChange(passwordDirty || emailDirty); }, [passwordDirty, emailDirty, onDirtyChange]);
  const [fields, setFields] = useState(emptyFields);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [invalidField, setInvalidField] = useState<keyof PasswordChangeFields>();
  const [unconfirmed, setUnconfirmed] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);
  const dirty = Object.values(fields).some(Boolean);
  useEffect(() => { setPasswordDirty(dirty); }, [dirty]);

  useEffect(() => {
    if (error && invalidField && !busy) (form.current?.elements.namedItem(invalidField) as HTMLInputElement | null)?.focus();
  }, [error, invalidField, busy]);

  async function returnToLogin() {
    if (submitting.current) return;
    submitting.current = true; setBusy(true); onBusyChange(true);
    try {
      const responses = await Promise.all([
        fetch("/api/auth/session", { method: "DELETE", headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(5000) }),
        fetch("/api/auth/member-session", { method: "DELETE", signal: AbortSignal.timeout(5000) }),
      ]);
      if (responses.some(response => !response.ok)) throw new Error();
      onPasswordChanged("Nie potwierdzono zmiany hasła. Spróbuj zalogować się nowym hasłem.");
    } catch { showError("Nie udało się zakończyć sesji. Sprawdź połączenie i spróbuj ponownie."); }
    finally { submitting.current = false; setBusy(false); onBusyChange(false); }
  }

  function showError(message: string, field?: keyof PasswordChangeFields) {
    setError(message); setInvalidField(field);
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitting.current) return;
    setError(""); setInvalidField(undefined); setUnconfirmed(false);
    let body;
    try { body = parsePasswordChange(fields); }
    catch (reason) {
      if (reason instanceof PasswordValidationError) showError(reason.message, reason.field);
      return;
    }
    submitting.current = true; setBusy(true); onBusyChange(true);
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const result = await response.json() as { changed?: boolean; sessionsRevoked?: boolean; error?: string; field?: keyof PasswordChangeFields; unconfirmed?: boolean };
      if (!response.ok || result.changed !== true) {
        setUnconfirmed(result.unconfirmed === true);
        showError(result.error || "Nie udało się zmienić hasła. Spróbuj ponownie później.", result.field);
        return;
      }
      setFields(emptyFields); setPasswordDirty(false);
      onPasswordChanged(result.sessionsRevoked
        ? "Hasło zostało zmienione. Zaloguj się ponownie nowym hasłem."
        : "Hasło zostało zmienione. Zaloguj się nowym hasłem. Nie udało się potwierdzić zakończenia pozostałych sesji.");
    } catch {
      setUnconfirmed(true);
      showError("Nie udało się potwierdzić zmiany hasła. Przed ponowieniem spróbuj zalogować się nowym hasłem.");
    } finally { submitting.current = false; setBusy(false); onBusyChange(false); }
  }
  const input = (name: keyof PasswordChangeFields, label: string, autoComplete: string) => <label htmlFor={`account-${name}`}>{t(label)}<input id={`account-${name}`} name={name} type="password" autoComplete={autoComplete} value={fields[name]} required minLength={name === "currentPassword" ? 1 : 12} maxLength={name === "currentPassword" ? 128 : 72} aria-invalid={invalidField === name || undefined} aria-describedby={invalidField === name ? "account-password-error" : "account-password-help"} onChange={event => { setFields(previous => ({ ...previous, [name]: event.target.value })); setInvalidField(undefined); }} /></label>;

  return <main className="admin-content account-settings"><div className="admin-heading"><div><p className="eyebrow">{t("Ustawienia konta")}</p><h1>{t("Moje konto")}</h1><p>{t("Zarządzaj hasłem do swojego konta redakcyjnego.")}</p></div></div>
    <form ref={form} className="user-create account-password" onSubmit={submit} aria-label={t("Zmień hasło")} aria-busy={busy}>
      <h2>{t("Zmień hasło")}</h2>
      <p id="account-password-help">{t("Nowe hasło: od 12 do 72 znaków, inne niż obecne. Po zmianie zalogujesz się ponownie. Zmiana nie wymaga potwierdzenia e-mailem.")}</p>
      {error && <p id="account-password-error" className="account-password-error" role="alert">{t(error)}</p>}
      <fieldset disabled={busy}>
        <legend className="sr-only">{t("Obecne i nowe hasło")}</legend>
        {input("currentPassword", t("Obecne hasło"), "current-password")}
        {input("newPassword", t("Nowe hasło"), "new-password")}
        {input("confirmPassword", t("Powtórz nowe hasło"), "new-password")}
        <button className="button button-primary" type="submit">{busy ? t("Zmienianie hasła…") : t("Zmień hasło")}</button>
        {unconfirmed && <button className="button button-secondary" type="button" onClick={() => void returnToLogin()}>{t("Przejdź do logowania")}</button>}
      </fieldset>
    </form>
    <AccountEmailSettings token={token} onDirtyChange={setEmailDirty} onBusyChange={onBusyChange}/>
  </main>;
}
