import type { Locale } from "./news-model";

export const metadataCopy: Record<string, Record<Locale, { title: string; description: string }>> = {
  "/": {
    DE: {"title": "Kirchengemeinde", "description": "Entdecke unsere Gemeinde, Gottesdienste, Treffen und Angebote für deinen ersten Besuch."},
    ES: {"title": "Comunidad cristiana", "description": "Conoce nuestra comunidad, los cultos, los encuentros y la información para tu primera visita."},
    PL: { title: "Wspólnota demonstracyjna w mieście demonstracyjnym", description: "Poznaj Wspólnota demonstracyjna Wspólnota. Informacje o wspólnocie, nabożeństwach, spotkaniach i pierwszej wizycie." },
    UA: { title: "Демонстраційна громада", description: "Познайомтеся з церковною громадою у демонстраційному місті. Інформація про спільноту, богослужіння, зустрічі та перший візит." },
    EN: { title: "Demonstration community", description: "Discover the Demonstration community. Find information about our community, worship services, gatherings and your first visit." },
  },
  "/o-nas": {
    DE: {"title": "Über uns", "description": "Lerne unsere Gemeinde, unseren Glauben und unser gemeinsames Leben kennen."},
    ES: {"title": "Sobre nosotros", "description": "Conoce nuestra comunidad, nuestra fe y nuestra vida en común."},
    PL: { title: "O nas", description: "Poznaj naszą wspólnotę w mieście demonstracyjnym: w co wierzymy, jak rozumiemy chrześcijaństwo i co jest dla nas ważne w codziennym życiu." },
    UA: { title: "Про нас", description: "Дізнайтеся про нашу громаду у демонстраційному місті: у що ми віримо, як розуміємо християнство та що для нас важливо в щоденному житті." },
    EN: { title: "About us", description: "Get to know our church community in the demonstration city: what we believe, how we understand Christianity and what matters to us in everyday life." },
  },
  "/kontakt": {
    DE: {"title": "Kontakt", "description": "Kontaktdaten, Adresse und Informationen für deinen Besuch."},
    ES: {"title": "Contacto", "description": "Datos de contacto, dirección e información para tu visita."},
    PL: { title: "Kontakt", description: "Skontaktuj się z wspólnotą w mieście demonstracyjnym. Sprawdź dane kontaktowe, adres Domu Modlitwy oraz informacje przydatne przed wizytą." },
    UA: { title: "Контакти", description: "Зв’яжіться з церковною громадою у демонстраційному місті. Контактні дані, адреса Дому молитви та інформація перед відвідуванням." },
    EN: { title: "Contact", description: "Contact the Demonstration community. Find contact details, the House of Prayer address and useful information before visiting." },
  },
  "/kazania": {
    DE: {"title": "Predigten", "description": "Höre Predigten und suche nach Titel, Prediger, Bibelstelle oder Reihe."},
    ES: {"title": "Predicaciones", "description": "Escucha las predicaciones y busca por título, predicador, pasaje bíblico o serie."},
    PL: { title: "Nauczanie", description: "Posłuchaj kazań wspólnoty w mieście demonstracyjnym. Przeglądaj nagrania i wyszukuj nauczanie według tytułu, kaznodziei, fragmentu Biblii lub serii." },
    UA: { title: "Навчання", description: "Слухайте проповіді церковної громади у демонстраційному місті. Шукайте записи за назвою, проповідником, уривком Біблії або серією." },
    EN: { title: "Teaching", description: "Listen to sermons from the Demonstration community. Browse recordings by title, preacher, Bible passage or series." },
  },
  "/aktualnosci": {
    DE: {"title": "Neuigkeiten", "description": "Aktuelle Nachrichten und Informationen aus unserer Gemeinde."},
    ES: {"title": "Noticias", "description": "Noticias e información de nuestra comunidad."},
    PL: { title: "Aktualności", description: "Sprawdź, co dzieje się we wspólnocie w mieście demonstracyjnym. Informacje z życia wspólnoty i dostępne kanały aktualności w jednym miejscu." },
    UA: { title: "Новини", description: "Дізнайтеся, що відбувається у церковній громаді у демонстраційному місті. Інформація з життя спільноти та доступні канали новин." },
    EN: { title: "News", description: "See what is happening at the Demonstration community. Find community updates and available news channels in one place." },
  },
  "/wydarzenia": {
    DE: {"title": "Nächste Veranstaltungen", "description": "Veröffentlichte Veranstaltungen mit Terminen, Orten und weiteren Informationen."},
    ES: {"title": "Próximos eventos", "description": "Eventos publicados con fechas, lugares y más información."},
    PL: { title: "Najbliższe wydarzenia", description: "Sprawdź opublikowane wydarzenia wspólnoty w mieście demonstracyjnym. Poznaj terminy, miejsca i szczegóły spotkań, do których możesz dołączyć." },
    UA: { title: "Найближчі події", description: "Перегляньте опубліковані події церковної громади у демонстраційному місті: дати, місця та подробиці зустрічей, до яких можна долучитися." },
    EN: { title: "Upcoming events", description: "Explore published events at the Demonstration community. Find dates, locations and details of gatherings you can join." },
  },
  "/wesprzyj-nas": {
    DE: {"title": "Unterstütze uns", "description": "Entdecke unsere Projekte und Möglichkeiten, die Gemeinde zu unterstützen."},
    ES: {"title": "Apóyanos", "description": "Descubre nuestros proyectos y las formas de apoyar a la comunidad."},
    PL: { title: "Wesprzyj nas", description: "Dowiedz się, jak wesprzeć działalność wspólnoty w mieście demonstracyjnym. Poznaj opublikowane projekty wspólnoty i dostępne sposoby wsparcia." },
    UA: { title: "Підтримайте нас", description: "Дізнайтеся, як підтримати церковну громаду у демонстраційному місті. Перегляньте опубліковані проєкти спільноти та способи підтримки." },
    EN: { title: "Support us", description: "Find out how to support the Demonstration community. Explore published community projects and available ways to help." },
  },
  "/polityka-prywatnosci": {
    DE: {"title": "Datenschutz", "description": "Informationen zur Verarbeitung personenbezogener Daten und deinen Rechten."},
    ES: {"title": "Privacidad", "description": "Información sobre el tratamiento de datos personales y tus derechos."},
    PL: { title: "Polityka prywatności", description: "Informacje o przetwarzaniu danych osobowych we wspólnocie w mieście demonstracyjnym, prawach osób oraz kontakcie w sprawach prywatności." },
    UA: { title: "Політика конфіденційності", description: "Інформація про обробку персональних даних у церковній громаді у демонстраційному місті, права осіб і контакти з питань конфіденційності." },
    EN: { title: "Privacy policy", description: "Information about personal data processing at the Demonstration community, your rights and contact details for privacy matters." },
  },
};

export const socialImageVersion = "20261219";
