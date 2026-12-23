"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "./locale-provider";
import { analyticsPath } from "./site-settings-model";
import { stopAnalytics, trackPage } from "./analytics-runtime";
import "./google-analytics.css";
const memory = new Map<string, string>();
const subscribe = (listener: () => void) => { window.addEventListener("storage", listener); window.addEventListener("church-consent", listener); return () => { window.removeEventListener("storage", listener); window.removeEventListener("church-consent", listener); }; };
const serverSnapshot = () => "pending";
const copy = {
  DE: ["Besucherstatistik", "Stimmst du Google Analytics zu? Statistiken sind optional. Du kannst deine Entscheidung jederzeit ändern.", "Akzeptieren", "Ablehnen", "Statistikeinstellungen", "Schließen", "Datenschutz"],
  ES: ["Estadísticas de visitas", "¿Aceptas Google Analytics? Las estadísticas son opcionales. Puedes cambiar tu decisión en cualquier momento.", "Aceptar", "Rechazar", "Configuración de estadísticas", "Cerrar", "Privacidad"],
  PL: ["Statystyki odwiedzin", "Czy zgadzasz się na Google Analytics? Statystyki są opcjonalne. Możesz zmienić decyzję w dowolnej chwili.", "Akceptuję", "Odrzucam", "Ustawienia statystyk", "Zamknij", "Polityka prywatności"],
  UA: ["Статистика відвідувань", "Чи погоджуєтеся ви на Google Analytics? Статистика необов’язкова. Рішення можна змінити будь-коли.", "Погоджуюсь", "Відмовляюся", "Налаштування статистики", "Закрити", "Політика конфіденційності"],
  EN: ["Visitor statistics", "Do you agree to Google Analytics? Statistics are optional. You can change your choice at any time.", "Accept", "Reject", "Statistics settings", "Close", "Privacy policy"],
};
export function GoogleAnalytics({ measurementId: id }: { measurementId: string }) {
  const pathname = usePathname() || "/";
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const key = `church-analytics:${id}`;
  const choice = useSyncExternalStore(subscribe, () => {
    let raw = memory.get(key) || "";
    try { raw = localStorage.getItem(key) || ""; } catch { /* consent still works in memory */ }
    try { const value = JSON.parse(raw); return value.until > Date.now() && ["accepted", "rejected"].includes(value.choice) ? value.choice : ""; } catch { return ""; }
  }, serverSnapshot);
  const path = analyticsPath(pathname);
  useEffect(() => {
    if (choice === "pending") return;
    if (choice === "accepted" && path) trackPage(id, path);
    else stopAnalytics(id);
    return () => { (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = true; };
  }, [choice, id, path]);
  function choose(value: string) {
    const raw = JSON.stringify({ choice: value, until: Date.now() + 180 * 86400000 });
    memory.set(key, raw); try { localStorage.setItem(key, raw); } catch { /* memory fallback */ }
    if (value === "rejected") stopAnalytics(id);
    close(); window.dispatchEvent(new Event("church-consent"));
    if (value === "rejected" && document.getElementById("church-ga4")) location.reload();
  }
  function close() {
    setOpen(false);
    if (settingsButton.current?.offsetWidth) settingsButton.current.focus({ preventScroll: true });
  }
  if (!path || choice === "pending") return null;
  const t = copy[locale];
  return <>
    <div className="analytics-settings-inline"><button ref={settingsButton} type="button" aria-expanded={open} aria-controls={open ? "analytics-consent-panel" : undefined} onClick={() => setOpen(value => !value)}>{t[4]}</button></div>
    <aside className={`analytics-consent${open ? " analytics-consent-open" : ""}`} aria-label={t[0]} onKeyDown={event => { if (open && event.key === "Escape") close(); }} style={{ position: "fixed", bottom: 12, left: 12, right: 12, zIndex: 80, pointerEvents: "none" }}>
      {(!choice || open) ? <section id="analytics-consent-panel" className="analytics-consent-panel" aria-label={t[0]} style={{ background: "#fff", color: "#182b2a", padding: 20, maxWidth: 560, boxShadow: "0 4px 28px #0003", borderRadius: 12, pointerEvents: "auto" }}><strong>{t[0]}</strong><p>{t[1]}</p><p><a href={`/${locale === "UA" ? "uk" : locale.toLowerCase()}/polityka-prywatnosci`}>{t[6]}</a></p><div className="analytics-consent-actions" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}><button className="button button-secondary" onClick={() => choose("accepted")}>{t[2]}</button><button className="button button-secondary" onClick={() => choose("rejected")}>{t[3]}</button>{(choice || open) && <button className="button button-secondary" onClick={close}>{t[5]}</button>}</div></section> : <button className="button button-secondary" style={{ pointerEvents: "auto", fontSize: 12 }} onClick={() => setOpen(true)}>{t[4]}</button>}
    </aside>
  </>;
}
