export type EditorialSection = "sermons" | "news" | "events" | "weeklyPrayer" | "support" | "homepage" | "about" | "contact" | "gatherings" | "social-news" | "footer" | "appointments" | "users" | "site-settings" | "account" | "profile" | "smtp" | "pages" | "theme" | "calendar" | "design" | "privacy" | "consent" | "participant-data";
export type EditorRole = "administrator" | "author";
type Item = { id: EditorialSection; label: string };
export type EditorialGroup = { id: string; label: string; items: Item[] };
export function editorialGroups(role: EditorRole): EditorialGroup[] {
  return [
    { id: "sermons", label: "Kazania", items: [{ id: "sermons", label: "Kazania" }] },
    { id: "content", label: "Treści", items: [...(role === "administrator" ? [{id:"calendar" as const,label:"Kalendarz i zapisy"}] : []), { id: "news", label: "Aktualności" }, { id: "events", label: "Wydarzenia" }, { id: "weeklyPrayer", label: "Modlitwa tygodnia" }, { id: "support", label: "Projekty wsparcia" }] },
    ...(role === "administrator" ? [
      { id: "website", label: "Witryna", items: [{ id: "pages", label: "Konstruktor stron" }, { id: "design", label: "Projekt witryny" }, { id: "profile", label: "Profil wspólnoty" }, {id: "privacy", label: "Polityka prywatności"}, {id:"consent",label:"Zgoda przy zapisach"},{ id: "homepage", label: "Strona główna" }, { id: "about", label: "O nas" }, { id: "contact", label: "Kontakt" }, { id: "gatherings", label: "Poznajmy się" }, { id: "social-news", label: "Media społecznościowe" }] as Item[] },
      { id: "appointments", label: "Spotkania prywatne", items: [{ id: "appointments", label: "Osoby i zapisy" }] as Item[] },
      { id: "settings", label: "Ustawienia", items: [{ id: "smtp", label: "Poczta i logowanie" }, {id:"participant-data",label:"Dane uczestników"}, { id: "users", label: "Użytkownicy" }, { id: "site-settings", label: "Google i statystyki" }] as Item[] },
    ] : []),
  ];
}
export function editorialSection(search: string, role: EditorRole): EditorialSection {
  const id = new URLSearchParams(search).get("section");
  if(role==="administrator"&&(id==="theme"||id==="footer"))return id;
  return id === "account" || editorialGroups(role).some(group => group.items.some(item => item.id === id)) ? id as EditorialSection : "sermons";
}
export function editorialUrl(href: string, section: EditorialSection): string {
  if (!["account","theme","footer"].includes(section) && !editorialGroups("administrator").some(group => group.items.some(item => item.id === section))) throw new Error("Nieznany dział panelu.");
  const url = new URL(href); url.searchParams.set("section", section);
  return url.pathname + url.search + url.hash;
}
