"use client";

import {useInstallation} from "./locale-provider";
import {useCommunityProfile} from "./profile/context";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Sermon } from "./sermon-model";
import { readProgress, resumePosition, writeProgress } from "./sermon-progress";

export type AudioContextValue = {
  sermon: Sermon | null; playing: boolean; position: number; duration: number; speed: number; error: string;
  play: (sermon: Sermon, fromStart?: boolean) => void; pause: () => void; seek: (position: number) => void;
  changeSpeed: () => void; close: () => void;
};
const MiniPlayer = dynamic(() => import("./sermon-mini-player").then(module => module.SermonMiniPlayer), { ssr: false });
type PlaybackValue = Pick<AudioContextValue, "sermon" | "playing" | "play" | "pause">;
const PlaybackContext = createContext<PlaybackValue | null>(null);
export function useSermonPlayback() {
  const value = useContext(PlaybackContext);
  if (!value) throw new Error("SermonAudioProvider is required.");
  return value;
}
const SermonAudioContext = createContext<AudioContextValue | null>(null);
export function useSermonAudio() {
  const value = useContext(SermonAudioContext);
  if (!value) throw new Error("SermonAudioProvider is required.");
  return value;
}

export function SermonAudioProvider({ children }: { children: React.ReactNode }) {
  const profile=useCommunityProfile(),installation=useInstallation(),communityName=profile?.name??installation.siteName;
  const audioRef = useRef<HTMLAudioElement>(null);
  const current = useRef<Sermon | null>(null);
  const pendingResume = useRef<number | null>(null);
  const lastSave = useRef(0), playRequest = useRef(0), speedRef = useRef(1);
  const [sermon, setSermon] = useState<Sermon | null>(null);
  const [playing, setPlaying] = useState(false), [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0), [speed, setSpeed] = useState(1), [error, setError] = useState("");

  const save = useCallback((force = false) => {
    const audio = audioRef.current, item = current.current;
    if (!audio || !item || pendingResume.current !== null || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    if (!force && Date.now() - lastSave.current < 5000) return;
    lastSave.current = Date.now();
    try { writeProgress(localStorage, item.id, audio.ended ? 0 : audio.currentTime, audio.duration); } catch {}
  }, []);
  const updateMediaPosition = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !("mediaSession" in navigator) || !navigator.mediaSession.setPositionState || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    try { navigator.mediaSession.setPositionState({ duration: audio.duration, position: Math.min(audio.currentTime, audio.duration), playbackRate: audio.playbackRate }); } catch {}
  }, []);
  const pause = useCallback(() => { audioRef.current?.pause(); save(true); }, [save]);
  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds) || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration, seconds));
    setPosition(audio.currentTime); save(true); updateMediaPosition();
  }, [save, updateMediaPosition]);
  const play = useCallback((item: Sermon, fromStart = false) => {
    const audio = audioRef.current;
    if (!audio || !item.audioUrl) return;
    const request = ++playRequest.current;
    setError("");
    if (current.current?.id !== item.id || current.current?.audioUrl !== item.audioUrl) {
      save(true);
      audio.pause();
      current.current = item;
      let savedPosition = 0;
      try { savedPosition = readProgress(localStorage)[item.id]?.position ?? 0; } catch {}
      pendingResume.current = fromStart ? 0 : savedPosition;
      setSermon(item); setPosition(pendingResume.current); setDuration(0); setPlaying(false);
      lastSave.current = 0;
      audio.src = item.audioUrl;
      if ("mediaSession" in navigator && typeof MediaMetadata !== "undefined") {
        navigator.mediaSession.metadata = new MediaMetadata({ title: item.title, artist: item.preacher, album: communityName, artwork: [{ src: "/images/logo.png", sizes: "100x100", type: "image/png" }] });
      }
    } else if (fromStart || audio.ended) {
      if (pendingResume.current !== null) pendingResume.current = 0;
      else { audio.currentTime = 0; setPosition(0); save(true); }
    }
    audio.playbackRate = speedRef.current;
    // Keep play() inside the user's gesture, including Safari.
    void audio.play().catch(reason => {
      if (request !== playRequest.current || reason?.name === "AbortError") return;
      setPlaying(false);
      setError(reason?.name === "NotAllowedError" ? "Naciśnij Odtwórz, aby rozpocząć słuchanie." : "Nie można odtworzyć nagrania. Spróbuj ponownie.");
    });
  }, [save,communityName]);
  const changeSpeed = useCallback(() => {
    const next = [1, 1.25, 1.5, 2][([1, 1.25, 1.5, 2].indexOf(speedRef.current) + 1) % 4];
    speedRef.current = next; setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
    updateMediaPosition();
  }, [updateMediaPosition]);
  const close = useCallback(() => {
    ++playRequest.current; save(true);
    const audio = audioRef.current;
    audio?.pause();
    current.current = null; pendingResume.current = null;
    audio?.removeAttribute("src"); audio?.load();
    setSermon(null); setPlaying(false); setPosition(0); setDuration(0); setError("");
    if ("mediaSession" in navigator) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; }
  }, [save]);

  useEffect(() => {
    const audio = audioRef.current;
    const persist = () => save(true);
    window.addEventListener("pagehide", persist);
    const visibility = () => { if (document.visibilityState === "hidden") persist(); };
    document.addEventListener("visibilitychange", visibility);
    return () => { persist(); audio?.pause(); window.removeEventListener("pagehide", persist); document.removeEventListener("visibilitychange", visibility); };
  }, [save]);
  useEffect(() => {
    document.body.classList.toggle("has-sermon-player", Boolean(sermon));
    return () => document.body.classList.remove("has-sermon-player");
  }, [sermon]);
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const handlers: Partial<Record<MediaSessionAction, MediaSessionActionHandler>> = {
      play: () => { if (current.current) play(current.current); }, pause,
      seekbackward: details => seek((audioRef.current?.currentTime ?? 0) - (details.seekOffset ?? 15)),
      seekforward: details => seek((audioRef.current?.currentTime ?? 0) + (details.seekOffset ?? 30)),
      seekto: details => { if (details.seekTime !== undefined) seek(details.seekTime); },
      stop: close,
    };
    const actions = Object.keys(handlers) as MediaSessionAction[];
    for (const action of actions) try { navigator.mediaSession.setActionHandler(action, handlers[action] ?? null); } catch {}
    return () => { for (const action of actions) try { navigator.mediaSession.setActionHandler(action, null); } catch {} };
  }, [play, pause, seek, close]);

  const playback = useMemo(() => ({ sermon, playing, play, pause }), [sermon, playing, play, pause]);
  const player = { sermon, playing, position, duration, speed, error, play, pause, seek, changeSpeed, close };
  return <PlaybackContext.Provider value={playback}><SermonAudioContext.Provider value={player}>
    {children}
    <audio id="site-sermon-audio" ref={audioRef} preload="none" aria-hidden="true"
      onLoadedMetadata={event => {
        const audio = event.currentTarget;
        const length = Number.isFinite(audio.duration) ? audio.duration : 0;
        setDuration(length);
        if (pendingResume.current !== null && length > 0) {
          const restored = resumePosition(pendingResume.current, length);
          audio.currentTime = restored; setPosition(restored); pendingResume.current = null;
        }
        updateMediaPosition();
      }}
      onTimeUpdate={event => { setPosition(event.currentTarget.ended ? 0 : event.currentTarget.currentTime); save(); updateMediaPosition(); }}
      onSeeked={() => { save(true); updateMediaPosition(); }}
      onPlay={() => { setPlaying(true); if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing"; }}
      onPause={() => { setPlaying(false); save(true); if ("mediaSession" in navigator && current.current) navigator.mediaSession.playbackState = "paused"; }}
      onEnded={() => { save(true); setPlaying(false); setPosition(0); if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused"; }}
      onError={() => { if (current.current) { setPlaying(false); setError("Nagranie jest chwilowo niedostępne. Spróbuj ponownie później."); } }}
    />
    {sermon && <MiniPlayer player={player}/>}
  </SermonAudioContext.Provider></PlaybackContext.Provider>;
}
