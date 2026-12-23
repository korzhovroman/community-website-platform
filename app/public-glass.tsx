"use client";

import { useEffect, useState } from "react";
import {useInstallation} from "./locale-provider";

let material: Promise<typeof import("./public-glass-material")> | undefined;

export function GlassMaterial() {
  const enabled=useInstallation().glassEnabled??true;
  const [Surface, setSurface] = useState<typeof import("./public-glass-material").default | null>(null);
  useEffect(() => {
    if(!enabled)return;
    let active = true;
    const preference = matchMedia("(forced-colors: active), (prefers-reduced-motion: reduce)");
    const load = () => {
      if (preference.matches) return;
      material ??= import("./public-glass-material");
      void material.then(module => {
        if (active && !preference.matches) setSurface(() => module.default);
      }).catch(() => { material = undefined; });
    };
    const changePreference = () => { if (preference.matches) setSurface(null); else if (material) load(); };
    if (material) load();
    // Refraction is decorative; first interaction loads it without replacing controls.
    window.addEventListener("pointerdown", load, { once: true, passive: true });
    window.addEventListener("keydown", load, { once: true });
    preference.addEventListener("change", changePreference);
    return () => {
      active = false;
      window.removeEventListener("pointerdown", load);
      window.removeEventListener("keydown", load);
      preference.removeEventListener("change", changePreference);
    };
  }, [enabled]);
  return <div className="public-glass-material" data-enabled={enabled} data-ready={enabled&&Boolean(Surface)} aria-hidden="true">{enabled&&Surface && <Surface/>}</div>;
}
