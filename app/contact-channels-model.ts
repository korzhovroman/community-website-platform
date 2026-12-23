import { footerLinkAllowed } from "./footer-model";

export const contactChannels = [
  { key: "phone", field: "contactPhone", label: "Telefon", kind: "phone", source: "000 000 101" },
  { key: "email", field: "contactEmail", label: "E-mail", kind: "email", source: "contact@example.invalid" },
  { key: "whatsapp", field: "contactWhatsapp", label: "WhatsApp", kind: "whatsapp", source: "" },
  { key: "telegram", field: "contactTelegram", label: "Telegram", kind: "url", source: "" },
  { key: "facebook", field: "contactFacebook", label: "Facebook", kind: "url", source: "" },
  { key: "instagram", field: "contactInstagram", label: "Instagram", kind: "url", source: "" },
  { key: "youtube", field: "contactYoutube", label: "YouTube", kind: "url", source: "" },
  { key: "address", field: "contactAddress", label: "Miejsce spotkania / adres", kind: "address", source: "" },
] as const;
export type ContactChannel = typeof contactChannels[number];
export const socialContactChannels = contactChannels.filter(channel => channel.kind === "url" || channel.kind === "whatsapp");
export const gatheringContactParts = [{ key: "contact", label: "Kontakt do spotkania" }, ...contactChannels.map(channel => ({ key: `contact-${channel.key}`, label: channel.label, parent: "contact" }))];
export const socialContactParts = [{ key: "socials", label: "Media społecznościowe i komunikatory" }, ...socialContactChannels.map(channel => ({ key: `contact-${channel.key}`, label: channel.label, parent: "socials" }))];
export const contactFields = contactChannels.map(channel => ({ key: channel.field, label: `${channel.label}${channel.kind === "whatsapp" ? " — numer z kodem kraju" : channel.key === "telegram" ? " — pełny adres https://t.me/…" : channel.kind === "url" ? " — pełny adres https://" : ""} (opcjonalne)`, source: channel.source, optional: true, multiline: channel.kind === "address", max: channel.kind === "phone" || channel.kind === "whatsapp" ? 30 : 1000 }));
export function contactHref(channel: ContactChannel, value: string): string | null {
  if (!value.trim()) return null;
  if (channel.kind === "url") return /^https:\/\//.test(value) && footerLinkAllowed(value) ? value : null;
  if (channel.kind === "email") return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value) ? `mailto:${value}` : null;
  if (channel.kind === "address") return `https://maps.google.com/?q=${encodeURIComponent(value)}`;
  if (!/^\+?[0-9 ()-]{7,30}$/.test(value)) return null;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  const international = !value.startsWith("+") && digits.length === 9 ? `48${digits}` : digits;
  return channel.kind === "whatsapp" ? `https://wa.me/${international}` : `tel:+${international}`;
}
