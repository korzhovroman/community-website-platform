"use client";
import {useEditorialText} from "./editorial-ui-text";
import { useEffect, useRef, useState } from "react";
import { bulkActions, bulkFields, bulkLimit, bulkSelection, type ContentKind, type ContentAction, type BulkResult } from "./content-bulk-model";
const labels: Record<ContentAction, string> = { publish: "Opublikuj", draft: "Przenieś do szkiców", archive: "Archiwizuj", delete: "Usuń wpisy", update: "Zmień wspólne pole" };
const optionLabel = (value: string) => ({ true: "Tak", false: "Nie", publiczne: "Publiczne", zalogowani: "Zalogowani", członkowie: "Członkowie" }[value] ?? value);
export function useContentBulk<T extends { id: string }>({ kind, items, visible, token, blocked, dirty = false, title, onResult, onBusyChange }: { kind: ContentKind; items: T[]; visible: T[]; token: string; blocked: boolean; dirty?: boolean; title: (item: T) => string; onResult: (result: BulkResult<T>) => void; onBusyChange?: (busy: boolean) => void }) {
  const t=useEditorialText();
  const [selection, setSelection] = useState<Set<string>>(new Set()), [busy, setBusy] = useState(false), [action, setAction] = useState<ContentAction>("archive");
  const [fieldKey, setFieldKey] = useState(bulkFields[kind][0]?.key ?? ""), [value, setValue] = useState(bulkFields[kind][0]?.options?.[0] ?? ""), [notice, setNotice] = useState(""), [error, setError] = useState("");
  const inFlight = useRef(false);
  const selected = new Set(items.filter(item => selection.has(item.id)).map(item => item.id));
  const all = visible.length > 0 && visible.every(item => selected.has(item.id));
  const hidden = [...selected].filter(id => !visible.some(item => item.id === id)).length;
  const field = bulkFields[kind].find(field => field.key === fieldKey);
  useEffect(() => {
    if (!busy) return;
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", guard); return () => window.removeEventListener("beforeunload", guard);
  }, [busy]);
  const run = async () => {
    if (inFlight.current || blocked || dirty || !selected.size || selected.size > bulkLimit) return;
    const actionLabel = t(action === "publish" && kind === "news" ? "Opublikuj teraz (zastąpi daty publikacji i ukrycia)" : action === "publish" && kind === "weekly-prayers" ? "Opublikuj w wybranych okresach (bez zmiany dat)" : labels[action]);
    const scheduleNote = kind === "news" && action === "draft" ? "\n"+t("Daty publikacji i ukrycia zostaną wyczyszczone, aby wpis pozostał szkicem.") : "";
    const names = items.filter(item => selected.has(item.id)).slice(0, 5).map(title).join("\n");
    if (!window.confirm(t("{v0}: {v1} wpisów{v2}?\n{v3}{v4}{v5}{v6}",{v0:actionLabel,v1:selected.size,v2:hidden ? t(" (w tym {v0} poza filtrem)",{v0:hidden}) : "",v3:names,v4:selected.size > 5 ? "\n…" : "",v5:scheduleNote,v6:action === "delete" ? "\n\n"+t("Usunięcia nie można cofnąć z panelu. Powiązane pliki i statystyki również mogą zostać usunięte.") : action === "update" ? `\n${t(field?.label)}: ${field?.options ? t(optionLabel(value)) : value || t("(puste)")}` : ""}))) return;
    inFlight.current = true; setBusy(true); onBusyChange?.(true); setNotice(""); setError("");
    try {
      const response = await fetch("/api/editorial/bulk", { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ kind, action, ids: [...selected], ...(action === "update" ? { changes: { [fieldKey]: fieldKey === "featured" ? value === "true" : value } } : {}) }) });
      const result = await response.json() as BulkResult<T> & { error?: string };
      if (!response.ok) throw new Error(result.error || "Nie udało się wykonać operacji.");
      if (!Array.isArray(result.items) || !Array.isArray(result.deletedIds) || !Array.isArray(result.failures) || !Array.isArray(result.warnings)) throw new Error("Nieprawidłowa odpowiedź. Odśwież listę i sprawdź wynik operacji.");
      onResult(result);
      const succeeded = new Set([...result.deletedIds, ...result.items.map(item => item.id)]);
      setSelection(previous => new Set([...previous].filter(id => !succeeded.has(id))));
      setNotice(t("Przetworzono: {v0} z {v1}. Błędy: {v2}.{v3}",{v0:succeeded.size,v1:selected.size,v2:result.failures.length,v3:result.failures.length?" "+t("Nieudane wpisy pozostają zaznaczone."):""}));
      setError([...result.failures, ...result.warnings].map(failure => `${items.find(item => item.id === failure.id) ? title(items.find(item => item.id === failure.id)!) : failure.id}: ${t(failure.error)}`).join("\n"));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Przerwano połączenie. Odśwież listę i sprawdź wynik przed ponowieniem."); }
    finally { inFlight.current = false; setBusy(false); onBusyChange?.(false); }
  };
  const checkbox = (item: T) => <label className="content-select-checkbox"><input type="checkbox" checked={selected.has(item.id)} disabled={blocked || busy} aria-label={t("Wybierz: {v0}",{v0:title(item)})} onChange={() => setSelection(previous => { const next = new Set(previous); if (next.has(item.id)) next.delete(item.id); else next.add(item.id); return next; })}/></label>;
  const toolbar = <section className={`content-bulk${!selected.size && !notice && !error && !dirty ? " content-bulk-idle" : ""}`} aria-label={t("Działania masowe")}>
    <label className="content-select-visible"><input type="checkbox" checked={all} disabled={blocked || busy || !visible.length} onChange={() => setSelection(bulkSelection(selected, visible.map(item => item.id)))}/>  {t("Wybierz widoczne wpisy")}</label>
    <span aria-live="polite">{t("Wybrano:")} {selected.size}{hidden ? t(" · Poza filtrem: {v0}",{v0:hidden}) : ""}{selected.size > bulkLimit ? t(" · Maksymalnie 100 na operację") : ""}</span>
    {selected.size > 0 && <><button type="button" className="content-clear-selection" disabled={busy || blocked} onClick={() => setSelection(new Set())}>{t("Wyczyść wybór")}</button><label>{t("Działanie masowe")}<select aria-label={t("Działanie masowe")} value={action} disabled={busy || blocked} onChange={event => setAction(event.target.value as ContentAction)}>{bulkActions.filter(key => key !== "update" || bulkFields[kind].length > 0).map(key => <option key={key} value={key}>{key === "publish" && kind === "news" ? t("Opublikuj teraz") : key === "publish" && kind === "weekly-prayers" ? t("Opublikuj według dat") : t(labels[key])}</option>)}</select></label>
      {action === "update" && <><label>{t("Wspólne pole")}<select aria-label={t("Wspólne pole")} value={fieldKey} disabled={busy || blocked} onChange={event => { setFieldKey(event.target.value); setValue(bulkFields[kind].find(field => field.key === event.target.value)?.options?.[0] ?? ""); }}>{bulkFields[kind].map(field => <option key={field.key} value={field.key}>{t(field.label)}</option>)}</select></label><label>{t("Nowa wartość")}{field?.options ? <select aria-label={t("Nowa wartość")} value={value} disabled={busy || blocked} onChange={event => setValue(event.target.value)}>{field.options.map(option => <option value={option} key={option}>{t(optionLabel(option))}</option>)}</select> : <input aria-label={t("Nowa wartość")} value={value} maxLength={field?.max} disabled={busy || blocked} onChange={event => setValue(event.target.value)}/>}</label></>}
      <button type="button" className={`button ${action === "delete" ? "user-delete-button" : "button-primary"}`} disabled={busy || blocked || dirty || selected.size > bulkLimit} onClick={() => void run()}>{busy ? t("Przetwarzanie…") : t("Zastosuj do wybranych")}</button></>}
    {dirty && <p className="content-bulk-help">{t("Zapisz lub odrzuć zmiany w edytorze przed działaniem masowym.")}</p>}
    {notice && <p className="content-bulk-notice" role="status">{t(notice)}</p>}{error && <p className="content-bulk-error" role="alert">{t(error)}</p>}
  </section>;
  return { toolbar, checkbox, busy };
}
