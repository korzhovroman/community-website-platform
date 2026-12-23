import type { CSSProperties } from "react";

export const fonts = { system: "system-ui,sans-serif", serif: "Georgia,serif", humanist: "Trebuchet MS,system-ui,sans-serif", arial:"Arial,Helvetica,sans-serif", verdana:"Verdana,Geneva,sans-serif", tahoma:"Tahoma,Verdana,sans-serif", palatino:"Palatino,Georgia,serif", times:"Times New Roman,Times,serif", monospace:"ui-monospace,monospace" } as const;
type Font = keyof typeof fonts;
export type Theme = {
  bodyFont: Font; headingFont: Font; background: string; text: string; accent: string;
  buttonStyle: "solid" | "outline"; buttonRadius: number; buttonSize: number;
  buttonPaddingX: number; buttonPaddingY: number; contentWidth: number; sectionSpacing: number;
};
export const defaultTheme: Theme = {
  bodyFont: "system", headingFont: "serif", background: "#f3f6f2", text: "#153832", accent: "#194d44",
  buttonStyle: "solid", buttonRadius: 14, buttonSize: 18, buttonPaddingX: 16, buttonPaddingY: 10,
  contentWidth: 960, sectionSpacing: 32,
};
const ranges = { buttonRadius: [0, 40], buttonSize: [14, 30], buttonPaddingX: [8, 40], buttonPaddingY: [6, 24], contentWidth: [600, 1440], sectionSpacing: [12, 72] } as const;
export type ThemeNumericKey = keyof typeof ranges;
export const themeRanges = ranges;
export const validColor = (value: unknown): value is string => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
export function colorLuminance(color: string) {
  const values = [1,3,5].map(i => parseInt(color.slice(i,i+2),16) / 255).map(v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  return values[0]*.2126 + values[1]*.7152 + values[2]*.0722;
}
export function contrastRatio(a: string, b: string) {
  const x = colorLuminance(a), y = colorLuminance(b);
  return (Math.max(x,y)+.05) / (Math.min(x,y)+.05);
}
export function parseTheme(input: unknown): Theme {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Nieprawidłowy wygląd.");
  const item = input as Record<string, unknown>;
  if (Object.keys(item).length !== Object.keys(defaultTheme).length || Object.keys(item).some(k => !Object.hasOwn(defaultTheme,k))) throw new Error("Nieobsługiwane ustawienia.");
  for (const key of ["bodyFont", "headingFont"] as const) {
    if (typeof item[key] !== "string" || !Object.hasOwn(fonts, item[key])) throw new Error("Nieobsługiwany krój pisma.");
  }
  for(const key of ["background","text","accent"] as const) if(!validColor(item[key])) throw new Error("Kolor musi mieć postać #RRGGBB.");
  for (const [key,[min,max]] of Object.entries(ranges)) {
    const value = item[key];
    if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) throw new Error("Wartość poza zakresem: "+key);
  }
  if (item.buttonStyle !== "solid" && item.buttonStyle !== "outline") throw new Error("Nieobsługiwany styl przycisku.");
  return {...item} as Theme;
}
export function validateThemeForPublish(theme: Theme){
  if(contrastRatio(theme.text, theme.background)<4.5) throw new Error("Zwiększ kontrast tekstu względem tła (minimum 4,5:1).");
  if(theme.buttonStyle==="outline" && contrastRatio(theme.accent,theme.background)<4.5) throw new Error("Zwiększ kontrast przycisku z obrysem względem tła.");
}
export function themeCssVariables(theme: Theme): CSSProperties {
  const t = parseTheme(theme);
  return {
    "--theme-font-body": fonts[t.bodyFont], "--theme-font-headings": fonts[t.headingFont],
    "--theme-background": t.background, "--theme-text": t.text,
    "--theme-accent": t.accent, "--theme-accent-text": t.buttonStyle === "outline" ? t.accent : colorLuminance(t.accent) > .179 ? "#000000" : "#ffffff",
    "--theme-button-radius": t.buttonRadius+"px", "--theme-button-size": t.buttonSize+"px",
    "--theme-button-padding-x": t.buttonPaddingX+"px", "--theme-button-padding-y": t.buttonPaddingY+"px",
    "--theme-button-border": t.accent,
    "--theme-button-background": t.buttonStyle === "outline" ? "transparent" : t.accent,
    "--theme-content-width": t.contentWidth+"px", "--theme-section-spacing": t.sectionSpacing+"px",
  } as CSSProperties;
}
