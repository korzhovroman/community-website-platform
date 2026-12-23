"use client";
import {useLocale} from "./locale-provider";
import {localeTag} from "./i18n";

import {useEditorialText} from "./editorial-ui-text";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Plus, RefreshCw, Save, ShieldCheck, Trash2, Users } from "lucide-react";

type Role = "administrator" | "author" | "user";
type User = { id: string; name: string; email: string; role: Role; disabled: boolean; self: boolean; createdAt: string; lastSignInAt: string };
const labels: Record<Role, string> = { administrator: "Administrator", author: "Author", user: "Użytkownik" };
const descriptions: Record<Role, string> = {
  administrator: "Pełny dostęp do panelu, użytkowników i spotkań prywatnych.",
  author: "Tworzenie, edycja i publikacja aktualności, wydarzeń i kazań.",
  user: "Konto do logowania na stronie. Bez dostępu do panelu zarządzania.",
};
function RoleSelect({ value, onChange, disabled = false }: { value: Role; onChange: (role: Role) => void; disabled?: boolean }) {
  const t=useEditorialText();
  return <select value={value} onChange={e => onChange(e.target.value as Role)} disabled={disabled}>{Object.entries(labels).map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}</select>;
}
function UserRow({ user, busy, selected, onSelect, onSave, onDelete, onDirtyChange }: { onDirtyChange: (id: string, dirty: boolean) => void; user: User; busy: boolean; selected: boolean; onSelect: () => void; onSave: (user: User) => Promise<void>; onDelete: () => void }) {
  const t=useEditorialText();
  const {locale:adminLocale}=useLocale();
  const [role, setRole] = useState(user.role);
  const [disabled, setDisabled] = useState(user.disabled);
  const changed = role !== user.role || disabled !== user.disabled;
  useEffect(() => { onDirtyChange(user.id, changed); return () => onDirtyChange(user.id, false); }, [user.id, changed, onDirtyChange]);
  return <article className="user-row">
    <div className="user-select-identity"><label className="user-checkbox"><input type="checkbox" checked={selected} onChange={onSelect} disabled={user.self || busy} aria-label={t("Wybierz {v0}",{v0:user.email})} /></label><div className="user-identity"><strong>{user.name || user.email}{user.self && <small>{t("Twoje konto")}</small>}</strong><span>{user.email}</span><small>{user.disabled ? t("Dostęp zablokowany") : t("Konto aktywne")}{user.lastSignInAt ? t(" · Ostatnie logowanie: {v0}",{v0:new Intl.DateTimeFormat(localeTag(adminLocale), { dateStyle: "short" }).format(new Date(user.lastSignInAt))}) : t(" · Jeszcze bez logowania")}</small></div></div>
    <div className="user-controls"><label>{t("Uprawnienia")}<RoleSelect value={role} onChange={setRole} disabled={user.self || busy} /></label><label className="user-block"><input type="checkbox" checked={disabled} disabled={user.self || busy} onChange={e => setDisabled(e.target.checked)} />  {t("Zablokuj dostęp")}</label><button className="button button-secondary" disabled={!changed || user.self || busy} onClick={() => { if (role === "administrator" && user.role !== role && !window.confirm(t("Nadać pełne prawa administratora: {v0}?",{v0:user.email}))) return; void onSave({ ...user, role, disabled }); }}><Save size={16} />  {t("Zapisz")}</button><button className="button user-delete-button" disabled={user.self || busy} onClick={onDelete} aria-label={t("Usuń konto {v0}",{v0:user.email})}><Trash2 size={16} />  {t("Usuń")}</button></div>
  </article>;
}
export function UserAdmin({ token, onDirtyChange, onBusyChange }: { token: string; onDirtyChange?: (dirty: boolean) => void; onBusyChange?: (busy: boolean) => void }) {
  const t=useEditorialText();
  const [dirtyRows, setDirtyRows] = useState<Set<string>>(new Set());
  const rowDirty = useCallback((id: string, dirty: boolean) => setDirtyRows(previous => {
    if (previous.has(id) === dirty) return previous;
    const next = new Set(previous); if (dirty) next.add(id); else next.delete(id); return next;
  }), []);
  const [items, setItems] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("author");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState("block");
  const dirty = dirtyRows.size > 0 || creating && !!(name || email || password || role !== "author");
  useEffect(() => { onDirtyChange?.(dirty); return () => onDirtyChange?.(false); }, [dirty, onDirtyChange]);
  useEffect(() => { onBusyChange?.(busy); return () => onBusyChange?.(false); }, [busy, onBusyChange]);
  const load = useCallback(async (nextPage = 1) => {
    try {
      const response = await fetch(`/api/admin/users?page=${nextPage}`, { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
      const result = await response.json() as { items: User[]; hasMore: boolean; error?: string };
      if (!response.ok) throw new Error(result.error || "Nie udało się pobrać kont.");
      setError("");
      if (nextPage === 1) setSelected(new Set());
      setItems(previous => nextPage === 1 ? result.items : [...previous, ...result.items]); setPage(nextPage); setHasMore(result.hasMore);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Błąd połączenia."); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/admin/users?page=1", { headers: { authorization: `Bearer ${token}` }, cache: "no-store", signal: controller.signal })
      .then(async response => {
        const result = await response.json() as { items: User[]; hasMore: boolean; error?: string };
        if (!response.ok) throw new Error(result.error || "Nie udało się pobrać kont.");
        if (!controller.signal.aborted) { setItems(result.items); setHasMore(result.hasMore); setPage(1); setLoading(false); }
      }).catch(reason => { if (!controller.signal.aborted) { setError(reason instanceof Error ? reason.message : "Błąd połączenia."); setLoading(false); } });
    return () => controller.abort();
  }, [token]);
  const create = async (event: FormEvent) => {
    event.preventDefault();
    if (role === "administrator" && !window.confirm(t("Nowa osoba otrzyma pełne prawa administratora. Kontynuować?"))) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/users", { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ name, email, password, role }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Nie udało się utworzyć konta.");
      setPassword(""); setName(""); setEmail(""); setCreating(false);
      setNotice("Konto utworzone. Przekaż tej osobie dane logowania bezpiecznym kanałem. Wiadomość e-mail nie została wysłana."); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Błąd połączenia."); }
    finally { setBusy(false); }
  };
  const save = async (user: User) => {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/users", { method: "PATCH", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ id: user.id, role: user.role, disabled: user.disabled }) });
      const result = await response.json() as { item: User; error?: string };
      if (!response.ok) throw new Error(result.error || "Nie udało się zapisać.");
      setItems(previous => previous.map(item => item.id === user.id ? result.item : item)); setNotice("Uprawnienia zapisane. Zmiana obowiązuje od następnego żądania do serwera.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Błąd połączenia."); }
    finally { setBusy(false); }
  };
  const filtered = items.filter(user => `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase()));
  const selectable = filtered.filter(user => !user.self);
  const allSelected = selectable.length > 0 && selectable.every(user => selected.has(user.id));
  const toggle = (id: string) => setSelected(previous => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const batch = async (action: string, ids: string[]) => {
    if (!ids.length || ids.length > 100 || busy) return;
    const deleting = action === "delete";
    const selectedUsers = items.filter(user => ids.includes(user.id));
    if (deleting && !window.confirm(t("Trwale usunąć konta ({v0})?\n{v1}{v2}\n\nTej operacji nie można cofnąć. Publikacje tych osób pozostaną na stronie.",{v0:ids.length,v1:selectedUsers.slice(0, 5).map(user => user.email).join("\n"),v2:ids.length > 5 ? "\n…" : ""}))) return;
    if (!deleting && !window.confirm(t("Zastosować zmianę dla {v0} kont?\n{v1}{v2}",{v0:ids.length,v1:action === "block" ? t("Zablokuj dostęp") : action === "unblock" ? t("Odblokuj dostęp") : t("Nowa rola: {v0}",{v0:t(labels[action.replace("role:", "") as Role])}),v2:action === "role:administrator" ? "\n"+t("Wybrane osoby otrzymają pełny dostęp administracyjny.") : ""}))) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const change = action.startsWith("role:") ? { role: action.slice(5) } : { disabled: action === "block" };
      const response = await fetch("/api/admin/users", { method: deleting ? "DELETE" : "PATCH", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ ids, ...(!deleting ? change : {}) }) });
      const result = await response.json() as { items: User[]; deletedIds: string[]; failures: { id: string; error: string }[]; error?: string };
      if (!response.ok) throw new Error(result.error || "Nie udało się wykonać operacji.");
      setItems(previous => previous.filter(user => !result.deletedIds.includes(user.id)).map(user => result.items.find(updated => updated.id === user.id) ?? user));
      const succeeded = [...result.deletedIds, ...result.items.map(user => user.id)];
      setSelected(previous => new Set([...previous].filter(id => !succeeded.includes(id))));
      setNotice(`${deleting ? "Usunięto kont" : "Zmieniono kont"}: ${succeeded.length} z ${ids.length}.${deleting && succeeded.length ? " Usuniętych kont nie można przywrócić z panelu. Publikacje pozostały na stronie." : ""}`);
      // Deletions shift pagination offsets. Refill the pages already loaded so
      // "Pokaż kolejne" cannot silently skip accounts after a bulk deletion.
      if (deleting && result.deletedIds.length && hasMore) {
        const refreshed: User[] = [];
        let nextHasMore = false;
        let lastPage = 1;
        for (let currentPage = 1; currentPage <= page; currentPage++) {
          const listResponse = await fetch(`/api/admin/users?page=${currentPage}`, { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
          if (!listResponse.ok) throw new Error("Konta usunięto. Odśwież listę przed kolejną operacją.");
          const list = await listResponse.json() as { items: User[]; hasMore: boolean };
          refreshed.push(...list.items); nextHasMore = list.hasMore; lastPage = currentPage;
          if (!list.hasMore) break;
        }
        setItems(refreshed); setPage(lastPage); setHasMore(nextHasMore);
      }
      if (result.failures.length) setError(result.failures.map(failure => `${items.find(user => user.id === failure.id)?.email ?? failure.id}: ${t(failure.error)}`).join("\n"));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Błąd połączenia. Odśwież listę, aby sprawdzić wynik."); }
    finally { setBusy(false); }
  };
  return <main className="admin-content"><div className="admin-heading"><div><p className="eyebrow">{t("Administrator")}</p><h1>{t("Użytkownicy")}</h1><p>{t("Twórz konta i decyduj, kto ma dostęp do zarządzania stroną.")}</p></div><button className="button button-primary" onClick={() => setCreating(true)}><Plus />  {t("Nowy użytkownik")}</button></div>
    <div className="user-role-guide">{Object.entries(descriptions).map(([key, text]) => <div key={key}><ShieldCheck size={20} /><strong>{t(labels[key as Role])}</strong><p>{t(text)}</p></div>)}</div>
    {notice && <p className="user-notice" role="status">{t(notice)}</p>}{error && <p className="user-error" role="alert">{t(error)}</p>}
    {creating && <form className="user-create" onSubmit={create}><h2>{t("Nowe konto")}</h2><div className="field-row"><label>{t("Imię i nazwisko")}<input value={name} onChange={e => setName(e.target.value)} maxLength={100} autoComplete="off" /></label><label>{t("E-mail")}<input type="email" value={email} onChange={e => setEmail(e.target.value)} maxLength={254} required autoComplete="off" /></label></div><div className="field-row"><label>{t("Hasło")}<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={12} maxLength={128} required autoComplete="new-password" /><small>{t("Minimum 12 znaków. Przekaż hasło użytkownikowi osobiście.")}</small></label><label>{t("Rola")}<RoleSelect value={role} onChange={setRole} /><small>{t(descriptions[role])}</small></label></div><p>{t("Powiadomienia e-mail zostaną uruchomione później. Konto będzie aktywne od razu.")}</p><div className="user-create-actions"><button type="button" className="button button-secondary" disabled={busy} onClick={() => { setCreating(false); setPassword(""); }}>{t("Anuluj")}</button><button className="button button-primary" disabled={busy}>{busy ? t("Tworzenie…") : t("Utwórz konto")}</button></div></form>}
    <section className="user-list" aria-label={t("Lista użytkowników")}><div className="user-toolbar"><label>{t("Szukaj w pobranych kontach")}<input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={t("Imię lub e-mail")} /></label><button className="button button-secondary" disabled={loading || busy} onClick={() => void load()}><RefreshCw size={16} />  {t("Odśwież")}</button></div>
      <div className="user-bulk"><label className="user-checkbox"><input type="checkbox" checked={allSelected} disabled={busy || !selectable.length} onChange={() => setSelected(previous => { const next = new Set(previous); for (const user of selectable) { if (allSelected) next.delete(user.id); else next.add(user.id); } return next; })} />  {t("Wybierz widoczne konta")}</label><span aria-live="polite">{t("Wybrano:")} {selected.size}{selected.size > 100 ? t(" · Maksymalnie 100 na operację") : ""}</span>{selected.size > 0 && <><button type="button" disabled={busy} onClick={() => setSelected(new Set())}>{t("Wyczyść wybór")}</button><label>{t("Działanie masowe")}<select value={bulkAction} disabled={busy} onChange={event => setBulkAction(event.target.value)}><option value="block">{t("Zablokuj dostęp")}</option><option value="unblock">{t("Odblokuj dostęp")}</option><option value="role:author">{t("Nadaj rolę Author")}</option><option value="role:user">{t("Nadaj rolę Użytkownik")}</option><option value="role:administrator">{t("Nadaj rolę Administrator")}</option><option value="delete">{t("Usuń konta")}</option></select></label><button className={`button ${bulkAction === "delete" ? "user-delete-button" : "button-primary"}`} disabled={busy || selected.size > 100} onClick={() => void batch(bulkAction, [...selected])}>{busy ? t("Przetwarzanie…") : t("Zastosuj do wybranych")}</button></>}</div>
      {loading && !items.length ? <p role="status">{t("Pobieranie użytkowników…")}</p> : filtered.length ? filtered.map(user => <UserRow onDirtyChange={rowDirty} key={`${user.id}:${user.role}:${user.disabled}`} user={user} busy={busy} selected={selected.has(user.id)} onSelect={() => toggle(user.id)} onSave={save} onDelete={() => void batch("delete", [user.id])} />) : <p className="user-empty"><Users />  {t("Brak kont do wyświetlenia.")}</p>}{hasMore && <button className="button button-secondary" disabled={loading || busy} onClick={() => void load(page + 1)}>{t("Pokaż kolejne konta")}</button>}</section>
  </main>;
}
