import type { Locale } from "./news-model";
import { translate } from "./i18n";

// Legal-page copy stays on the server instead of enlarging the shared UI dictionary.
const messages = [
  ["Klauzula informacyjna", "Інформаційне повідомлення", "Information notice"],
  ["Klauzula informacyjna dotycząca przetwarzania danych osobowych we wspólnocie w mieście demonstracyjnym.", "Інформаційне повідомлення про обробку персональних даних у церковній громаді у демонстраційному місті.", "Personal data processing notice for the Demonstration community."],
  ["Poniżej znajduje się oryginalny tekst w języku polskim. Tłumaczenie nie jest jeszcze dostępne.", "Нижче наведено оригінальний текст польською мовою. Переклад поки що недоступний.", "The original Polish text appears below. A translation is not yet available."],
  ["Tekst źródłowy", "Текст джерела", "Source text"],
] as const;

export function legalText(source: string, locale: Locale) {
  const message = messages.find(row => row[0] === source);
  return message ? message[locale === "UA" ? 1 : locale === "EN" ? 2 : 0] : translate(source, locale);
}
