"use client";
import "./sermon-public.css";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "./localized-link";
import { ArrowRight, ChevronDown, Download, Pause, Play, RotateCcw } from "lucide-react";
import type { Sermon } from "./sermon-model";
import { BIBLE_BOOK_GROUPS } from "./bible-books";
import { useSermonAudio, useSermonPlayback } from "./sermon-audio";
import { audioTime } from "./sermon-progress";
import { useLocale } from "./locale-provider";
import { dateLocale } from "./i18n";
import { bibleBookLabel } from "./bible-book-translations";
import { homePartVisible } from "./homepage-visibility";
import { HomeSermonHeading } from "./homepage-heading";
import { homeText } from "./homepage-copy";
import type { HomeBlock } from "./homepage-model";
import { GlassMaterial } from "./public-glass";

export function SermonPlayer({sermon}:{sermon:Sermon}) {
  const { t } = useLocale();
  const player=useSermonAudio();
  const active=player.sermon?.id===sermon.id;
  const playerLink = useRef<HTMLAnchorElement>(null), startedHere = useRef(false);
  useEffect(() => {
    if (active && startedHere.current) { playerLink.current?.focus({ preventScroll: true }); startedHere.current = false; }
  }, [active]);
  const position=active?player.position:0, duration=active?player.duration:0;
  const playing=active&&player.playing, speed=active?player.speed:1;
  if (active) return <div className="sermon-audio"><a ref={playerLink} className="sermon-player-link text-link" href="#site-sermon-player">{t("Przejdź do odtwarzacza")} <ArrowRight aria-hidden="true" size={16}/></a></div>;
  return <div className="sermon-audio">
    <div className="sermon-player public-glass"><GlassMaterial/>
      <button className="play-button" aria-label={playing?t("Pauza"):t("Odtwórz kazanie")} onClick={()=>{startedHere.current=true;player.play(sermon);}}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>
      <span className="player-time">{audioTime(position)}</span>
      <input type="range" aria-label={t("Pozycja odtwarzania")} min={0} max={duration>0?duration:1} value={Math.min(position,duration||1)} disabled={!active||!duration} onChange={event=>player.seek(Number(event.target.value))} style={{"--progress":`${duration?position/duration*100:0}%`} as React.CSSProperties}/>
      <span className="player-time duration">{audioTime(duration)}</span>
      <button className="speed-button" disabled={!active} aria-label={`${t("Prędkość")} ${speed}. ${t("Zmień prędkość")}`} onClick={player.changeSpeed}>{speed}×</button>
    </div>
    <div className="sermon-extra-controls">
      <button disabled={!active||!duration} onClick={()=>player.seek(position-15)}><RotateCcw size={16}/> 15 s</button>
      <button disabled={!active||!duration} onClick={()=>player.seek(position+30)}><RotateCcw size={16} className="sermon-skip-forward"/> 30 s</button>
      <button onClick={()=>player.play(sermon,true)}>{t("Od początku")}</button>
      <a href={sermon.audioUrl} download={`${sermon.title}.mp3`}><Download size={16}/>{t("Pobierz MP3")}</a>
    </div>
    {active&&player.error&&<p className="user-error" role="alert">{t(player.error)}</p>}
  </div>;
}
function SermonVideo({ url, title }: { url: string; title: string }) {
  const { locale } = useLocale();
  const playback = useSermonPlayback();
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const label = locale === "UA" ? ["Дивитися відео", "Сховати відео", "Завантаження відео…", "Не вдалося відтворити відео. Спробуйте ще раз."]
    : locale === "DE" ? ["Video ansehen", "Video ausblenden", "Video wird geladen…", "Video konnte nicht abgespielt werden. Versuche es erneut."]
    : locale === "ES" ? ["Ver vídeo", "Ocultar vídeo", "Cargando vídeo…", "No se pudo reproducir el vídeo. Inténtalo de nuevo."]
    : locale === "EN" ? ["Watch video", "Hide video", "Loading video…", "Could not play the video. Try again."]
    : ["Obejrzyj wideo", "Ukryj wideo", "Wczytywanie wideo…", "Nie udało się odtworzyć wideo. Spróbuj ponownie."];

  function toggle() {
    const player = video.current;
    if (!player) return;
    if (visible) {
      player.pause();
      setLoading(false);
      setVisible(false);
      return;
    }
    setFailed(false);
    setVisible(true);
    setLoading(true);
    if (player.error) player.load();
    void player.play().catch(error => {
      if (error?.name === "AbortError") return;
      setLoading(false);
      if (error?.name !== "NotAllowedError") setFailed(true);
    });
  }

  return <div className="sermon-video-details">
    <button type="button" className="button button-secondary" aria-expanded={visible} onClick={toggle}>
      {visible ? label[1] : label[0]}
    </button>
    <div hidden={!visible}>
      {loading && <p role="status">{label[2]}</p>}
      {failed && <p role="alert">{label[3]}</p>}
      <video ref={video} className="sermon-video" aria-label={title} controls playsInline preload="none" src={url}
        onPlay={playback.pause} onPlaying={() => setLoading(false)}
        onError={() => { setLoading(false); setFailed(true); }}/>
    </div>
  </div>;
}

export function SermonLibrary({initialItems,initialSelectedId,initialPreacher,initialSeries,compact=false,homepageBlock}:{initialItems?:Sermon[];initialSelectedId?:string;initialPreacher?:string;initialSeries?:string;compact?:boolean;homepageBlock?:HomeBlock}) {
  const { locale, t } = useLocale();
  const [loadedItems,setItems]=useState(initialItems??[]), [loading,setLoading]=useState(!initialItems), [error,setError]=useState(""), [selectedId,setSelectedId]=useState<string|null>(null), [query,setQuery]=useState(""), [preacher,setPreacher]=useState(initialPreacher??""), [series,setSeries]=useState(initialSeries??""), [topic,setTopic]=useState(""), [bibleBook,setBibleBook]=useState("");
  const allItems = initialItems ?? loadedItems;
  const items = useMemo(() => compact ? allItems.filter(item => item.audioUrl || !item.videoUrl) : allItems, [allItems, compact]);
  const playback=useSermonPlayback();
  const expandedId=selectedId??(!compact?initialSelectedId??playback.sermon?.id??"":"");
  useEffect(()=>{if(initialItems)return;const controller=new AbortController();void fetch("/api/sermons",{signal:controller.signal,cache:"no-store"}).then(async response=>{if(!response.ok)throw new Error("Nie udało się pobrać kazań.");const result=await response.json() as {items:Sermon[]};setItems(result.items);setLoading(false);}).catch(()=>{if(!controller.signal.aborted){setError("Nie udało się pobrać kazań.");setLoading(false);}});return()=>controller.abort();},[initialItems]);
  const selected=items.find(item=>item.id===selectedId)??items[0];
  const [visibleCount, setVisibleCount] = useState(30);
  const deferredQuery = useDeferredValue(query);
  const filters = useMemo(() => [
    {key:"preacher",label:"Kaznodzieja",value:preacher,setValue:setPreacher},
    {key:"series",label:"Seria",value:series,setValue:setSeries},
    {key:"topic",label:"Temat",value:topic,setValue:setTopic},
    {key:"bibleBook",label:"Księga",value:bibleBook,setValue:setBibleBook},
  ] as const, [preacher, series, topic, bibleBook]);
  const searchIndex = useMemo(() => new Map(items.map(item => [item.id, `${item.title} ${item.preacher} ${item.bibleReference} ${item.series} ${item.topic ?? ""} ${item.bibleBook ?? ""}`.toLocaleLowerCase("pl")])), [items]);
  const filtered = useMemo(() => {
    const needle = deferredQuery.trim().toLocaleLowerCase("pl");
    return items.filter(item => filters.every(filter => !filter.value || (item[filter.key] ?? "").trim() === filter.value) && searchIndex.get(item.id)!.includes(needle));
  }, [items, filters, searchIndex, deferredQuery]);
  const filterOptions = useMemo(() => Object.fromEntries(["preacher", "series", "topic"].map(key => [key, [...new Set(items.map(item => (item[key as "preacher" | "series" | "topic"] ?? "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pl"))])), [items]);
  const catalogueItems = useMemo(() => {
    const page = filtered.slice(0, visibleCount);
    const expanded = items.find(item => item.id === expandedId);
    const linked = filtered.find(item => item.id === initialSelectedId);
    for (const extra of [linked, expanded]) if (extra && !page.some(item => item.id === extra.id)) page.push(extra);
    return page;
  }, [filtered, items, visibleCount, expandedId, initialSelectedId]);
  const toggleSermon = (item:Sermon) => {
    // Browsing descriptions must not start, pause or switch the shared audio.
    setSelectedId(item.id===expandedId?"":item.id);
  };
  const showHomePart = (key: string) => !compact || !homepageBlock || homePartVisible(homepageBlock, key);
  return <section className={`sermon-section ${compact?"":"sermon-catalog"}`} id="sermons">{compact && homepageBlock ? <HomeSermonHeading block={homepageBlock} locale={locale} title={selected?.title}/> : <div className="section-heading-row"><div><p className="eyebrow">{compact?t("Najnowsze kazanie"):t("Biblioteka nauczania")}</p>{compact?<h2>{selected?.title??t("Posłuchaj kazania")}</h2>:<h1>{t("Kazania")}</h1>}</div>{compact&&<blockquote>{t("Słuchaj, rozważaj i wracaj do Słowa.")}</blockquote>}</div>}{error&&<p className="user-error" role="alert">{t(error)}</p>}{loading&&<p role="status">{t("Pobieranie kazań…")}</p>}
    {!compact&&<div className="sermon-filters public-glass"><GlassMaterial/><label className="sermon-search">{t("Szukaj")}<input type="search" value={query} onChange={event=>{setQuery(event.target.value);setVisibleCount(30);}} placeholder={t("Tytuł, kaznodzieja, fragment Biblii, seria, temat")}/></label>{filters.map(filter=><label key={filter.key}>{t(filter.label)}<select value={filter.value} onChange={event=>{filter.setValue(event.target.value);setVisibleCount(30);}}><option value="">{t(filter.label)}</option>{filter.key==="bibleBook"?BIBLE_BOOK_GROUPS.map(group=><optgroup key={group.label} label={t(group.label)}>{group.books.map(book=><option key={book} value={book}>{bibleBookLabel(book, locale)}</option>)}</optgroup>):filterOptions[filter.key].map(value=><option key={value} value={value}>{value}</option>)}</select></label>)}</div>}
    {compact&&showHomePart("featured")&&selected&&<div className="sermon-now"><div className="sermon-meta"><span>{selected.preacher}</span><time dateTime={selected.date}>{new Intl.DateTimeFormat(dateLocale(locale)).format(new Date(`${selected.date}T12:00:00`))}</time><span>{selected.bibleReference}</span><span>{selected.language}</span></div><SermonPlayer key={selected.id} sermon={selected}/></div>}
    {compact?(showHomePart("list") && <div className="sermon-list">{items.slice(1,3).map((item,index)=><article key={item.id}><span className="sermon-number">{String(index+2).padStart(2,"0")}</span><button className="sermon-toggle" aria-label={`${t("Odtwórz")}: ${item.title}`} onClick={()=>{setSelectedId(item.id);if(playback.sermon?.id===item.id&&playback.playing){playback.pause();}else{playback.play(item);}}}><Play fill="currentColor"/></button><div><h3>{item.title}</h3><p>{item.preacher} · {item.date}{item.bibleReference?` · ${item.bibleReference}`:""}{item.series?` · ${item.series}`:""}</p></div><span className="sermon-length">{item.language}</span></article>)}</div>):<div className="sermon-list sermon-inline-list">{catalogueItems.map((item,index)=>{
      const expanded=item.id===expandedId;
      return <article key={item.id} className={expanded?"sermon-expanded":undefined}>
        <div className="sermon-summary">
          <span className="sermon-number">{String(index+1).padStart(2,"0")}</span>
          <button className="sermon-toggle" aria-expanded={expanded} aria-controls={`sermon-panel-${item.id}`} aria-label={`${expanded?t("Zwiń"):t("Rozwiń")}: ${item.title}`} onClick={()=>toggleSermon(item)}><ChevronDown/></button>
          <div className="sermon-summary-copy"><h3 id={`sermon-title-${item.id}`}><button className="sermon-title-toggle" aria-expanded={expanded} aria-controls={`sermon-panel-${item.id}`} onClick={()=>toggleSermon(item)}>{item.title}</button></h3><p><time dateTime={item.date}>{new Intl.DateTimeFormat(dateLocale(locale)).format(new Date(`${item.date}T12:00:00`))}</time>{item.bibleReference?` · ${item.bibleReference}`:""}</p>
            <div className="sermon-row-metadata">{filters.map(filter => {
              const value = (item[filter.key] ?? "").trim();
              const label = filter.key === "bibleBook" ? bibleBookLabel(value, locale) : value;
              return value && <button key={filter.key} type="button" aria-label={`${t(filter.label)}: ${label}`} aria-pressed={filter.value === value} onClick={() => {filter.setValue(value);setVisibleCount(30);}}>{label}</button>;
            })}</div>
          </div>
          <span className="sermon-length">{item.language}</span>
        </div>
        <div id={`sermon-panel-${item.id}`} className="sermon-inline-player" hidden={!expanded} role="region" aria-labelledby={`sermon-title-${item.id}`}>
          {expanded&&<>{!filtered.includes(item)&&<p className="sermon-filter-note">{t("Wybrane kazanie nie pasuje do aktualnych filtrów. Zwiń je, aby ukryć.")}</p>}{item.videoUrl && <SermonVideo url={item.videoUrl} title={item.title}/>}{item.audioUrl && <SermonPlayer sermon={item}/>}{item.description&&<p className="sermon-description">{item.description}</p>}</>}
        </div>
      </article>;
    })}</div>}
    {!compact && filtered.length > visibleCount && <button className="button button-secondary" onClick={() => setVisibleCount(count => count + 30)}>{locale === "UA" ? "Показати більше" : locale === "EN" ? "Show more" : locale === "DE" ? "Mehr anzeigen" : locale === "ES" ? "Mostrar más" : "Pokaż więcej"}</button>}
    {!loading&&!filtered.length&&!error&&<p className="sermon-empty">{items.length?t("Brak kazań pasujących do wyszukiwania."):t("Nowe kazania pojawią się tutaj po publikacji.")}</p>}{compact&&showHomePart("all")&&<Link className="text-link align-right" href="/kazania">{homepageBlock ? homeText(homepageBlock, locale, "all") : t("Zobacz wszystkie kazania")} <ArrowRight size={16}/></Link>}
  </section>;
}
