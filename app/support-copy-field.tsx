"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
const copyLabels = {
  PL: { copy: "Kopiuj", copied: "Skopiowano", copyFailed: "Nie udało się skopiować. Zaznacz i skopiuj numer ręcznie." },
  UA: { copy: "Копіювати", copied: "Скопійовано", copyFailed: "Не вдалося скопіювати. Виділіть і скопіюйте номер вручну." },
  EN: { copy: "Copy", copied: "Copied", copyFailed: "Copy failed. Please select and copy the number manually." }, DE: { copy: "Copy", copied: "Copied", copyFailed: "Copy failed. Please select and copy the number manually." }, ES: { copy: "Copy", copied: "Copied", copyFailed: "Copy failed. Please select and copy the number manually." },
};
const supportText = (key: "copy" | "copied" | "copyFailed", locale: Locale) => copyLabels[locale][key];
import type { Locale } from "./news-model";
export function CopyField({ label, value, display, locale }: { label: string; value: string; display?: string; locale: Locale }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return <div className="support-copy-field"><dt>{label}</dt><dd><span dir="auto">{display ?? value}</span><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(value); setState("copied"); } catch { setState("failed"); } }} aria-label={`${supportText("copy", locale)}: ${label}`}>{state === "copied" ? <Check size={16}/> : <Copy size={16}/>}<span>{supportText(state === "copied" ? "copied" : "copy", locale)}</span></button></dd><small role="status">{state === "failed" ? supportText("copyFailed", locale) : state === "copied" ? supportText("copied", locale) : ""}</small></div>;
}
