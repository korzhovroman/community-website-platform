"use client";
import {useEditorialText} from "./editorial-ui-text";

import { CalendarClock, Check, ExternalLink, Plus, Save, Trash2, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { emptyAppointmentHost, type AppointmentHost } from "./appointment-model";

export function AppointmentAdmin({ token, onDirtyChange, onBusyChange }: { token: string; onDirtyChange?: (dirty: boolean) => void; onBusyChange?: (busy: boolean) => void }) {
  const t=useEditorialText();
  const [items, setItems] = useState<AppointmentHost[]>([]);
  const [activeId, setActiveId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState("");
  const active = items.find(item => item.id === activeId) ?? items[0];
  const enabled = useMemo(() => items.filter(item => item.active).length, [items]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch("/api/appointments/hosts?scope=editor", { headers: { authorization: `Bearer ${token}` } });
        const result = await response.json() as { items?: AppointmentHost[]; error?: string };
        if (!response.ok) throw new Error(result.error || "Nie udało się pobrać listy.");
        if (!cancelled) {
          const loaded = result.items ?? [];
          setItems(loaded);
          setActiveId(loaded[0]?.id ?? "");
        }
      } catch (error) {
        if (!cancelled) setNotice(error instanceof Error ? error.message : "Nie udało się pobrać listy.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => { cancelled = true; };
  }, [token]);

  const update = (change: Partial<AppointmentHost>) => {
    if (!active) return;
    setDirty(true);
    setItems(current => current.map(item => item.id === active.id ? { ...item, ...change } : item));
  };

  const create = () => {
    const item = emptyAppointmentHost();
    item.sortOrder = items.length;
    setItems(current => [...current, item]);
    setActiveId(item.id);
    setDirty(true);
  };

  const save = async () => {
    if (!active) return;
    setSaving(true); setNotice("");
    try {
      const response = await fetch("/api/appointments/hosts", {
        method: "PUT",
        headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify(active),
      });
      const result = await response.json() as { item?: AppointmentHost; error?: string };
      if (!response.ok || !result.item) throw new Error(result.error || "Nie udało się zapisać.");
      setItems(current => current.map(item => item.id === active.id ? result.item! : item));
      setDirty(false); setNotice("Ustawienia spotkań zostały zapisane.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nie udało się zapisać.");
    } finally {
      setSaving(false); window.setTimeout(() => setNotice(""), 4200);
    }
  };

  const remove = async () => {
    if (!active || !window.confirm(t("Usunąć osobę „{v0}” z listy spotkań?",{v0:active.displayName || "Bez nazwy"}))) return;
    setDeleting(true); setNotice("");
    try {
      const response = await fetch("/api/appointments/hosts", {
        method: "DELETE",
        headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: active.id }),
      });
      const result = await response.json() as { deleted?: boolean; error?: string };
      if (!response.ok || !result.deleted) throw new Error(result.error || "Nie udało się usunąć.");
      const remaining = items.filter(item => item.id !== active.id);
      setItems(remaining); setActiveId(remaining[0]?.id ?? ""); setDirty(false);
      setNotice("Osoba została usunięta z listy spotkań.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nie udało się usunąć.");
    } finally {
      setDeleting(false); window.setTimeout(() => setNotice(""), 4200);
    }
  };

  useEffect(() => { onDirtyChange?.(dirty); return () => onDirtyChange?.(false); }, [dirty, onDirtyChange]);
  useEffect(() => { onBusyChange?.(saving || deleting); return () => onBusyChange?.(false); }, [saving, deleting, onBusyChange]);
  return <main className="admin-content">
    <div className="admin-heading"><div><p className="eyebrow">{t("Spotkania indywidualne")}</p><h1>{t("Umów rozmowę")}</h1><p>{t("Zarządzaj prywatnymi stronami zapisów pastora i członków rady.")}</p></div><button className="button button-primary" onClick={create}><Plus />  {t("Dodaj osobę")}</button></div>
    <div className="admin-stats"><div><span>{t("Osoby")}</span><strong>{items.length}</strong><small>{t("W panelu")}</small></div><div><span>{t("Aktywne")}</span><strong>{enabled}</strong><small>{t("Widoczne po zalogowaniu")}</small></div><div><span>{t("Dostęp publiczny")}</span><strong>0</strong><small>{t("Lista jest chroniona sesją")}</small></div></div>
    <div className="editor-layout"><section className="content-list" aria-label={t("Lista osób przyjmujących zapisy")}>
      {loading && <p className="admin-empty">{t("Pobieranie listy…")}</p>}
      {!loading && !items.length && <div className="admin-empty"><UserRound /><strong>{t("Brak osób")}</strong><span>{t("Dodaj pastora lub członka rady.")}</span></div>}
      {items.map(item => <button key={item.id} className={`content-item ${item.id === active?.id ? "selected" : ""}`} onClick={() => { setActiveId(item.id); setDirty(false); }}><div className="content-item-copy"><span className="content-date">{item.roleLabel || t("Funkcja")}</span><h3>{item.displayName || t("Bez nazwy")}</h3><p>{item.active ? t("Zapisy aktywne") : t("Ukryte")}</p></div><span className={`appointment-state ${item.active ? "active" : ""}`}>{item.active ? t("Aktywne") : t("Ukryte")}</span></button>)}
    </section><section className="content-editor" aria-label={t("Ustawienia prywatnych spotkań")}>
      <div className="editor-header"><div><span className={`appointment-state ${active?.active ? "active" : ""}`}>{active?.active ? t("Aktywne") : t("Ukryte")}</span><span className={dirty ? "unsaved-label" : "saved-label"}>{dirty ? t("Niezapisane zmiany") : t("Wszystkie zmiany zapisane")}</span></div><div className="editor-header-actions"><button className="header-save" disabled={saving || !active} onClick={() => void save()}><Save /> {saving ? t("Zapisywanie…") : t("Zapisz")}</button></div></div>
      {active && <form onSubmit={event => { event.preventDefault(); void save(); }}>
        <label>{t("Imię i nazwisko")}<input value={active.displayName} onChange={event => update({ displayName: event.target.value })} placeholder={t("np. Jan Kowalski")} required /></label>
        <div className="field-row"><label>{t("Funkcja")}<input value={active.roleLabel} onChange={event => update({ roleLabel: event.target.value })} placeholder={t("Pastor / Członek rady")} required /></label><label>{t("Kolejność")}<input type="number" min="0" max="999" value={active.sortOrder} onChange={event => update({ sortOrder: Number(event.target.value) || 0 })} /></label></div>
        <label>{t("Krótki opis")}<textarea rows={4} value={active.description} onChange={event => update({ description: event.target.value })} placeholder={t("W jakich sprawach można umówić rozmowę?")} maxLength={500} /></label>
        <label>{t("Ukryty link zapisów w OpenCalendar")}<input type="url" value={active.bookingUrl} onChange={event => update({ bookingUrl: event.target.value })} placeholder="https://community.example.invalid/osoba/spotkanie" required /><small className="audience-hint">{t("W OpenCalendar ustaw typ spotkania jako ukryty. Link otrzyma wyłącznie zalogowany użytkownik.")}</small></label>
        <label className="appointment-active-toggle"><input type="checkbox" checked={active.active} onChange={event => update({ active: event.target.checked })} /><span><strong>{t("Włącz zapisy")}</strong><small>{t("Osoba pojawi się w zamkniętej strefie „Umów spotkanie”.")}</small></span></label>
        {active.bookingUrl && <a className="appointment-preview-link" href={active.bookingUrl} target="_blank" rel="noreferrer"><CalendarClock />  {t("Sprawdź stronę zapisów")} <ExternalLink /></a>}
        <div className="editor-actions"><button type="button" className="delete-button" disabled={saving || deleting} onClick={() => void remove()}><Trash2 /> {deleting ? t("Usuwanie…") : t("Usuń")}</button><button type="submit" className="button button-primary" disabled={saving || deleting}><Save /> {saving ? t("Zapisywanie…") : t("Zapisz")}</button></div>
      </form>}
      {notice && <output className="save-notice"><Check /> {t(notice)}</output>}
    </section></div>
  </main>;
}
