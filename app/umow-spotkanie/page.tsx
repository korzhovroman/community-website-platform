"use client";

import "./appointment.css";
import { ArrowRight, CalendarClock, LockKeyhole, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { AppointmentHost } from "../appointment-model";
import { Brand, PublicFooter, PublicHeader } from "../public-layout";
import { useLocale } from "../locale-provider";
import { isUiMessage } from "../i18n";

type AccessState = "loading" | "signed-out" | "signed-in";

export default function AppointmentPage() {
  const { t } = useLocale();
  const [access, setAccess] = useState<AccessState>("loading");
  const [items, setItems] = useState<AppointmentHost[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const response = await fetch("/api/appointments/hosts", { cache: "no-store" });
    if (response.status === 401) { setItems([]); setAccess("signed-out"); return; }
    const result = await response.json() as { items?: AppointmentHost[]; error?: string };
    if (!response.ok) throw new Error("Nie udało się pobrać dostępnych spotkań.");
    setItems(result.items ?? []); setAccess("signed-in");
  };

  useEffect(() => {
    let cancelled = false;
    const initialize = async () => {
      try {
        const response = await fetch("/api/appointments/hosts", { cache: "no-store" });
        if (cancelled) return;
        if (response.status === 401) { setItems([]); setAccess("signed-out"); return; }
        const result = await response.json() as { items?: AppointmentHost[]; error?: string };
        if (!response.ok) throw new Error("Nie udało się pobrać dostępnych spotkań.");
        setItems(result.items ?? []); setAccess("signed-in");
      } catch (reason) {
        if (!cancelled) { setError(reason instanceof Error && isUiMessage(reason.message) ? reason.message : "Nie udało się pobrać danych."); setAccess("signed-out"); }
      }
    };
    void initialize();
    return () => { cancelled = true; };
  }, []);

  const signIn = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!url || !key) throw new Error("Logowanie nie jest jeszcze skonfigurowane.");
      const authResponse = await fetch(`${url.replace(/\/$/, "")}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: key, "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const auth = await authResponse.json() as { access_token?: string; error_description?: string; msg?: string };
      if (!authResponse.ok || !auth.access_token) throw new Error("Nieprawidłowy e-mail lub hasło.");
      const sessionResponse = await fetch("/api/auth/member-session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: auth.access_token }),
      });
      if (!sessionResponse.ok) throw new Error("Nie udało się uruchomić sesji.");
      setPassword("");
      await load();
    } catch (reason) {
      setError(reason instanceof Error && isUiMessage(reason.message) ? reason.message : "Nie udało się zalogować.");
    } finally { setBusy(false); }
  };

  const signOut = async () => {
    await fetch("/api/auth/member-session", { method: "DELETE" });
    setItems([]); setAccess("signed-out");
  };

  return <div className="site-shell appointment-page-shell">
    <PublicHeader />
    <main className="appointment-page">
      {access === "loading" && <div className="appointment-loading"><CalendarClock /><p>{t("Sprawdzanie dostępu…")}</p></div>}
      {access === "signed-out" && <section className="appointment-login" aria-labelledby="appointment-login-title">
        <div className="appointment-login-intro"><p className="eyebrow">{t("Prywatna rozmowa")}</p><h1 id="appointment-login-title">{t("Umów spotkanie")}</h1><p>{t("Zaloguj się, aby wybrać osobę oraz zobaczyć wolne terminy. Ta sekcja nie jest dostępna publicznie.")}</p><div className="appointment-trust"><ShieldCheck /><span>{t("Dane spotkania widzą tylko osoba zapisana, prowadzący i administrator.")}</span></div></div>
        <form onSubmit={signIn}><Brand /><h2>{t("Logowanie")}</h2><p>{t("Użyj konta otrzymanego od zboru.")}</p><label>{t("E-mail")}<input type="email" value={email} onChange={event => { event.target.setCustomValidity(""); setEmail(event.target.value); }} onInvalid={event => event.currentTarget.setCustomValidity(t("Podaj poprawny adres e-mail."))} autoComplete="username" required /></label><label>{t("Hasło")}<input type="password" value={password} onChange={event => { event.target.setCustomValidity(""); setPassword(event.target.value); }} onInvalid={event => event.currentTarget.setCustomValidity(t("Podaj hasło."))} autoComplete="current-password" required /></label>{error && <output>{t(error)}</output>}<button className="button button-primary" disabled={busy}><LockKeyhole /> {busy ? t("Logowanie…") : t("Zaloguj się")}</button></form>
      </section>}
      {access === "signed-in" && <section className="appointment-directory" aria-labelledby="appointment-title">
        <header><div><p className="eyebrow">{t("Rozmowa i wsparcie")}</p><h1 id="appointment-title">{t("Z kim chcesz się spotkać?")}</h1><p>{t("Wybierz osobę, a następnie dogodny termin w jej prywatnym kalendarzu.")}</p></div><button className="appointment-signout" onClick={() => void signOut()}><LogOut />{t("Wyloguj się")}</button></header>
        {error && <p className="appointment-error">{t(error)}</p>}
        {!items.length ? <div className="appointment-empty"><CalendarClock /><h2>{t("Terminy są przygotowywane")}</h2><p>{t("Lista osób i dostępnych spotkań pojawi się tutaj po konfiguracji przez administratora.")}</p></div> : <div className="appointment-hosts">{items.map(item => <article key={item.id}><div className="appointment-avatar"><UserRound /></div><p>{t(item.roleLabel)}</p><h2>{item.displayName}</h2>{item.description && <span>{item.description}</span>}<a className="button button-primary" href={item.bookingUrl} target="_blank" rel="noreferrer">{t("Wybierz termin")} <ArrowRight /></a></article>)}</div>}
        <aside className="appointment-privacy"><ShieldCheck /><div><strong>{t("Spotkania pozostają prywatne")}</strong><span>{t("Nie są publikowane w kalendarzu wydarzeń ani na stronie głównej.")}</span></div></aside>
      </section>}
    </main>
    <PublicFooter />
  </div>;
}
