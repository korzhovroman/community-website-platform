"use client";
import {languageNames} from "./installation-model";
import {resolveContentCopy} from "./content-locale";
import { useEffect, useRef, useState } from "react";
import { Check, Heart } from "lucide-react";
import { translate,dateLocale,localeTag } from "./i18n";
import {  prayerIsCurrent, validPrayerDate, type PrayerLocale, type WeeklyPrayer } from "./weekly-prayer-model";
import { HomepageResponsiveImage } from "./homepage-responsive-image";
import { prayerBodyHtml } from "./weekly-prayer-content";
import { PARTICIPATION_KEY, parseParticipation } from "./prayer-participation";

const labels = {
  DE: { heading: "Gebet der Woche", pray: "Ich bete mit", praying: "Du betest mit", count: "Menschen beten gemeinsam", countOne: "Person betet mit", countFew: "Menschen beten gemeinsam", countError: "Zähler vorübergehend nicht verfügbar", privacy: "Der Zähler zeigt anonyme Markierungen aus Browsern. Eine Markierung pro Gebet und Browser. Erneut klicken, um sie zu entfernen.", loading: "Gebet wird geladen…", error: "Das Gebet der Woche ist vorübergehend nicht verfügbar.", retry: "Erneut versuchen", storage: "Die Markierung konnte nicht bestätigt werden. Prüfe Verbindung und Browserspeicher und versuche es erneut.", fallback: "Inhalt in der Standardsprache verfügbar" },
  ES: { heading: "Oración de la semana", pray: "Voy a orar", praying: "Estás orando", count: "personas oran juntas", countOne: "persona está orando", countFew: "personas oran juntas", countError: "Contador temporalmente no disponible", privacy: "El contador muestra marcas anónimas de navegadores. Una marca por oración en este navegador. Pulsa de nuevo para quitarla.", loading: "Cargando oración…", error: "La oración de la semana no está disponible temporalmente.", retry: "Volver a intentar", storage: "No se pudo confirmar la marca. Comprueba la conexión y el almacenamiento del navegador e inténtalo de nuevo.", fallback: "Contenido disponible en el idioma predeterminado" },
  PL: { heading: "Modlitwa tygodnia", pray: "Będę się modlić", praying: "Modlisz się", count: "osób modli się razem", countOne: "osoba modli się razem", countFew: "osoby modlą się razem", countError: "Licznik chwilowo niedostępny", privacy: "Licznik pokazuje anonimowe oznaczenia z przeglądarek. Jedno oznaczenie na modlitwę w tej przeglądarce. Ponowne kliknięcie je usuwa.", loading: "Wczytywanie modlitwy…", error: "Modlitwa tygodnia jest chwilowo niedostępna.", retry: "Spróbuj ponownie", storage: "Nie udało się potwierdzić oznaczenia. Sprawdź połączenie i dostęp do pamięci przeglądarki, następnie spróbuj ponownie.", fallback: "Treść dostępna w języku domyślnym" },
  UA: { heading: "Молитва тижня", pray: "Буду молитися", praying: "Ви молитеся", count: "людей моляться разом", countOne: "людина молиться разом", countFew: "люди моляться разом", countError: "Лічильник тимчасово недоступний", privacy: "Лічильник показує анонімні позначки з браузерів. Одна позначка на молитву в цьому браузері. Повторне натискання видаляє її.", loading: "Завантаження молитви…", error: "Молитва тижня тимчасово недоступна.", retry: "Спробувати ще раз", storage: "Не вдалося підтвердити позначку. Перевірте з’єднання та доступ до пам’яті браузера й повторіть спробу.", fallback: "Текст доступний основною мовою" },
  EN: { heading: "Prayer of the week", pray: "I will pray", praying: "You are praying", count: "people praying together", countOne: "person praying together", countFew: "people praying together", countError: "Count temporarily unavailable", privacy: "The count shows anonymous browser marks. One mark per prayer in this browser. Click again to remove it.", loading: "Loading prayer…", error: "The weekly prayer is temporarily unavailable.", retry: "Try again", storage: "Unable to confirm your mark. Check your connection and browser storage, then try again.", fallback: "Content available in the default language" },
};
function storedParticipation() { return parseParticipation(localStorage.getItem(PARTICIPATION_KEY)); }
export function WeeklyPrayerContent({ item, locale = "PL", showHeading = true }: { item: WeeklyPrayer; locale?: PrayerLocale; showHeading?: boolean }) {
  const {copy,locale:actual,fallback}=resolveContentCopy(item,locale);
  const format = (value: string) => validPrayerDate(value) ? new Intl.DateTimeFormat(dateLocale(locale)).format(new Date(value + "T12:00:00Z")) : "—";
  return <div className="prayer-content">
    <div className="prayer-title"><Heart aria-hidden="true"/>{showHeading && <p className="eyebrow">{labels[locale].heading}</p>}<h3>{copy.title}</h3></div>
    <div className={`prayer-content-layout${item.imageUrl ? ` prayer-content-with-image prayer-image-${item.imagePosition ?? "left"}` : ""}`}>
    {item.imageUrl && <a className="prayer-image-link" href={item.imageUrl} target="_blank" rel="noopener noreferrer" aria-label={`${item.imageAlt || copy.title} (${translate("otwórz w nowym oknie",locale)})`}><HomepageResponsiveImage src={item.imageUrl} alt={item.imageAlt || copy.title} width={640} height={640} sizes="(max-width: 700px) calc(100vw - 100px), 320px"/></a>}
    <div className="prayer-text" lang={localeTag(actual)}>{copy.body && <div className="prayer-body article-body" dangerouslySetInnerHTML={{ __html: prayerBodyHtml(copy.body, item.id) }}/>}{copy.bibleReference && <p className="prayer-reference">{copy.bibleReference}</p>}
    <p className="prayer-dates"><time dateTime={item.startsOn}>{format(item.startsOn)}</time> – <time dateTime={item.endsOn}>{format(item.endsOn)}</time></p>
    {fallback && <small lang={localeTag(locale)}>{translate("Język materiału",locale)}: {languageNames[actual]}</small>}
  </div></div></div>;
}
export function WeeklyPrayerCard({ locale = "PL", initialItem, initialCount = null, showHeading = true }: { locale?: PrayerLocale; initialItem?: WeeklyPrayer | null; initialCount?: number | null; showHeading?: boolean }) {
  const [item, setItem] = useState<WeeklyPrayer | null>(initialItem ?? null), [loading, setLoading] = useState(initialItem === undefined), [error, setError] = useState(false);
  const [marked, setMarked] = useState(false), [storageError, setStorageError] = useState(false), [retry, setRetry] = useState(0);
  const [count, setCount] = useState<number | null>(initialCount);
  const currentId = useRef(initialItem?.id ?? "");
  const pending = useRef(false);
  const mutationRevision = useRef(0);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let controller: AbortController | null = null, stopped = false;
    let failures = 0, nextAttempt = 0;
    const load = async () => {
      if (controller && !controller.signal.aborted) return;
      if (Date.now() < nextAttempt) return;
      controller?.abort(); controller = new AbortController();
      const signal = controller.signal;
      try {
        const revision = mutationRevision.current;
        const response = await fetch("/api/weekly-prayers", { cache: "no-store", signal });
        if (!response.ok) throw new Error("unavailable");
        const result = await response.json() as { item: WeeklyPrayer | null; count: number | null };
        if (signal.aborted || stopped) return;
        const active = result.item && prayerIsCurrent(result.item) ? result.item : null;
        if (!pending.current && revision === mutationRevision.current) setCount(active ? result.count : null);
        setItem(active); setLoading(false); setError(false); failures = 0; nextAttempt = 0;
        if (currentId.current !== (active?.id ?? "")) {
          currentId.current = active?.id ?? ""; setMarked(false); setStorageError(false);
        }
        try {
          const entry = storedParticipation()[currentId.current];
          if (entry && !pending.current) {
            const revision = mutationRevision.current;
            const state = await fetch("/api/weekly-prayers/participation", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: currentId.current, token: entry.token }), signal });
            if (!state.ok) throw new Error("unavailable");
            const result = await state.json() as { marked: boolean; count: number | null };
            if (!signal.aborted && !pending.current && revision === mutationRevision.current) { setMarked(result.marked); setCount(result.count); }
          }
        } catch { if (!signal.aborted) setStorageError(true); }
      } catch {
        if (!signal.aborted && !stopped) {
          failures++; nextAttempt = Date.now() + Math.min(60000, 1000 * 2 ** failures);
          setItem(previous => previous && prayerIsCurrent(previous) ? previous : null); setCount(null); setLoading(false); setError(true);
        }
      } finally { if (controller?.signal === signal) controller = null; }
    };
    const visible = () => { if (document.visibilityState === "visible") void load(); };
    const storage = (event: StorageEvent) => { if (event.key === PARTICIPATION_KEY || event.key === null) void load(); };
    if (initialItem === undefined || retry > 0) void load();
    else if (initialItem) {
      try {
        const entry = storedParticipation()[initialItem.id];
        if (entry) {
          controller = new AbortController();
          const signal = controller.signal, revision = mutationRevision.current;
          void fetch("/api/weekly-prayers/participation", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: initialItem.id, token: entry.token }), signal })
            .then(async response => { if (!response.ok) throw new Error("unavailable"); return response.json() as Promise<{ marked: boolean; count: number | null }>; })
            .then(result => { if (!stopped && !signal.aborted && !pending.current && revision === mutationRevision.current) { setMarked(result.marked); setCount(result.count); } })
            .catch(() => { if (!stopped && !signal.aborted) setStorageError(true); })
            .finally(() => { if (controller?.signal === signal) controller = null; });
        }
      } catch { queueMicrotask(() => { if (!stopped) setStorageError(true); }); }
    }
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(); }, 60000);
    document.addEventListener("visibilitychange", visible); window.addEventListener("storage", storage);
    return () => { stopped = true; controller?.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", visible); window.removeEventListener("storage", storage); };
  }, [retry, initialItem]);
  if (loading) return <div className="prayer-card" role="status" aria-busy="true">{labels[locale].loading}</div>;
  if (error && !item) return <div className="prayer-card"><p role="status">{labels[locale].error}</p><button onClick={() => { setLoading(true); setRetry(value => value + 1); }}>{labels[locale].retry}</button></div>;
  if (!item) return null;
  const toggle = async () => {
    if (pending.current) return;
    mutationRevision.current++;
    pending.current = true; setSaving(true);
    const next = !marked;
    try {
      const previous = storedParticipation();
      const entry = previous[item.id] ?? { token: Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, "0")).join(""), marked: false };
      // Persist the retry credential BEFORE writing to the server, never upload old local bookmarks.
      localStorage.setItem(PARTICIPATION_KEY, JSON.stringify(parseParticipation(JSON.stringify({ ...previous, [item.id]: entry }))));
      const response = await fetch("/api/weekly-prayers/participation", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id, token: entry.token, marked: next }), signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error("unavailable");
      const result = await response.json() as { marked: boolean; count: number | null };
      if (currentId.current === item.id) { setMarked(result.marked); setCount(result.count); }
      localStorage.setItem(PARTICIPATION_KEY, JSON.stringify({ ...storedParticipation(), [item.id]: { ...entry, marked: next } }));
      setStorageError(false);
    } catch { setStorageError(true); setCount(null); }
    finally { pending.current = false; setSaving(false); }
  };
  const plural = count === null ? "other" : new Intl.PluralRules(locale === "UA" ? "uk" : locale.toLowerCase()).select(count);
  const countLabel = plural === "one" ? labels[locale].countOne : plural === "few" ? labels[locale].countFew : labels[locale].count;
  return <aside className="prayer-card" aria-label={labels[locale].heading}>
    <div className="prayer-copy"><WeeklyPrayerContent item={item} locale={locale} showHeading={showHeading}/></div>
    <div className="prayer-action"><p className="prayer-count" role="status" aria-live="polite" aria-atomic="true">{count === null ? labels[locale].countError : <><strong>{count}</strong><span>{countLabel}</span></>}</p>
    <button disabled={saving} aria-busy={saving} className={marked ? "prayer-marked" : undefined} aria-pressed={marked} onClick={() => void toggle()}>{marked ? <Check size={17} aria-hidden="true"/> : <Heart size={17} aria-hidden="true"/>}{marked ? labels[locale].praying : labels[locale].pray}</button>
    <small className="prayer-participation-note">{labels[locale].privacy}</small>{storageError && <small className="prayer-participation-note" role="status">{labels[locale].storage}</small>}
    </div>
  </aside>;
}
