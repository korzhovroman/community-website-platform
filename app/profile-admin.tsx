"use client";
/* eslint-disable @next/next/no-img-element -- private preview uses a short-lived authenticated blob URL */
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { defaultProfile, profileLogoUrl, type CommunityProfile, type ProfileEntry } from "./profile/model";
import { useLocale } from "./locale-provider";
import "./profile.css";
const labels = { name: "Nazwa wspólnoty", email: "Adres e-mail", phone: "Telefon", address: "Adres", worshipTimes: "Czas nabożeństw", seoTitle: "Tytuł SEO", seoDescription: "Opis SEO" } as const;
export function ProfileAdmin({ token, onDirtyChange, onBusyChange }: { token: string; onDirtyChange: (dirty: boolean) => void; onBusyChange: (busy: boolean) => void }) {
  const { t } = useLocale();
  const router = useRouter();
  const [entry, setEntry] = useState<ProfileEntry>();
  const [draft, setDraft] = useState(defaultProfile);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [stale, setStale] = useState(false), [rights, setRights] = useState(false), [preview, setPreview] = useState("");
  const [links, setLinks] = useState<string[]>([]);
  const file = useRef<HTMLInputElement>(null), lock = useRef(false);
  const dirty = !!entry && JSON.stringify(draft) !== JSON.stringify(entry.draft);
  useEffect(() => { onDirtyChange(dirty); return () => onDirtyChange(false); }, [dirty, onDirtyChange]);
  async function read(response: Response) { const result = await response.json(); if (!response.ok) { if (response.status === 409) setStale(true); throw Error(result.error || "Nie można potwierdzić zapisu profilu."); } return result; }
  function accept(value: ProfileEntry) { setEntry(value); setDraft(value.draft); setStale(false); setLinks(value.draft.socialLinks.map(() => crypto.randomUUID())); }
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/profile", { headers: { authorization: `Bearer ${token}` }, signal: controller.signal }).then(read).then(value => { if (!controller.signal.aborted) accept(value.profile); }).catch(() => { if (!controller.signal.aborted) setMessage("Nie można odczytać profilu."); });
    return () => controller.abort();
  }, [token]);
  useEffect(() => {
    const url = profileLogoUrl(draft.logoId); if (!url) return;
    const controller = new AbortController(); let objectUrl = "";
    fetch(url, { headers: { authorization: `Bearer ${token}` }, signal: controller.signal }).then(async response => {
      if (!response.ok) throw Error(); return response.blob();
    }).then(blob => { if (!controller.signal.aborted) { objectUrl = URL.createObjectURL(blob); setPreview(objectUrl); } }).catch(() => { if (!controller.signal.aborted) setPreview(""); });
    return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [draft.logoId, token]);
  function update<K extends keyof CommunityProfile>(key: K, value: CommunityProfile[K]) { setDraft(previous => ({ ...previous, [key]: value })); }
  async function perform(job: () => Promise<void>) {
    if (lock.current) return; lock.current = true; setBusy(true); onBusyChange(true); setMessage("");
    try { await job(); } catch (error) { setMessage(error instanceof Error ? error.message : "Nie można potwierdzić zapisu profilu."); }
    finally { lock.current = false; setBusy(false); onBusyChange(false); }
  }
  async function save(action: "draft" | "publish") {
    if (!entry || stale) return;
    await perform(async () => {
      const result = await read(await fetch("/api/profile", { method: "PUT", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ profile: draft, revision: entry.revision, action }), signal: AbortSignal.timeout(15000) }));
      accept(result.profile); setMessage(action === "publish" ? "Opublikowano profil. Odśwież witrynę, aby zobaczyć zmiany." : "Zapisano szkic. Strona publiczna pozostaje bez zmian.");
      if (action === "publish") router.refresh();
    });
  }
  async function reload() {
    if (dirty && !window.confirm(t("Zastąpić niezapisane zmiany aktualnym profilem?"))) return;
    await perform(async () => { const result = await read(await fetch("/api/profile", { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10000) })); accept(result.profile); setMessage("Wczytano aktualny profil."); });
  }
  async function upload() {
    const selected = file.current?.files?.[0]; if (!selected || !rights) { setMessage("Wybierz logo i potwierdź prawo do użycia."); return; }
    await perform(async () => {
      const form = new FormData(); form.set("file", selected); form.set("rightsConfirmed", "true");
      const result = await read(await fetch("/api/profile-logo", { method: "POST", headers: { authorization: `Bearer ${token}` }, body: form, signal: AbortSignal.timeout(25000) }));
      setPreview(""); update("logoId", result.logoId); if (file.current) file.current.value = ""; setMessage("Logo przesłane. Zapisz szkic lub opublikuj profil.");
    });
  }
  function submit(event: FormEvent) { event.preventDefault(); void save("draft"); }
  return <main className="admin-content account-settings"><div className="admin-heading"><div><p className="eyebrow">{t("Witryna")}</p><h1>{t("Profil wspólnoty")}</h1><p>{t("Szkic jest prywatny. Witryna używa wyłącznie opublikowanej wersji profilu.")}</p></div></div>
    <form className="user-create profile-form" onSubmit={submit} aria-busy={busy}><fieldset disabled={busy || !entry}><legend>{t("Dane wspólnoty")}</legend>
      {(Object.keys(labels) as (keyof typeof labels)[]).map(key => <label key={key}>{t(labels[key])}{["address", "worshipTimes", "seoDescription"].includes(key) ? <textarea maxLength={key === "seoDescription" ? 280 : 600} rows={3} value={draft[key]} onChange={event => update(key, event.target.value)}/> : <input type={key === "email" ? "email" : key === "phone" ? "tel" : "text"} required={key === "name"} maxLength={key === "email" ? 254 : key === "phone" ? 40 : 140} value={draft[key]} onChange={event => update(key, event.target.value)}/>}</label>)}
      <fieldset><legend>{t("Punkt na mapie")}</legend><label className="profile-rights"><input type="checkbox" checked={!!draft.mapPoint} onChange={event=>update("mapPoint",event.target.checked?{latitude:0,longitude:0}:null)}/>{t("Pokaż punkt na mapie")}</label><p>{t("Wpisz współrzędne miejsca. Mapa na stronie używa wyłącznie opublikowanego profilu.")}</p>{draft.mapPoint&&<>{(["latitude","longitude"] as const).map(key=><label key={key}>{t(key==="latitude"?"Szerokość geograficzna":"Długość geograficzna")}<input type="number" required min={key==="latitude"?-85:-180} max={key==="latitude"?85:180} step="any" value={Number.isFinite(draft.mapPoint![key])?draft.mapPoint![key]:""} onChange={event=>update("mapPoint",{...draft.mapPoint!,[key]:event.target.value===""?NaN:Number(event.target.value)})}/></label>)}</>}</fieldset>
      <fieldset><legend>{t("Logo")}</legend><label>{t("Plik logo")}<input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/avif"/></label><p>{t("JPG, PNG, WebP lub AVIF, do 8 MiB. SVG nie jest obsługiwane.")}</p><label className="profile-rights"><input type="checkbox" checked={rights} onChange={event => setRights(event.target.checked)}/>{t("Mam prawo do użycia logo")}</label><button type="button" className="button button-secondary" onClick={() => void upload()}>{t("Prześlij logo")}</button>
      {draft.logoId && preview && <img src={preview} alt={t("Podgląd logo")} width={96} height={96} className="profile-logo"/>}{draft.logoId && <button className="button button-secondary" type="button" onClick={() => { update("logoId", null); setPreview(""); }}>{t("Usuń logo z profilu")}</button>}</fieldset>
      <fieldset><legend>{t("Media społecznościowe")}</legend>{draft.socialLinks.map((social, index) => <fieldset key={links[index]}><legend>{t("Link")} {index + 1}</legend><label>{t("Nazwa linku")}<input required maxLength={60} value={social.label} onChange={event => update("socialLinks", draft.socialLinks.map((value, position) => position === index ? { ...value, label: event.target.value } : value))}/></label><label>{t("Adres HTTPS")}<input type="url" required maxLength={1000} value={social.url} onChange={event => update("socialLinks", draft.socialLinks.map((value, position) => position === index ? { ...value, url: event.target.value } : value))}/></label><button className="button button-secondary" type="button" onClick={() => { update("socialLinks", draft.socialLinks.filter((_, position) => position !== index)); setLinks(previous => previous.filter((_, position) => position !== index)); }}>{t("Usuń link")} {index + 1}</button></fieldset>)}<button className="button button-secondary" type="button" disabled={draft.socialLinks.length >= 8} onClick={() => { update("socialLinks", [...draft.socialLinks, { label: "", url: "" }]); setLinks(previous => [...previous, crypto.randomUUID()]); }}>{t("Dodaj link społecznościowy")}</button></fieldset>
      <p>{t("SEO: tytuł do 140 znaków, opis do 280.")}</p><div className="profile-actions"><button className="button button-secondary" disabled={stale}>{t("Zapisz szkic profilu")}</button><button type="button" className="button button-primary" disabled={stale} onClick={() => void save("publish")}>{t("Opublikuj profil")}</button></div>
    </fieldset></form><button className="button button-secondary" type="button" disabled={busy} onClick={() => void reload()}>{t("Wczytaj aktualny profil")}</button>
    <p role="status">{t(message)}</p>{entry && <p>{t("Rewizja")}: {entry.revision}. {t(entry.published ? "Profil ma wersję opublikowaną." : "Profil nie został jeszcze opublikowany.")}</p>}
    <section className="profile-preview"><h2>{t("Podgląd szkicu")}</h2><h3>{draft.name}</h3><p>{draft.email}</p><p>{draft.phone}</p><p>{draft.address}</p><p>{draft.worshipTimes}</p><ul>{draft.socialLinks.map((social, index) => <li key={links[index]}>{social.label} · {social.url}</li>)}</ul></section>
  </main>;
}
