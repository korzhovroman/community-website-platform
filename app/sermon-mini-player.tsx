"use client";
import "./sermon-public.css";

import { useId, useState } from "react";
import { ChevronUp, Download, Pause, Play, RotateCcw, X } from "lucide-react";
import type { AudioContextValue } from "./sermon-audio";
import { audioTime } from "./sermon-progress";
import { GlassMaterial } from "./public-glass";
import { useLocale } from "./locale-provider";
import Link from "./localized-link";

export function SermonMiniPlayer({ player }: { player: AudioContextValue }) {
  const { t } = useLocale();
  const [expanded, setExpanded] = useState(false);
  const controls = useId();
  const { sermon, playing, position, duration, speed, error, pause, play, seek, changeSpeed, close } = player;
  if (!sermon) return null;
  return <div id="site-sermon-player" tabIndex={-1} className="mini-player public-glass" data-expanded={expanded} role="region" aria-label={t("Odtwarzane kazanie")}>
    <GlassMaterial/>
    <div className="mini-copy"><Link href="/kazania"><strong>{sermon.title}</strong></Link><span>{sermon.preacher}</span>{error && <p className="mini-error" role="alert">{t(error)}</p>}</div>
    <button className="mini-play" aria-label={playing ? t("Pauza w mini-odtwarzaczu") : t("Wznów kazanie")} onClick={() => playing ? pause() : play(sermon)}>{playing ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}</button>
    <div className="mini-controls" id={controls}>
      <button className="mini-skip" aria-label={t("Cofnij o 15 sekund")} disabled={!duration} onClick={() => seek(position - 15)}><RotateCcw aria-hidden="true" size={19}/><small>15</small></button>
      <span className="mini-time">{audioTime(position)} / {audioTime(duration)}</span>
      <input className="mini-seek" type="range" aria-label={t("Pozycja odtwarzania")} min={0} max={duration || 1} value={Math.min(position, duration || 1)} disabled={!duration} style={{ "--progress": `${duration ? position / duration * 100 : 0}%` } as React.CSSProperties} onChange={event => seek(Number(event.target.value))}/>
      <button className="mini-skip" aria-label={t("Przewiń o 30 sekund")} disabled={!duration} onClick={() => seek(position + 30)}><RotateCcw aria-hidden="true" className="sermon-skip-forward" size={19}/><small>30</small></button>
      <button className="mini-speed" aria-label={`${t("Prędkość")} ${speed}. ${t("Zmień prędkość")}`} onClick={changeSpeed}>{speed}×</button>
      <a className="mini-download" href={sermon.audioUrl} download={`${sermon.title}.mp3`} aria-label={t("Pobierz MP3")}><Download aria-hidden="true" size={21}/></a>
    </div>
    <button className="mini-expand" aria-label={expanded ? t("Zwiń odtwarzacz") : t("Rozwiń odtwarzacz")} aria-expanded={expanded} aria-controls={controls} onClick={() => setExpanded(value => !value)}><ChevronUp aria-hidden="true" size={21}/></button>
    <button className="mini-close" aria-label={t("Zamknij odtwarzacz")} onClick={close}><X aria-hidden="true" size={18}/></button>
    <div className="mini-progress" aria-hidden="true"><span style={{ transform: `scaleX(${duration ? position / duration : 0})` }}/></div>
  </div>;
}
