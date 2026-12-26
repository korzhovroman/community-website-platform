"use client";
import { useEditorialText } from "./editorial-ui-text";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Brand } from "./public-layout";
type Role = "administrator" | "author";
type LoginResult = { error?: string; accessToken?: string; refreshToken?: string; role?: Role; requiresEmailCode?: boolean; email?: string; retryAfter?: number };
export function AdminLogin({ onSuccess, onCancel, notice }: { notice?: string; onSuccess: (token: string, role: Role) => void; onCancel: () => void }) {
  const t = useEditorialText();
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [code, setCode] = useState("");
  const [recipient, setRecipient] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false), [wait, setWait] = useState(0);
  const codeInput = useRef<HTMLInputElement>(null), emailInput = useRef<HTMLInputElement>(null), retryAt = useRef(0);
  useEffect(() => { if (recipient) codeInput.current?.focus(); }, [recipient]);
  useEffect(() => { if (!wait) return; const timer = setTimeout(() => setWait(Math.max(0, Math.ceil((retryAt.current - Date.now()) / 1000))), 1000); return () => clearTimeout(timer); }, [wait]);
  async function send(action: "start" | "verify" | "resend") {
    setBusy(true); setError("");
    try {
      const body = action === "start" ? { action, email, password } : action === "verify" ? { action, code } : { action };
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(45000) });
      const result = await response.json() as LoginResult;
      if (!response.ok) throw new Error(result.error || "Nie udało się zalogować.");
      if (result.requiresEmailCode && result.email) { setRecipient(result.email); setPassword(""); setCode(""); retryAt.current = Date.now() + (result.retryAfter ?? 60) * 1000; setWait(result.retryAfter ?? 60); codeInput.current?.focus(); return; }
      if (!result.accessToken || !result.role) throw new Error(t("Nie udało się uruchomić sesji panelu."));
      sessionStorage.setItem("news_author_token", result.accessToken);
      if (result.refreshToken) sessionStorage.setItem("news_author_refresh_token", result.refreshToken);
      sessionStorage.setItem("editorial_role", result.role);
      onSuccess(result.accessToken, result.role);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Nie udało się zalogować."); }
    finally { setBusy(false); }
  }
  function submit(event: FormEvent) { event.preventDefault(); void send(recipient ? "verify" : "start"); }
  return <main className="login-screen"><button className="login-back" onClick={onCancel}>{t("← Wróć na stronę")}</button><form onSubmit={submit} aria-busy={busy}><Brand /><p className="eyebrow">{t("Panel zarządzania")}</p><h1>{recipient ? t("Potwierdź logowanie") : t("Logowanie")}</h1>{notice && <p className="account-login-notice" role="status">{t(notice)}</p>}
    {recipient ? <><p role="status">{t("Kod został wysłany na")} {recipient}{t(". Wpisz go w ciągu 5 minut.")}</p><label>{t("Kod z wiadomości e-mail")}<input ref={codeInput} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" minLength={6} maxLength={10} value={code} onChange={event => setCode(event.target.value.replace(/\D/g, ""))} required aria-describedby="email-code-help" /></label><small id="email-code-help">{t("Kod jest jednorazowy. Masz maksymalnie 5 prób. Sprawdź również folder spam.")}</small></> : <><p>{t("Zaloguj się kontem Administratora lub Autora.")}</p><label>{t("E-mail")}<input ref={emailInput} type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="username" maxLength={254}/></label><label>{t("Hasło")}<input type="password" value={password} onChange={event => setPassword(event.target.value)} required autoComplete="current-password" maxLength={128}/></label></>}
    {error && <output role="alert">{t(error)}</output>}<button className="button button-primary" disabled={busy}>{busy ? t("Proszę czekać…") : recipient ? t("Potwierdź kod") : t("Zaloguj się")}</button>
    {recipient && <><button type="button" className="button button-secondary" disabled={busy || wait > 0} onClick={() => void send("resend")}>{wait ? t("Wyślij ponownie za {v0} s", {v0:wait}) : t("Wyślij nowy kod")}</button><button type="button" className="button button-secondary" disabled={busy} onClick={() => { setRecipient(""); setCode(""); setError(""); requestAnimationFrame(() => emailInput.current?.focus()); }}>{t("Wróć do logowania")}</button></>}
  </form></main>;
}
