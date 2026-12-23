import type { Locale } from "./news-model";

export type ArchivedSermon = { slug: string; title: string; date: string; preacher: string; bibleReference: string; related: { id: string; title: string }[] };
export const archivedSermons: ArchivedSermon[] = [];
export const findArchivedSermon = (slug: string) => archivedSermons.find(item => item.slug === slug);
export const archivedSermonCopy: Record<Locale, { archive: string; library: string; date: string; preacher: string; passage: string; unavailable: string; notice: string; related: string }> = {
  DE: { archive: "Predigtarchiv", library: "Alle Predigten", date: "Datum", preacher: "Prediger", passage: "Bibelstelle", unavailable: "Aufnahme nicht verfügbar", notice: "Für diese Predigt ist keine Aufnahme verfügbar.", related: "Weitere Aufnahmen" },
  ES: { archive: "Archivo de predicaciones", library: "Todas las predicaciones", date: "Fecha", preacher: "Predicador", passage: "Pasaje bíblico", unavailable: "Grabación no disponible", notice: "No hay ninguna grabación disponible para esta predicación.", related: "Grabaciones relacionadas" },
  PL: { archive: "Archiwum nauczania", library: "Wszystkie kazania", date: "Data", preacher: "Kaznodzieja", passage: "Fragment Biblii", unavailable: "Nagranie niedostępne", notice: "Na poprzedniej stronie nie było pliku audio dla tego kazania. Zachowaliśmy jego datę, autora i fragment Biblii.", related: "Powiązane nagrania" },
  UA: { archive: "Архів проповідей", library: "Усі проповіді", date: "Дата", preacher: "Проповідник", passage: "Біблійний уривок", unavailable: "Запис недоступний", notice: "На попередньому сайті для цієї проповіді не було аудіофайлу. Збережено дату, ім’я проповідника та біблійний уривок.", related: "Пов’язані записи" },
  EN: { archive: "Teaching archive", library: "All sermons", date: "Date", preacher: "Speaker", passage: "Bible passage", unavailable: "Recording unavailable", notice: "The previous site had no audio file for this sermon. Its date, speaker and Bible passage have been preserved.", related: "Related recordings" },
};

export function archivedSermonDescription(item: ArchivedSermon, locale: Locale) {
  const copy = archivedSermonCopy[locale];
  return `${item.title} — ${item.preacher}, ${item.date}. ${copy.unavailable}.`;
}
