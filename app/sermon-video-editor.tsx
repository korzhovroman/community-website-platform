"use client";
import {useEditorialText} from "./editorial-ui-text";

import { useEffect, useRef, useState } from "react";
import { VIDEO_MAX_BYTES } from "./sermon-model";
import type { VideoTransferProgress, VideoUploadState } from "./sermon-video-upload-model";

type VideoState = "empty" | "processing" | "ready" | "failed";
export function SermonVideoEditor({ id, token, upload, disabled = false }: {
  id: string; token: string; disabled?: boolean;
  upload: (file: File, progress: (value: VideoTransferProgress) => void, signal: AbortSignal) => Promise<void>;
}) {
  const t=useEditorialText();
  const [status, setStatus] = useState<VideoState>("empty");
  const [progress, setProgress] = useState<VideoTransferProgress | null>(null);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState("");
  const [pending, setPending] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const controller = useRef<AbortController | null>(null);
  const url = `/api/sermons/${id}/video`;
  useEffect(() => {
    const request = new AbortController();
    const refresh = async () => {
      try {
        const response = await fetch(url + "?status", { headers: { authorization: `Bearer ${token}` }, signal: request.signal });
        if (response.ok && !request.signal.aborted) setStatus((await response.json()).status);
      } catch { /* The next poll retries a temporary connection failure. */ }
    };
    void refresh();
    void fetch(url + "/upload", { headers: { authorization: `Bearer ${token}` }, signal: request.signal }).then(async response => {
      if (response.ok) { const result = await response.json() as { upload: VideoUploadState | null }; if (!request.signal.aborted) setPending(Boolean(result.upload && !result.upload.committed)); }
    }).catch(() => {});
    const interval = setInterval(refresh, 3000);
    return () => { request.abort(); clearInterval(interval); };
  }, [token, url]);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!progress) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [progress]);

  async function send(selected: File) {
    if (controller.current) return;
    if (!/\.mp4$/i.test(selected.name) || !selected.size || selected.size > VIDEO_MAX_BYTES) { setError("Wybierz plik MP4 do 2 GiB."); return; }
    setSelectedFile(selected);
    const job = new AbortController(); controller.current = job;
    setError(""); setDetail(""); setProgress({ stage: "checking", percent: 0 });
    try {
      await upload(selected, value => { setProgress(value); if (value.message) setDetail(value.message); }, job.signal);
      setStatus("processing"); setPending(false); setSelectedFile(null);
    } catch (failure) {
      setPending(true);
      if (job.signal.aborted) setDetail("Wstrzymano. Zapisane części pozostają na serwerze. Wznów teraz lub wybierz ten sam plik po powrocie.");
      else setError(failure instanceof Error ? failure.message : "Błąd przesyłania wideo.");
    } finally { controller.current = null; setProgress(null); }
  }
  async function discard() {
    if (!window.confirm(t("Usunąć zapisane części nieukończonego przesyłania? Plik na Twoim urządzeniu pozostanie bez zmian."))) return;
    const response = await fetch(url + "/upload", { method: "DELETE", headers: { authorization: `Bearer ${token}` } });
    if (!response.ok) { setError("Nie udało się usunąć przesyłania. Spróbuj ponownie."); return; }
    setPending(false); setError(""); setDetail(""); setSelectedFile(null);
  }
  const stage = progress?.stage;
  const label = stage === "compressing" ? "Zmniejszanie wideo" : stage === "checking" ? "Sprawdzanie pliku" : stage === "retrying" ? "Połączenie przerwane — ponawiamy przesyłanie" : "Przesyłanie wideo";
  return <fieldset className="sermon-audio-fields">
    <legend>{t("Wideo")}</legend>
    {(status === "empty" || status === "failed") && <label>{t("Wybierz wideo MP4")} <input type="file" accept=".mp4,video/mp4" disabled={progress !== null || disabled} onChange={event => {
        const selected = event.currentTarget.files?.[0]; event.currentTarget.value = ""; if (selected) void send(selected);
      }}/>
      <small>{t("Do 2 GiB i 4 godzin. Automatycznie zmniejszamy duże nagrania z zachowaniem wysokiej jakości. Po przerwie wybierz ten sam plik — zapisane części zostaną pominięte.")}</small>
    </label>}
    {progress && <div><progress aria-label={t(label)} max={100} value={progress.percent}/>
      <p role="status">{t(label)}{stage !== "retrying" ? t(": {v0}%",{v0:progress.percent}) : ""}</p>
      <button type="button" className="button button-secondary" onClick={() => controller.current?.abort()}>{t("Wstrzymaj")}</button>
    </div>}
    {!progress && pending && (status === "empty" || status === "failed") && <div>
      <p role="status">{t("Masz nieukończone przesyłanie. Wybierz ten sam plik, aby kontynuować. Części przechowujemy przez 72 godziny.")}</p>
      {selectedFile && <button type="button" className="button button-secondary" disabled={disabled} onClick={() => { if (selectedFile) void send(selectedFile); }}>{t("Wznów przesyłanie")}</button>}
      <button type="button" className="button button-secondary" disabled={disabled} onClick={() => { void discard().catch(() => setError("Błąd połączenia. Spróbuj ponownie.")); }}>{t("Usuń nieukończone przesyłanie")}</button>
    </div>}
    {detail && <p role="status">{t(detail)}</p>}
    {!progress && status === "processing" && <p role="status">{t("Przetwarzanie wideo… Możesz zamknąć tę stronę.")}</p>}
    {status === "failed" && <p role="status">{t("Przetwarzanie nie powiodło się. Spróbuj przesłać poprawny plik MP4.")}</p>}
    {error && <p role="alert">{t(error)}</p>}
    {status === "ready" && <><p role="status">{t("Wideo gotowe")}</p><video className="sermon-video" aria-label={t("Podgląd wideo")} controls playsInline preload="none" src={url}/></>}
  </fieldset>;
}
