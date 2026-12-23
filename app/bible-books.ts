// Protestant canon (39 OT + 27 NT); Polish names shared by the editor, API and catalogue.
// Canon reference: https://biblia.tb.org.pl/biblia-warszawska/
export const BIBLE_BOOK_GROUPS = [
  {
    label: "Stary Testament",
    books: [
      "Księga Rodzaju", "Księga Wyjścia", "Księga Kapłańska", "Księga Liczb",
      "Księga Powtórzonego Prawa", "Księga Jozuego", "Księga Sędziów", "Księga Rut",
      "1 Księga Samuela", "2 Księga Samuela", "1 Księga Królewska", "2 Księga Królewska",
      "1 Księga Kronik", "2 Księga Kronik", "Księga Ezdrasza", "Księga Nehemiasza",
      "Księga Estery", "Księga Hioba", "Księga Psalmów", "Księga Przypowieści Salomona",
      "Księga Kaznodziei Salomona", "Pieśń nad Pieśniami", "Księga Izajasza",
      "Księga Jeremiasza", "Treny Jeremiasza", "Księga Ezechiela", "Księga Daniela",
      "Księga Ozeasza", "Księga Joela", "Księga Amosa", "Księga Abdiasza",
      "Księga Jonasza", "Księga Micheasza", "Księga Nahuma", "Księga Habakuka",
      "Księga Sofoniasza", "Księga Aggeusza", "Księga Zachariasza", "Księga Malachiasza",
    ],
  },
  {
    label: "Nowy Testament",
    books: [
      "Ewangelia Mateusza", "Ewangelia Marka", "Ewangelia Łukasza", "Ewangelia Jana",
      "Dzieje Apostolskie", "List do Rzymian", "1 List do Koryntian", "2 List do Koryntian",
      "List do Galacjan", "List do Efezjan", "List do Filipian", "List do Kolosan",
      "1 List do Tesaloniczan", "2 List do Tesaloniczan", "1 List do Tymoteusza",
      "2 List do Tymoteusza", "List do Tytusa", "List do Filemona", "List do Hebrajczyków",
      "List Jakuba", "1 List Piotra", "2 List Piotra", "1 List Jana", "2 List Jana",
      "3 List Jana", "List Judy", "Objawienie Jana",
    ],
  },
] as const;

export const BIBLE_BOOKS: readonly string[] = BIBLE_BOOK_GROUPS.flatMap(group => [...group.books]);
export function isBibleBook(value: unknown): value is string {
  return typeof value === "string" && BIBLE_BOOKS.includes(value);
}
