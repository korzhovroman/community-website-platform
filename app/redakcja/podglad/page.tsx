"use client";
import dynamic from "next/dynamic";
const AboutContent = dynamic(() => import("../../about-public").then(module => module.AboutContent));
const SocialNewsContent = dynamic(() => import("../../social-news-public").then(module => module.SocialNewsContent));
import { useEffect, useState } from "react";
import { HomepageBlock } from "../../homepage-block";
import { homeBlockVisible, isHomeBlockId, type HomeBlock } from "../../homepage-model";
import { LocaleScope } from "../../locale-provider";
import { localeTag } from "../../i18n";
import type { Locale } from "../../news-model";

// No draft is embedded in a URL or fetched publicly. The editor sends its
// in-memory block only to this same-origin child; draft media stays authorized.
export default function HomepagePreview() {
  const [preview, setPreview] = useState<{ block: HomeBlock; locale: Locale } | null>(null);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== "church-home-preview") return;
      if (!isHomeBlockId(event.data.block?.id) || !["PL", "UA", "EN", "DE", "ES"].includes(event.data.locale)) return;
      setPreview({ block: event.data.block, locale: event.data.locale });
    };
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: "church-home-preview-ready" }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);
  if (!preview) return <p className="home-preview-wait" role="status">Oczekiwanie na blok z edytora…</p>;
  return <LocaleScope locale={preview.locale}><div className="site-shell home-preview-document" lang={localeTag(preview.locale)} inert>{homeBlockVisible(preview.block) ? preview.block.id === "about" ? <AboutContent block={preview.block} locale={preview.locale}/> : preview.block.id === "social-news" ? <SocialNewsContent block={preview.block} locale={preview.locale}/> : <HomepageBlock block={preview.block} locale={preview.locale}/> : <p className="home-preview-wait">Blok ukryty — nie będzie wyświetlany na stronie głównej.</p>}</div></LocaleScope>;
}
