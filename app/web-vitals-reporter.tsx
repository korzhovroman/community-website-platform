"use client";
import { useCallback, useRef } from "react";
import { useReportWebVitals } from "next/web-vitals";

export function WebVitalsReporter({ sampleRate }: { sampleRate: number }) {
  const sampled = useRef<boolean | null>(null);
  const report = useCallback<Parameters<typeof useReportWebVitals>[0]>(metric => {
    const match = /^\/(pl|uk|en)(?:\/(aktualnosci|wydarzenia|kazania)(\/[^/]+)?)?\/?$/.exec(location.pathname);
    if (!match || !["LCP", "INP", "CLS", "FCP", "TTFB"].includes(metric.name)) return;
    sampled.current ??= Math.random() < sampleRate;
    if (!sampled.current) return;
    // Send route categories, never article slugs, query strings, form contents,
    // account IDs, or private routes. The metric ID is random and not persisted.
    const route = match[2] ? match[2] + (match[3] ? "/detail" : "") : "home";
    const payload = { name: metric.name, value: metric.value, id: metric.id, locale: match[1], route, device: matchMedia("(max-width: 700px)").matches ? "mobile" : "desktop" };
    navigator.sendBeacon?.("/api/performance", new Blob([JSON.stringify(payload)], { type: "application/json" }));
  }, [sampleRate]);
  useReportWebVitals(report);
  return null;
}
