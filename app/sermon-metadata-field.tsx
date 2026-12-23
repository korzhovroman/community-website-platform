"use client";
import {useEditorialText} from "./editorial-ui-text";

import { useEffect, useId, useRef, useState } from "react";
import { Plus } from "lucide-react";
import type { Sermon } from "./sermon-model";

export function sermonMetadataOptions(items: Pick<Sermon, "preacher" | "series" | "topic">[]) {
  const values = (field: "preacher" | "series" | "topic") => [...new Set(items.map(item => item[field].trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pl"));
  return { preacher: values("preacher"), series: values("series"), topic: values("topic") };
}

export function SermonMetadataField({ label, value, options, maxLength, onChange }: {
  label: string; value: string; options: string[]; maxLength: number; onChange: (value: string) => void;
}) {
  const t=useEditorialText();
  const id = useId();
  const [creating, setCreating] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const select = useRef<HTMLSelectElement>(null);
  useEffect(() => { if (creating) input.current?.focus(); }, [creating]);
  const choices = value && !options.includes(value) ? [...options, value] : options;
  return <div className="sermon-metadata-field">
    <label htmlFor={id}>{t(label)}</label>
    {creating ? <>
      <input ref={input} id={id} value={value} maxLength={maxLength} aria-describedby={`${id}-help`} onChange={event => onChange(event.target.value)} />
      <div className="sermon-metadata-help"><small id={`${id}-help`}>{t("Nowa wartość będzie dostępna na liście po zapisaniu kazania.")}</small><button type="button" onClick={() => { setCreating(false); requestAnimationFrame(() => select.current?.focus()); }}>{t("Wybierz z listy")}</button></div>
    </> : <div className="sermon-metadata-controls">
      <select ref={select} id={id} value={value} onChange={event => onChange(event.target.value)}><option value="">{t("Wybierz…")}</option>{choices.map(option => <option key={option} value={option}>{option}</option>)}</select>
      <button type="button" className="button button-secondary" aria-label={t("{v0}: dodaj nowe",{v0:label})} onClick={() => { onChange(""); setCreating(true); }}><Plus aria-hidden="true" size={16}/>  {t("Dodaj nowe")}</button>
    </div>}
  </div>;
}
