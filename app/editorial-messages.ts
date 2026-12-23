import {mapGroupsMessages} from "./site-pages/map-groups-messages";
import {designExtensionMessages} from "./design/extension-messages";
import {registrationMessages} from "./calendar/registration-messages";
import {timeZoneMessages} from "./time-zone-messages";
import {participantDataMessages} from "./participant-data/messages";
import {consentUiMessages} from "./rsvp-consent/ui-messages";
export const editorialMessages:Record<string,readonly [string,string,string,string]>={
  ...mapGroupsMessages,
  ...timeZoneMessages,
  ...registrationMessages,
  ...designExtensionMessages,
  ...consentUiMessages,
  ...participantDataMessages,
  "Dokument polityki jest za duży.": ["Документ політики завеликий.", "The policy document is too large.", "Das Dokument ist zu groß.", "El documento de la política es demasiado grande."],
  "Wróć do polityki prywatności": ["Повернутися до політики конфіденційності", "Back to privacy policy", "Zurück zur Datenschutzerklärung", "Volver a la política de privacidad"],
  "Wczytano aktualną politykę.": ["Завантажено актуальну політику.", "Current policy loaded.", "Aktuelle Erklärung geladen.", "Política actual cargada."],
  "Opublikowano politykę we wszystkich językach.": ["Політику опубліковано всіма мовами.", "Policy published in all languages.", "Erklärung in allen Sprachen veröffentlicht.", "Política publicada en todos los idiomas."],
  "Polityka nie została jeszcze opublikowana.": ["Політику ще не опубліковано.", "The policy has not been published yet.", "Die Erklärung wurde noch nicht veröffentlicht.", "La política aún no se ha publicado."],
  "Polityka ma wersję opublikowaną.": ["Політика має опубліковану версію.", "The policy has a published version.", "Die Erklärung hat eine veröffentlichte Version.", "La política tiene una versión publicada."],
  "Nieprawidłowa wersja polityki.": ["Неправильна версія політики.", "Invalid policy revision.", "Ungültige Version der Erklärung.", "Revisión de la política no válida."],
  "Uzupełnij rozpoczęte tłumaczenia polityki albo wyczyść oba pola.": ["Завершіть початі переклади політики або очистьте обидва поля.", "Complete the started policy translations or clear both fields.", "Vervollständige begonnene Übersetzungen oder leere beide Felder.", "Completa las traducciones iniciadas o vacía ambos campos."],
  "Uzupełnij tytuł i treść polityki w domyślnym języku strony.": ["Заповніть заголовок і текст політики основною мовою сайту.", "Enter the policy title and body in the website’s default language.", "Gib Titel und Text der Erklärung in der Standardsprache der Website ein.", "Introduce el título y el texto de la política en el idioma principal del sitio."],
  "Nieprawidłowa wersja językowa polityki.": ["Неправильна мовна версія політики.", "Invalid policy language version.", "Ungültige Sprachversion der Erklärung.", "Versión de idioma de la política no válida."],
  "Nieprawidłowa polityka prywatności.": ["Неправильна політика конфіденційності.", "Invalid privacy policy.", "Ungültige Datenschutzerklärung.", "Política de privacidad no válida."],
  "Nie można potwierdzić zapisu polityki.": ["Не вдалося підтвердити збереження політики.", "Cannot confirm the policy was saved.", "Das Speichern der Erklärung konnte nicht bestätigt werden.", "No se puede confirmar el guardado de la política."],
  "Politykę zmieniono w innym oknie. Wczytaj aktualną wersję.": ["Політику змінено в іншому вікні. Завантажте актуальну версію.", "The policy changed in another window. Load the current version.", "Die Erklärung wurde in einem anderen Fenster geändert. Lade die aktuelle Version.", "La política cambió en otra ventana. Carga la versión actual."],
  "Nieprawidłowy format.": ["Неправильний формат.", "Invalid format.", "Ungültiges Format.", "Formato no válido."],
  "Nie można odczytać polityki prywatności.": ["Не вдалося прочитати політику конфіденційності.", "Cannot read the privacy policy.", "Die Datenschutzerklärung konnte nicht geladen werden.", "No se puede cargar la política de privacidad."],
  "Dostęp tylko dla administratora.": ["Доступ лише для адміністратора.", "Administrator access only.", "Zugriff nur für Administratoren.", "Acceso solo para administradores."],
  "Link w formularzu zapisów prowadzi wyłącznie do opublikowanej polityki. Ten edytor nie ustawia zgód, okresu przechowywania ani usuwania danych.": ["Посилання у формі запису веде лише до опублікованої політики. Цей редактор не налаштовує згоди, строк зберігання чи видалення даних.", "The registration form links only to the published policy. This editor does not configure consent, retention or data deletion.", "Das Anmeldeformular verlinkt nur die veröffentlichte Erklärung. Dieser Editor konfiguriert keine Einwilligung, Aufbewahrung oder Datenlöschung.", "El formulario de inscripción enlaza solo la política publicada. Este editor no configura consentimiento, conservación ni eliminación de datos."],
  "Zapisz szkic, aby otworzyć jego prywatny podgląd.": ["Збережіть чернетку, щоб відкрити її приватний перегляд.", "Save the draft to open its private preview.", "Speichere den Entwurf, um seine private Vorschau zu öffnen.", "Guarda el borrador para abrir su vista previa privada."],
  "Wczytaj aktualną wersję": ["Завантажити актуальну версію", "Load current version", "Aktuelle Version laden", "Cargar versión actual"],
  "Opublikuj politykę": ["Опублікувати політику", "Publish policy", "Erklärung veröffentlichen", "Publicar política"],
  "Wszystkie języki zapisujesz i publikujesz razem. Rozpoczęte tłumaczenie musi mieć tytuł i treść. Aby użyć języka głównego, wyczyść oba pola.": ["Усі мови зберігаються й публікуються разом. Початий переклад повинен мати заголовок і текст. Щоб використати основну мову, очистьте обидва поля.", "All languages are saved and published together. A started translation needs a title and body. To use the default language, clear both fields.", "Alle Sprachen werden gemeinsam gespeichert und veröffentlicht. Eine begonnene Übersetzung braucht Titel und Text. Leere beide Felder, um die Standardsprache zu verwenden.", "Todos los idiomas se guardan y publican juntos. Una traducción iniciada necesita título y texto. Vacía ambos campos para usar el idioma principal."],
  "Treść polityki": ["Текст політики", "Policy text", "Text der Erklärung", "Texto de la política"],
  "Tytuł polityki": ["Заголовок політики", "Policy title", "Titel der Erklärung", "Título de la política"],
  "Brakujący przekład korzysta z głównego języka z wyraźnym oznaczeniem. Ukrycie języka witryny nie usuwa tekstu.": ["За відсутності перекладу використовується основна мова з явною позначкою. Приховування мови сайту не видаляє текст.", "Missing translations use the default language with a visible notice. Hiding a website language does not delete its text.", "Fehlende Übersetzungen verwenden die Standardsprache mit sichtbarem Hinweis. Das Ausblenden einer Websitesprache löscht keinen Text.", "Las traducciones ausentes usan el idioma principal con un aviso visible. Ocultar un idioma del sitio no elimina su texto."],
  "Język wymagany przy publikacji:": ["Обов’язкова мова публікації:", "Required publication language:", "Erforderliche Veröffentlichungssprache:", "Idioma obligatorio al publicar:"],
  "Wersje językowe": ["Мовні версії", "Language versions", "Sprachversionen", "Versiones de idioma"],
  "Edytor polityki prywatności": ["Редактор політики конфіденційності", "Privacy policy editor", "Datenschutzerklärungseditor", "Editor de política de privacidad"],
  "Przygotuj własny dokument. Zapis szkicu nie zmienia opublikowanej polityki.": ["Підготуйте власний документ. Збереження чернетки не змінює опубліковану політику.", "Prepare your own document. Saving a draft does not change the published policy.", "Erstelle dein eigenes Dokument. Das Speichern eines Entwurfs ändert die veröffentlichte Erklärung nicht.", "Prepara tu propio documento. Guardar un borrador no cambia la política publicada."],
  "Powitanie i pierwsza wizyta": ["Привітання та перший візит", "Welcome and first visit", "Willkommen und erster Besuch", "Bienvenida y primera visita"],
  "Przycisk o spotkaniu": ["Кнопка про зустріч", "Meeting information button", "Schaltfläche zur Veranstaltung", "Botón de información del encuentro"],
  "Kiedy": ["Коли", "When", "Wann", "Cuándo"],
  "Godzina": ["Час", "Time", "Uhrzeit", "Hora"],
  "Dojazd": ["Як дістатися", "Directions", "Anfahrt", "Cómo llegar"],
  "Parking — opis": ["Паркування — опис", "Parking description", "Parken – Beschreibung", "Descripción del aparcamiento"],
  "Przycisk mapy": ["Кнопка карти", "Map button", "Kartenschaltfläche", "Botón del mapa"],
  "Informacja 1 — opis": ["Інформація 1 — опис", "Information 1 — description", "Information 1 – Beschreibung", "Información 1 — descripción"],
  "Informacja 2 — opis": ["Інформація 2 — опис", "Information 2 — description", "Information 2 – Beschreibung", "Información 2 — descripción"],
  "Informacja 3 — opis": ["Інформація 3 — опис", "Information 3 — description", "Information 3 – Beschreibung", "Información 3 — descripción"],
  "Karta 1 — etykieta": ["Картка 1 — мітка", "Card 1 — label", "Karte 1 – Bezeichnung", "Tarjeta 1 — etiqueta"],
  "Karta 1 — opis": ["Картка 1 — опис", "Card 1 — description", "Karte 1 – Beschreibung", "Tarjeta 1 — descripción"],
  "Karta 1 — alt": ["Картка 1 — alt", "Card 1 — alt", "Karte 1 – Alternativtext", "Tarjeta 1 — texto alternativo"],
  "Karta 2 — etykieta": ["Картка 2 — мітка", "Card 2 — label", "Karte 2 – Bezeichnung", "Tarjeta 2 — etiqueta"],
  "Karta 2 — opis": ["Картка 2 — опис", "Card 2 — description", "Karte 2 – Beschreibung", "Tarjeta 2 — descripción"],
  "Karta 2 — alt": ["Картка 2 — alt", "Card 2 — alt", "Karte 2 – Alternativtext", "Tarjeta 2 — texto alternativo"],
  "Zaproszenie do newslettera": ["Запрошення до розсилки", "Newsletter invitation", "Einladung zum Newsletter", "Invitación al boletín"],
  "Etykieta pola e-mail": ["Підпис поля електронної пошти", "Email field label", "Bezeichnung des E-Mail-Felds", "Etiqueta del correo electrónico"],
  "Informacja pod formularzem": ["Інформація під формою", "Information below the form", "Information unter dem Formular", "Información bajo el formulario"],
  "Opis na karcie": ["Опис на картці", "Card description", "Kartenbeschreibung", "Descripción de la tarjeta"],
  "Telefon (opcjonalne)": ["Телефон (необов’язково)", "Phone (optional)", "Telefon (optional)", "Teléfono (opcional)"],
  "E-mail (opcjonalne)": ["Електронна пошта (необов’язково)", "Email (optional)", "E-Mail (optional)", "Correo electrónico (opcional)"],
  "WhatsApp — numer z kodem kraju (opcjonalne)": ["WhatsApp — номер із кодом країни (необов’язково)", "WhatsApp — number with country code (optional)", "WhatsApp – Nummer mit Ländervorwahl (optional)", "WhatsApp — número con código de país (opcional)"],
  "Telegram — pełny adres https://t.me/… (opcjonalne)": ["Telegram — повна адреса https://t.me/… (необов’язково)", "Telegram — full https://t.me/… URL (optional)", "Telegram – vollständige https://t.me/…-Adresse (optional)", "Telegram — URL completa https://t.me/… (opcional)"],
  "Facebook — pełny adres https:// (opcjonalne)": ["Facebook — повна адреса https:// (необов’язково)", "Facebook — full https:// URL (optional)", "Facebook – vollständige https://-Adresse (optional)", "Facebook — URL completa https:// (opcional)"],
  "Instagram — pełny adres https:// (opcjonalne)": ["Instagram — повна адреса https:// (необов’язково)", "Instagram — full https:// URL (optional)", "Instagram – vollständige https://-Adresse (optional)", "Instagram — URL completa https:// (opcional)"],
  "YouTube — pełny adres https:// (opcjonalne)": ["YouTube — повна адреса https:// (необов’язково)", "YouTube — full https:// URL (optional)", "YouTube – vollständige https://-Adresse (optional)", "YouTube — URL completa https:// (opcional)"],
  "Miejsce spotkania / adres (opcjonalne)": ["Місце зустрічі / адреса (необов’язково)", "Meeting place / address (optional)", "Treffpunkt / Adresse (optional)", "Lugar del encuentro / dirección (opcional)"],
  "Kontakt do spotkania": ["Контакт щодо зустрічі", "Meeting contact", "Kontakt zur Veranstaltung", "Contacto del encuentro"],
  "WhatsApp": ["WhatsApp", "WhatsApp", "WhatsApp", "WhatsApp"],
  "Telegram": ["Telegram", "Telegram", "Telegram", "Telegram"],
  "Facebook": ["Facebook", "Facebook", "Facebook", "Facebook"],
  "Instagram": ["Instagram", "Instagram", "Instagram", "Instagram"],
  "YouTube": ["YouTube", "YouTube", "YouTube", "YouTube"],
  "Kontakt · strona": ["Контакти · сторінка", "Contact page", "Kontaktseite", "Página de contacto"],
  "Ulica i numer": ["Вулиця та номер", "Street and number", "Straße und Hausnummer", "Calle y número"],
  "Kod pocztowy i miasto": ["Поштовий індекс та місто", "Postal code and city", "Postleitzahl und Ort", "Código postal y ciudad"],
  "Media społecznościowe i komunikatory": ["Соціальні мережі та месенджери", "Social networks and messaging", "Soziale Medien und Messenger", "Redes sociales y mensajería"],
  "Stopka · wszystkie strony": ["Футер · усі сторінки", "Footer — all pages", "Fußzeile – alle Seiten", "Pie de página — todas las páginas"],
  "Wspólna stopka strony: logo, teksty, kontakt, adres, odnośniki i media społecznościowe. Zapisz szkic lub opublikuj zmiany we wszystkich językach.": ["Спільний футер сайту: логотип, тексти, контакти, адреса, посилання та соціальні мережі. Збережіть чернетку або опублікуйте зміни всіма мовами.", "Shared site footer: logo, text, contact details, address, links and social networks. Save a draft or publish changes in all languages.", "Gemeinsame Fußzeile: Logo, Texte, Kontakt, Adresse, Links und soziale Medien. Entwurf speichern oder Änderungen in allen Sprachen veröffentlichen.", "Pie común: logotipo, textos, contacto, dirección, enlaces y redes sociales. Guarda un borrador o publica los cambios en todos los idiomas."],
  "Opis pod nazwą": ["Опис під назвою", "Description below the name", "Beschreibung unter dem Namen", "Descripción bajo el nombre"],
  "Opis logo (alt)": ["Опис логотипу (alt)", "Logo alternative text", "Logo-Alternativtext", "Texto alternativo del logotipo"],
  "Hasło stopki (Enter = nowy wiersz)": ["Гасло футера (Enter = новий рядок)", "Footer tagline (Enter = new line)", "Fußzeilenmotto (Enter = neue Zeile)", "Lema del pie (Enter = nueva línea)"],
  "Adres (Enter = nowy wiersz)": ["Адреса (Enter = новий рядок)", "Address (Enter = new line)", "Adresse (Enter = neue Zeile)", "Dirección (Enter = nueva línea)"],
  "Nagłówek informacji": ["Заголовок інформації", "Information heading", "Informationsüberschrift", "Título de información"],
  "Polityka prywatności — podpis": ["Політика конфіденційності — підпис", "Privacy policy — label", "Datenschutzerklärung – Bezeichnung", "Política de privacidad — etiqueta"],
  "Polityka prywatności — adres": ["Політика конфіденційності — адреса", "Privacy policy — URL", "Datenschutzerklärung – Adresse", "Política de privacidad — URL"],
  "WhatsApp — numer z kodem kraju (opcjonalny)": ["WhatsApp — номер із кодом країни (необов’язково)", "WhatsApp — number with country code (optional)", "WhatsApp – Nummer mit Ländervorwahl (optional)", "WhatsApp — número con código de país (opcional)"],
  "Telegram — pełny adres https://t.me/… (opcjonalny)": ["Telegram — повна адреса https://t.me/… (необов’язково)", "Telegram — full https://t.me/… URL (optional)", "Telegram – vollständige https://t.me/…-Adresse (optional)", "Telegram — URL completa https://t.me/… (opcional)"],
  "Facebook — pełny adres https:// (opcjonalny)": ["Facebook — повна адреса https:// (необов’язково)", "Facebook — full https:// URL (optional)", "Facebook – vollständige https://-Adresse (optional)", "Facebook — URL completa https:// (opcional)"],
  "Instagram — pełny adres https:// (opcjonalny)": ["Instagram — повна адреса https:// (необов’язково)", "Instagram — full https:// URL (optional)", "Instagram – vollständige https://-Adresse (optional)", "Instagram — URL completa https:// (opcional)"],
  "YouTube — pełny adres https:// (opcjonalny)": ["YouTube — повна адреса https:// (необов’язково)", "YouTube — full https:// URL (optional)", "YouTube – vollständige https://-Adresse (optional)", "YouTube — URL completa https:// (opcional)"],
  "Logo w stopce": ["Логотип у футері", "Footer logo", "Logo in der Fußzeile", "Logotipo del pie"],
  "Informacje i odnośniki": ["Інформація та посилання", "Information and links", "Informationen und Links", "Información y enlaces"],
  "O nas · strona": ["Про нас · сторінка", "About us page", "Über-uns-Seite", "Página sobre nosotros"],
  "Facebook — adres profilu https://": ["Facebook — адреса профілю https://", "Facebook — https:// profile URL", "Facebook – https://-Profiladresse", "Facebook — URL del perfil https://"],
  "Instagram — adres profilu https://": ["Instagram — адреса профілю https://", "Instagram — https:// profile URL", "Instagram – https://-Profiladresse", "Instagram — URL del perfil https://"],
  "YouTube — adres profilu https://": ["YouTube — адреса профілю https://", "YouTube — https:// profile URL", "YouTube – https://-Profiladresse", "YouTube — URL del perfil https://"],

  "brak": ["немає", "missing", "fehlt", "falta"],
  "robocze": ["чернетка", "draft", "Entwurf", "borrador"],
  "Odrzucić niezapisane zmiany?": [
    "Відхилити незбережені зміни?",
    "Discard unsaved changes?",
    "Ungespeicherte Änderungen verwerfen?",
    "¿Descartar los cambios sin guardar?"
  ],
  "Szkic przed chwilą": [
    "Щойно створена чернетка",
    "Draft just created",
    "Gerade erstellter Entwurf",
    "Borrador recién creado"
  ],
  "Szkic": [
    "Чернетка",
    "Draft",
    "Entwurf",
    "Borrador"
  ],
  "Nowa aktualność": [
    "Нова новина",
    "New article",
    "Neue Nachricht",
    "Nueva noticia"
  ],
  "Uzupełnij tytuł w domyślnym języku strony.": [
    "Введіть заголовок основною мовою сайту.",
    "Enter a title in the website’s default language.",
    "Gib einen Titel in der Standardsprache der Website ein.",
    "Introduce un título en el idioma principal del sitio."
  ],
  "Opublikowane": [
    "Опубліковано",
    "Published",
    "Veröffentlicht",
    "Publicado"
  ],
  "Nie udało się zapisać.": [
    "Не вдалося зберегти.",
    "Could not save.",
    "Speichern fehlgeschlagen.",
    "No se pudo guardar."
  ],
  "Aktualność opublikowana i zapisana.": [
    "Новину збережено й опубліковано.",
    "Article saved and published.",
    "Nachricht gespeichert und veröffentlicht.",
    "Noticia guardada y publicada."
  ],
  "Zmiany zapisane w bazie.": [
    "Зміни збережено в базі.",
    "Changes saved to the database.",
    "Änderungen in der Datenbank gespeichert.",
    "Cambios guardados en la base de datos."
  ],
  "Wybierz obraz JPG, PNG, WebP lub AVIF.": [
    "Виберіть JPG, PNG, WebP або AVIF.",
    "Choose a JPG, PNG, WebP or AVIF image.",
    "Wähle ein Bild als JPG, PNG, WebP oder AVIF.",
    "Elige una imagen JPG, PNG, WebP o AVIF."
  ],
  "Obraz może mieć maksymalnie 8 MB.": [
    "Максимальний розмір зображення — 8 МБ.",
    "Images must be at most 8 MB.",
    "Bilder dürfen höchstens 8 MB groß sein.",
    "Las imágenes deben ocupar como máximo 8 MB."
  ],
  "Nie udało się przesłać obrazu.": [
    "Не вдалося завантажити зображення.",
    "Could not upload the image.",
    "Bild konnte nicht hochgeladen werden.",
    "No se pudo subir la imagen."
  ],
  "Obraz przesłany i od razu dodany do aktualności.": [
    "Зображення завантажено й додано до новини.",
    "Image uploaded and attached to the article.",
    "Bild hochgeladen und zur Nachricht hinzugefügt.",
    "Imagen subida y añadida a la noticia."
  ],
  "Obraz przesłany. Potwierdź prawa i kliknij Zapisz, aby dodać go do aktualności.": [
    "Зображення завантажено. Підтвердьте права й натисніть «Зберегти», щоб додати його до новини.",
    "Image uploaded. Confirm your rights and save to attach it to the article.",
    "Bild hochgeladen. Bestätige die Rechte und speichere, um es zur Nachricht hinzuzufügen.",
    "Imagen subida. Confirma los derechos y guarda para añadirla a la noticia."
  ],
  "Przeglądarka nie mogła odczytać pliku. Spróbuj ponownie lub zapisz obraz jako JPG albo PNG.": [
    "Браузер не зміг прочитати файл. Спробуйте знову або збережіть зображення як JPG чи PNG.",
    "The browser could not read the file. Try again or save it as JPG or PNG.",
    "Der Browser konnte die Datei nicht lesen. Erneut versuchen oder als JPG/PNG speichern.",
    "El navegador no pudo leer el archivo. Reinténtalo o guárdalo como JPG o PNG."
  ],
  "Najpierw wybierz aktualność.": [
    "Спочатку виберіть новину.",
    "Select an article first.",
    "Wähle zuerst eine Nachricht.",
    "Selecciona primero una noticia."
  ],
  "Obraz dodany do treści. Kliknij Zapisz, aby zachować zmiany.": [
    "Зображення додано до тексту. Натисніть «Зберегти».",
    "Image added to the text. Save to keep the changes.",
    "Bild in den Text eingefügt. Speichere die Änderungen.",
    "Imagen añadida al texto. Guarda los cambios."
  ],
  "Bez tytułu": [
    "Без заголовка",
    "Untitled",
    "Ohne Titel",
    "Sin título"
  ],
  "Nie udało się usunąć aktualności.": [
    "Не вдалося видалити новину.",
    "Could not delete the article.",
    "Nachricht konnte nicht gelöscht werden.",
    "No se pudo eliminar la noticia."
  ],
  "Aktualność została trwale usunięta.": [
    "Новину остаточно видалено.",
    "Article permanently deleted.",
    "Nachricht endgültig gelöscht.",
    "Noticia eliminada permanentemente."
  ],
  "Masz niezapisane zmiany. Opuścić ten widok?": [
    "Є незбережені зміни. Залишити цей екран?",
    "You have unsaved changes. Leave this view?",
    "Du hast ungespeicherte Änderungen. Ansicht verlassen?",
    "Hay cambios sin guardar. ¿Salir de esta vista?"
  ],
  "Nie udało się zakończyć sesji. Spróbuj ponownie.": [
    "Не вдалося завершити сеанс. Спробуйте знову.",
    "Could not end the session. Try again.",
    "Sitzung konnte nicht beendet werden. Erneut versuchen.",
    "No se pudo cerrar la sesión. Inténtalo de nuevo."
  ],
  "Treści publiczne": [
    "Публічні матеріали",
    "Public content",
    "Öffentliche Inhalte",
    "Contenido público"
  ],
  "Twórz, tłumacz, planuj i publikuj — wszystko w jednym miejscu.": [
    "Створюйте, перекладайте, плануйте й публікуйте в одному місці.",
    "Create, translate, schedule and publish in one place.",
    "Erstellen, übersetzen, planen und veröffentlichen an einem Ort.",
    "Crea, traduce, programa y publica en un solo lugar."
  ],
  "Lista aktualności": [
    "Список новин",
    "Article list",
    "Nachrichtenliste",
    "Lista de noticias"
  ],
  "Szukaj aktualności": [
    "Шукати новини",
    "Search articles",
    "Nachrichten suchen",
    "Buscar noticias"
  ],
  "Status aktualności": [
    "Статус новини",
    "Article status",
    "Nachrichtenstatus",
    "Estado de la noticia"
  ],
  "Wszystkie statusy": [
    "Усі статуси",
    "All statuses",
    "Alle Status",
    "Todos los estados"
  ],
  "Zaplanowane": [
    "Заплановано",
    "Scheduled",
    "Geplant",
    "Programado"
  ],
  "Archiwalne": [
    "Архів",
    "Archived",
    "Archiviert",
    "Archivado"
  ],
  "brak tłumaczeń": [
    "немає перекладів",
    "translations missing",
    "Übersetzungen fehlen",
    "faltan traducciones"
  ],
  "Edytor aktualności": [
    "Редактор новин",
    "Article editor",
    "Nachrichteneditor",
    "Editor de noticias"
  ],
  "Wszystkie zmiany zapisane": [
    "Усі зміни збережено",
    "All changes saved",
    "Alle Änderungen gespeichert",
    "Todos los cambios guardados"
  ],
  "Zapisz": [
    "Зберегти",
    "Save",
    "Speichern",
    "Guardar"
  ],
  "Opublikuj": [
    "Опублікувати",
    "Publish",
    "Veröffentlichen",
    "Publicar"
  ],
  "Wersja językowa": [
    "Мовна версія",
    "Language version",
    "Sprachversion",
    "Versión de idioma"
  ],
  "Tytuł —": [
    "Заголовок —",
    "Title —",
    "Titel —",
    "Título —"
  ],
  "Tytuł aktualności": [
    "Заголовок новини",
    "Article title",
    "Nachrichtentitel",
    "Título de la noticia"
  ],
  "Dodaj tłumaczenie tytułu": [
    "Додайте переклад заголовка",
    "Add a translated title",
    "Übersetzten Titel hinzufügen",
    "Añade una traducción del título"
  ],
  "Stan tłumaczenia": [
    "Стан перекладу",
    "Translation status",
    "Übersetzungsstatus",
    "Estado de la traducción"
  ],
  "Gotowe": [
    "Готово",
    "Ready",
    "Fertig",
    "Listo"
  ],
  "Robocze": [
    "Робоча версія",
    "In progress",
    "In Bearbeitung",
    "En curso"
  ],
  "Brak": [
    "Немає",
    "Missing",
    "Fehlt",
    "Falta"
  ],
  "Typ": [
    "Тип",
    "Type",
    "Typ",
    "Tipo"
  ],
  "Odbiorcy": [
    "Аудиторія",
    "Audience",
    "Zielgruppe",
    "Audiencia"
  ],
  "Wszyscy — publiczne": [
    "Усі — публічно",
    "Everyone — public",
    "Alle — öffentlich",
    "Todos — público"
  ],
  "Tylko zalogowani": [
    "Лише після входу",
    "Signed-in users only",
    "Nur angemeldete Nutzer",
    "Solo usuarios con sesión iniciada"
  ],
  "członkowie": [
    "учасники",
    "members",
    "Mitglieder",
    "miembros"
  ],
  "Tylko członkowie": [
    "Лише учасники",
    "Members only",
    "Nur Mitglieder",
    "Solo miembros"
  ],
  "Widoczna dla każdego na stronie i w aktualnościach.": [
    "Доступна всім на сайті та в новинах.",
    "Visible to everyone on the site and in news.",
    "Für alle auf der Website und in den Nachrichten sichtbar.",
    "Visible para todos en el sitio y en las noticias."
  ],
  "Ukryta na stronie publicznej. Będzie widoczna po zalogowaniu w strefie użytkownika.": [
    "Прихована публічно. Доступна після входу в особистій зоні.",
    "Hidden publicly. Available after sign-in in the user area.",
    "Öffentlich verborgen. Nach Anmeldung im Nutzerbereich sichtbar.",
    "Oculta públicamente. Visible tras iniciar sesión en el área de usuario."
  ],
  "Ukryta na stronie publicznej. Będzie widoczna wyłącznie w strefie członków.": [
    "Прихована публічно. Доступна лише в зоні учасників.",
    "Hidden publicly. Available only in the members area.",
    "Öffentlich verborgen. Nur im Mitgliederbereich sichtbar.",
    "Oculta públicamente. Visible solo en el área de miembros."
  ],
  "Krótki opis —": [
    "Короткий опис —",
    "Summary —",
    "Kurzbeschreibung —",
    "Resumen —"
  ],
  "Najważniejsza informacja w 2–3 zdaniach": [
    "Основна інформація у 2–3 реченнях",
    "Key information in 2–3 sentences",
    "Wichtigste Informationen in 2–3 Sätzen",
    "Información principal en 2–3 frases"
  ],
  "Pełna treść —": [
    "Повний текст —",
    "Full text —",
    "Vollständiger Text —",
    "Texto completo —"
  ],
  "Obraz publikacji": [
    "Зображення публікації",
    "Article image",
    "Beitragsbild",
    "Imagen de la publicación"
  ],
  "Maksymalny rozmiar: 8 MB. JPG, PNG, WebP lub AVIF.": [
    "До 8 МБ. JPG, PNG, WebP або AVIF.",
    "Up to 8 MB. JPG, PNG, WebP or AVIF.",
    "Bis 8 MB. JPG, PNG, WebP oder AVIF.",
    "Hasta 8 MB. JPG, PNG, WebP o AVIF."
  ],
  "Podgląd obrazu aktualności": [
    "Перегляд зображення новини",
    "Article image preview",
    "Vorschau des Nachrichtenbilds",
    "Vista previa de la imagen de la noticia"
  ],
  "Potwierdź prawa i zapisz zmiany, aby obraz pojawił się w aktualności.": [
    "Підтвердьте права й збережіть зміни, щоб додати зображення.",
    "Confirm your rights and save to attach the image.",
    "Bestätige die Rechte und speichere, um das Bild hinzuzufügen.",
    "Confirma los derechos y guarda para añadir la imagen."
  ],
  "Alt obrazu —": [
    "Alt зображення —",
    "Image alt text —",
    "Bild-Alternativtext —",
    "Texto alternativo —"
  ],
  "Co przedstawia obraz?": [
    "Що зображено на фото?",
    "What does the image show?",
    "Was zeigt das Bild?",
    "¿Qué muestra la imagen?"
  ],
  "Autor / źródło obrazu": [
    "Автор / джерело зображення",
    "Image author / source",
    "Bildautor / Quelle",
    "Autor / fuente de la imagen"
  ],
  "Potwierdzam prawo do publikacji tego obrazu": [
    "Підтверджую право на публікацію зображення",
    "I confirm the right to publish this image",
    "Ich bestätige das Recht, dieses Bild zu veröffentlichen",
    "Confirmo el derecho a publicar esta imagen"
  ],
  "Publikacja i widoczność": [
    "Публікація та видимість",
    "Publication and visibility",
    "Veröffentlichung und Sichtbarkeit",
    "Publicación y visibilidad"
  ],
  "Publikuj od": [
    "Опублікувати з",
    "Publish from",
    "Veröffentlichen ab",
    "Publicar desde"
  ],
  "Zdejmij automatycznie": [
    "Автоматично приховати",
    "Automatically unpublish",
    "Automatisch ausblenden",
    "Ocultar automáticamente"
  ],
  "Przypnij do": [
    "Закріпити до",
    "Pin until",
    "Anheften bis",
    "Fijar hasta"
  ],
  "Pilny baner do": [
    "Терміновий банер до",
    "Urgent banner until",
    "Dringlichkeitsbanner bis",
    "Aviso urgente hasta"
  ],
  "Pokaż na stronie głównej": [
    "Показати на головній",
    "Show on homepage",
    "Auf der Startseite anzeigen",
    "Mostrar en la página de inicio"
  ],
  "Oznacz jako pilne": [
    "Позначити терміновим",
    "Mark as urgent",
    "Als dringend markieren",
    "Marcar como urgente"
  ],
  "Baner jest widoczny": [
    "Банер видимий",
    "The banner is visible",
    "Das Banner ist sichtbar",
    "El aviso es visible"
  ],
  "dla wszystkich odwiedzających": [
    "для всіх відвідувачів",
    "to all visitors",
    "für alle Besucher",
    "para todos los visitantes"
  ],
  "tylko dla członków": [
    "лише для учасників",
    "to members only",
    "nur für Mitglieder",
    "solo para miembros"
  ],
  ". Nie zależy od opcji „Pokaż na stronie głównej”.": [
    ". Не залежить від опції показу на головній.",
    ". Independent of the homepage visibility option.",
    ". Unabhängig von der Startseitenoption.",
    ". Independientemente de la opción de mostrar en el inicio."
  ],
  "Archiwizuj": [
    "Архівувати",
    "Archive",
    "Archivieren",
    "Archivar"
  ],
  "Sesja wygasła. Zaloguj się ponownie.": [
    "Сеанс завершився. Увійдіть знову.",
    "Session expired. Sign in again.",
    "Sitzung abgelaufen. Erneut anmelden.",
    "La sesión ha caducado. Inicia sesión de nuevo."
  ],
  "Nie udało się potwierdzić sesji": [
    "Не вдалося підтвердити сеанс",
    "Could not verify the session",
    "Sitzung konnte nicht bestätigt werden",
    "No se pudo verificar la sesión"
  ],
  "Wylogowanie niepotwierdzone": [
    "Вихід не підтверджено",
    "Sign-out not confirmed",
    "Abmeldung nicht bestätigt",
    "Cierre de sesión no confirmado"
  ],
  "Wylogowano z panelu.": [
    "Ви вийшли з панелі.",
    "Signed out of the workspace.",
    "Vom Verwaltungsbereich abgemeldet.",
    "Sesión cerrada en el panel."
  ],
  "Błąd połączenia.": [
    "Помилка з’єднання.",
    "Connection error.",
    "Verbindungsfehler.",
    "Error de conexión."
  ],
  "Błąd zapisu.": [
    "Помилка збереження.",
    "Save failed.",
    "Fehler beim Speichern.",
    "Error al guardar."
  ],
  "Kazanie opublikowane.": [
    "Проповідь опубліковано.",
    "Sermon published.",
    "Predigt veröffentlicht.",
    "Predicación publicada."
  ],
  "Kazanie zapisane.": [
    "Проповідь збережено.",
    "Sermon saved.",
    "Predigt gespeichert.",
    "Predicación guardada."
  ],
  "Wybierz plik MP3 do 100 MB.": [
    "Виберіть MP3 до 100 МБ.",
    "Choose an MP3 file up to 100 MB.",
    "Wähle eine MP3-Datei bis 100 MB.",
    "Elige un archivo MP3 de hasta 100 MB."
  ],
  "Przerwano połączenie. Spróbuj ponownie.": [
    "З’єднання перервано. Спробуйте знову.",
    "Connection interrupted. Try again.",
    "Verbindung unterbrochen. Erneut versuchen.",
    "Conexión interrumpida. Inténtalo de nuevo."
  ],
  "Przekroczono czas przesyłania. Spróbuj ponownie.": [
    "Час завантаження вичерпано. Спробуйте знову.",
    "Upload timed out. Try again.",
    "Zeitüberschreitung beim Hochladen. Erneut versuchen.",
    "La subida agotó el tiempo. Inténtalo de nuevo."
  ],
  "Plik przekracza limit serwera.": [
    "Файл перевищує ліміт сервера.",
    "File exceeds the server limit.",
    "Datei überschreitet das Serverlimit.",
    "El archivo supera el límite del servidor."
  ],
  "Błąd serwera podczas przesyłania.": [
    "Помилка сервера під час завантаження.",
    "Server error during upload.",
    "Serverfehler beim Hochladen.",
    "Error del servidor durante la subida."
  ],
  "Błąd przesyłania.": [
    "Помилка завантаження.",
    "Upload failed.",
    "Hochladen fehlgeschlagen.",
    "Error de subida."
  ],
  "Nagranie przesłane i zapisane. Możesz opublikować kazanie.": [
    "Запис завантажено й збережено. Можна опублікувати проповідь.",
    "Recording uploaded and saved. You can publish the sermon.",
    "Aufnahme hochgeladen und gespeichert. Du kannst die Predigt veröffentlichen.",
    "Grabación subida y guardada. Puedes publicar la predicación."
  ],
  "Sprawdź dane kazania.": [
    "Перевірте дані проповіді.",
    "Check sermon details.",
    "Prüfe die Predigtdaten.",
    "Revisa los datos de la predicación."
  ],
  "Nie udało się usunąć kazania.": [
    "Не вдалося видалити проповідь.",
    "Could not delete the sermon.",
    "Predigt konnte nicht gelöscht werden.",
    "No se pudo eliminar la predicación."
  ],
  "Kazanie usunięte.": [
    "Проповідь видалено.",
    "Sermon deleted.",
    "Predigt gelöscht.",
    "Predicación eliminada."
  ],
  "Błąd usuwania.": [
    "Помилка видалення.",
    "Deletion failed.",
    "Löschen fehlgeschlagen.",
    "Error al eliminar."
  ],
  "Wybierz nagranie lub dodaj nowe kazanie.": [
    "Виберіть запис або додайте проповідь.",
    "Select a recording or add a sermon.",
    "Wähle eine Aufnahme oder füge eine Predigt hinzu.",
    "Selecciona una grabación o añade una predicación."
  ],
  "Lista kazań": [
    "Список проповідей",
    "Sermon list",
    "Predigtliste",
    "Lista de predicaciones"
  ],
  "Dodaj kazanie": [
    "Додати проповідь",
    "Add sermon",
    "Predigt hinzufügen",
    "Añadir predicación"
  ],
  "Szukaj kazań": [
    "Шукати проповіді",
    "Search sermons",
    "Predigten suchen",
    "Buscar predicaciones"
  ],
  "Tytuł lub kaznodzieja": [
    "Заголовок або проповідник",
    "Title or preacher",
    "Titel oder Prediger",
    "Título o predicador"
  ],
  "Status kazania": [
    "Статус проповіді",
    "Sermon status",
    "Predigtstatus",
    "Estado de la predicación"
  ],
  "Bez kaznodziei": [
    "Без проповідника",
    "No preacher",
    "Ohne Prediger",
    "Sin predicador"
  ],
  "Brak wyników dla wybranych filtrów.": [
    "Немає результатів за цими фільтрами.",
    "No results for these filters.",
    "Keine Ergebnisse für diese Filter.",
    "No hay resultados con estos filtros."
  ],
  "Dodaj pierwsze kazanie.": [
    "Додайте першу проповідь.",
    "Add the first sermon.",
    "Füge die erste Predigt hinzu.",
    "Añade la primera predicación."
  ],
  "Edytor kazania": [
    "Редактор проповіді",
    "Sermon editor",
    "Predigteditor",
    "Editor de predicaciones"
  ],
  "Wróć do listy": [
    "До списку",
    "Back to list",
    "Zurück zur Liste",
    "Volver a la lista"
  ],
  "Nowe kazanie": [
    "Нова проповідь",
    "New sermon",
    "Neue Predigt",
    "Nueva predicación"
  ],
  "Zmiany zapisane": [
    "Зміни збережено",
    "Changes saved",
    "Änderungen gespeichert",
    "Cambios guardados"
  ],
  "Nagranie": [
    "Запис",
    "Recording",
    "Aufnahme",
    "Grabación"
  ],
  "Wybierz MP3": [
    "Вибрати MP3",
    "Choose MP3",
    "MP3 auswählen",
    "Elegir MP3"
  ],
  "Do 100 MB. Uzupełnij tytuł i datę poniżej — opis zapisujemy przed przesłaniem.": [
    "До 100 МБ. Заповніть заголовок і дату: дані зберігаються перед завантаженням.",
    "Up to 100 MB. Complete the title and date; details are saved before upload.",
    "Bis 100 MB. Titel und Datum eingeben; die Daten werden vor dem Hochladen gespeichert.",
    "Hasta 100 MB. Completa título y fecha; los datos se guardan antes de subir."
  ],
  "Przesłane nagranie jest zapisane na serwerze.": [
    "Завантажений запис збережено на сервері.",
    "Uploaded recording is stored on the server.",
    "Die hochgeladene Aufnahme ist auf dem Server gespeichert.",
    "La grabación subida está guardada en el servidor."
  ],
  "Zapisywanie nagrania…": [
    "Збереження запису…",
    "Saving recording…",
    "Aufnahme wird gespeichert…",
    "Guardando grabación…"
  ],
  "Nie zamykaj strony.": [
    "Не закривайте сторінку.",
    "Do not close this page.",
    "Diese Seite nicht schließen.",
    "No cierres esta página."
  ],
  "Link HTTPS zamiast pliku": [
    "Посилання HTTPS замість файлу",
    "HTTPS link instead of file",
    "HTTPS-Link statt Datei",
    "Enlace HTTPS en lugar de archivo"
  ],
  "Bezpośredni link HTTPS do MP3": [
    "Пряме HTTPS-посилання на MP3",
    "Direct HTTPS link to MP3",
    "Direkter HTTPS-Link zur MP3",
    "Enlace HTTPS directo al MP3"
  ],
  "Link ma pierwszeństwo przed plikiem. Przesłanie nowego MP3 usuwa poprzedni link. Zapisz zmiany, aby użyć linku.": [
    "Посилання має пріоритет. Новий MP3 видаляє попереднє посилання. Збережіть зміни для використання посилання.",
    "The link takes priority. Uploading MP3 removes the old link. Save to use a link.",
    "Der Link hat Vorrang. Ein neuer MP3-Upload entfernt den alten Link. Speichere, um den Link zu nutzen.",
    "El enlace tiene prioridad. Subir un MP3 elimina el enlace anterior. Guarda para usar el enlace."
  ],
  "Data kazania": [
    "Дата проповіді",
    "Sermon date",
    "Predigtdatum",
    "Fecha de la predicación"
  ],
  "Język": [
    "Мова",
    "Language",
    "Sprache",
    "Idioma"
  ],
  "Fragment Biblii": [
    "Уривок Біблії",
    "Bible passage",
    "Bibelstelle",
    "Pasaje bíblico"
  ],
  "Opis": [
    "Опис",
    "Description",
    "Beschreibung",
    "Descripción"
  ],
  "Dodatkowe informacje": [
    "Додаткова інформація",
    "Additional information",
    "Weitere Angaben",
    "Información adicional"
  ],
  "Seria, temat, księga Biblii": [
    "Серія, тема, книга Біблії",
    "Series, topic, Bible book",
    "Reihe, Thema, Bibelbuch",
    "Serie, tema, libro bíblico"
  ],
  "Księga Biblii": [
    "Книга Біблії",
    "Bible book",
    "Bibelbuch",
    "Libro de la Biblia"
  ],
  "Wybierz księgę Biblii": [
    "Виберіть книгу Біблії",
    "Choose a Bible book",
    "Bibelbuch auswählen",
    "Elige un libro bíblico"
  ],
  "Zapisz zmiany aktualizuje kazanie widoczne na stronie. Przeniesienie do szkiców ukrywa publikację.": [
    "Збереження оновлює публічну проповідь. Перенесення в чернетки приховує її.",
    "Saving updates the public sermon. Moving to drafts hides it.",
    "Speichern aktualisiert die öffentliche Predigt. Als Entwurf wird sie ausgeblendet.",
    "Guardar actualiza la predicación pública. Pasarla a borrador la oculta."
  ],
  "Więcej": [
    "Більше",
    "More",
    "Mehr",
    "Más"
  ],
  "Przenieść kazanie do szkiców? Zniknie z publicznej listy.": [
    "Перенести проповідь у чернетки? Вона зникне з публічного списку.",
    "Move sermon to drafts? It will leave the public list.",
    "Predigt als Entwurf speichern? Sie verschwindet aus der öffentlichen Liste.",
    "¿Pasar la predicación a borrador? Desaparecerá de la lista pública."
  ],
  "Przenieś do szkiców": [
    "До чернеток",
    "Move to drafts",
    "In Entwürfe verschieben",
    "Pasar a borradores"
  ],
  "Zapisz zmiany": [
    "Зберегти зміни",
    "Save changes",
    "Änderungen speichern",
    "Guardar cambios"
  ],
  "Wybierz kazanie lub utwórz nowe.": [
    "Виберіть або створіть проповідь.",
    "Select or create a sermon.",
    "Wähle oder erstelle eine Predigt.",
    "Selecciona o crea una predicación."
  ],
  "Podaj datę i godzinę rozpoczęcia.": [
    "Вкажіть дату й час початку.",
    "Enter the start date and time.",
    "Startdatum und Uhrzeit eingeben.",
    "Introduce fecha y hora de inicio."
  ],
  "Nie udało się zapisać wydarzenia.": [
    "Не вдалося зберегти подію.",
    "Could not save the event.",
    "Veranstaltung konnte nicht gespeichert werden.",
    "No se pudo guardar el evento."
  ],
  "Wydarzenie opublikowane.": [
    "Подію опубліковано.",
    "Event published.",
    "Veranstaltung veröffentlicht.",
    "Evento publicado."
  ],
  "Nie udało się usunąć wydarzenia.": [
    "Не вдалося видалити подію.",
    "Could not delete the event.",
    "Veranstaltung konnte nicht gelöscht werden.",
    "No se pudo eliminar el evento."
  ],
  "Wydarzenie usunięte.": [
    "Подію видалено.",
    "Event deleted.",
    "Veranstaltung gelöscht.",
    "Evento eliminado."
  ],
  "Najpierw wybierz wydarzenie.": [
    "Спочатку виберіть подію.",
    "Select an event first.",
    "Wähle zuerst eine Veranstaltung.",
    "Selecciona primero un evento."
  ],
  "Wybierz JPG, PNG, WebP lub AVIF do 8 MiB.": [
    "Виберіть JPG, PNG, WebP або AVIF до 8 МіБ.",
    "Choose JPG, PNG, WebP or AVIF up to 8 MiB.",
    "Wähle JPG, PNG, WebP oder AVIF bis 8 MiB.",
    "Elige JPG, PNG, WebP o AVIF de hasta 8 MiB."
  ],
  "Obraz przesłany. Potwierdź prawa i zapisz wydarzenie, aby zachować zmiany.": [
    "Зображення завантажено. Підтвердьте права й збережіть подію.",
    "Image uploaded. Confirm your rights and save the event.",
    "Bild hochgeladen. Bestätige die Rechte und speichere die Veranstaltung.",
    "Imagen subida. Confirma los derechos y guarda el evento."
  ],
  "Publikuj spotkania i podłączaj zapisy obsługiwane przez OpenCalendar.": [
    "Публікуйте зустрічі й підключайте запис через OpenCalendar.",
    "Publish gatherings and connect registration through OpenCalendar.",
    "Treffen veröffentlichen und Anmeldungen über OpenCalendar verknüpfen.",
    "Publica reuniones y conecta inscripciones mediante OpenCalendar."
  ],
  "Nowe wydarzenie": [
    "Нова подія",
    "New event",
    "Neue Veranstaltung",
    "Nuevo evento"
  ],
  "Widoczne publicznie": [
    "Видимі публічно",
    "Publicly visible",
    "Öffentlich sichtbar",
    "Visibles públicamente"
  ],
  "Nadchodzące": [
    "Майбутні",
    "Upcoming",
    "Bevorstehend",
    "Próximos"
  ],
  "Od dzisiaj": [
    "Від сьогодні",
    "From today",
    "Ab heute",
    "Desde hoy"
  ],
  "Szkice": [
    "Чернетки",
    "Drafts",
    "Entwürfe",
    "Borradores"
  ],
  "Wymagają publikacji": [
    "Потрібна публікація",
    "Awaiting publication",
    "Veröffentlichung ausstehend",
    "Pendientes de publicación"
  ],
  "Lista wydarzeń": [
    "Список подій",
    "Event list",
    "Veranstaltungsliste",
    "Lista de eventos"
  ],
  "Szukaj wydarzeń": [
    "Шукати події",
    "Search events",
    "Veranstaltungen suchen",
    "Buscar eventos"
  ],
  "Brak wydarzeń": [
    "Немає подій",
    "No events",
    "Keine Veranstaltungen",
    "No hay eventos"
  ],
  "Dodaj pierwsze spotkanie przyciskiem powyżej.": [
    "Додайте першу зустріч кнопкою вище.",
    "Add the first gathering using the button above.",
    "Füge das erste Treffen über die Schaltfläche oben hinzu.",
    "Añade la primera reunión con el botón de arriba."
  ],
  "Odrzucić niezapisane zmiany wydarzenia?": [
    "Відхилити незбережені зміни події?",
    "Discard unsaved event changes?",
    "Ungespeicherte Veranstaltungsänderungen verwerfen?",
    "¿Descartar los cambios del evento sin guardar?"
  ],
  "Bez daty": [
    "Без дати",
    "No date",
    "Ohne Datum",
    "Sin fecha"
  ],
  "Bez miejsca": [
    "Без місця",
    "No location",
    "Ohne Ort",
    "Sin lugar"
  ],
  "Edytor wydarzenia": [
    "Редактор події",
    "Event editor",
    "Veranstaltungseditor",
    "Editor de eventos"
  ],
  "Pełny opis —": [
    "Повний опис —",
    "Full description —",
    "Vollständige Beschreibung —",
    "Descripción completa —"
  ],
  "Pełny opis wydarzenia": [
    "Повний опис події",
    "Full event description",
    "Vollständige Veranstaltungsbeschreibung",
    "Descripción completa del evento"
  ],
  "Obraz wydarzenia": [
    "Зображення події",
    "Event image",
    "Veranstaltungsbild",
    "Imagen del evento"
  ],
  "Przesyłanie obrazu…": [
    "Завантаження зображення…",
    "Uploading image…",
    "Bild wird hochgeladen…",
    "Subiendo imagen…"
  ],
  "JPG, PNG, WebP lub AVIF · do 8 MiB. Zapisz wydarzenie po przesłaniu.": [
    "JPG, PNG, WebP або AVIF до 8 МіБ. Після завантаження збережіть подію.",
    "JPG, PNG, WebP or AVIF up to 8 MiB. Save the event after upload.",
    "JPG, PNG, WebP oder AVIF bis 8 MiB. Veranstaltung nach dem Hochladen speichern.",
    "JPG, PNG, WebP o AVIF de hasta 8 MiB. Guarda el evento tras subir la imagen."
  ],
  "Podgląd obrazu wydarzenia": [
    "Перегляд зображення події",
    "Event image preview",
    "Vorschau des Veranstaltungsbilds",
    "Vista previa de la imagen del evento"
  ],
  "Usuń obraz wydarzenia": [
    "Прибрати зображення події",
    "Remove event image",
    "Veranstaltungsbild entfernen",
    "Quitar la imagen del evento"
  ],
  "Potwierdzam prawo do publikacji obrazów wydarzenia (okładka i obrazy w treści)": [
    "Підтверджую право на публікацію обкладинки й зображень у тексті події",
    "I confirm rights to publish the event cover and inline images",
    "Ich bestätige die Veröffentlichungsrechte für Titelbild und Textbilder",
    "Confirmo los derechos para publicar la portada y las imágenes del evento"
  ],
  "Rozpoczęcie": [
    "Початок",
    "Start",
    "Beginn",
    "Inicio"
  ],
  "Zakończenie": [
    "Завершення",
    "End",
    "Ende",
    "Finalización"
  ],
  "Powtarzanie wydarzenia": [
    "Повторення події",
    "Event recurrence",
    "Wiederholung",
    "Repetición del evento"
  ],
  "Wydarzenie cykliczne": [
    "Повторювана подія",
    "Recurring event",
    "Wiederkehrende Veranstaltung",
    "Evento recurrente"
  ],
  "Jedna pozycja w panelu utworzy kolejne terminy w kalendarzu strony.": [
    "Один запис у панелі створює кілька дат у календарі сайту.",
    "One editor entry creates multiple dates in the site calendar.",
    "Ein Eintrag erstellt mehrere Termine im Website-Kalender.",
    "Una entrada crea varias fechas en el calendario del sitio."
  ],
  "Częstotliwość": [
    "Частота",
    "Frequency",
    "Häufigkeit",
    "Frecuencia"
  ],
  "Co tydzień": [
    "Щотижня",
    "Weekly",
    "Wöchentlich",
    "Cada semana"
  ],
  "Co miesiąc": [
    "Щомісяця",
    "Monthly",
    "Monatlich",
    "Cada mes"
  ],
  "Liczba terminów": [
    "Кількість дат",
    "Number of occurrences",
    "Anzahl der Termine",
    "Número de fechas"
  ],
  "Od 2 do 52, łącznie z pierwszym terminem.": [
    "Від 2 до 52 разом із першою датою.",
    "From 2 to 52, including the first date.",
    "2 bis 52, einschließlich des ersten Termins.",
    "De 2 a 52, incluida la primera fecha."
  ],
  "Wydarzenie pojawi się w publicznym kalendarzu.": [
    "Подія з’явиться в публічному календарі.",
    "The event will appear in the public calendar.",
    "Die Veranstaltung erscheint im öffentlichen Kalender.",
    "El evento aparecerá en el calendario público."
  ],
  "Dane wydarzenia nie zostaną wysłane do publicznej przeglądarki.": [
    "Дані події не передаються в публічний браузер.",
    "Event data is not sent to public browsers.",
    "Veranstaltungsdaten werden nicht an öffentliche Browser gesendet.",
    "Los datos del evento no se envían a navegadores públicos."
  ],
  "Włącz zapisy": [
    "Увімкнути запис",
    "Enable registration",
    "Anmeldung aktivieren",
    "Activar inscripciones"
  ],
  "Na stronie wydarzenia pojawi się przycisk „Zapisz się”.": [
    "На сторінці події з’явиться кнопка запису.",
    "The event page will show a registration button.",
    "Die Veranstaltungsseite zeigt eine Anmeldeschaltfläche.",
    "La página del evento mostrará un botón de inscripción."
  ],
  "Link strony zapisów w OpenCalendar": [
    "Посилання на запис в OpenCalendar",
    "OpenCalendar registration link",
    "OpenCalendar-Anmeldelink",
    "Enlace de inscripción de OpenCalendar"
  ],
  "Utwórz typ wydarzenia w OpenCalendar i wklej tutaj jego publiczny link. Limit ustawisz w Advanced → Seats per time slot.": [
    "Створіть тип події в OpenCalendar і вставте публічне посилання. Ліміт задається в Advanced → Seats per time slot.",
    "Create an event type in OpenCalendar and paste its public link. Set capacity in Advanced → Seats per time slot.",
    "Erstelle einen Veranstaltungstyp in OpenCalendar und füge den öffentlichen Link ein. Limit unter Advanced → Seats per time slot.",
    "Crea un tipo de evento en OpenCalendar y pega su enlace público. Configura el límite en Advanced → Seats per time slot."
  ],
  "Podgląd zmienianego bloku": [
    "Перегляд редагованого блоку",
    "Edited block preview",
    "Vorschau des bearbeiteten Blocks",
    "Vista previa del bloque editado"
  ],
  "Podgląd ·": [
    "Перегляд ·",
    "Preview ·",
    "Vorschau ·",
    "Vista previa ·"
  ],
  "Szerokość podglądu": [
    "Ширина перегляду",
    "Preview width",
    "Vorschaubreite",
    "Anchura de la vista previa"
  ],
  "Zmiany widoczne od razu, jeszcze przed zapisem. Podgląd nie publikuje treści.": [
    "Зміни видно одразу, до збереження. Перегляд нічого не публікує.",
    "Changes appear immediately, before saving. Preview does not publish.",
    "Änderungen erscheinen vor dem Speichern. Die Vorschau veröffentlicht nichts.",
    "Los cambios se ven antes de guardar. La vista previa no publica nada."
  ],
  "Edytuj teksty i zdjęcia ↓": [
    "Редагувати тексти й фото ↓",
    "Edit text and images ↓",
    "Texte und Bilder bearbeiten ↓",
    "Editar textos e imágenes ↓"
  ],
  "Podgląd obejmuje edytowane wprowadzenie. Karty i galerie spotkań edytuje się w module „Poznajmy się”.": [
    "Перегляд містить вступ секції. Картки й галереї зустрічей редагуються в розділі знайомства.",
    "Preview covers the section introduction. Edit gathering cards and galleries in the get-to-know-us module.",
    "Die Vorschau zeigt die Einleitung. Karten und Galerien der Treffen werden im Kennenlernmodul bearbeitet.",
    "La vista previa muestra la introducción. Edita las tarjetas y galerías de reuniones en el módulo de presentación."
  ],
  "Kontakt": [
    "Контакти",
    "Contact",
    "Kontakt",
    "Contacto"
  ],
  "Nie udało się pobrać strony głównej.": [
    "Не вдалося завантажити головну сторінку.",
    "Could not load the homepage.",
    "Startseite konnte nicht geladen werden.",
    "No se pudo cargar la página de inicio."
  ],
  "Masz niezapisane zmiany. Odrzucić je i przejść do innego bloku?": [
    "Є незбережені зміни. Відхилити їх і перейти до іншого блоку?",
    "Discard unsaved changes and switch blocks?",
    "Ungespeicherte Änderungen verwerfen und Block wechseln?",
    "¿Descartar los cambios sin guardar y cambiar de bloque?"
  ],
  "Pobrać aktualną wersję z serwera i odrzucić niezapisane zmiany?": [
    "Завантажити актуальну версію й відхилити незбережені зміни?",
    "Load the current version and discard unsaved changes?",
    "Aktuelle Version laden und ungespeicherte Änderungen verwerfen?",
    "¿Cargar la versión actual y descartar los cambios sin guardar?"
  ],
  "Opublikować ten blok we wszystkich językach? Pozostałe bloki nie zostaną zmienione.": [
    "Опублікувати блок усіма мовами? Інші блоки не зміняться.",
    "Publish this block in all languages? Other blocks stay unchanged.",
    "Diesen Block in allen Sprachen veröffentlichen? Andere Blöcke bleiben unverändert.",
    "¿Publicar este bloque en todos los idiomas? Los otros bloques no cambiarán."
  ],
  "Blok opublikowany. Odśwież stronę publiczną, aby zobaczyć aktualną wersję.": [
    "Блок опубліковано. Оновіть публічну сторінку, щоб побачити зміни.",
    "Block published. Refresh the public page to see changes.",
    "Block veröffentlicht. Öffentliche Seite aktualisieren, um Änderungen zu sehen.",
    "Bloque publicado. Actualiza la página pública para ver los cambios."
  ],
  "Szkic zapisany. Publiczna strona nie została zmieniona.": [
    "Чернетку збережено. Публічна сторінка не змінилася.",
    "Draft saved. The public page is unchanged.",
    "Entwurf gespeichert. Die öffentliche Seite ist unverändert.",
    "Borrador guardado. La página pública no ha cambiado."
  ],
  "Nie udało się zapisać bloku.": [
    "Не вдалося зберегти блок.",
    "Could not save the block.",
    "Block konnte nicht gespeichert werden.",
    "No se pudo guardar el bloque."
  ],
  "Potwierdź prawo do publikacji zdjęcia przed przesłaniem.": [
    "Підтвердьте право на публікацію фото перед завантаженням.",
    "Confirm publishing rights before uploading the image.",
    "Bestätige vor dem Hochladen die Bildrechte.",
    "Confirma los derechos antes de subir la imagen."
  ],
  "Wybierz JPG, PNG, WebP lub AVIF o rozmiarze do 8 MiB.": [
    "Виберіть JPG, PNG, WebP або AVIF до 8 МіБ.",
    "Choose JPG, PNG, WebP or AVIF up to 8 MiB.",
    "Wähle JPG, PNG, WebP oder AVIF bis 8 MiB.",
    "Elige JPG, PNG, WebP o AVIF de hasta 8 MiB."
  ],
  "Zdjęcie przesłane do podglądu. Zapisz szkic lub opublikuj blok, aby zachować przypisanie.": [
    "Фото завантажено для перегляду. Збережіть чернетку або опублікуйте блок.",
    "Image uploaded for preview. Save a draft or publish the block.",
    "Bild für die Vorschau hochgeladen. Entwurf speichern oder Block veröffentlichen.",
    "Imagen subida para la vista previa. Guarda un borrador o publica el bloque."
  ],
  "Odrzucić niezapisane zmiany i dodać kartę?": [
    "Відхилити незбережені зміни й додати картку?",
    "Discard unsaved changes and add a card?",
    "Ungespeicherte Änderungen verwerfen und Karte hinzufügen?",
    "¿Descartar los cambios sin guardar y añadir una tarjeta?"
  ],
  "Nowe spotkanie": [
    "Нова зустріч",
    "New gathering",
    "Neues Treffen",
    "Nueva reunión"
  ],
  "Zapraszamy na spotkanie.": [
    "Запрошуємо на зустріч.",
    "You are welcome to join us.",
    "Du bist zu unserem Treffen eingeladen.",
    "Te invitamos a la reunión."
  ],
  "Nowa karta. Uzupełnij treść i zdjęcia, następnie zapisz szkic lub opublikuj.": [
    "Нова картка. Додайте текст і фото, потім збережіть чернетку або опублікуйте.",
    "New card. Add text and images, then save a draft or publish.",
    "Neue Karte. Text und Bilder ergänzen, dann Entwurf speichern oder veröffentlichen.",
    "Nueva tarjeta. Añade textos e imágenes y guarda un borrador o publica."
  ],
  "Potwierdź prawo do publikacji zdjęć.": [
    "Підтвердьте право на публікацію фото.",
    "Confirm rights to publish images.",
    "Bestätige die Veröffentlichungsrechte für Bilder.",
    "Confirma los derechos para publicar imágenes."
  ],
  "Treści publiczne · Administrator": [
    "Публічні матеріали · Адміністратор",
    "Public content · Administrator",
    "Öffentliche Inhalte · Administrator",
    "Contenido público · Administrador"
  ],
  "Edytuj jeden blok, sprawdź języki i opublikuj, kiedy jest gotowy.": [
    "Редагуйте один блок, перевірте мови й опублікуйте, коли він готовий.",
    "Edit one block, review languages and publish when ready.",
    "Einen Block bearbeiten, Sprachen prüfen und veröffentlichen, wenn er fertig ist.",
    "Edita un bloque, revisa los idiomas y publica cuando esté listo."
  ],
  "Bloki strony": [
    "Блоки сторінки",
    "Page blocks",
    "Seitenblöcke",
    "Bloques de página"
  ],
  "Nagłówek sekcji Poznajmy się": [
    "Заголовок секції знайомства",
    "Get-to-know-us section heading",
    "Überschrift des Kennenlernbereichs",
    "Título de la sección de presentación"
  ],
  "Ukryty / usunięty": [
    "Приховано / видалено",
    "Hidden / removed",
    "Ausgeblendet / entfernt",
    "Oculto / eliminado"
  ],
  "Wsparcie · dół strony": [
    "Підтримка · низ сторінки",
    "Support · bottom of page",
    "Unterstützung · Seitenende",
    "Apoyo · final de página"
  ],
  "+ Dodaj kartę": [
    "+ Додати картку",
    "+ Add card",
    "+ Karte hinzufügen",
    "+ Añadir tarjeta"
  ],
  "Wczytywanie bloków…": [
    "Завантаження блоків…",
    "Loading blocks…",
    "Blöcke werden geladen…",
    "Cargando bloques…"
  ],
  "Adres i czas nabożeństw pochodzą z opublikowanego profilu wspólnoty.": [
    "Адреса й час богослужінь беруться з опублікованого профілю громади.",
    "Address and worship times come from the published community profile.",
    "Adresse und Gottesdienstzeiten stammen aus dem veröffentlichten Gemeindeprofil.",
    "La dirección y los horarios proceden del perfil publicado de la comunidad."
  ],
  "Wersja robocza zapisana": [
    "Робочу версію збережено",
    "Draft version saved",
    "Entwurfsversion gespeichert",
    "Versión de borrador guardada"
  ],
  "Publicznie: treść oryginalna": [
    "Публічно: початковий вміст",
    "Public: original content",
    "Öffentlich: ursprünglicher Inhalt",
    "Público: contenido original"
  ],
  "Podgląd bloku": [
    "Перегляд блоку",
    "Block preview",
    "Blockvorschau",
    "Vista previa del bloque"
  ],
  "Pobierz aktualną": [
    "Завантажити актуальну",
    "Load current",
    "Aktuelle Version laden",
    "Cargar versión actual"
  ],
  "Opublikuj blok": [
    "Опублікувати блок",
    "Publish block",
    "Block veröffentlichen",
    "Publicar bloque"
  ],
  "Pobierz aktualną wersję": [
    "Завантажити актуальну версію",
    "Load current version",
    "Aktuelle Version laden",
    "Cargar la versión actual"
  ],
  "Treść i zdjęcia": [
    "Текст і фото",
    "Text and images",
    "Text und Bilder",
    "Texto e imágenes"
  ],
  "Język edytowanej treści": [
    "Мова редагованого вмісту",
    "Content editing language",
    "Sprache des bearbeiteten Inhalts",
    "Idioma del contenido editado"
  ],
  "niepełne": [
    "неповні",
    "incomplete",
    "unvollständig",
    "incompletas"
  ],
  "Wymagany język treści:": [
    "Обов’язкова мова вмісту:",
    "Required content language:",
    "Erforderliche Inhaltssprache:",
    "Idioma de contenido obligatorio:"
  ],
  ". Puste tłumaczenia korzystają z języka domyślnego. Zmiana języka zachowuje wpisane teksty.": [
    ". Порожні переклади використовують основну мову. Перемикання зберігає введений текст.",
    ". Empty translations use the default language. Switching preserves your edits.",
    ". Leere Übersetzungen verwenden die Standardsprache. Ein Sprachwechsel behält Eingaben bei.",
    ". Las traducciones vacías usan el idioma principal. Cambiar de idioma conserva los textos."
  ],
  "Brak tłumaczeń:": [
    "Немає перекладів:",
    "Missing translations:",
    "Fehlende Übersetzungen:",
    "Traducciones pendientes:"
  ],
  ". Podgląd pokazuje tekst domyślny w tych polach.": [
    ". У цих полях перегляд показує основний текст.",
    ". Preview shows default text in these fields.",
    ". Die Vorschau zeigt in diesen Feldern den Standardtext.",
    ". La vista previa muestra el texto principal en estos campos."
  ],
  "Usunąć tę kartę i jej stronę? Zmiana zacznie działać po publikacji. Treść zostanie zachowana do przywrócenia.": [
    "Видалити картку та її сторінку? Зміна діятиме після публікації. Вміст збережеться для відновлення.",
    "Remove this card and its page? Publication applies the change. Content is kept for restoration.",
    "Karte und ihre Seite entfernen? Die Änderung gilt nach Veröffentlichung. Inhalte bleiben wiederherstellbar.",
    "¿Quitar la tarjeta y su página? El cambio se aplica al publicar. El contenido se conserva para restaurarlo."
  ],
  "Przywróć kartę": [
    "Відновити картку",
    "Restore card",
    "Karte wiederherstellen",
    "Restaurar tarjeta"
  ],
  "Usuń kartę": [
    "Видалити картку",
    "Remove card",
    "Karte entfernen",
    "Quitar tarjeta"
  ],
  "Karta oznaczona do usunięcia. Opublikuj blok, aby usunąć ją ze strony. Możesz ją później przywrócić.": [
    "Картку позначено для видалення. Опублікуйте блок для приховування. Її можна відновити.",
    "Card marked for removal. Publish the block to hide it. You can restore it later.",
    "Karte zum Entfernen markiert. Veröffentliche den Block, um sie auszublenden. Sie kann wiederhergestellt werden.",
    "Tarjeta marcada para quitar. Publica el bloque para ocultarla. Podrás restaurarla."
  ],
  "Potwierdzam prawo do publikacji zdjęć wstawianych do treści (JPG, PNG, WebP, AVIF do 8 MiB).": [
    "Підтверджую право на публікацію зображень у тексті (JPG, PNG, WebP, AVIF до 8 МіБ).",
    "I confirm rights to publish inline images (JPG, PNG, WebP, AVIF up to 8 MiB).",
    "Ich bestätige die Bildrechte für Textbilder (JPG, PNG, WebP, AVIF bis 8 MiB).",
    "Confirmo los derechos de las imágenes del texto (JPG, PNG, WebP, AVIF hasta 8 MiB)."
  ],
  "Widoczność bloku i jego części": [
    "Видимість блоку та його частин",
    "Block and section visibility",
    "Sichtbarkeit von Block und Teilen",
    "Visibilidad del bloque y sus partes"
  ],
  "Pokazuj ten blok / stronę publicznie": [
    "Показувати блок / сторінку публічно",
    "Show this block / page publicly",
    "Block / Seite öffentlich anzeigen",
    "Mostrar este bloque / página públicamente"
  ],
  "Ustawienie wspólne dla wszystkich języków. Ukrywanie zachowuje teksty i zdjęcia. Zmiana trafi na stronę dopiero po wybraniu „Opublikuj blok”.": [
    "Спільне налаштування для всіх мов. Приховування зберігає текст і фото. Зміни діють лише після публікації блоку.",
    "Shared across languages. Hiding keeps text and images. Changes take effect only after publishing the block.",
    "Für alle Sprachen gemeinsam. Ausblenden bewahrt Text und Bilder. Änderungen gelten erst nach Veröffentlichung.",
    "Común a todos los idiomas. Ocultar conserva textos e imágenes. Los cambios se aplican al publicar el bloque."
  ],
  "Widoczne części bloku": [
    "Видимі частини блоку",
    "Visible block sections",
    "Sichtbare Blockteile",
    "Partes visibles del bloque"
  ],
  "Blok jest ukryty. Po publikacji nie będzie zajmować miejsca na stronie.": [
    "Блок приховано. Після публікації він не займатиме місця на сторінці.",
    "Block hidden. After publication it takes no space on the page.",
    "Block ausgeblendet. Nach Veröffentlichung beansprucht er keinen Platz.",
    "Bloque oculto. Tras publicar no ocupará espacio en la página."
  ],
  "Wspólne zdjęcie jest używane tam, gdzie nie ma wersji językowej. Jeśli przesłano tylko jedno zdjęcie, pokazujemy je wszystkim. Przy niepełnym zestawie bez wspólnego: PL → UA → EN → DE → ES. Bez zdjęć wraca oryginał.": [
    "Спільне фото замінює відсутні мовні версії. Єдине фото бачать усі. Без спільного використовується PL → UA → EN → DE → ES. Без фото повертається початкове.",
    "The shared image fills missing language versions. A single image serves everyone. Without a shared image: PL → UA → EN → DE → ES. With none, the original returns.",
    "Das gemeinsame Bild ersetzt fehlende Sprachversionen. Ein einzelnes Bild gilt für alle. Ohne gemeinsames Bild: PL → UA → EN → DE → ES. Ohne Bilder erscheint das Original.",
    "La imagen común sustituye las versiones ausentes. Una única imagen sirve para todos. Sin imagen común: PL → UA → EN → DE → ES. Sin imágenes vuelve la original."
  ],
  "Edytowany wariant zdjęcia": [
    "Редагований варіант фото",
    "Image variant being edited",
    "Bearbeitete Bildvariante",
    "Variante de imagen editada"
  ],
  "Wspólne — dla wszystkich języków": [
    "Спільне — для всіх мов",
    "Shared — all languages",
    "Gemeinsam — alle Sprachen",
    "Común — todos los idiomas"
  ],
  "Tylko": [
    "Лише",
    "Only",
    "Nur",
    "Solo"
  ],
  "Podgląd przypisania zdjęcia": [
    "Перегляд призначення фото",
    "Image assignment preview",
    "Vorschau der Bildzuordnung",
    "Vista previa de la asignación de imagen"
  ],
  "wspólne": [
    "спільне",
    "shared",
    "gemeinsam",
    "común"
  ],
  "oryginał": [
    "початкове",
    "original",
    "Original",
    "original"
  ],
  "Autor / źródło zdjęcia": [
    "Автор / джерело фото",
    "Image author / source",
    "Bildautor / Quelle",
    "Autor / fuente de la imagen"
  ],
  "Potwierdzam prawo do publikacji przesyłanego zdjęcia": [
    "Підтверджую право на публікацію завантаженого фото",
    "I confirm the right to publish the uploaded image",
    "Ich bestätige die Rechte für das hochgeladene Bild",
    "Confirmo los derechos para publicar la imagen subida"
  ],
  "Przesyłanie / zapisywanie…": [
    "Завантаження / збереження…",
    "Uploading / saving…",
    "Hochladen / Speichern…",
    "Subiendo / guardando…"
  ],
  "Wybierz i prześlij zdjęcie": [
    "Вибрати й завантажити фото",
    "Choose and upload image",
    "Bild auswählen und hochladen",
    "Elegir y subir imagen"
  ],
  "JPG, PNG, WebP lub AVIF · do 8 MiB i 40 MP. Automatycznie zmniejszamy i zapisujemy jako WebP. Sprawdź opis alt. Przesłanie nie publikuje zdjęcia.": [
    "JPG, PNG, WebP або AVIF до 8 МіБ і 40 МП. Зменшуємо та зберігаємо у WebP. Перевірте alt. Завантаження не публікує фото.",
    "JPG, PNG, WebP or AVIF up to 8 MiB and 40 MP. Resized and stored as WebP. Check alt text. Upload does not publish.",
    "JPG, PNG, WebP oder AVIF bis 8 MiB und 40 MP. Verkleinerung und Speicherung als WebP. Alt-Text prüfen. Hochladen veröffentlicht nicht.",
    "JPG, PNG, WebP o AVIF de hasta 8 MiB y 40 MP. Se reduce y guarda como WebP. Revisa el texto alternativo. Subir no publica."
  ],
  "Usuń przypisanie tego wariantu": [
    "Прибрати призначення цього варіанта",
    "Remove this variant assignment",
    "Zuordnung dieser Variante entfernen",
    "Quitar la asignación de esta variante"
  ],
  "Operacja nie powiodła się.": [
    "Операція не вдалася.",
    "Operation failed.",
    "Vorgang fehlgeschlagen.",
    "La operación falló."
  ],
  "Odrzucić niezapisane zmiany i utworzyć projekt?": [
    "Відхилити незбережені зміни й створити проєкт?",
    "Discard unsaved changes and create a project?",
    "Ungespeicherte Änderungen verwerfen und Projekt erstellen?",
    "¿Descartar los cambios sin guardar y crear un proyecto?"
  ],
  "Usunąć projekt? Nie można go przywrócić z panelu. Blok na głównej zostanie ukryty, jeśli wskazuje ten projekt.": [
    "Видалити проєкт без можливості відновлення з панелі? Пов’язаний блок головної буде прихований.",
    "Delete this project without dashboard recovery? Its homepage block will be hidden.",
    "Projekt ohne Wiederherstellung im Panel löschen? Sein Startseitenblock wird ausgeblendet.",
    "¿Eliminar el proyecto sin recuperación desde el panel? Se ocultará su bloque de inicio."
  ],
  "Wycofać projekt ze strony publicznej?": [
    "Приховати проєкт із публічного сайту?",
    "Unpublish this project?",
    "Projekt von der öffentlichen Website zurückziehen?",
    "¿Retirar este proyecto del sitio público?"
  ],
  "Opublikować tę wersję we wszystkich językach? Sprawdź dane odbiorcy i przelewu.": [
    "Опублікувати цю версію всіма мовами? Перевірте отримувача та реквізити.",
    "Publish this version in all languages? Verify recipient and payment details.",
    "Diese Version in allen Sprachen veröffentlichen? Empfänger und Zahlungsdaten prüfen.",
    "¿Publicar esta versión en todos los idiomas? Revisa el destinatario y los datos de pago."
  ],
  "Szkic zapisany. Publiczna wersja nie została zmieniona.": [
    "Чернетку збережено. Публічна версія не змінилася.",
    "Draft saved. The public version is unchanged.",
    "Entwurf gespeichert. Die öffentliche Version ist unverändert.",
    "Borrador guardado. La versión pública no ha cambiado."
  ],
  "Projekt usunięty.": [
    "Проєкт видалено.",
    "Project deleted.",
    "Projekt gelöscht.",
    "Proyecto eliminado."
  ],
  "Projekt wycofany z publikacji.": [
    "Проєкт знято з публікації.",
    "Project unpublished.",
    "Projekt zurückgezogen.",
    "Proyecto retirado de publicación."
  ],
  "Publikacja zapisana. Zaplanowana data jest respektowana na stronie publicznej.": [
    "Публікацію збережено. Сайт врахує заплановану дату.",
    "Publication saved. The public site respects the scheduled date.",
    "Veröffentlichung gespeichert. Das geplante Datum wird berücksichtigt.",
    "Publicación guardada. El sitio respetará la fecha programada."
  ],
  "Poczekaj na zakończenie operacji.": [
    "Дочекайтеся завершення операції.",
    "Wait for the operation to finish.",
    "Warte, bis der Vorgang abgeschlossen ist.",
    "Espera a que termine la operación."
  ],
  "Najpierw potwierdź prawa do publikacji zdjęć.": [
    "Спочатку підтвердьте права на публікацію фото.",
    "Confirm image rights first.",
    "Bestätige zuerst die Bildrechte.",
    "Confirma primero los derechos de las imágenes."
  ],
  "Przygotowywanie zdjęcia…": [
    "Підготовка фото…",
    "Preparing image…",
    "Bild wird vorbereitet…",
    "Preparando imagen…"
  ],
  "Zapisywanie szkicu przed przesłaniem zdjęcia…": [
    "Збереження чернетки перед завантаженням фото…",
    "Saving draft before image upload…",
    "Entwurf wird vor dem Bild-Upload gespeichert…",
    "Guardando borrador antes de subir la imagen…"
  ],
  "Nie udało się zapisać szkicu przed przesłaniem zdjęcia.": [
    "Не вдалося зберегти чернетку перед завантаженням фото.",
    "Could not save the draft before image upload.",
    "Entwurf konnte vor dem Bild-Upload nicht gespeichert werden.",
    "No se pudo guardar el borrador antes de subir la imagen."
  ],
  "Przesyłanie zdjęcia…": [
    "Завантаження фото…",
    "Uploading image…",
    "Bild wird hochgeladen…",
    "Subiendo imagen…"
  ],
  "Nie udało się przesłać zdjęcia. Spróbuj ponownie.": [
    "Не вдалося завантажити фото. Спробуйте знову.",
    "Could not upload the image. Try again.",
    "Bild konnte nicht hochgeladen werden. Erneut versuchen.",
    "No se pudo subir la imagen. Inténtalo de nuevo."
  ],
  "Pobrać aktualną wersję i odrzucić niezapisane zmiany?": [
    "Завантажити актуальну версію й відхилити незбережені зміни?",
    "Load current version and discard unsaved changes?",
    "Aktuelle Version laden und ungespeicherte Änderungen verwerfen?",
    "¿Cargar la versión actual y descartar los cambios sin guardar?"
  ],
  "Treści publiczne ·": [
    "Публічні матеріали ·",
    "Public content ·",
    "Öffentliche Inhalte ·",
    "Contenido público ·"
  ],
  "Administrator": [
    "Адміністратор",
    "Administrator",
    "Administrator",
    "Administrador"
  ],
  "Author": [
    "Автор",
    "Author",
    "Autor",
    "Autor"
  ],
  "Stałe wsparcie zboru i projekty, które łączą nas we wspólnym działaniu.": [
    "Постійна підтримка громади та проєкти спільної дії.",
    "Ongoing community support and projects that bring us together.",
    "Dauerhafte Gemeindeunterstützung und gemeinsame Projekte.",
    "Apoyo continuo a la comunidad y proyectos que nos unen."
  ],
  "Nowy projekt": [
    "Новий проєкт",
    "New project",
    "Neues Projekt",
    "Nuevo proyecto"
  ],
  "Wczytywanie wsparcia…": [
    "Завантаження підтримки…",
    "Loading support…",
    "Unterstützung wird geladen…",
    "Cargando apoyo…"
  ],
  "Szukaj projektu": [
    "Шукати проєкт",
    "Search projects",
    "Projekte suchen",
    "Buscar proyectos"
  ],
  "Tytuł projektu": [
    "Заголовок проєкту",
    "Project title",
    "Projekttitel",
    "Título del proyecto"
  ],
  "Stały blok na górze strony": [
    "Постійний блок угорі сторінки",
    "Permanent block at the top",
    "Fester Block oben auf der Seite",
    "Bloque permanente al principio"
  ],
  "Zakończony": [
    "Завершено",
    "Completed",
    "Abgeschlossen",
    "Completado"
  ],
  "Opublikowany": [
    "Опублікований",
    "Published",
    "Veröffentlicht",
    "Publicado"
  ],
  "Zaplanowany": [
    "Запланований",
    "Scheduled",
    "Geplant",
    "Programado"
  ],
  "Szkic / archiwum": [
    "Чернетка / архів",
    "Draft / archive",
    "Entwurf / Archiv",
    "Borrador / archivo"
  ],
  "Brak projektów. Utwórz pierwszy.": [
    "Немає проєктів. Створіть перший.",
    "No projects. Create the first one.",
    "Keine Projekte. Erstelle das erste.",
    "No hay proyectos. Crea el primero."
  ],
  "Wsparcie ogólne zboru": [
    "Загальна підтримка громади",
    "General community support",
    "Allgemeine Gemeindeunterstützung",
    "Apoyo general a la comunidad"
  ],
  "Szkic zapisany": [
    "Чернетку збережено",
    "Draft saved",
    "Entwurf gespeichert",
    "Borrador guardado"
  ],
  "Dostępna wersja opublikowana": [
    "Є опублікована версія",
    "Published version available",
    "Veröffentlichte Version verfügbar",
    "Versión publicada disponible"
  ],
  "Brak publikacji": [
    "Немає публікації",
    "Not published",
    "Nicht veröffentlicht",
    "Sin publicar"
  ],
  "Treść projektu": [
    "Текст проєкту",
    "Project content",
    "Projektinhalt",
    "Contenido del proyecto"
  ],
  "Język treści": [
    "Мова вмісту",
    "Content language",
    "Inhaltssprache",
    "Idioma del contenido"
  ],
  "PL jest wymagany do publikacji. Brak pełnego tłumaczenia UA/EN pokazuje treść PL z informacją.": [
    "Для публікації потрібна PL. Неповні UA/EN замінюються PL з позначкою.",
    "PL is required. Incomplete UA/EN uses PL with a notice.",
    "PL ist erforderlich. Unvollständige UA/EN-Inhalte nutzen PL mit Hinweis.",
    "PL es obligatorio. UA/EN incompletos usan PL con aviso."
  ],
  "Nazwa": [
    "Назва",
    "Name",
    "Name",
    "Nombre"
  ],
  "Opis zdjęcia (alt)": [
    "Опис зображення (alt)",
    "Image alt text",
    "Bild-Alternativtext",
    "Texto alternativo de la imagen"
  ],
  "Adres strony (slug)": [
    "Адреса сторінки (slug)",
    "Page URL (slug)",
    "Seitenadresse (Slug)",
    "Dirección de la página (slug)"
  ],
  "Potwierdzam prawo do publikacji wszystkich zdjęć tego projektu": [
    "Підтверджую права на публікацію всіх фото проєкту",
    "I confirm publishing rights for all project images",
    "Ich bestätige die Rechte für alle Projektbilder",
    "Confirmo los derechos de todas las imágenes del proyecto"
  ],
  "Prześlij zdjęcie okładkowe": [
    "Завантажити обкладинку",
    "Upload cover image",
    "Titelbild hochladen",
    "Subir imagen de portada"
  ],
  "JPG, PNG, WebP, AVIF · do 50 MB. Zdjęcia powyżej 8 MB zmniejszamy automatycznie przed wysłaniem. Zapis szkicu jest automatyczny.": [
    "JPG, PNG, WebP, AVIF до 50 МБ. Фото понад 8 МБ автоматично зменшуються. Чернетка зберігається автоматично.",
    "JPG, PNG, WebP, AVIF up to 50 MB. Images over 8 MB are resized. Draft saves automatically.",
    "JPG, PNG, WebP, AVIF bis 50 MB. Bilder über 8 MB werden verkleinert. Entwurf wird automatisch gespeichert.",
    "JPG, PNG, WebP, AVIF hasta 50 MB. Se reducen las imágenes de más de 8 MB. El borrador se guarda automáticamente."
  ],
  "Podgląd zdjęcia okładkowego": [
    "Перегляд обкладинки",
    "Cover image preview",
    "Titelbildvorschau",
    "Vista previa de la portada"
  ],
  "Pełna historia projektu": [
    "Повна історія проєкту",
    "Full project story",
    "Vollständige Projektgeschichte",
    "Historia completa del proyecto"
  ],
  "Dane do wsparcia · Administrator": [
    "Реквізити підтримки · Адміністратор",
    "Support details · Administrator",
    "Unterstützungsdaten · Administrator",
    "Datos de apoyo · Administrador"
  ],
  "Każdy projekt ma własnego odbiorcę i przeznaczenie wpłaty. Dane są wspólne dla języków.": [
    "Кожен проєкт має власного отримувача й призначення платежу. Реквізити спільні для всіх мов.",
    "Each project has its own recipient and payment reference, shared across languages.",
    "Jedes Projekt hat eigene Empfänger- und Verwendungszweckdaten für alle Sprachen.",
    "Cada proyecto tiene destinatario y concepto de pago propios, comunes a todos los idiomas."
  ],
  "Najpierw opublikuj zweryfikowane dane wsparcia ogólnego.": [
    "Спочатку опублікуйте перевірені реквізити загальної підтримки.",
    "Publish verified general support details first.",
    "Veröffentliche zuerst geprüfte allgemeine Unterstützungsdaten.",
    "Publica primero los datos verificados de apoyo general."
  ],
  "Użyj danych zboru; wpiszę własny tytuł przelewu": [
    "Використати реквізити громади; призначення платежу введу самостійно",
    "Use community details; I will enter the payment reference",
    "Gemeindedaten nutzen; Verwendungszweck selbst eingeben",
    "Usar los datos de la comunidad; introduciré el concepto"
  ],
  "Pełna nazwa odbiorcy": [
    "Повне ім’я отримувача",
    "Recipient’s full name",
    "Vollständiger Empfängername",
    "Nombre completo del destinatario"
  ],
  "Adres odbiorcy": [
    "Адреса отримувача",
    "Recipient address",
    "Empfängeradresse",
    "Dirección del destinatario"
  ],
  "Bank": [
    "Банк",
    "Bank",
    "Bank",
    "Banco"
  ],
  "Numer konta NRB / IBAN": [
    "Номер рахунку NRB / IBAN",
    "Account number NRB / IBAN",
    "Kontonummer NRB / IBAN",
    "Número de cuenta NRB / IBAN"
  ],
  "Tytuł przelewu": [
    "Призначення платежу",
    "Payment reference",
    "Verwendungszweck",
    "Concepto de pago"
  ],
  "BLIK na telefon (opcjonalnie)": [
    "BLIK на телефон (необов’язково)",
    "BLIK phone payment (optional)",
    "BLIK-Telefonzahlung (optional)",
    "BLIK por teléfono (opcional)"
  ],
  "Sprawdziłem aktualność, odbiorcę, numer konta, BLIK i przeznaczenie wpłaty": [
    "Перевірено актуальність, отримувача, рахунок, BLIK і призначення платежу",
    "I checked the recipient, account, BLIK and payment purpose are current",
    "Ich habe Empfänger, Konto, BLIK und Zahlungszweck geprüft",
    "He verificado destinatario, cuenta, BLIK, concepto y vigencia"
  ],
  "Publikacja · Administrator": [
    "Публікація · Адміністратор",
    "Publication · Administrator",
    "Veröffentlichung · Administrator",
    "Publicación · Administrador"
  ],
  "Status projektu": [
    "Статус проєкту",
    "Project status",
    "Projektstatus",
    "Estado del proyecto"
  ],
  "Aktywny": [
    "Активний",
    "Active",
    "Aktiv",
    "Activo"
  ],
  "Data publikacji (czas tego urządzenia)": [
    "Дата публікації (час пристрою)",
    "Publication date (device time)",
    "Veröffentlichungsdatum (Gerätezeit)",
    "Fecha de publicación (hora del dispositivo)"
  ],
  "Przypnij nad innymi projektami (poniżej wsparcia ogólnego)": [
    "Закріпити над проєктами, під загальною підтримкою",
    "Pin above projects, below general support",
    "Über Projekten, unter allgemeiner Unterstützung anheften",
    "Fijar sobre los proyectos, debajo del apoyo general"
  ],
  "Podgląd karty": [
    "Перегляд картки",
    "Card preview",
    "Kartenvorschau",
    "Vista previa de la tarjeta"
  ],
  "Podgląd nie publikuje treści. Rekwizyty na stronie zmienią się dopiero po publikacji.": [
    "Перегляд не публікує текст. Реквізити сайту змінюються лише після публікації.",
    "Preview does not publish. Payment details change only after publication.",
    "Die Vorschau veröffentlicht nichts. Zahlungsdaten ändern sich erst nach Veröffentlichung.",
    "La vista previa no publica. Los datos de pago cambian al publicar."
  ],
  "Wycofaj publikację": [
    "Зняти з публікації",
    "Unpublish",
    "Veröffentlichung zurückziehen",
    "Retirar publicación"
  ],
  "Usuń projekt": [
    "Видалити проєкт",
    "Delete project",
    "Projekt löschen",
    "Eliminar proyecto"
  ],
  "Wybierz projekt lub utwórz nowy.": [
    "Виберіть або створіть проєкт.",
    "Select or create a project.",
    "Wähle oder erstelle ein Projekt.",
    "Selecciona o crea un proyecto."
  ],
  "Opublikować ustawienia dolnego bloku wsparcia na głównej?": [
    "Опублікувати нижній блок підтримки на головній?",
    "Publish the bottom homepage support block?",
    "Unteren Unterstützungsblock veröffentlichen?",
    "¿Publicar el bloque de apoyo inferior del inicio?"
  ],
  "Ustawienia opublikowane.": [
    "Налаштування опубліковано.",
    "Settings published.",
    "Einstellungen veröffentlicht.",
    "Configuración publicada."
  ],
  "Szkic zapisany. Główna nie została zmieniona.": [
    "Чернетку збережено. Головна не змінилася.",
    "Draft saved. Homepage unchanged.",
    "Entwurf gespeichert. Startseite unverändert.",
    "Borrador guardado. El inicio no ha cambiado."
  ],
  "Odrzucić niezapisane zmiany i pobrać aktualne ustawienia?": [
    "Відхилити незбережені зміни й завантажити актуальні налаштування?",
    "Discard unsaved changes and load current settings?",
    "Ungespeicherte Änderungen verwerfen und aktuelle Einstellungen laden?",
    "¿Descartar los cambios sin guardar y cargar la configuración actual?"
  ],
  "Wczytywanie ustawień wsparcia…": [
    "Завантаження налаштувань підтримки…",
    "Loading support settings…",
    "Unterstützungseinstellungen werden geladen…",
    "Cargando configuración de apoyo…"
  ],
  "Wsparcie · ostatni blok przed stopką": [
    "Підтримка · останній блок перед футером",
    "Support · last block before footer",
    "Unterstützung · letzter Block vor dem Footer",
    "Apoyo · último bloque antes del pie"
  ],
  "Wybierz wsparcie ogólne lub jeden aktywny projekt. Wszystkie projekty pozostają na osobnej stronie „Wesprzyj nas”. Domyślnie blok jest wyłączony.": [
    "Виберіть загальну підтримку або активний проєкт. Усі проєкти залишаються на сторінці підтримки. Типово блок вимкнено.",
    "Choose general support or one active project. All projects remain on the support page. This block defaults off.",
    "Allgemeine Unterstützung oder ein aktives Projekt wählen. Alle Projekte bleiben auf der Unterstützungsseite. Standardmäßig deaktiviert.",
    "Elige apoyo general o un proyecto activo. Todos permanecen en la página de apoyo. Este bloque está desactivado por defecto."
  ],
  "Widoczność i źródło · PL/UA/EN": [
    "Видимість і джерело · PL/UA/EN",
    "Visibility and source · PL/UA/EN",
    "Sichtbarkeit und Quelle · PL/UA/EN",
    "Visibilidad y origen · PL/UA/EN"
  ],
  "Jeden blok do wyświetlenia": [
    "Один блок для показу",
    "One block to display",
    "Ein anzuzeigender Block",
    "Un bloque para mostrar"
  ],
  "Wybrany blok nie jest opublikowany lub aktywny": [
    "Вибраний блок не опублікований або неактивний",
    "Selected block is unpublished or inactive",
    "Ausgewählter Block ist unveröffentlicht oder inaktiv",
    "El bloque elegido no está publicado o no está activo"
  ],
  "Zakończenie, archiwizacja lub usunięcie wybranego projektu ukrywa blok automatycznie. Inny projekt nie zostanie podstawiony.": [
    "Завершення, архівація чи видалення проєкту автоматично приховують блок. Інший проєкт не підставляється.",
    "Completing, archiving or deleting the project hides the block. No other project replaces it.",
    "Abschluss, Archivierung oder Löschen blendet den Block aus. Kein anderes Projekt wird eingesetzt.",
    "Completar, archivar o eliminar el proyecto oculta el bloque. No se sustituye por otro."
  ],
  "Podgląd końca strony głównej": [
    "Перегляд кінця головної сторінки",
    "Homepage bottom preview",
    "Vorschau des Startseitenendes",
    "Vista previa del final del inicio"
  ],
  "Blok ukryty — stopka pojawi się bezpośrednio po pozostałych sekcjach.": [
    "Блок приховано — футер буде одразу після інших секцій.",
    "Block hidden — footer follows the remaining sections.",
    "Block ausgeblendet — Footer folgt den übrigen Abschnitten.",
    "Bloque oculto — el pie sigue a las demás secciones."
  ],
  "Stopka strony": [
    "Футер сайту",
    "Site footer",
    "Website-Footer",
    "Pie del sitio"
  ],
  "Widoczna teraz": [
    "Видима зараз",
    "Visible now",
    "Jetzt sichtbar",
    "Visible ahora"
  ],
  "Zaplanowana": [
    "Запланована",
    "Scheduled",
    "Geplant",
    "Programada"
  ],
  "Zakończona": [
    "Завершена",
    "Ended",
    "Beendet",
    "Finalizada"
  ],
  "Nie udało się pobrać modlitw.": [
    "Не вдалося завантажити молитви.",
    "Could not load prayers.",
    "Gebete konnten nicht geladen werden.",
    "No se pudieron cargar las oraciones."
  ],
  "Poczekaj na zakończenie przesyłania.": [
    "Дочекайтеся завершення завантаження.",
    "Wait for the upload to finish.",
    "Warte, bis das Hochladen abgeschlossen ist.",
    "Espera a que termine la subida."
  ],
  "Obraz może mieć maksymalnie 8 MiB.": [
    "Максимальний розмір зображення — 8 МіБ.",
    "Image must be at most 8 MiB.",
    "Bild darf höchstens 8 MiB groß sein.",
    "La imagen debe ocupar como máximo 8 MiB."
  ],
  "Nie udało się zapisać modlitwy.": [
    "Не вдалося зберегти молитву.",
    "Could not save the prayer.",
    "Gebet konnte nicht gespeichert werden.",
    "No se pudo guardar la oración."
  ],
  "Modlitwa opublikowana na stronie głównej.": [
    "Молитву опубліковано на головній.",
    "Prayer published on the homepage.",
    "Gebet auf der Startseite veröffentlicht.",
    "Oración publicada en el inicio."
  ],
  "Publikacja zaplanowana. Modlitwa pojawi się automatycznie w wybranym okresie.": [
    "Публікацію заплановано. Молитва з’явиться в обраний період.",
    "Publication scheduled. Prayer appears during the selected period.",
    "Veröffentlichung geplant. Das Gebet erscheint im gewählten Zeitraum.",
    "Publicación programada. La oración aparecerá en el periodo elegido."
  ],
  "Zapisano modlitwę z zakończonym okresem publikacji.": [
    "Молитву із завершеним періодом збережено.",
    "Prayer saved with an ended publication period.",
    "Gebet mit abgelaufenem Zeitraum gespeichert.",
    "Oración guardada con un periodo de publicación finalizado."
  ],
  "Modlitwa zarchiwizowana i ukryta na stronie.": [
    "Молитву архівовано й приховано.",
    "Prayer archived and hidden.",
    "Gebet archiviert und ausgeblendet.",
    "Oración archivada y oculta."
  ],
  "Szkic zapisany.": [
    "Чернетку збережено.",
    "Draft saved.",
    "Entwurf gespeichert.",
    "Borrador guardado."
  ],
  "Nie udało się usunąć modlitwy.": [
    "Не вдалося видалити молитву.",
    "Could not delete the prayer.",
    "Gebet konnte nicht gelöscht werden.",
    "No se pudo eliminar la oración."
  ],
  "Modlitwa usunięta.": [
    "Молитву видалено.",
    "Prayer deleted.",
    "Gebet gelöscht.",
    "Oración eliminada."
  ],
  "Przygotuj temat, wybierz okres i opublikuj.": [
    "Підготуйте тему, оберіть період і опублікуйте.",
    "Prepare the topic, select dates and publish.",
    "Thema vorbereiten, Zeitraum wählen und veröffentlichen.",
    "Prepara el tema, elige el periodo y publica."
  ],
  "Nowa modlitwa": [
    "Нова молитва",
    "New prayer",
    "Neues Gebet",
    "Nueva oración"
  ],
  "Ta karta jest publiczna. Nie dodawaj prywatnych próśb ani danych wrażliwych. Daty są liczone według czasu Warszawy, włącznie z dniem zakończenia. Okresy opublikowanych modlitw nie mogą się nakładać.": [
    "Картка публічна. Не додавайте приватних прохань або чутливих даних. Дати — за часом Варшави, включно з останнім днем. Періоди публікації не можуть перетинатися.",
    "This card is public. Do not add private requests or sensitive data. Warsaw dates include the final day. Published periods cannot overlap.",
    "Diese Karte ist öffentlich. Keine privaten Bitten oder sensiblen Daten eintragen. Warschauer Zeit, Endtag eingeschlossen. Veröffentlichungszeiträume dürfen sich nicht überschneiden.",
    "Esta tarjeta es pública. No añadas peticiones privadas ni datos sensibles. Fechas de Varsovia, incluido el último día. Los periodos publicados no pueden solaparse."
  ],
  "Statystyki modlitwy": [
    "Статистика молитви",
    "Prayer statistics",
    "Gebetsstatistik",
    "Estadísticas de oración"
  ],
  "Osobno dla każdej modlitwy, bez nazwisk i listy osób. To liczba oznaczeń przeglądarek, nie unikalnych ludzi ani osób modlących się w tej chwili. Odznaczenie zmniejsza wynik. Starsze lokalne zakładki nie są wliczane.": [
    "Окремо для кожної молитви, без імен і списків. Це позначки браузерів, а не унікальні люди чи ті, хто молиться зараз. Зняття позначки зменшує число. Старі локальні позначки не враховуються.",
    "Per prayer, without names or attendee lists. Counts browser marks, not unique people or people praying now. Unchecking reduces the count. Older local marks are excluded.",
    "Je Gebet, ohne Namen oder Listen. Gezählt werden Browsermarkierungen, nicht einzelne Menschen oder aktuell Betende. Abwählen verringert die Zahl. Ältere lokale Markierungen zählen nicht.",
    "Por oración, sin nombres ni listas. Cuenta marcas de navegadores, no personas únicas ni quienes oran ahora. Desmarcar reduce el número. No incluye marcas locales antiguas."
  ],
  "Statystyki są chwilowo niedostępne. Nie pokazujemy nieaktualnej liczby.": [
    "Статистика тимчасово недоступна. Застарілі числа не показуються.",
    "Statistics temporarily unavailable. Stale counts are not shown.",
    "Statistik vorübergehend nicht verfügbar. Veraltete Zahlen werden nicht angezeigt.",
    "Estadísticas temporalmente no disponibles. No se muestran cifras antiguas."
  ],
  "Odświeżanie co 30 sekund. Licznik bieżącej modlitwy jest też widoczny publicznie; historia pozostaje w panelu.": [
    "Оновлення кожні 30 секунд. Лічильник поточної молитви також публічний; історія залишається в панелі.",
    "Refreshes every 30 seconds. Current prayer count is also public; history stays in the panel.",
    "Aktualisierung alle 30 Sekunden. Der aktuelle Zähler ist auch öffentlich; der Verlauf bleibt im Panel.",
    "Se actualiza cada 30 segundos. El contador actual también es público; el historial permanece en el panel."
  ],
  "Odśwież statystyki": [
    "Оновити статистику",
    "Refresh statistics",
    "Statistik aktualisieren",
    "Actualizar estadísticas"
  ],
  "Spróbuj pobrać ponownie": [
    "Спробувати завантажити знову",
    "Try loading again",
    "Erneut laden",
    "Intentar cargar de nuevo"
  ],
  "Lista modlitw tygodnia": [
    "Список молитов тижня",
    "Weekly prayer list",
    "Liste der Wochengebete",
    "Lista de oraciones semanales"
  ],
  "Szukaj modlitw": [
    "Шукати молитви",
    "Search prayers",
    "Gebete suchen",
    "Buscar oraciones"
  ],
  "Pobieranie modlitw…": [
    "Завантаження молитов…",
    "Loading prayers…",
    "Gebete werden geladen…",
    "Cargando oraciones…"
  ],
  "Modlę się:": [
    "Молюся:",
    "Praying:",
    "Ich bete:",
    "Orando:"
  ],
  "Nie ma jeszcze modlitw. Dodaj pierwszą pozycję.": [
    "Молитов ще немає. Додайте першу.",
    "No prayers yet. Add the first one.",
    "Noch keine Gebete. Füge das erste hinzu.",
    "Todavía no hay oraciones. Añade la primera."
  ],
  "Edytor modlitwy tygodnia": [
    "Редактор молитви тижня",
    "Weekly prayer editor",
    "Editor des Wochengebets",
    "Editor de oración semanal"
  ],
  "Publikacja od": [
    "Публікація з",
    "Publication from",
    "Veröffentlichung ab",
    "Publicación desde"
  ],
  "Publikacja do (włącznie)": [
    "Публікація до (включно)",
    "Publication until (inclusive)",
    "Veröffentlichung bis (einschließlich)",
    "Publicación hasta (inclusive)"
  ],
  "Język modlitwy": [
    "Мова молитви",
    "Prayer language",
    "Gebetssprache",
    "Idioma de la oración"
  ],
  "PL jest wymagany. UA i EN są opcjonalne; bez tłumaczenia wyświetli się wersja polska. Wszystkie wersje publikują się razem.": [
    "PL обов’язкова. UA/EN необов’язкові; без перекладу показується PL. Усі версії публікуються разом.",
    "PL is required. UA/EN are optional; missing translations use PL. Versions publish together.",
    "PL ist erforderlich. UA/EN sind optional; sonst wird PL angezeigt. Alle Versionen werden gemeinsam veröffentlicht.",
    "PL es obligatorio. UA/EN son opcionales; sin traducción se usa PL. Todas las versiones se publican juntas."
  ],
  "Temat / tytuł (": [
    "Тема / заголовок (",
    "Topic / title (",
    "Thema / Titel (",
    "Tema / título ("
  ],
  "Treść / punkty do modlitwy (": [
    "Текст / пункти молитви (",
    "Text / prayer points (",
    "Text / Gebetsanliegen (",
    "Texto / puntos de oración ("
  ],
  "Zdjęcie karty modlitwy": [
    "Зображення картки молитви",
    "Prayer card image",
    "Bild der Gebetskarte",
    "Imagen de la tarjeta de oración"
  ],
  "Zdjęcie modlitwy": [
    "Зображення молитви",
    "Prayer image",
    "Gebetsbild",
    "Imagen de oración"
  ],
  "Przesyłanie i optymalizacja obrazu…": [
    "Завантаження й оптимізація зображення…",
    "Uploading and optimizing image…",
    "Bild wird hochgeladen und optimiert…",
    "Subiendo y optimizando imagen…"
  ],
  "JPG, PNG, WebP lub AVIF · do 8 MiB. Obraz zostanie zoptymalizowany automatycznie. Zapisz kartę po przesłaniu.": [
    "JPG, PNG, WebP або AVIF до 8 МіБ. Зображення оптимізується автоматично. Збережіть картку після завантаження.",
    "JPG, PNG, WebP or AVIF up to 8 MiB. Automatically optimized. Save the card after upload.",
    "JPG, PNG, WebP oder AVIF bis 8 MiB. Automatische Optimierung. Karte nach dem Hochladen speichern.",
    "JPG, PNG, WebP o AVIF de hasta 8 MiB. Optimización automática. Guarda la tarjeta tras subir la imagen."
  ],
  "Podgląd zdjęcia modlitwy": [
    "Перегляд зображення молитви",
    "Prayer image preview",
    "Vorschau des Gebetsbilds",
    "Vista previa de la imagen de oración"
  ],
  "Opis zdjęcia": [
    "Опис зображення",
    "Image description",
    "Bildbeschreibung",
    "Descripción de la imagen"
  ],
  "Położenie zdjęcia": [
    "Розташування зображення",
    "Image position",
    "Bildposition",
    "Posición de la imagen"
  ],
  "Po lewej stronie tekstu": [
    "Ліворуч від тексту",
    "Left of text",
    "Links vom Text",
    "A la izquierda del texto"
  ],
  "Po prawej stronie tekstu": [
    "Праворуч від тексту",
    "Right of text",
    "Rechts vom Text",
    "A la derecha del texto"
  ],
  "Zdjęcie jest wspólne dla wszystkich języków. Kliknięcie na stronie otwiera je w nowym oknie.": [
    "Зображення спільне для всіх мов. Натискання на сайті відкриває його в новому вікні.",
    "Image is shared across languages. Clicking it opens a new window.",
    "Das Bild gilt für alle Sprachen. Ein Klick öffnet es in einem neuen Fenster.",
    "La imagen es común a todos los idiomas. Al pulsarla se abre en una ventana nueva."
  ],
  "Fragment Biblii — opcjonalnie (": [
    "Уривок Біблії — необов’язково (",
    "Bible passage — optional (",
    "Bibelstelle — optional (",
    "Pasaje bíblico — opcional ("
  ],
  "Status:": [
    "Статус:",
    "Status:",
    "Status:",
    "Estado:"
  ],
  "Zaplanuj publikację": [
    "Запланувати публікацію",
    "Schedule publication",
    "Veröffentlichung planen",
    "Programar publicación"
  ],
  "Podgląd karty (": [
    "Перегляд картки (",
    "Card preview (",
    "Kartenvorschau (",
    "Vista previa de tarjeta ("
  ],
  "Wybierz modlitwę lub utwórz nową. Jeśli nie ma aktualnej publikacji, karta na stronie głównej jest ukryta.": [
    "Виберіть або створіть молитву. Без поточної публікації картка головної прихована.",
    "Select or create a prayer. Without a current publication, its homepage card is hidden.",
    "Gebet wählen oder erstellen. Ohne aktuelle Veröffentlichung ist die Startseitenkarte verborgen.",
    "Selecciona o crea una oración. Sin publicación actual se oculta la tarjeta de inicio."
  ],
  "Bieżący tydzień:": [
    "Поточний тиждень:",
    "Current week:",
    "Aktuelle Woche:",
    "Semana actual:"
  ],
  ". Nowa pozycja otrzymuje pierwszy wolny siedmiodniowy okres, który możesz zmienić.": [
    ". Новий запис отримує перший вільний семиденний період; його можна змінити.",
    ". New entries use the first free seven-day period; you can change it.",
    ". Neue Einträge erhalten den ersten freien Siebentageszeitraum; du kannst ihn ändern.",
    ". Las entradas nuevas usan el primer periodo libre de siete días; puedes cambiarlo."
  ],
  "Nie udało się pobrać listy.": [
    "Не вдалося завантажити список.",
    "Could not load the list.",
    "Liste konnte nicht geladen werden.",
    "No se pudo cargar la lista."
  ],
  "Ustawienia spotkań zostały zapisane.": [
    "Налаштування зустрічей збережено.",
    "Appointment settings saved.",
    "Termineinstellungen gespeichert.",
    "Configuración de citas guardada."
  ],
  "Bez nazwy": [
    "Без назви",
    "Unnamed",
    "Ohne Namen",
    "Sin nombre"
  ],
  "Nie udało się usunąć.": [
    "Не вдалося видалити.",
    "Could not delete.",
    "Löschen fehlgeschlagen.",
    "No se pudo eliminar."
  ],
  "Osoba została usunięta z listy spotkań.": [
    "Особу видалено зі списку зустрічей.",
    "Person removed from appointments.",
    "Person aus der Terminliste entfernt.",
    "Persona eliminada de la lista de citas."
  ],
  "Spotkania indywidualne": [
    "Індивідуальні зустрічі",
    "Individual appointments",
    "Einzeltermine",
    "Citas individuales"
  ],
  "Umów rozmowę": [
    "Домовитися про розмову",
    "Arrange a conversation",
    "Gespräch vereinbaren",
    "Concertar una conversación"
  ],
  "Zarządzaj prywatnymi stronami zapisów pastora i członków rady.": [
    "Керуйте приватними сторінками запису пастора й членів ради.",
    "Manage private booking pages for the pastor and council members.",
    "Private Buchungsseiten für Pastor und Ratsmitglieder verwalten.",
    "Gestiona páginas privadas de reserva del pastor y miembros del consejo."
  ],
  "Dodaj osobę": [
    "Додати особу",
    "Add person",
    "Person hinzufügen",
    "Añadir persona"
  ],
  "Osoby": [
    "Особи",
    "People",
    "Personen",
    "Personas"
  ],
  "Aktywne": [
    "Активні",
    "Active",
    "Aktiv",
    "Activas"
  ],
  "Widoczne po zalogowaniu": [
    "Видимі після входу",
    "Visible after sign-in",
    "Nach Anmeldung sichtbar",
    "Visibles tras iniciar sesión"
  ],
  "Dostęp publiczny": [
    "Публічний доступ",
    "Public access",
    "Öffentlicher Zugang",
    "Acceso público"
  ],
  "Lista jest chroniona sesją": [
    "Список захищений сеансом",
    "List requires a session",
    "Liste ist sitzungsgeschützt",
    "La lista requiere sesión"
  ],
  "Lista osób przyjmujących zapisy": [
    "Список осіб для запису",
    "Booking host list",
    "Liste der Gesprächspartner",
    "Lista de personas que reciben citas"
  ],
  "Pobieranie listy…": [
    "Завантаження списку…",
    "Loading list…",
    "Liste wird geladen…",
    "Cargando lista…"
  ],
  "Brak osób": [
    "Немає осіб",
    "No people",
    "Keine Personen",
    "No hay personas"
  ],
  "Dodaj pastora lub członka rady.": [
    "Додайте пастора або члена ради.",
    "Add a pastor or council member.",
    "Pastor oder Ratsmitglied hinzufügen.",
    "Añade un pastor o miembro del consejo."
  ],
  "Funkcja": [
    "Функція",
    "Role",
    "Funktion",
    "Función"
  ],
  "Zapisy aktywne": [
    "Запис активний",
    "Bookings active",
    "Buchungen aktiv",
    "Reservas activas"
  ],
  "Ukryte": [
    "Приховано",
    "Hidden",
    "Ausgeblendet",
    "Oculto"
  ],
  "Ustawienia prywatnych spotkań": [
    "Налаштування приватних зустрічей",
    "Private appointment settings",
    "Einstellungen privater Termine",
    "Configuración de citas privadas"
  ],
  "Imię i nazwisko": [
    "Ім’я та прізвище",
    "Full name",
    "Vor- und Nachname",
    "Nombre y apellidos"
  ],
  "Pastor / Członek rady": [
    "Пастор / член ради",
    "Pastor / council member",
    "Pastor / Ratsmitglied",
    "Pastor / miembro del consejo"
  ],
  "Kolejność": [
    "Порядок",
    "Order",
    "Reihenfolge",
    "Orden"
  ],
  "W jakich sprawach można umówić rozmowę?": [
    "З яких питань можна домовитися про розмову?",
    "What can the conversation cover?",
    "Worüber kann ein Gespräch vereinbart werden?",
    "¿Sobre qué temas se puede conversar?"
  ],
  "Ukryty link zapisów w OpenCalendar": [
    "Приховане посилання запису в OpenCalendar",
    "Hidden OpenCalendar booking link",
    "Verborgener OpenCalendar-Buchungslink",
    "Enlace oculto de reservas de OpenCalendar"
  ],
  "W OpenCalendar ustaw typ spotkania jako ukryty. Link otrzyma wyłącznie zalogowany użytkownik.": [
    "Зробіть тип зустрічі в OpenCalendar прихованим. Посилання отримують лише користувачі після входу.",
    "Set the OpenCalendar appointment type to hidden. Only signed-in users receive the link.",
    "OpenCalendar-Terminart verbergen. Nur angemeldete Nutzer erhalten den Link.",
    "Oculta el tipo de cita en OpenCalendar. Solo los usuarios con sesión reciben el enlace."
  ],
  "Osoba pojawi się w zamkniętej strefie „Umów spotkanie”.": [
    "Особа з’явиться в закритій зоні запису на зустріч.",
    "Person appears in the private appointment area.",
    "Person erscheint im geschützten Terminbereich.",
    "La persona aparecerá en el área privada de citas."
  ],
  "Sprawdź stronę zapisów": [
    "Перевірити сторінку запису",
    "Check booking page",
    "Buchungsseite prüfen",
    "Comprobar página de reservas"
  ],
  "Użytkownik": [
    "Користувач",
    "User",
    "Nutzer",
    "Usuario"
  ],
  "Pełny dostęp do panelu, użytkowników i spotkań prywatnych.": [
    "Повний доступ до панелі, користувачів і приватних зустрічей.",
    "Full access to the workspace, users and private appointments.",
    "Vollzugriff auf Panel, Nutzer und private Termine.",
    "Acceso completo al panel, usuarios y citas privadas."
  ],
  "Tworzenie, edycja i publikacja aktualności, wydarzeń i kazań.": [
    "Створення, редагування й публікація новин, подій та проповідей.",
    "Create, edit and publish news, events and sermons.",
    "Nachrichten, Veranstaltungen und Predigten erstellen, bearbeiten und veröffentlichen.",
    "Crear, editar y publicar noticias, eventos y predicaciones."
  ],
  "Konto do logowania na stronie. Bez dostępu do panelu zarządzania.": [
    "Вхід на сайт без доступу до панелі керування.",
    "Website sign-in without workspace access.",
    "Website-Anmeldung ohne Zugang zur Verwaltung.",
    "Inicio de sesión sin acceso al panel de gestión."
  ],
  "Twoje konto": [
    "Ваш обліковий запис",
    "Your account",
    "Dein Konto",
    "Tu cuenta"
  ],
  "Dostęp zablokowany": [
    "Доступ заблоковано",
    "Access blocked",
    "Zugang gesperrt",
    "Acceso bloqueado"
  ],
  "Konto aktywne": [
    "Обліковий запис активний",
    "Account active",
    "Konto aktiv",
    "Cuenta activa"
  ],
  "Uprawnienia": [
    "Права доступу",
    "Permissions",
    "Berechtigungen",
    "Permisos"
  ],
  "Zablokuj dostęp": [
    "Заблокувати доступ",
    "Block access",
    "Zugang sperren",
    "Bloquear acceso"
  ],
  "Nie udało się pobrać kont.": [
    "Не вдалося завантажити облікові записи.",
    "Could not load accounts.",
    "Konten konnten nicht geladen werden.",
    "No se pudieron cargar las cuentas."
  ],
  "Nowa osoba otrzyma pełne prawa administratora. Kontynuować?": [
    "Нова особа отримає повні права адміністратора. Продовжити?",
    "This person will receive full administrator rights. Continue?",
    "Diese Person erhält volle Administratorrechte. Fortfahren?",
    "Esta persona recibirá permisos completos de administrador. ¿Continuar?"
  ],
  "Nie udało się utworzyć konta.": [
    "Не вдалося створити обліковий запис.",
    "Could not create the account.",
    "Konto konnte nicht erstellt werden.",
    "No se pudo crear la cuenta."
  ],
  "Konto utworzone. Przekaż tej osobie dane logowania bezpiecznym kanałem. Wiadomość e-mail nie została wysłana.": [
    "Обліковий запис створено. Передайте дані входу безпечним каналом. Email не надсилався.",
    "Account created. Share credentials securely. No email was sent.",
    "Konto erstellt. Zugangsdaten sicher weitergeben. Es wurde keine E-Mail gesendet.",
    "Cuenta creada. Comparte las credenciales de forma segura. No se envió ningún correo."
  ],
  "Uprawnienia zapisane. Zmiana obowiązuje od następnego żądania do serwera.": [
    "Права збережено. Зміна діє з наступного запиту до сервера.",
    "Permissions saved. Effective from the next server request.",
    "Berechtigungen gespeichert. Ab der nächsten Serveranfrage wirksam.",
    "Permisos guardados. Se aplican desde la siguiente petición al servidor."
  ],
  "Odblokuj dostęp": [
    "Розблокувати доступ",
    "Unblock access",
    "Zugang entsperren",
    "Desbloquear acceso"
  ],
  "Wybrane osoby otrzymają pełny dostęp administracyjny.": [
    "Вибрані особи отримають повний доступ адміністратора.",
    "Selected people will receive full administrator access.",
    "Ausgewählte Personen erhalten vollen Administratorzugriff.",
    "Las personas seleccionadas recibirán acceso completo de administrador."
  ],
  "Nie udało się wykonać operacji.": [
    "Не вдалося виконати операцію.",
    "Could not complete the operation.",
    "Vorgang konnte nicht ausgeführt werden.",
    "No se pudo completar la operación."
  ],
  "Usunięto kont": [
    "Облікових записів видалено",
    "Accounts deleted",
    "Konten gelöscht",
    "Cuentas eliminadas"
  ],
  "Zmieniono kont": [
    "Облікових записів змінено",
    "Accounts changed",
    "Konten geändert",
    "Cuentas modificadas"
  ],
  "Usuniętych kont nie można przywrócić z panelu. Publikacje pozostały na stronie.": [
    "Видалені облікові записи не відновлюються з панелі. Публікації залишилися на сайті.",
    "Deleted accounts cannot be restored from the panel. Publications remain on the site.",
    "Gelöschte Konten können im Panel nicht wiederhergestellt werden. Veröffentlichungen bleiben erhalten.",
    "Las cuentas eliminadas no se recuperan desde el panel. Las publicaciones permanecen."
  ],
  "Konta usunięto. Odśwież listę przed kolejną operacją.": [
    "Облікові записи видалено. Оновіть список перед наступною операцією.",
    "Accounts deleted. Refresh the list before continuing.",
    "Konten gelöscht. Liste vor dem nächsten Vorgang aktualisieren.",
    "Cuentas eliminadas. Actualiza la lista antes de continuar."
  ],
  "Błąd połączenia. Odśwież listę, aby sprawdzić wynik.": [
    "Помилка з’єднання. Оновіть список, щоб перевірити результат.",
    "Connection error. Refresh the list to check the result.",
    "Verbindungsfehler. Liste aktualisieren, um das Ergebnis zu prüfen.",
    "Error de conexión. Actualiza la lista para comprobar el resultado."
  ],
  "Twórz konta i decyduj, kto ma dostęp do zarządzania stroną.": [
    "Створюйте облікові записи й визначайте доступ до керування сайтом.",
    "Create accounts and manage website administration access.",
    "Konten erstellen und Verwaltungszugriff festlegen.",
    "Crea cuentas y gestiona el acceso a la administración del sitio."
  ],
  "Nowy użytkownik": [
    "Новий користувач",
    "New user",
    "Neuer Nutzer",
    "Nuevo usuario"
  ],
  "Nowe konto": [
    "Новий обліковий запис",
    "New account",
    "Neues Konto",
    "Nueva cuenta"
  ],
  "Minimum 12 znaków. Przekaż hasło użytkownikowi osobiście.": [
    "Щонайменше 12 символів. Передайте пароль особисто.",
    "At least 12 characters. Share the password personally.",
    "Mindestens 12 Zeichen. Passwort persönlich weitergeben.",
    "Mínimo 12 caracteres. Entrega la contraseña personalmente."
  ],
  "Rola": [
    "Роль",
    "Role",
    "Rolle",
    "Rol"
  ],
  "Powiadomienia e-mail zostaną uruchomione później. Konto będzie aktywne od razu.": [
    "Email-сповіщення буде додано пізніше. Обліковий запис одразу активний.",
    "Email notifications come later. The account is active immediately.",
    "E-Mail-Benachrichtigungen folgen später. Das Konto ist sofort aktiv.",
    "Las notificaciones por correo llegarán más adelante. La cuenta se activa inmediatamente."
  ],
  "Anuluj": [
    "Скасувати",
    "Cancel",
    "Abbrechen",
    "Cancelar"
  ],
  "Utwórz konto": [
    "Створити обліковий запис",
    "Create account",
    "Konto erstellen",
    "Crear cuenta"
  ],
  "Lista użytkowników": [
    "Список користувачів",
    "User list",
    "Nutzerliste",
    "Lista de usuarios"
  ],
  "Szukaj w pobranych kontach": [
    "Шукати серед завантажених облікових записів",
    "Search loaded accounts",
    "Geladene Konten durchsuchen",
    "Buscar en las cuentas cargadas"
  ],
  "Imię lub e-mail": [
    "Ім’я або email",
    "Name or email",
    "Name oder E-Mail",
    "Nombre o correo"
  ],
  "Odśwież": [
    "Оновити",
    "Refresh",
    "Aktualisieren",
    "Actualizar"
  ],
  "Wybierz widoczne konta": [
    "Вибрати видимі облікові записи",
    "Select visible accounts",
    "Sichtbare Konten auswählen",
    "Seleccionar cuentas visibles"
  ],
  "Wybrano:": [
    "Вибрано:",
    "Selected:",
    "Ausgewählt:",
    "Seleccionados:"
  ],
  "· Maksymalnie 100 na operację": [
    "· Максимум 100 за операцію",
    "· Up to 100 per operation",
    "· Höchstens 100 je Vorgang",
    "· Máximo 100 por operación"
  ],
  "Wyczyść wybór": [
    "Очистити вибір",
    "Clear selection",
    "Auswahl aufheben",
    "Limpiar selección"
  ],
  "Działanie masowe": [
    "Масова дія",
    "Bulk action",
    "Sammelaktion",
    "Acción masiva"
  ],
  "Nadaj rolę Author": [
    "Надати роль автора",
    "Assign author role",
    "Autorenrolle vergeben",
    "Asignar rol de autor"
  ],
  "Nadaj rolę Użytkownik": [
    "Надати роль користувача",
    "Assign user role",
    "Nutzerrolle vergeben",
    "Asignar rol de usuario"
  ],
  "Nadaj rolę Administrator": [
    "Надати роль адміністратора",
    "Assign administrator role",
    "Administratorrolle vergeben",
    "Asignar rol de administrador"
  ],
  "Usuń konta": [
    "Видалити облікові записи",
    "Delete accounts",
    "Konten löschen",
    "Eliminar cuentas"
  ],
  "Zastosuj do wybranych": [
    "Застосувати до вибраних",
    "Apply to selected",
    "Auf Auswahl anwenden",
    "Aplicar a seleccionados"
  ],
  "Pobieranie użytkowników…": [
    "Завантаження користувачів…",
    "Loading users…",
    "Nutzer werden geladen…",
    "Cargando usuarios…"
  ],
  "Brak kont do wyświetlenia.": [
    "Немає облікових записів для показу.",
    "No accounts to display.",
    "Keine Konten anzuzeigen.",
    "No hay cuentas que mostrar."
  ],
  "Pokaż kolejne konta": [
    "Показати наступні облікові записи",
    "Show more accounts",
    "Weitere Konten anzeigen",
    "Mostrar más cuentas"
  ],
  "Nie udało się wczytać ustawień.": [
    "Не вдалося завантажити налаштування.",
    "Could not load settings.",
    "Einstellungen konnten nicht geladen werden.",
    "No se pudo cargar la configuración."
  ],
  "Zapisano. Zmiany będą widoczne po odświeżeniu publicznej strony.": [
    "Збережено. Зміни з’являться після оновлення публічної сторінки.",
    "Saved. Changes appear after reloading the public page.",
    "Gespeichert. Änderungen erscheinen nach Aktualisierung der öffentlichen Seite.",
    "Guardado. Los cambios aparecen al actualizar la página pública."
  ],
  "Nie potwierdzono zapisu. Wczytaj ustawienia ponownie.": [
    "Збереження не підтверджено. Завантажте налаштування знову.",
    "Save not confirmed. Reload settings.",
    "Speichern nicht bestätigt. Einstellungen erneut laden.",
    "Guardado no confirmado. Vuelve a cargar la configuración."
  ],
  "Ustawienia Google": [
    "Налаштування Google",
    "Google settings",
    "Google-Einstellungen",
    "Configuración de Google"
  ],
  "Search Console — kod weryfikacyjny": [
    "Search Console — код перевірки",
    "Search Console — verification code",
    "Search Console — Bestätigungscode",
    "Search Console — código de verificación"
  ],
  "Dla usługi z prefiksem URL wybierz „Tag HTML” i skopiuj samą wartość content. Usługa domenowa wymaga osobnego rekordu DNS. Pozostaw kod po potwierdzeniu własności.": [
    "Для ресурсу з префіксом URL виберіть HTML-тег і скопіюйте значення content. Доменний ресурс потребує запису DNS. Залиште код після підтвердження.",
    "For a URL-prefix property choose HTML tag and copy only content. A domain property needs DNS. Keep the code after verification.",
    "Für URL-Präfix-Properties HTML-Tag wählen und nur content kopieren. Domain-Properties benötigen DNS. Code nach Bestätigung behalten.",
    "Para propiedades de prefijo URL elige etiqueta HTML y copia solo content. Las de dominio requieren DNS. Conserva el código tras verificar."
  ],
  "Google Analytics 4 — identyfikator pomiaru": [
    "Google Analytics 4 — ідентифікатор вимірювання",
    "Google Analytics 4 — measurement ID",
    "Google Analytics 4 — Mess-ID",
    "Google Analytics 4 — ID de medición"
  ],
  "W GA4: Administracja → Strumienie danych → Twój strumień WWW → wyłącz „Pomiar zaawansowany” (Enhanced measurement), w tym historię przeglądarki i formularze. Strona steruje odsłonami publicznych podstron po zgodzie; GA4 rejestruje także podstawowe zdarzenia sesji. Nie wklejaj JavaScript ani tagów HTML.": [
    "У GA4 відкрийте Адміністратор → Потоки даних → вебпотік і вимкніть розширене вимірювання, включно з історією та формами. Сайт керує переглядами після згоди; GA4 також фіксує базові події сеансу. Не вставляйте JavaScript або HTML-теги.",
    "In GA4 open Admin → Data streams → your web stream and disable Enhanced measurement, including history and forms. The site controls consented page views; GA4 also records basic session events. Do not paste JavaScript or HTML tags.",
    "In GA4 unter Verwaltung → Datenstreams → Webstream die optimierten Analysen einschließlich Verlauf und Formularen deaktivieren. Die Website steuert Seitenaufrufe nach Einwilligung; GA4 erfasst auch grundlegende Sitzungsereignisse. Kein JavaScript oder HTML einfügen.",
    "En GA4 ve a Administración → Flujos de datos → flujo web y desactiva Medición mejorada, incluido historial y formularios. El sitio controla las vistas tras consentimiento; GA4 registra también eventos básicos de sesión. No pegues JavaScript ni HTML."
  ],
  "Potwierdzam wyłączenie pomiaru zaawansowanego w GA4.": [
    "Підтверджую вимкнення розширеного вимірювання в GA4.",
    "I confirm Enhanced measurement is disabled in GA4.",
    "Ich bestätige, dass optimierte Analysen in GA4 deaktiviert sind.",
    "Confirmo que Medición mejorada está desactivada en GA4."
  ],
  "Włącz Analytics po zgodzie odwiedzającego.": [
    "Увімкнути Analytics після згоди відвідувача.",
    "Enable Analytics after visitor consent.",
    "Analytics nach Einwilligung aktivieren.",
    "Activar Analytics tras el consentimiento del visitante."
  ],
  "Przed włączeniem uzupełnij politykę prywatności o Google Analytics, cel i okres przechowywania danych. Odmowa nie ogranicza działania strony.": [
    "Перед увімкненням додайте до політики приватності Google Analytics, мету й строк зберігання. Відмова не обмежує сайт.",
    "Before enabling, add Google Analytics, purpose and retention to the privacy policy. Refusal does not restrict the site.",
    "Vor Aktivierung Google Analytics, Zweck und Speicherdauer in die Datenschutzerklärung aufnehmen. Ablehnung schränkt die Website nicht ein.",
    "Antes de activar, añade Google Analytics, finalidad y conservación a la política de privacidad. Rechazar no limita el sitio."
  ],
  "Usuń wpisy": [
    "Видалити записи",
    "Delete entries",
    "Einträge löschen",
    "Eliminar entradas"
  ],
  "Zmień wspólne pole": [
    "Змінити спільне поле",
    "Change shared field",
    "Gemeinsames Feld ändern",
    "Cambiar campo común"
  ],
  "Tak": [
    "Так",
    "Yes",
    "Ja",
    "Sí"
  ],
  "Nie": [
    "Ні",
    "No",
    "Nein",
    "No"
  ],
  "Publiczne": [
    "Публічно",
    "Public",
    "Öffentlich",
    "Público"
  ],
  "Zalogowani": [
    "Після входу",
    "Signed-in users",
    "Angemeldete Nutzer",
    "Usuarios con sesión"
  ],
  "Członkowie": [
    "Учасники",
    "Members",
    "Mitglieder",
    "Miembros"
  ],
  "Opublikuj teraz (zastąpi daty publikacji i ukrycia)": [
    "Опублікувати зараз (замінює дати публікації та приховування)",
    "Publish now (replaces publication and unpublication dates)",
    "Jetzt veröffentlichen (ersetzt Veröffentlichungs- und Ausblenddaten)",
    "Publicar ahora (sustituye fechas de publicación y ocultación)"
  ],
  "Opublikuj w wybranych okresach (bez zmiany dat)": [
    "Опублікувати в обрані періоди (дати не змінюються)",
    "Publish in selected periods (dates unchanged)",
    "In gewählten Zeiträumen veröffentlichen (Daten unverändert)",
    "Publicar en los periodos elegidos (sin cambiar fechas)"
  ],
  "Daty publikacji i ukrycia zostaną wyczyszczone, aby wpis pozostał szkicem.": [
    "Дати публікації та приховування буде очищено, щоб запис залишився чернеткою.",
    "Publication and unpublication dates will be cleared to keep the entry a draft.",
    "Veröffentlichungs- und Ausblenddaten werden gelöscht, damit der Eintrag Entwurf bleibt.",
    "Se borrarán las fechas de publicación y ocultación para mantener el borrador."
  ],
  "Usunięcia nie można cofnąć z panelu. Powiązane pliki i statystyki również mogą zostać usunięte.": [
    "Видалення не відновлюється з панелі. Пов’язані файли й статистику також може бути видалено.",
    "Deletion cannot be undone in the panel. Related files and statistics may also be deleted.",
    "Löschen kann im Panel nicht rückgängig gemacht werden. Dateien und Statistiken können ebenfalls gelöscht werden.",
    "La eliminación no puede deshacerse desde el panel. También pueden eliminarse archivos y estadísticas asociados."
  ],
  "Nieprawidłowa odpowiedź. Odśwież listę i sprawdź wynik operacji.": [
    "Некоректна відповідь. Оновіть список і перевірте результат.",
    "Invalid response. Refresh the list and check the result.",
    "Ungültige Antwort. Liste aktualisieren und Ergebnis prüfen.",
    "Respuesta no válida. Actualiza la lista y comprueba el resultado."
  ],
  "Nieudane wpisy pozostają zaznaczone.": [
    "Невдалі записи залишаються вибраними.",
    "Failed entries remain selected.",
    "Fehlgeschlagene Einträge bleiben ausgewählt.",
    "Las entradas fallidas siguen seleccionadas."
  ],
  "Przerwano połączenie. Odśwież listę i sprawdź wynik przed ponowieniem.": [
    "З’єднання перервано. Оновіть список і перевірте результат перед повтором.",
    "Connection interrupted. Refresh and check results before retrying.",
    "Verbindung unterbrochen. Vor erneutem Versuch Liste aktualisieren und Ergebnis prüfen.",
    "Conexión interrumpida. Actualiza la lista y comprueba el resultado antes de reintentar."
  ],
  "Działania masowe": [
    "Масові дії",
    "Bulk actions",
    "Sammelaktionen",
    "Acciones masivas"
  ],
  "Wybierz widoczne wpisy": [
    "Вибрати видимі записи",
    "Select visible entries",
    "Sichtbare Einträge auswählen",
    "Seleccionar entradas visibles"
  ],
  "Opublikuj teraz": [
    "Опублікувати зараз",
    "Publish now",
    "Jetzt veröffentlichen",
    "Publicar ahora"
  ],
  "Opublikuj według dat": [
    "Опублікувати за датами",
    "Publish by dates",
    "Nach Terminen veröffentlichen",
    "Publicar según fechas"
  ],
  "Wspólne pole": [
    "Спільне поле",
    "Shared field",
    "Gemeinsames Feld",
    "Campo común"
  ],
  "Nowa wartość": [
    "Нове значення",
    "New value",
    "Neuer Wert",
    "Nuevo valor"
  ],
  "Zapisz lub odrzuć zmiany w edytorze przed działaniem masowym.": [
    "Збережіть або відхиліть зміни перед масовою дією.",
    "Save or discard edits before bulk actions.",
    "Änderungen vor Sammelaktionen speichern oder verwerfen.",
    "Guarda o descarta los cambios antes de acciones masivas."
  ],
  "Wybierz plik MP4 do 2 GiB.": [
    "Виберіть MP4 до 2 ГіБ.",
    "Choose an MP4 file up to 2 GiB.",
    "Wähle eine MP4-Datei bis 2 GiB.",
    "Elige un archivo MP4 de hasta 2 GiB."
  ],
  "Wstrzymano. Zapisane części pozostają na serwerze. Wznów teraz lub wybierz ten sam plik po powrocie.": [
    "Призупинено. Частини залишилися на сервері. Відновіть зараз або виберіть той самий файл пізніше.",
    "Paused. Saved parts remain on the server. Resume now or choose the same file later.",
    "Pausiert. Teile bleiben auf dem Server. Jetzt fortsetzen oder später dieselbe Datei wählen.",
    "En pausa. Las partes quedan en el servidor. Reanuda ahora o elige el mismo archivo después."
  ],
  "Błąd przesyłania wideo.": [
    "Помилка завантаження відео.",
    "Video upload failed.",
    "Video-Upload fehlgeschlagen.",
    "Error al subir el vídeo."
  ],
  "Usunąć zapisane części nieukończonego przesyłania? Plik na Twoim urządzeniu pozostanie bez zmian.": [
    "Видалити частини незавершеного завантаження? Файл на пристрої не зміниться.",
    "Delete saved parts of the unfinished upload? Your local file stays unchanged.",
    "Gespeicherte Teile des unvollständigen Uploads löschen? Die lokale Datei bleibt unverändert.",
    "¿Eliminar las partes guardadas de la subida incompleta? El archivo local no cambiará."
  ],
  "Nie udało się usunąć przesyłania. Spróbuj ponownie.": [
    "Не вдалося видалити завантаження. Спробуйте знову.",
    "Could not delete the upload. Try again.",
    "Upload konnte nicht gelöscht werden. Erneut versuchen.",
    "No se pudo eliminar la subida. Inténtalo de nuevo."
  ],
  "Zmniejszanie wideo": [
    "Зменшення відео",
    "Compressing video",
    "Video wird verkleinert",
    "Comprimiendo vídeo"
  ],
  "Sprawdzanie pliku": [
    "Перевірка файлу",
    "Checking file",
    "Datei wird geprüft",
    "Comprobando archivo"
  ],
  "Połączenie przerwane — ponawiamy przesyłanie": [
    "З’єднання перервано — повторюємо завантаження",
    "Connection interrupted — retrying upload",
    "Verbindung unterbrochen — Upload wird wiederholt",
    "Conexión interrumpida — reintentando subida"
  ],
  "Przesyłanie wideo": [
    "Завантаження відео",
    "Uploading video",
    "Video wird hochgeladen",
    "Subiendo vídeo"
  ],
  "Wybierz wideo MP4": [
    "Вибрати відео MP4",
    "Choose MP4 video",
    "MP4-Video auswählen",
    "Elegir vídeo MP4"
  ],
  "Do 2 GiB i 4 godzin. Automatycznie zmniejszamy duże nagrania z zachowaniem wysokiej jakości. Po przerwie wybierz ten sam plik — zapisane części zostaną pominięte.": [
    "До 2 ГіБ і 4 годин. Великі записи зменшуються зі збереженням якості. Після перерви виберіть той самий файл — збережені частини буде пропущено.",
    "Up to 2 GiB and 4 hours. Large recordings are compressed with high quality. After interruption choose the same file; saved parts are skipped.",
    "Bis 2 GiB und 4 Stunden. Große Aufnahmen werden in hoher Qualität verkleinert. Nach einer Pause dieselbe Datei wählen; gespeicherte Teile werden übersprungen.",
    "Hasta 2 GiB y 4 horas. Se comprimen grabaciones grandes conservando calidad. Tras una interrupción elige el mismo archivo; se omiten las partes guardadas."
  ],
  "Wstrzymaj": [
    "Призупинити",
    "Pause",
    "Pausieren",
    "Pausar"
  ],
  "Masz nieukończone przesyłanie. Wybierz ten sam plik, aby kontynuować. Części przechowujemy przez 72 godziny.": [
    "Є незавершене завантаження. Виберіть той самий файл. Частини зберігаються 72 години.",
    "Upload unfinished. Choose the same file to continue. Parts are kept for 72 hours.",
    "Upload unvollständig. Dieselbe Datei zum Fortsetzen wählen. Teile werden 72 Stunden gespeichert.",
    "Subida incompleta. Elige el mismo archivo para continuar. Las partes se conservan 72 horas."
  ],
  "Wznów przesyłanie": [
    "Відновити завантаження",
    "Resume upload",
    "Upload fortsetzen",
    "Reanudar subida"
  ],
  "Błąd połączenia. Spróbuj ponownie.": [
    "Помилка з’єднання. Спробуйте знову.",
    "Connection error. Try again.",
    "Verbindungsfehler. Erneut versuchen.",
    "Error de conexión. Inténtalo de nuevo."
  ],
  "Usuń nieukończone przesyłanie": [
    "Видалити незавершене завантаження",
    "Delete unfinished upload",
    "Unvollständigen Upload löschen",
    "Eliminar subida incompleta"
  ],
  "Przetwarzanie wideo… Możesz zamknąć tę stronę.": [
    "Обробка відео… Можна закрити сторінку.",
    "Processing video… You may close this page.",
    "Video wird verarbeitet… Du kannst die Seite schließen.",
    "Procesando vídeo… Puedes cerrar esta página."
  ],
  "Przetwarzanie nie powiodło się. Spróbuj przesłać poprawny plik MP4.": [
    "Обробка не вдалася. Спробуйте коректний MP4.",
    "Processing failed. Try a valid MP4 file.",
    "Verarbeitung fehlgeschlagen. Gültige MP4-Datei versuchen.",
    "El procesamiento falló. Prueba un MP4 válido."
  ],
  "Wideo gotowe": [
    "Відео готове",
    "Video ready",
    "Video bereit",
    "Vídeo listo"
  ],
  "Podgląd wideo": [
    "Перегляд відео",
    "Video preview",
    "Videovorschau",
    "Vista previa del vídeo"
  ],
  "Nowa wartość będzie dostępna na liście po zapisaniu kazania.": [
    "Нове значення з’явиться у списку після збереження проповіді.",
    "The new value appears in the list after saving the sermon.",
    "Der neue Wert erscheint nach dem Speichern der Predigt in der Liste.",
    "El nuevo valor aparecerá en la lista al guardar la predicación."
  ],
  "Wybierz z listy": [
    "Вибрати зі списку",
    "Choose from list",
    "Aus Liste wählen",
    "Elegir de la lista"
  ],
  "Dodaj nowe": [
    "Додати нове",
    "Add new",
    "Neu hinzufügen",
    "Añadir nuevo"
  ],
  "Pełna treść aktualności": [
    "Повний текст новини",
    "Full article text",
    "Vollständiger Nachrichtentext",
    "Texto completo de la noticia"
  ],
  "Usunąć aktualność „{v0}”? Tej operacji nie można cofnąć.": [
    "Видалити новину «{v0}»? Цю дію не можна скасувати.",
    "Delete article “{v0}”? This cannot be undone.",
    "Nachricht „{v0}“ löschen? Dies kann nicht rückgängig gemacht werden.",
    "¿Eliminar la noticia «{v0}»? No se puede deshacer."
  ],
  "Przesyłanie: {v0}… Nie zamykaj strony.": [
    "Завантаження: {v0}… Не закривайте сторінку.",
    "Uploading: {v0}… Do not close this page.",
    "Hochladen: {v0}… Diese Seite nicht schließen.",
    "Subiendo: {v0}… No cierres esta página."
  ],
  "Wybrano: {v0}": [
    "Вибрано: {v0}",
    "Selected: {v0}",
    "Ausgewählt: {v0}",
    "Seleccionado: {v0}"
  ],
  "tylko po zalogowaniu": [
    "лише після входу",
    "only after sign-in",
    "nur nach Anmeldung",
    "solo tras iniciar sesión"
  ],
  "Usuwanie…": [
    "Видалення…",
    "Deleting…",
    "Wird gelöscht…",
    "Eliminando…"
  ],
  "Trwale usunąć kazanie „{v0}” i jego przesłane nagranie?": [
    "Остаточно видалити проповідь «{v0}» і завантажений запис?",
    "Permanently delete sermon “{v0}” and its uploaded recording?",
    "Predigt „{v0}“ und ihre Aufnahme endgültig löschen?",
    "¿Eliminar permanentemente la predicación «{v0}» y su grabación subida?"
  ],
  "np. J 3,16–21": [
    "напр. Ів 3:16–21",
    "e.g. John 3:16–21",
    "z. B. Joh 3,16–21",
    "p. ej. Jn 3,16–21"
  ],
  "Usunąć wydarzenie „{v0}”?": [
    "Видалити подію «{v0}»?",
    "Delete event “{v0}”?",
    "Veranstaltung „{v0}“ löschen?",
    "¿Eliminar el evento «{v0}»?"
  ],
  "Podgląd: {v0} — {v1}": [
    "Перегляд: {v0} — {v1}",
    "Preview: {v0} — {v1}",
    "Vorschau: {v0} — {v1}",
    "Vista previa: {v0} — {v1}"
  ],
  "Ostatnia publikacja: {v0}": [
    "Остання публікація: {v0}",
    "Last published: {v0}",
    "Zuletzt veröffentlicht: {v0}",
    "Última publicación: {v0}"
  ],
  "{v0} — {v1}": [
    "{v0} — {v1}",
    "{v0} — {v1}",
    "{v0} — {v1}",
    "{v0} — {v1}"
  ],
  "Przypisane: {v0}": [
    "Призначено: {v0}",
    "Assigned: {v0}",
    "Zugeordnet: {v0}",
    "Asignado: {v0}"
  ],
  "Brak zdjęcia w tym wariancie. W podglądzie {v0}: {v1}.": [
    "Немає фото цього варіанта. У перегляді {v0}: {v1}.",
    "No image in this variant. Preview {v0}: {v1}.",
    "Kein Bild in dieser Variante. Vorschau {v0}: {v1}.",
    "No hay imagen de esta variante. Vista previa {v0}: {v1}."
  ],
  "Wymagany język treści: {v0}. Pozostałe wersje są opcjonalne i publikują się razem. Brak tłumaczenia używa języka domyślnego.": [
    "Обов’язкова мова: {v0}. Інші версії необов’язкові й публікуються разом. Відсутній переклад використовує основну мову.",
    "Required language: {v0}. Other versions are optional and publish together. Missing translations use the default language.",
    "Erforderliche Sprache: {v0}. Andere Versionen sind optional und werden gemeinsam veröffentlicht. Fehlende Übersetzungen nutzen die Standardsprache.",
    "Idioma obligatorio: {v0}. Las otras versiones son opcionales y se publican juntas. Sin traducción se usa el idioma principal."
  ],
  "Widoczność i źródło": [
    "Видимість і джерело",
    "Visibility and source",
    "Sichtbarkeit und Quelle",
    "Visibilidad y origen"
  ],
  "Trwale usunąć modlitwę „{v0}”?": [
    "Остаточно видалити молитву «{v0}»?",
    "Permanently delete prayer “{v0}”?",
    "Gebet „{v0}“ endgültig löschen?",
    "¿Eliminar permanentemente la oración «{v0}»?"
  ],
  "Modlę się: {v0} oznaczeń": [
    "Молюся: {v0} позначок",
    "Praying: {v0} marks",
    "Ich bete: {v0} Markierungen",
    "Orando: {v0} marcas"
  ],
  "Treść modlitwy ({v0})": [
    "Текст молитви ({v0})",
    "Prayer text ({v0})",
    "Gebetstext ({v0})",
    "Texto de oración ({v0})"
  ],
  "np. Flp 4,6–7": [
    "напр. Флп 4:6–7",
    "e.g. Phil 4:6–7",
    "z. B. Phil 4,6–7",
    "p. ej. Flp 4,6–7"
  ],
  "Usunąć osobę „{v0}” z listy spotkań?": [
    "Видалити особу «{v0}» зі списку зустрічей?",
    "Remove “{v0}” from the appointment list?",
    "„{v0}“ aus der Terminliste entfernen?",
    "¿Quitar a «{v0}» de la lista de citas?"
  ],
  "W panelu": [
    "У панелі",
    "In the workspace",
    "Im Panel",
    "En el panel"
  ],
  "np. Jan Kowalski": [
    "напр. Олексій Коваль",
    "e.g. Alex Smith",
    "z. B. Alex Müller",
    "p. ej. Álex García"
  ],
  "Wybierz {v0}": [
    "Вибрати {v0}",
    "Select {v0}",
    "{v0} auswählen",
    "Seleccionar {v0}"
  ],
  "· Ostatnie logowanie: {v0}": [
    "· Останній вхід: {v0}",
    "· Last sign-in: {v0}",
    "· Letzte Anmeldung: {v0}",
    "· Último acceso: {v0}"
  ],
  "· Jeszcze bez logowania": [
    "· Ще не входив",
    "· No sign-in yet",
    "· Noch keine Anmeldung",
    "· Sin acceso todavía"
  ],
  "Nadać pełne prawa administratora: {v0}?": [
    "Надати повні права адміністратора: {v0}?",
    "Grant full administrator rights: {v0}?",
    "Volle Administratorrechte vergeben: {v0}?",
    "¿Conceder permisos completos de administrador a {v0}?"
  ],
  "Usuń konto {v0}": [
    "Видалити обліковий запис {v0}",
    "Delete account {v0}",
    "Konto {v0} löschen",
    "Eliminar cuenta {v0}"
  ],
  "Trwale usunąć konta ({v0})?\n{v1}{v2}\n\nTej operacji nie można cofnąć. Publikacje tych osób pozostaną na stronie.": [
    "Остаточно видалити облікові записи ({v0})?\n{v1}{v2}\n\nЦю дію не можна скасувати. Публікації залишаться на сайті.",
    "Permanently delete accounts ({v0})?\n{v1}{v2}\n\nThis cannot be undone. Their publications remain on the site.",
    "Konten ({v0}) endgültig löschen?\n{v1}{v2}\n\nDies kann nicht rückgängig gemacht werden. Veröffentlichungen bleiben erhalten.",
    "¿Eliminar permanentemente las cuentas ({v0})?\n{v1}{v2}\n\nNo se puede deshacer. Sus publicaciones permanecerán en el sitio."
  ],
  "Zastosować zmianę dla {v0} kont?\n{v1}{v2}": [
    "Застосувати зміну до {v0} облікових записів?\n{v1}{v2}\n",
    "Apply the change to {v0} accounts?\n{v1}{v2}\n",
    "Änderung für {v0} Konten anwenden?\n{v1}{v2}\n",
    "¿Aplicar el cambio a {v0} cuentas?\n{v1}{v2}\n"
  ],
  "Tworzenie…": [
    "Створення…",
    "Creating…",
    "Wird erstellt…",
    "Creando…"
  ],
  "Przetwarzanie…": [
    "Обробка…",
    "Processing…",
    "Verarbeitung…",
    "Procesando…"
  ],
  "G-…": [
    "G-…",
    "G-…",
    "G-…",
    "G-…"
  ],
  "{v0}: {v1} wpisów{v2}?\n{v3}{v4}{v5}{v6}": [
    "{v0}: {v1} записів{v2}?\n{v3}{v4}{v5}{v6}",
    "{v0}: {v1} entries{v2}?\n{v3}{v4}{v5}{v6}",
    "{v0}: {v1} Einträge{v2}?\n{v3}{v4}{v5}{v6}",
    "{v0}: {v1} entradas{v2}?\n{v3}{v4}{v5}{v6}"
  ],
  "Wybierz: {v0}": [
    "Вибрати: {v0}",
    "Select: {v0}",
    "Auswählen: {v0}",
    "Seleccionar: {v0}"
  ],
  "· Poza filtrem: {v0}": [
    "· Поза фільтром: {v0}",
    "· Outside filter: {v0}",
    "· Außerhalb des Filters: {v0}",
    "· Fuera del filtro: {v0}"
  ],
  ": {v0}%": [
    ": {v0}%",
    ": {v0}%",
    ": {v0}%",
    ": {v0}%"
  ],
  "Wybierz…": [
    "Виберіть…",
    "Choose…",
    "Auswählen…",
    "Elige…"
  ],
  "{v0}: dodaj nowe": [
    "{v0}: додати нове",
    "{v0}: add new",
    "{v0}: neu hinzufügen",
    "{v0}: añadir nuevo"
  ],
  "Główny nagłówek, zdjęcie i praktyczne informacje o nabożeństwie.": [
    "Головний заголовок, фото й практична інформація про богослужіння.",
    "Main heading, image and practical worship information.",
    "Hauptüberschrift, Bild und praktische Gottesdienstinformationen.",
    "Título principal, imagen e información práctica del culto."
  ],
  "Nadtytuł (Enter = nowy wiersz)": [
    "Надзаголовок (Enter = новий рядок)",
    "Eyebrow (Enter = new line)",
    "Vortitel (Enter = neue Zeile)",
    "Antetítulo (Enter = nueva línea)"
  ],
  "Nagłówek (Enter = nowy wiersz)": [
    "Заголовок (Enter = новий рядок)",
    "Heading (Enter = new line)",
    "Überschrift (Enter = neue Zeile)",
    "Título (Enter = nueva línea)"
  ],
  "Miasto i wejście": [
    "Місто та вхід",
    "City and entrance",
    "Stadt und Eingang",
    "Ciudad y entrada"
  ],
  "Nagłówek dojazdu": [
    "Заголовок маршруту",
    "Directions heading",
    "Anfahrtsüberschrift",
    "Título de indicaciones"
  ],
  "Nagłówek parkingu": [
    "Заголовок паркування",
    "Parking heading",
    "Parkplatzüberschrift",
    "Título de aparcamiento"
  ],
  "Zdjęcie powitalne": [
    "Вітальне фото",
    "Welcome image",
    "Willkommensbild",
    "Imagen de bienvenida"
  ],
  "Trzy krótkie informacje pod powitaniem.": [
    "Три короткі відомості під вітанням.",
    "Three short facts below the welcome.",
    "Drei kurze Informationen unter der Begrüßung.",
    "Tres datos breves bajo la bienvenida."
  ],
  "Informacja 1 — tytuł": [
    "Інформація 1 — заголовок",
    "Information 1 — title",
    "Information 1 — Titel",
    "Información 1 — título"
  ],
  "Informacja 2 — tytuł": [
    "Інформація 2 — заголовок",
    "Information 2 — title",
    "Information 2 — Titel",
    "Información 2 — título"
  ],
  "Informacja 3 — tytuł": [
    "Інформація 3 — заголовок",
    "Information 3 — title",
    "Information 3 — Titel",
    "Información 3 — título"
  ],
  "Wprowadzenie do kazań": [
    "Вступ до проповідей",
    "Sermon introduction",
    "Einleitung zu Predigten",
    "Introducción a las predicaciones"
  ],
  "Nagłówki sekcji. Nagrania i opisy edytuje się w module Kazania.": [
    "Заголовки секції. Записи й описи редагуються в розділі проповідей.",
    "Section headings. Edit recordings and descriptions in Sermons.",
    "Bereichsüberschriften. Aufnahmen und Beschreibungen im Predigtmodul bearbeiten.",
    "Títulos de sección. Edita grabaciones y descripciones en Predicaciones."
  ],
  "Nadtytuł": [
    "Надзаголовок",
    "Eyebrow",
    "Vortitel",
    "Antetítulo"
  ],
  "Nagłówek bez nagrania": [
    "Заголовок без запису",
    "Heading when no recording exists",
    "Überschrift ohne Aufnahme",
    "Título cuando no hay grabación"
  ],
  "Wprowadzenie i dwie karty ze zdjęciami.": [
    "Вступ і дві картки з фото.",
    "Introduction and two image cards.",
    "Einleitung und zwei Bildkarten.",
    "Introducción y dos tarjetas con imágenes."
  ],
  "Karta 1 — tytuł": [
    "Картка 1 — заголовок",
    "Card 1 — title",
    "Karte 1 — Titel",
    "Tarjeta 1 — título"
  ],
  "Karta 2 — tytuł": [
    "Картка 2 — заголовок",
    "Card 2 — title",
    "Karte 2 — Titel",
    "Tarjeta 2 — título"
  ],
  "Zdjęcie pierwszej karty": [
    "Фото першої картки",
    "First card image",
    "Bild der ersten Karte",
    "Imagen de la primera tarjeta"
  ],
  "Zdjęcie drugiej karty": [
    "Фото другої картки",
    "Second card image",
    "Bild der zweiten Karte",
    "Imagen de la segunda tarjeta"
  ],
  "Poznajmy się · nagłówek": [
    "Знайомство · заголовок",
    "Get to know us · heading",
    "Kennenlernen · Überschrift",
    "Presentación · título"
  ],
  "Nagłówek i widoczność sekcji Poznajmy się. Karty i strony spotkań edytuje się w tym samym module.": [
    "Заголовок і видимість секції знайомства. Картки та сторінки зустрічей редагуються тут же.",
    "Heading and visibility of the get-to-know-us section. Edit gathering cards and pages in the same module.",
    "Überschrift und Sichtbarkeit des Kennenlernbereichs. Karten und Treffenseiten werden hier bearbeitet.",
    "Título y visibilidad de la sección de presentación. Edita tarjetas y páginas de reuniones en este módulo."
  ],
  "Komunikat bez wydarzeń": [
    "Повідомлення без подій",
    "Message when no events exist",
    "Meldung ohne Veranstaltungen",
    "Mensaje cuando no hay eventos"
  ],
  "Wprowadzenie do aktualności": [
    "Вступ до новин",
    "News introduction",
    "Nachrichteneinleitung",
    "Introducción a las noticias"
  ],
  "Nagłówki sekcji. Publikacje edytuje się w module Aktualności.": [
    "Заголовки секції. Матеріали редагуються в розділі новин.",
    "Section headings. Edit publications in News.",
    "Bereichsüberschriften. Beiträge im Nachrichtenmodul bearbeiten.",
    "Títulos de sección. Edita las publicaciones en Noticias."
  ],
  "Teksty formularza; zapis nie uruchamia dostawy e-mail ani SMTP.": [
    "Тексти форми; збереження не вмикає email або SMTP.",
    "Form text; saving enables neither email delivery nor SMTP.",
    "Formulartexte; Speichern aktiviert weder E-Mail-Versand noch SMTP.",
    "Textos del formulario; guardar no activa correo ni SMTP."
  ],
  "Karta na stronie głównej, opis spotkania i galeria (do 7 zdjęć). Pierwsze zdjęcie jest tylko okładką karty na liście; zdjęcia 2–8 tworzą galerię strony. Włącz lub wyłącz poszczególne zdjęcia. Wybierz kanały kontaktu i wpisz numery lub adresy; puste kanały nie są pokazywane.": [
    "Картка головної, опис зустрічі й галерея до 7 фото. Перше фото — обкладинка списку; фото 2–8 — галерея сторінки. Перемикайте видимість фото. Додайте контакти; порожні канали приховані.",
    "Homepage card, meeting description and gallery of up to 7 images. First image covers the list card; images 2–8 form the page gallery. Toggle each image. Enter contacts; empty channels stay hidden.",
    "Startseitenkarte, Treffenbeschreibung und Galerie mit bis zu 7 Bildern. Erstes Bild für die Listenkarte; Bilder 2–8 bilden die Seitengalerie. Bilder einzeln schalten. Leere Kontaktkanäle bleiben verborgen.",
    "Tarjeta de inicio, descripción y galería de hasta 7 imágenes. La primera es portada de la lista; las imágenes 2–8 forman la galería. Activa cada imagen. Los contactos vacíos se ocultan."
  ],
  "Tytuł spotkania": [
    "Назва зустрічі",
    "Gathering title",
    "Titel des Treffens",
    "Título de la reunión"
  ],
  "Pełny opis na stronie spotkania": [
    "Повний опис на сторінці зустрічі",
    "Full description on the gathering page",
    "Vollständige Beschreibung auf der Treffenseite",
    "Descripción completa en la página de la reunión"
  ],
  "Osoba / zespół kontaktowy (opcjonalne)": [
    "Контактна особа / команда (необов’язково)",
    "Contact person / team (optional)",
    "Kontaktperson / Team (optional)",
    "Persona / equipo de contacto (opcional)"
  ],
  "Okładka karty — tylko na liście spotkań": [
    "Обкладинка картки — лише в списку",
    "Card cover — list only",
    "Kartenbild — nur in der Liste",
    "Portada de tarjeta — solo en la lista"
  ],
  "Dane i teksty strony Kontakt. Wpisz adresy mediów społecznościowych, Telegram lub numer WhatsApp i wybierz ich widoczność; puste kanały nie są pokazywane.": [
    "Дані й тексти контактної сторінки. Додайте профілі соцмереж, Telegram або WhatsApp та оберіть видимість. Порожні канали приховані.",
    "Contact page details and text. Enter social, Telegram or WhatsApp contacts and choose visibility. Empty channels are hidden.",
    "Daten und Texte der Kontaktseite. Soziale Profile, Telegram oder WhatsApp eintragen und Sichtbarkeit wählen. Leere Kanäle bleiben verborgen.",
    "Datos y textos de Contacto. Añade redes sociales, Telegram o WhatsApp y elige su visibilidad. Los canales vacíos se ocultan."
  ],
  "Tytuł strony": [
    "Заголовок сторінки",
    "Page title",
    "Seitentitel",
    "Título de página"
  ],
  "Nagłówek danych kontaktowych": [
    "Заголовок контактних даних",
    "Contact details heading",
    "Überschrift der Kontaktdaten",
    "Título de datos de contacto"
  ],
  "Przycisk umówienia spotkania": [
    "Кнопка запису на зустріч",
    "Appointment button",
    "Terminschaltfläche",
    "Botón de cita"
  ],
  "Nagłówek odwiedzin": [
    "Заголовок візиту",
    "Visit heading",
    "Besuchsüberschrift",
    "Título de visita"
  ],
  "Termin nabożeństwa": [
    "Час богослужіння",
    "Worship time",
    "Gottesdienstzeit",
    "Horario de culto"
  ],
  "Nagłówek mediów społecznościowych": [
    "Заголовок соцмереж",
    "Social links heading",
    "Überschrift sozialer Medien",
    "Título de redes sociales"
  ],
  "Modlitwa tygodnia · dół strony": [
    "Молитва тижня · низ сторінки",
    "Weekly prayer · bottom of page",
    "Wochengebet · Seitenende",
    "Oración semanal · final de página"
  ],
  "Osobny blok tuż nad stopką. Temat, treść i daty publikacji edytuje się w module Modlitwa tygodnia. Licznik pokazuje anonimowe oznaczenia odwiedzających.": [
    "Блок над футером. Тема, текст і дати редагуються в розділі молитви тижня. Лічильник показує анонімні позначки відвідувачів.",
    "Block above the footer. Edit topic, text and dates in Weekly prayer. The counter shows anonymous visitor marks.",
    "Block über dem Footer. Thema, Text und Zeitraum im Wochengebet bearbeiten. Der Zähler zeigt anonyme Besuchermarkierungen.",
    "Bloque sobre el pie. Edita tema, texto y fechas en Oración semanal. El contador muestra marcas anónimas de visitantes."
  ],
  "Nagłówek bloku": [
    "Заголовок блоку",
    "Block heading",
    "Blocküberschrift",
    "Título del bloque"
  ],
  "Tekst, nagłówki, listy, odnośniki i zdjęcia na osobnej stronie O nas.": [
    "Текст, заголовки, списки, посилання й фото на окремій сторінці «Про нас».",
    "Text, headings, lists, links and images on a separate About page.",
    "Text, Überschriften, Listen, Links und Bilder auf einer eigenen Über-uns-Seite.",
    "Texto, títulos, listas, enlaces e imágenes en una página Sobre nosotros."
  ],
  "Treść strony": [
    "Вміст сторінки",
    "Page content",
    "Seiteninhalt",
    "Contenido de página"
  ],
  "Aktualności · media społecznościowe": [
    "Новини · соцмережі",
    "News · social media",
    "Neuigkeiten · soziale Medien",
    "Noticias · redes sociales"
  ],
  "Osobna strona z dużymi ikonami Facebook, Instagram i YouTube. Wpisz rzeczywiste adresy profili (https://).": [
    "Окрема сторінка з великими значками Facebook, Instagram і YouTube. Введіть справжні HTTPS-адреси профілів.",
    "Separate page with large Facebook, Instagram and YouTube icons. Enter actual HTTPS profile URLs.",
    "Eigene Seite mit großen Facebook-, Instagram- und YouTube-Symbolen. Tatsächliche HTTPS-Profiladressen eingeben.",
    "Página con iconos grandes de Facebook, Instagram y YouTube. Introduce las URL HTTPS reales de los perfiles."
  ],
  "Nagłówek i media społecznościowe": [
    "Заголовок і соцмережі",
    "Heading and social links",
    "Überschrift und soziale Medien",
    "Título y redes sociales"
  ],
  "Modlitwa i licznik uczestników": [
    "Молитва й лічильник учасників",
    "Prayer and participant counter",
    "Gebet und Teilnehmerzähler",
    "Oración y contador de participantes"
  ],
  "Opisy i odnośniki": [
    "Описи й посилання",
    "Descriptions and links",
    "Beschreibungen und Links",
    "Descripciones y enlaces"
  ],
  "Nagłówek strony": [
    "Заголовок сторінки",
    "Page heading",
    "Seitenüberschrift",
    "Encabezado de página"
  ],
  "Przycisk „Umów spotkanie”": [
    "Кнопка «Домовитися про зустріч»",
    "Appointment button",
    "Schaltfläche „Termin vereinbaren“",
    "Botón «Concertar cita»"
  ],
  "Adres i termin": [
    "Адреса й час",
    "Address and time",
    "Adresse und Termin",
    "Dirección y horario"
  ],
  "Przycisk „Pokaż trasę”": [
    "Кнопка маршруту",
    "Directions button",
    "Routenschaltfläche",
    "Botón de ruta"
  ],
  "Nadtytuł i nagłówek": [
    "Надзаголовок і заголовок",
    "Eyebrow and heading",
    "Vortitel und Überschrift",
    "Antetítulo y título"
  ],
  "Wprowadzenie": [
    "Вступ",
    "Introduction",
    "Einleitung",
    "Introducción"
  ],
  "Przycisk pierwszej wizyty": [
    "Кнопка першого візиту",
    "First-visit button",
    "Schaltfläche für den ersten Besuch",
    "Botón de primera visita"
  ],
  "Przycisk o wspólnocie": [
    "Кнопка про громаду",
    "About-community button",
    "Schaltfläche über die Gemeinde",
    "Botón sobre la comunidad"
  ],
  "Karta informacji o spotkaniu": [
    "Інформаційна картка зустрічі",
    "Gathering information card",
    "Informationskarte zum Treffen",
    "Tarjeta informativa de la reunión"
  ],
  "Nazwa, termin i godzina": [
    "Назва, дата й час",
    "Name, date and time",
    "Name, Datum und Uhrzeit",
    "Nombre, fecha y hora"
  ],
  "Czas trwania": [
    "Тривалість",
    "Duration",
    "Dauer",
    "Duración"
  ],
  "Adres i wejście": [
    "Адреса й вхід",
    "Address and entrance",
    "Adresse und Eingang",
    "Dirección y entrada"
  ],
  "Parking": [
    "Паркування",
    "Parking",
    "Parken",
    "Aparcamiento"
  ],
  "Link do mapy": [
    "Посилання на карту",
    "Map link",
    "Kartenlink",
    "Enlace al mapa"
  ],
  "Informacja 1": [
    "Інформація 1",
    "Information 1",
    "Information 1",
    "Información 1"
  ],
  "Informacja 2": [
    "Інформація 2",
    "Information 2",
    "Information 2",
    "Información 2"
  ],
  "Informacja 3": [
    "Інформація 3",
    "Information 3",
    "Information 3",
    "Información 3"
  ],
  "Nadtytuł i tytuł": [
    "Надзаголовок і назва",
    "Eyebrow and title",
    "Vortitel und Titel",
    "Antetítulo y título"
  ],
  "Cytat / zaproszenie": [
    "Цитата / запрошення",
    "Quote / invitation",
    "Zitat / Einladung",
    "Cita / invitación"
  ],
  "Najnowsze kazanie i odtwarzacz": [
    "Остання проповідь і плеєр",
    "Latest sermon and player",
    "Neueste Predigt und Player",
    "Última predicación y reproductor"
  ],
  "Pozostałe kazania": [
    "Інші проповіді",
    "Other sermons",
    "Weitere Predigten",
    "Otras predicaciones"
  ],
  "Link do katalogu": [
    "Посилання на каталог",
    "Catalogue link",
    "Kataloglink",
    "Enlace al catálogo"
  ],
  "Karta 1 — Agape": [
    "Картка 1 — агапе",
    "Card 1 — fellowship meal",
    "Karte 1 — Gemeinschaftsmahl",
    "Tarjeta 1 — comida fraternal"
  ],
  "Karta 2 — Chrzest": [
    "Картка 2 — хрещення",
    "Card 2 — baptism",
    "Karte 2 — Taufe",
    "Tarjeta 2 — bautismo"
  ],
  "Link do kalendarza": [
    "Посилання на календар",
    "Calendar link",
    "Kalenderlink",
    "Enlace al calendario"
  ],
  "Nagłówki i wprowadzenie": [
    "Заголовки та вступ",
    "Headings and introduction",
    "Überschriften und Einleitung",
    "Títulos e introducción"
  ],
  "Karty aktualności": [
    "Картки новин",
    "News cards",
    "Nachrichtenkarten",
    "Tarjetas de noticias"
  ],
  "Pasek ważnej wiadomości nad menu": [
    "Важливе повідомлення над меню",
    "Important banner above menu",
    "Wichtiges Banner über dem Menü",
    "Aviso importante sobre el menú"
  ],
  "Nagłówki i ikona": [
    "Заголовки та значок",
    "Headings and icon",
    "Überschriften und Symbol",
    "Títulos e icono"
  ],
  "Formularz zapisu": [
    "Форма запису",
    "Signup form",
    "Anmeldeformular",
    "Formulario de inscripción"
  ],
  "Poznajmy się · nowa karta": [
    "Знайомство · нова картка",
    "Get to know us · new card",
    "Kennenlernen · neue Karte",
    "Presentación · nueva tarjeta"
  ],
  "Nieprawidłowy blok strony głównej.": [
    "Некоректний блок головної сторінки.",
    "Invalid homepage block.",
    "Ungültiger Startseitenblock.",
    "Bloque de inicio no válido."
  ],
  "Widoczność bloku musi być wartością tak/nie.": [
    "Видимість має бути значенням так/ні.",
    "Visibility must be yes/no.",
    "Sichtbarkeit muss Ja/Nein sein.",
    "La visibilidad debe ser sí/no."
  ],
  "Nieprawidłowe ustawienia części bloku.": [
    "Некоректні налаштування частин блоку.",
    "Invalid block section settings.",
    "Ungültige Einstellungen der Blockteile.",
    "Configuración de partes del bloque no válida."
  ],
  "Nieprawidłowe usunięcie karty.": [
    "Некоректне видалення картки.",
    "Invalid card removal.",
    "Ungültiges Entfernen der Karte.",
    "Eliminación de tarjeta no válida."
  ],
  "Nieprawidłowa widoczność części bloku.": [
    "Некоректна видимість частини блоку.",
    "Invalid block section visibility.",
    "Ungültige Sichtbarkeit des Blockteils.",
    "Visibilidad de parte del bloque no válida."
  ],
  "Obraz musi pochodzić z przesyłania w tym panelu.": [
    "Зображення має бути завантажене через цю панель.",
    "The image must be uploaded through this workspace.",
    "Bild muss über dieses Panel hochgeladen werden.",
    "La imagen debe subirse desde este panel."
  ],
  "Potwierdź prawo do publikacji zdjęcia.": [
    "Підтвердьте право на публікацію фото.",
    "Confirm the right to publish the image.",
    "Bestätige die Rechte für das Bild.",
    "Confirma el derecho a publicar la imagen."
  ],
  "Nieprawidłowy autor / źródło zdjęcia.": [
    "Некоректний автор / джерело фото.",
    "Invalid image author / source.",
    "Ungültiger Bildautor / Quelle.",
    "Autor / fuente de imagen no válido."
  ],
  "Na stronie głównej": [
    "На головній",
    "On homepage",
    "Auf der Startseite",
    "En el inicio"
  ],
  "Kategoria": [
    "Категорія",
    "Category",
    "Kategorie",
    "Categoría"
  ],
  "Nieprawidłowy formularz wsparcia.": [
    "Некоректна форма підтримки.",
    "Invalid support form.",
    "Ungültiges Unterstützungsformular.",
    "Formulario de apoyo no válido."
  ],
  "Nieprawidłowy identyfikator.": [
    "Некоректний ідентифікатор.",
    "Invalid identifier.",
    "Ungültige Kennung.",
    "Identificador no válido."
  ],
  "Wybierz jeden poprawny blok wsparcia.": [
    "Виберіть один правильний блок підтримки.",
    "Choose one valid support block.",
    "Wähle einen gültigen Unterstützungsblock.",
    "Elige un bloque de apoyo válido."
  ],
  "Adres może zawierać małe litery, cyfry i myślniki.": [
    "Адреса може містити малі літери, цифри й дефіси.",
    "The URL may contain lowercase letters, digits and hyphens.",
    "Die Adresse darf Kleinbuchstaben, Zahlen und Bindestriche enthalten.",
    "La dirección admite minúsculas, números y guiones."
  ],
  "zdjęcie": [
    "зображення",
    "image",
    "Bild",
    "imagen"
  ],
  "Prześlij zdjęcie w tym edytorze.": [
    "Завантажте зображення через цей редактор.",
    "Upload the image in this editor.",
    "Bild in diesem Editor hochladen.",
    "Sube la imagen en este editor."
  ],
  "Sprawdź ustawienia publikacji i praw.": [
    "Перевірте налаштування публікації та прав.",
    "Check publication and rights settings.",
    "Veröffentlichungs- und Rechteeinstellungen prüfen.",
    "Revisa los ajustes de publicación y derechos."
  ],
  "tytuł przelewu": [
    "призначення платежу",
    "payment reference",
    "Verwendungszweck",
    "concepto de pago"
  ],
  "Nieprawidłowa suma kontrolna lub długość NRB/IBAN.": [
    "Некоректна контрольна сума або довжина NRB/IBAN.",
    "Invalid NRB/IBAN checksum or length.",
    "Ungültige NRB-/IBAN-Prüfsumme oder Länge.",
    "Suma de control o longitud NRB/IBAN no válida."
  ],
  "Podaj polski numer BLIK: 9 cyfr, opcjonalnie +48.": [
    "Вкажіть польський номер BLIK: 9 цифр, необов’язково +48.",
    "Enter a Polish BLIK number: 9 digits, optional +48.",
    "Polnische BLIK-Nummer eingeben: 9 Ziffern, optional +48.",
    "Introduce un número BLIK polaco: 9 cifras, +48 opcional."
  ],
  "Nieprawidłowa data publikacji.": [
    "Некоректна дата публікації.",
    "Invalid publication date.",
    "Ungültiges Veröffentlichungsdatum.",
    "Fecha de publicación no válida."
  ],
  "autor zdjęcia": [
    "автор фото",
    "image author",
    "Bildautor",
    "autor de imagen"
  ],
  "Uzupełnij domyślny język: tytuł, opis, alt, adres strony, zdjęcie i prawa, odbiorcę, konto i tytuł przelewu. Potwierdź aktualność danych płatniczych.": [
    "Заповніть основною мовою заголовок, опис, alt, URL; додайте фото й права, отримувача, рахунок і призначення платежу. Підтвердьте актуальність реквізитів.",
    "Complete default-language title, summary, alt and URL; image and rights; recipient, account and payment reference. Confirm payment details are current.",
    "Standardtitel, Beschreibung, Alt-Text und URL sowie Bildrechte, Empfänger, Konto und Verwendungszweck ergänzen. Zahlungsdaten bestätigen.",
    "Completa título, resumen, texto alternativo y URL en el idioma principal; imagen y derechos; destinatario, cuenta y concepto. Confirma la vigencia de los datos."
  ],
  "Nieprawidłowe dane modlitwy.": [
    "Некоректні дані молитви.",
    "Invalid prayer data.",
    "Ungültige Gebetsdaten.",
    "Datos de oración no válidos."
  ],
  "Nieprawidłowy identyfikator modlitwy.": [
    "Некоректний ідентифікатор молитви.",
    "Invalid prayer identifier.",
    "Ungültige Gebetskennung.",
    "Identificador de oración no válido."
  ],
  "Wybierz prawidłowy status.": [
    "Виберіть правильний статус.",
    "Choose a valid status.",
    "Gültigen Status wählen.",
    "Elige un estado válido."
  ],
  "Podaj poprawny okres publikacji. Koniec nie może poprzedzać początku.": [
    "Вкажіть правильний період публікації. Завершення не може бути раніше початку.",
    "Enter valid publication dates. End cannot precede start.",
    "Gültigen Zeitraum eingeben. Ende darf nicht vor Beginn liegen.",
    "Introduce un periodo válido. El final no puede ser anterior al inicio."
  ],
  "Uzupełnij tytuł modlitwy.": [
    "Заповніть заголовок молитви.",
    "Enter the prayer title.",
    "Gebetstitel eingeben.",
    "Introduce el título de la oración."
  ],
  "Prześlij obraz w edytorze tej modlitwy.": [
    "Завантажте зображення через редактор цієї молитви.",
    "Upload the image in this prayer’s editor.",
    "Bild im Editor dieses Gebets hochladen.",
    "Sube la imagen en el editor de esta oración."
  ],
  "Opis obrazu może mieć maksymalnie 500 znaków.": [
    "Опис зображення — до 500 символів.",
    "Image description must be at most 500 characters.",
    "Bildbeschreibung darf höchstens 500 Zeichen haben.",
    "La descripción admite como máximo 500 caracteres."
  ],
  "Wybierz położenie obrazu: lewa lub prawa strona.": [
    "Виберіть розташування: ліворуч або праворуч.",
    "Choose image position: left or right.",
    "Bildposition links oder rechts wählen.",
    "Elige la posición: izquierda o derecha."
  ],
  "Nieprawidłowe ustawienia.": [
    "Некоректні налаштування.",
    "Invalid settings.",
    "Ungültige Einstellungen.",
    "Configuración no válida."
  ],
  "Uzupełnij formularz ustawień.": [
    "Заповніть форму налаштувань.",
    "Complete the settings form.",
    "Einstellungsformular ausfüllen.",
    "Completa el formulario de configuración."
  ],
  "Wpisz samą wartość content z tagu weryfikacyjnego Google, bez HTML.": [
    "Введіть лише значення content перевірочного тега Google, без HTML.",
    "Enter only the Google verification tag’s content value, without HTML.",
    "Nur den content-Wert des Google-Tags eingeben, ohne HTML.",
    "Introduce solo el valor content de la etiqueta de Google, sin HTML."
  ],
  "Identyfikator GA4 musi mieć postać G-…": [
    "Ідентифікатор GA4 має вигляд G-…",
    "GA4 measurement ID must start with G-…",
    "GA4-Mess-ID muss mit G-… beginnen.",
    "El ID de GA4 debe comenzar por G-…"
  ],
  "Podaj identyfikator GA4 i potwierdź wyłączenie pomiaru zaawansowanego w Google Analytics.": [
    "Вкажіть GA4 ID і підтвердьте вимкнення розширеного вимірювання в Google Analytics.",
    "Enter the GA4 ID and confirm Enhanced measurement is disabled.",
    "GA4-ID eingeben und deaktivierte optimierte Analysen bestätigen.",
    "Introduce el ID de GA4 y confirma que Medición mejorada está desactivada."
  ],
  "Nieoczekiwany błąd": [
    "Неочікувана помилка",
    "Unexpected error",
    "Unerwarteter Fehler",
    "Error inesperado"
  ],
  "Brak uprawnień News Author.": [
    "Немає прав автора новин.",
    "News author permission required.",
    "Nachrichten-Autorenrechte erforderlich.",
    "Se requieren permisos de autor de noticias."
  ],
  "Tytuł w domyślnym języku strony jest wymagany.": [
    "Потрібен заголовок основною мовою сайту.",
    "A title in the default website language is required.",
    "Ein Titel in der Standardsprache ist erforderlich.",
    "Se requiere un título en el idioma principal del sitio."
  ],
  "Potwierdź prawo do publikacji obrazu.": [
    "Підтвердьте право на публікацію зображення.",
    "Confirm the right to publish the image.",
    "Bestätige das Veröffentlichungsrecht für das Bild.",
    "Confirma el derecho a publicar la imagen."
  ],
  "Nieprawidłowy identyfikator aktualności.": [
    "Некоректний ідентифікатор новини.",
    "Invalid article identifier.",
    "Ungültige Nachrichtenkennung.",
    "Identificador de noticia no válido."
  ],
  "Link zapisów musi zaczynać się od http:// lub https://.": [
    "Посилання запису має починатися з http:// або https://.",
    "Registration link must start with http:// or https://.",
    "Anmeldelink muss mit http:// oder https:// beginnen.",
    "El enlace de inscripción debe empezar por http:// o https://."
  ],
  "Niedozwolone źródło formularza.": [
    "Недозволене джерело форми.",
    "Form origin is not allowed.",
    "Formularherkunft nicht erlaubt.",
    "Origen del formulario no permitido."
  ],
  "Nieprawidłowe wydarzenie.": [
    "Некоректна подія.",
    "Invalid event.",
    "Ungültige Veranstaltung.",
    "Evento no válido."
  ],
  "Zakończenie musi przypadać po rozpoczęciu.": [
    "Завершення має бути після початку.",
    "End must be after start.",
    "Ende muss nach Beginn liegen.",
    "El final debe ser posterior al inicio."
  ],
  "Nieprawidłowa częstotliwość powtarzania.": [
    "Некоректна частота повторення.",
    "Invalid recurrence frequency.",
    "Ungültige Wiederholungshäufigkeit.",
    "Frecuencia de repetición no válida."
  ],
  "Aby opublikować wydarzenie z zapisami, wklej link z OpenCalendar.": [
    "Для публікації події із записом додайте посилання OpenCalendar.",
    "Add an OpenCalendar link before publishing an event with registration.",
    "Vor Veröffentlichung mit Anmeldung einen OpenCalendar-Link einfügen.",
    "Añade un enlace de OpenCalendar antes de publicar un evento con inscripción."
  ],
  "Nie udało się odczytać wydarzenia.": [
    "Не вдалося прочитати подію.",
    "Could not read the event.",
    "Veranstaltung konnte nicht gelesen werden.",
    "No se pudo leer el evento."
  ],
  "Prześlij obraz w edytorze tego wydarzenia.": [
    "Завантажте зображення через редактор цієї події.",
    "Upload the image in this event’s editor.",
    "Bild im Editor dieser Veranstaltung hochladen.",
    "Sube la imagen en el editor de este evento."
  ],
  "Sprawdź autora i prawa do obrazu.": [
    "Перевірте автора й права зображення.",
    "Check image author and rights.",
    "Bildautor und Rechte prüfen.",
    "Revisa el autor y los derechos de la imagen."
  ],
  "Wydarzenie może zawierać maksymalnie 32 obrazy.": [
    "Подія може містити до 32 зображень.",
    "An event may contain up to 32 images.",
    "Eine Veranstaltung darf höchstens 32 Bilder enthalten.",
    "Un evento admite hasta 32 imágenes."
  ],
  "Potwierdź prawo do publikacji obrazów.": [
    "Підтвердьте права на публікацію зображень.",
    "Confirm rights to publish images.",
    "Bestätige die Bildrechte.",
    "Confirma los derechos para publicar imágenes."
  ],
  "Obraz jest niedostępny. Prześlij go ponownie.": [
    "Зображення недоступне. Завантажте його знову.",
    "Image unavailable. Upload it again.",
    "Bild nicht verfügbar. Erneut hochladen.",
    "Imagen no disponible. Súbela de nuevo."
  ],
  "Nie udało się zapisać wydarzenia. Treść nie została opublikowana.": [
    "Не вдалося зберегти подію. Текст не опубліковано.",
    "Could not save the event. Content was not published.",
    "Veranstaltung nicht gespeichert. Inhalt wurde nicht veröffentlicht.",
    "No se pudo guardar el evento. El contenido no se publicó."
  ],
  "Brak identyfikatora wydarzenia.": [
    "Відсутній ідентифікатор події.",
    "Event identifier missing.",
    "Veranstaltungskennung fehlt.",
    "Falta el identificador del evento."
  ],
  "Brak uprawnień redakcyjnych.": [
    "Немає редакційних прав.",
    "Editorial permission required.",
    "Redaktionsrechte erforderlich.",
    "Se requieren permisos editoriales."
  ],
  "Podaj tytuł kazania (do 200 znaków).": [
    "Введіть заголовок проповіді до 200 символів.",
    "Enter a sermon title up to 200 characters.",
    "Predigttitel mit höchstens 200 Zeichen eingeben.",
    "Introduce un título de predicación de hasta 200 caracteres."
  ],
  "Sprawdź datę, język i status.": [
    "Перевірте дату, мову та статус.",
    "Check date, language and status.",
    "Datum, Sprache und Status prüfen.",
    "Revisa fecha, idioma y estado."
  ],
  "Podaj bezpośredni link HTTPS do pliku MP3.": [
    "Вкажіть пряме HTTPS-посилання на MP3.",
    "Enter a direct HTTPS link to an MP3 file.",
    "Direkten HTTPS-Link zur MP3-Datei eingeben.",
    "Introduce un enlace HTTPS directo al MP3."
  ],
  "Wybierz księgę Biblii z listy.": [
    "Виберіть книгу Біблії зі списку.",
    "Choose a Bible book from the list.",
    "Bibelbuch aus der Liste wählen.",
    "Elige un libro bíblico de la lista."
  ],
  "Przed publikacją podaj kaznodzieję i dodaj audio lub gotowe wideo.": [
    "Перед публікацією вкажіть проповідника й додайте аудіо або готове відео.",
    "Before publication, enter a preacher and add audio or ready video.",
    "Vor Veröffentlichung Prediger und Audio oder fertiges Video hinzufügen.",
    "Antes de publicar indica el predicador y añade audio o vídeo preparado."
  ],
  "Nie udało się zapisać kazania.": [
    "Не вдалося зберегти проповідь.",
    "Could not save the sermon.",
    "Predigt konnte nicht gespeichert werden.",
    "No se pudo guardar la predicación."
  ],
  "Nieprawidłowe dane lub błąd zapisu kazania.": [
    "Некоректні дані або помилка збереження проповіді.",
    "Invalid data or sermon save error.",
    "Ungültige Daten oder Fehler beim Speichern der Predigt.",
    "Datos no válidos o error al guardar la predicación."
  ],
  "Brak uprawnień administratora.": [
    "Потрібні права адміністратора.",
    "Administrator permission required.",
    "Administratorrechte erforderlich.",
    "Se requieren permisos de administrador."
  ],
  "Nie udało się pobrać użytkowników.": [
    "Не вдалося завантажити користувачів.",
    "Could not load users.",
    "Nutzer konnten nicht geladen werden.",
    "No se pudieron cargar los usuarios."
  ],
  "Serwis kont jest chwilowo niedostępny.": [
    "Сервіс облікових записів тимчасово недоступний.",
    "Account service temporarily unavailable.",
    "Kontodienst vorübergehend nicht verfügbar.",
    "Servicio de cuentas temporalmente no disponible."
  ],
  "Podaj poprawny e-mail i rolę.": [
    "Вкажіть коректні email і роль.",
    "Enter a valid email and role.",
    "Gültige E-Mail-Adresse und Rolle eingeben.",
    "Introduce un correo y un rol válidos."
  ],
  "Hasło musi mieć od 12 do 128 znaków.": [
    "Пароль має містити від 12 до 128 символів.",
    "Password must contain 12–128 characters.",
    "Passwort muss 12–128 Zeichen enthalten.",
    "La contraseña debe tener entre 12 y 128 caracteres."
  ],
  "Nie można utworzyć konta. Sprawdź, czy ten adres nie ma już konta i czy hasło spełnia wymagania.": [
    "Не вдалося створити обліковий запис. Перевірте, чи email не зайнятий і чи пароль відповідає вимогам.",
    "Could not create account. Check whether the email is already used and the password meets requirements.",
    "Konto konnte nicht erstellt werden. Prüfe, ob die E-Mail bereits verwendet wird und das Passwort die Anforderungen erfüllt.",
    "No se pudo crear la cuenta. Comprueba si el correo ya se usa y si la contraseña cumple los requisitos."
  ],
  "Nie udało się utworzyć konta. Sprawdź dane i spróbuj ponownie.": [
    "Не вдалося створити обліковий запис. Перевірте дані й повторіть спробу.",
    "Could not create account. Check details and try again.",
    "Konto konnte nicht erstellt werden. Daten prüfen und erneut versuchen.",
    "No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo."
  ],
  "Wybierz od 1 do 100 poprawnych kont.": [
    "Виберіть від 1 до 100 коректних облікових записів.",
    "Choose 1–100 valid accounts.",
    "1–100 gültige Konten wählen.",
    "Elige entre 1 y 100 cuentas válidas."
  ],
  "Nie możesz zmienić uprawnień, zablokować ani usunąć własnego konta.": [
    "Не можна змінювати власні права, блокувати чи видаляти свій обліковий запис.",
    "You cannot change your own role, block or delete your own account.",
    "Du kannst deine eigenen Rechte nicht ändern und dein Konto nicht sperren oder löschen.",
    "No puedes cambiar tus permisos ni bloquear o eliminar tu propia cuenta."
  ],
  "Wybierz rolę lub zmianę blokady dostępu.": [
    "Виберіть роль або зміну блокування.",
    "Choose a role or access-block change.",
    "Rolle oder Zugangssperre wählen.",
    "Elige un rol o un cambio de bloqueo."
  ],
  "Nie można odczytać konta. Odśwież listę i spróbuj ponownie.": [
    "Не вдалося прочитати обліковий запис. Оновіть список і спробуйте знову.",
    "Could not read account. Refresh the list and try again.",
    "Konto konnte nicht gelesen werden. Liste aktualisieren und erneut versuchen.",
    "No se pudo leer la cuenta. Actualiza la lista e inténtalo de nuevo."
  ],
  "Nie udało się usunąć konta. Konto może być właścicielem plików.": [
    "Не вдалося видалити обліковий запис. Він може володіти файлами.",
    "Could not delete account. It may own files.",
    "Konto konnte nicht gelöscht werden. Es besitzt möglicherweise Dateien.",
    "No se pudo eliminar la cuenta. Puede ser propietaria de archivos."
  ],
  "Nie udało się zapisać uprawnień.": [
    "Не вдалося зберегти права.",
    "Could not save permissions.",
    "Berechtigungen konnten nicht gespeichert werden.",
    "No se pudieron guardar los permisos."
  ],
  "Przerwano połączenie. Odśwież listę, aby sprawdzić stan konta.": [
    "З’єднання перервано. Оновіть список, щоб перевірити обліковий запис.",
    "Connection interrupted. Refresh the list to check account status.",
    "Verbindung unterbrochen. Liste aktualisieren, um den Kontostatus zu prüfen.",
    "Conexión interrumpida. Actualiza la lista para comprobar la cuenta."
  ],
  "Nie udało się przetworzyć operacji. Sprawdź dane i spróbuj ponownie.": [
    "Не вдалося виконати операцію. Перевірте дані й спробуйте знову.",
    "Could not process the operation. Check details and try again.",
    "Vorgang fehlgeschlagen. Daten prüfen und erneut versuchen.",
    "No se pudo procesar la operación. Revisa los datos e inténtalo de nuevo."
  ],
  "Błąd serwera ({v0}).": [
    "Помилка сервера ({v0}).",
    "Server error ({v0}).",
    "Serverfehler ({v0}).",
    "Error del servidor ({v0})."
  ],
  "Nie udało się przesłać obrazu ({v0}).": [
    "Не вдалося завантажити зображення ({v0}).",
    "Could not upload image ({v0}).",
    "Bild konnte nicht hochgeladen werden ({v0}).",
    "No se pudo subir la imagen ({v0})."
  ],
  "Serwer nie zwrócił poprawnej odpowiedzi ({v0}). Sprawdź rozmiar pliku i połączenie.": [
    "Некоректна відповідь сервера ({v0}). Перевірте розмір файлу й з’єднання.",
    "Invalid server response ({v0}). Check file size and connection.",
    "Ungültige Serverantwort ({v0}). Dateigröße und Verbindung prüfen.",
    "Respuesta del servidor no válida ({v0}). Revisa tamaño y conexión."
  ],
  "Operacja nie powiodła się ({v0}).": [
    "Операція не вдалася ({v0}).",
    "Operation failed ({v0}).",
    "Vorgang fehlgeschlagen ({v0}).",
    "La operación falló ({v0})."
  ],
  "Nieprawidłowa odpowiedź serwera ({v0}).": [
    "Некоректна відповідь сервера ({v0}).",
    "Invalid server response ({v0}).",
    "Ungültige Serverantwort ({v0}).",
    "Respuesta del servidor no válida ({v0})."
  ],
  "Zdjęcie przesłane.{v0} Zapisz szkic lub opublikuj, aby zachować nowe zdjęcie.": [
    "Фото завантажено.{v0} Збережіть чернетку або опублікуйте, щоб зберегти нове фото.",
    "Image uploaded.{v0} Save a draft or publish to retain it.",
    "Bild hochgeladen.{v0} Entwurf speichern oder veröffentlichen, um es zu behalten.",
    "Imagen subida.{v0} Guarda un borrador o publica para conservarla."
  ],
  "Przetworzono: {v0} z {v1}. Błędy: {v2}.{v3}": [
    "Оброблено: {v0} із {v1}. Помилок: {v2}.{v3}",
    "Processed: {v0} of {v1}. Errors: {v2}.{v3}",
    "Verarbeitet: {v0} von {v1}. Fehler: {v2}.{v3}",
    "Procesadas: {v0} de {v1}. Errores: {v2}.{v3}"
  ],
  "Poznajmy się · {v0}": [
    "Знайомство · {v0}",
    "Get to know us · {v0}",
    "Kennenlernen · {v0}",
    "Presentación · {v0}"
  ],
  "Opis zdjęcia {v0} (alt)": [
    "Опис фото {v0} (alt)",
    "Image {v0} alt text",
    "Alternativtext für Bild {v0}",
    "Texto alternativo de imagen {v0}"
  ],
  "Zdjęcie {v0} — galeria": [
    "Фото {v0} — галерея",
    "Image {v0} — gallery",
    "Bild {v0} — Galerie",
    "Imagen {v0} — galería"
  ],
  "Zdjęcie {v0}": [
    "Фото {v0}",
    "Image {v0}",
    "Bild {v0}",
    "Imagen {v0}"
  ],
  "{v0}: nieprawidłowe pole „{v1}” (limit {v2} znaków, zwykły tekst).": [
    "{v0}: некоректне поле «{v1}» (до {v2} символів, звичайний текст).",
    "{v0}: invalid field “{v1}” (up to {v2} characters, plain text).",
    "{v0}: ungültiges Feld „{v1}“ (bis {v2} Zeichen, Klartext).",
    "{v0}: campo «{v1}» no válido (hasta {v2} caracteres, texto sin formato)."
  ],
  "Uzupełnij „{v0}” w co najmniej jednym języku.": [
    "Заповніть «{v0}» хоча б однією мовою.",
    "Complete “{v0}” in at least one language.",
    "„{v0}“ in mindestens einer Sprache ausfüllen.",
    "Completa «{v0}» en al menos un idioma."
  ],
  "{v0}: nieprawidłowy telefon.": [
    "{v0}: некоректний телефон.",
    "{v0}: invalid phone number.",
    "{v0}: ungültige Telefonnummer.",
    "{v0}: teléfono no válido."
  ],
  "{v0}: nieprawidłowy adres e-mail.": [
    "{v0}: некоректний email.",
    "{v0}: invalid email address.",
    "{v0}: ungültige E-Mail-Adresse.",
    "{v0}: correo no válido."
  ],
  "{v0}: nieprawidłowy adres odnośnika „{v1}”. Użyj ścieżki /… lub pełnego adresu https://…": [
    "{v0}: некоректне посилання «{v1}». Використайте шлях /… або повний HTTPS-адрес.",
    "{v0}: invalid link “{v1}”. Use a /… path or full HTTPS URL.",
    "{v0}: ungültiger Link „{v1}“. Pfad /… oder vollständige HTTPS-Adresse verwenden.",
    "{v0}: enlace «{v1}» no válido. Usa una ruta /… o URL HTTPS completa."
  ],
  "{v0}: nieprawidłowy kontakt „{v1}”.": [
    "{v0}: некоректний контакт «{v1}».",
    "{v0}: invalid contact “{v1}”.",
    "{v0}: ungültiger Kontakt „{v1}“.",
    "{v0}: contacto «{v1}» no válido."
  ],
  "{v0}: pole {v1} przekracza limit lub ma nieprawidłowy format.": [
    "{v0}: поле {v1} перевищує ліміт або має некоректний формат.",
    "{v0}: field {v1} exceeds the limit or has invalid format.",
    "{v0}: Feld {v1} überschreitet das Limit oder hat ein ungültiges Format.",
    "{v0}: el campo {v1} supera el límite o tiene formato no válido."
  ],
  "{v0}: treść modlitwy przekracza 3000 znaków.": [
    "{v0}: текст молитви перевищує 3000 символів.",
    "{v0}: prayer text exceeds 3000 characters.",
    "{v0}: Gebetstext überschreitet 3000 Zeichen.",
    "{v0}: el texto de oración supera 3000 caracteres."
  ],
  "{v0}: uzupełnij tytuł lub temat modlitwy.": [
    "{v0}: заповніть заголовок або тему молитви.",
    "{v0}: enter the prayer title or topic.",
    "{v0}: Gebetstitel oder Thema eingeben.",
    "{v0}: introduce el título o tema de oración."
  ],
  "Nieprawidłowe pole: {v0} (limit {v1}).": [
    "Некоректне поле: {v0} (ліміт {v1}).",
    "Invalid field: {v0} (limit {v1}).",
    "Ungültiges Feld: {v0} (Limit {v1}).",
    "Campo no válido: {v0} (límite {v1})."
  ],
  "{v0}: tytuł": [
    "{v0}: заголовок",
    "{v0}: title",
    "{v0}: Titel",
    "{v0}: título"
  ],
  "{v0}: treść": [
    "{v0}: текст",
    "{v0}: content",
    "{v0}: Inhalt",
    "{v0}: contenido"
  ],
  "Błąd przesyłania ({v0}).": [
    "Помилка завантаження ({v0}).",
    "Upload failed ({v0}).",
    "Hochladen fehlgeschlagen ({v0}).",
    "Error de subida ({v0})."
  ],
  "Nie udało się przesłać MP3 ({v0}).": [
    "Не вдалося завантажити MP3 ({v0}).",
    "Could not upload MP3 ({v0}).",
    "MP3 konnte nicht hochgeladen werden ({v0}).",
    "No se pudo subir el MP3 ({v0})."
  ],
  " (w tym {v0} poza filtrem)": [
    " (зокрема {v0} поза фільтром)",
    " (including {v0} outside the filter)",
    " (davon {v0} außerhalb des Filters)",
    " (incluidas {v0} fuera del filtro)"
  ],
  "(puste)": [
    "(порожнє)",
    "(empty)",
    "(leer)",
    "(vacío)"
  ],
  "Nowa rola: {v0}": [
    "Нова роль: {v0}",
    "New role: {v0}",
    "Neue Rolle: {v0}",
    "Nuevo rol: {v0}"
  ],
  "Stary Testament": [
    "Старий Завіт",
    "Old Testament",
    "Altes Testament",
    "Antiguo Testamento"
  ],
  "Nowy Testament": [
    "Новий Завіт",
    "New Testament",
    "Neues Testament",
    "Nuevo Testamento"
  ],
  "Tylko administrator może zarządzać spotkaniami prywatnymi.": [
    "Лише адміністратор керує приватними зустрічами.",
    "Only administrators can manage private appointments.",
    "Nur Administratoren verwalten private Termine.",
    "Solo los administradores gestionan citas privadas."
  ],
  "Zaloguj się, aby zobaczyć dostępne spotkania.": [
    "Увійдіть, щоб побачити доступні зустрічі.",
    "Sign in to see available appointments.",
    "Anmelden, um verfügbare Termine zu sehen.",
    "Inicia sesión para ver las citas disponibles."
  ],
  "Podaj imię i nazwisko.": [
    "Вкажіть ім’я та прізвище.",
    "Enter a full name.",
    "Vor- und Nachname eingeben.",
    "Introduce nombre y apellidos."
  ],
  "Podaj funkcję osoby.": [
    "Вкажіть функцію особи.",
    "Enter the person’s role.",
    "Funktion der Person eingeben.",
    "Indica la función de la persona."
  ],
  "Brak identyfikatora.": [
    "Відсутній ідентифікатор.",
    "Identifier missing.",
    "Kennung fehlt.",
    "Falta el identificador."
  ],
  "Modlitwa tygodnia jest chwilowo niedostępna.": [
    "Молитва тижня тимчасово недоступна.",
    "Weekly prayer temporarily unavailable.",
    "Wochengebet vorübergehend nicht verfügbar.",
    "Oración semanal temporalmente no disponible."
  ],
  "Formularz jest zbyt duży.": [
    "Форма завелика.",
    "Form is too large.",
    "Formular ist zu groß.",
    "El formulario es demasiado grande."
  ],
  "Sprawdź formularz.": [
    "Перевірте форму.",
    "Check the form.",
    "Formular prüfen.",
    "Revisa el formulario."
  ],
  "Modlitwa może zawierać maksymalnie 16 obrazów.": [
    "Молитва може містити до 16 зображень.",
    "A prayer may contain up to 16 images.",
    "Ein Gebet darf höchstens 16 Bilder enthalten.",
    "Una oración admite hasta 16 imágenes."
  ],
  "W tym okresie jest już opublikowana modlitwa. Zmień daty lub zarchiwizuj poprzednią pozycję.": [
    "У цьому періоді вже є опублікована молитва. Змініть дати або архівуйте попередню.",
    "A prayer is already published in this period. Change dates or archive it.",
    "In diesem Zeitraum ist bereits ein Gebet veröffentlicht. Daten ändern oder vorheriges archivieren.",
    "Ya hay una oración publicada en este periodo. Cambia las fechas o archiva la anterior."
  ],
  "Brak uprawnień redaktora.": [
    "Потрібні права редактора.",
    "Editor permission required.",
    "Editorrechte erforderlich.",
    "Se requieren permisos de editor."
  ],
  "Nie udało się wczytać wsparcia. Spróbuj ponownie.": [
    "Не вдалося завантажити підтримку. Спробуйте знову.",
    "Could not load support. Try again.",
    "Unterstützung konnte nicht geladen werden. Erneut versuchen.",
    "No se pudo cargar el apoyo. Inténtalo de nuevo."
  ],
  "Nieprawidłowa operacja lub wersja.": [
    "Некоректна операція або версія.",
    "Invalid operation or revision.",
    "Ungültiger Vorgang oder Version.",
    "Operación o versión no válida."
  ],
  "Nie można usunąć ani archiwizować stałego bloku.": [
    "Постійний блок не можна видалити чи архівувати.",
    "Permanent blocks cannot be deleted or archived.",
    "Feste Blöcke können nicht gelöscht oder archiviert werden.",
    "Los bloques permanentes no se pueden eliminar ni archivar."
  ],
  "Rekwizyty i ustawienia publikacji zmienia wyłącznie Administrator.": [
    "Лише адміністратор змінює реквізити й налаштування публікації.",
    "Only administrators change payment and publication settings.",
    "Nur Administratoren ändern Zahlungs- und Veröffentlichungseinstellungen.",
    "Solo los administradores cambian los datos de pago y publicación."
  ],
  "Ten adres strony jest już zajęty. Zmień slug.": [
    "Адреса вже зайнята. Змініть slug.",
    "This URL is taken. Change the slug.",
    "Diese Adresse ist belegt. Slug ändern.",
    "Esta dirección ya existe. Cambia el slug."
  ],
  "Nie można wykonać operacji. Sprawdź uprawnienia i czy wybrany blok głównej jest już opublikowany i aktywny.": [
    "Операція недоступна. Перевірте права та чи блок головної опублікований і активний.",
    "Operation unavailable. Check permissions and that the homepage source is published and active.",
    "Vorgang nicht verfügbar. Rechte sowie Veröffentlichung und Aktivität des Startseitenblocks prüfen.",
    "Operación no disponible. Revisa permisos y que el bloque de inicio esté publicado y activo."
  ],
  "Nie udało się zapisać wsparcia.": [
    "Не вдалося зберегти підтримку.",
    "Could not save support.",
    "Unterstützung konnte nicht gespeichert werden.",
    "No se pudo guardar el apoyo."
  ],
  "Wersja została zmieniona w innym oknie. Pobierz aktualną wersję.": [
    "Версію змінено в іншому вікні. Завантажте актуальну.",
    "Revision changed in another window. Load the current version.",
    "Version in anderem Fenster geändert. Aktuelle Version laden.",
    "Versión modificada en otra ventana. Carga la actual."
  ],
  "Zapis nie został potwierdzony. Pobierz aktualną wersję przed ponowieniem.": [
    "Збереження не підтверджено. Перед повтором завантажте актуальну версію.",
    "Save not confirmed. Load current version before retrying.",
    "Speichern nicht bestätigt. Vor erneutem Versuch aktuelle Version laden.",
    "Guardado no confirmado. Carga la versión actual antes de reintentar."
  ],
  "Brak dostępu do tego bloku.": [
    "Немає доступу до цього блоку.",
    "No access to this block.",
    "Kein Zugriff auf diesen Block.",
    "Sin acceso a este bloque."
  ],
  "Potwierdź prawa do zdjęcia.": [
    "Підтвердьте права на фото.",
    "Confirm image rights.",
    "Bildrechte bestätigen.",
    "Confirma los derechos de la imagen."
  ],
  "Nie udało się przypisać zdjęcia.": [
    "Не вдалося призначити фото.",
    "Could not attach the image.",
    "Bild konnte nicht zugeordnet werden.",
    "No se pudo asignar la imagen."
  ],
  "Strona główna jest chwilowo niedostępna.": [
    "Головна сторінка тимчасово недоступна.",
    "Homepage temporarily unavailable.",
    "Startseite vorübergehend nicht verfügbar.",
    "Inicio temporalmente no disponible."
  ],
  "Niedozwolone źródło formularza. Odśwież panel i spróbuj ponownie.": [
    "Недозволене джерело форми. Оновіть панель і повторіть.",
    "Form origin not allowed. Reload the workspace and retry.",
    "Formularherkunft nicht erlaubt. Panel aktualisieren und erneut versuchen.",
    "Origen de formulario no permitido. Actualiza el panel y reintenta."
  ],
  "Nieprawidłowa wersja lub operacja zapisu.": [
    "Некоректна версія або операція збереження.",
    "Invalid revision or save operation.",
    "Ungültige Version oder Speicheraktion.",
    "Versión u operación de guardado no válida."
  ],
  "Nie udało się zapisać bloku strony głównej.": [
    "Не вдалося зберегти блок головної.",
    "Could not save homepage block.",
    "Startseitenblock konnte nicht gespeichert werden.",
    "No se pudo guardar el bloque de inicio."
  ],
  "Ten blok został zmieniony w innym oknie. Wczytaj najnowszą wersję przed ponownym zapisem.": [
    "Блок змінено в іншому вікні. Завантажте нову версію перед збереженням.",
    "Block changed in another window. Load latest version before saving.",
    "Block in anderem Fenster geändert. Neueste Version vor dem Speichern laden.",
    "Bloque modificado en otra ventana. Carga la versión más reciente antes de guardar."
  ],
  "Nie udało się zapisać bloku. Sprawdź dostępność przesłanych zdjęć i spróbuj ponownie.": [
    "Не вдалося зберегти блок. Перевірте доступність завантажених фото й повторіть.",
    "Could not save block. Check uploaded images are available and retry.",
    "Block konnte nicht gespeichert werden. Verfügbarkeit der Bilder prüfen und erneut versuchen.",
    "No se pudo guardar el bloque. Comprueba las imágenes subidas y reintenta."
  ],
  "Nieprawidłowy obraz. Dozwolone formaty: JPG, PNG, WebP i AVIF (typ musi odpowiadać zawartości).": [
    "Некоректне зображення. Дозволено JPG, PNG, WebP та AVIF; тип має відповідати вмісту.",
    "Invalid image. JPG, PNG, WebP and AVIF only; type must match content.",
    "Ungültiges Bild. Nur JPG, PNG, WebP und AVIF; Typ muss zum Inhalt passen.",
    "Imagen no válida. Solo JPG, PNG, WebP y AVIF; el tipo debe coincidir con el contenido."
  ],
  "Obraz może mieć maksymalnie 40 megapikseli.": [
    "Зображення має містити не більше 40 мегапікселів.",
    "Image must not exceed 40 megapixels.",
    "Bild darf höchstens 40 Megapixel haben.",
    "La imagen no debe superar 40 megapíxeles."
  ],
  "Przetwarzanie obrazów jest zajęte lub chwilowo niedostępne. Spróbuj ponownie za chwilę.": [
    "Обробка зображень зайнята або тимчасово недоступна. Спробуйте пізніше.",
    "Image processing busy or unavailable. Try again shortly.",
    "Bildverarbeitung ausgelastet oder nicht verfügbar. Später erneut versuchen.",
    "Procesamiento de imágenes ocupado o no disponible. Inténtalo más tarde."
  ],
  "Nieprawidłowy lub uszkodzony obraz. Sprawdź plik i spróbuj ponownie.": [
    "Некоректне або пошкоджене зображення. Перевірте файл і повторіть.",
    "Invalid or damaged image. Check the file and retry.",
    "Ungültiges oder beschädigtes Bild. Datei prüfen und erneut versuchen.",
    "Imagen no válida o dañada. Revisa el archivo y reintenta."
  ],
  "Brak pliku lub poprawnego identyfikatora aktualności.": [
    "Немає файлу або коректного ідентифікатора новини.",
    "File or valid article identifier missing.",
    "Datei oder gültige Nachrichtenkennung fehlt.",
    "Falta archivo o identificador válido de noticia."
  ],
  "Nieprawidłowy MP3": [
    "Некоректний MP3",
    "Invalid MP3",
    "Ungültige MP3-Datei",
    "MP3 no válido"
  ],
  "Plik nie został przypisany. Spróbuj ponownie.": [
    "Файл не призначено. Спробуйте знову.",
    "File not attached. Try again.",
    "Datei nicht zugeordnet. Erneut versuchen.",
    "Archivo no asignado. Inténtalo de nuevo."
  ],
  "Błąd przesyłania. Sprawdź rozmiar pliku i połączenie.": [
    "Помилка завантаження. Перевірте розмір файлу й з’єднання.",
    "Upload failed. Check file size and connection.",
    "Hochladen fehlgeschlagen. Dateigröße und Verbindung prüfen.",
    "Error de subida. Revisa tamaño y conexión."
  ],
  "Brak danych pliku.": [
    "Немає даних файлу.",
    "File data missing.",
    "Dateidaten fehlen.",
    "Faltan datos del archivo."
  ],
  "Za duże dane pliku.": [
    "Дані файлу завеликі.",
    "File data too large.",
    "Dateidaten zu groß.",
    "Datos del archivo demasiado grandes."
  ],
  "Nieprawidłowe dane pliku.": [
    "Некоректні дані файлу.",
    "Invalid file data.",
    "Ungültige Dateidaten.",
    "Datos de archivo no válidos."
  ],
  "Nieprawidłowe kazanie lub konfiguracja wideo.": [
    "Некоректна проповідь або налаштування відео.",
    "Invalid sermon or video configuration.",
    "Ungültige Predigt oder Videokonfiguration.",
    "Predicación o configuración de vídeo no válida."
  ],
  "Przesyłanie przerwane. Zapisane części pozostają na serwerze. Wznów przesyłanie.": [
    "Завантаження перервано. Частини залишилися на сервері. Відновіть завантаження.",
    "Upload interrupted. Saved parts remain on server. Resume upload.",
    "Upload unterbrochen. Teile bleiben auf dem Server. Upload fortsetzen.",
    "Subida interrumpida. Las partes quedan en el servidor. Reanuda la subida."
  ],
  "Nie udało się przetworzyć operacji.": [
    "Не вдалося виконати операцію.",
    "Could not process the operation.",
    "Vorgang konnte nicht verarbeitet werden.",
    "No se pudo procesar la operación."
  ],
  "Nieprawidłowy lub uszkodzony obraz. Dozwolone formaty: JPG, PNG, WebP i AVIF.": [
    "Некоректне або пошкоджене зображення. Дозволено JPG, PNG, WebP та AVIF.",
    "Invalid or damaged image. Use JPG, PNG, WebP or AVIF.",
    "Ungültiges oder beschädigtes Bild. JPG, PNG, WebP oder AVIF verwenden.",
    "Imagen no válida o dañada. Usa JPG, PNG, WebP o AVIF."
  ],
  "To przesyłanie należy do innego autora.": [
    "Це завантаження належить іншому автору.",
    "This upload belongs to another author.",
    "Dieser Upload gehört einem anderen Autor.",
    "Esta subida pertenece a otro autor."
  ],
  "Przesyłanie wygasło. Usuń je i wybierz plik ponownie.": [
    "Строк завантаження завершився. Видаліть його й виберіть файл знову.",
    "Upload expired. Delete it and select the file again.",
    "Upload abgelaufen. Löschen und Datei erneut wählen.",
    "La subida ha caducado. Elimínala y selecciona de nuevo el archivo."
  ],
  "Nieprawidłowy plik MP4.": [
    "Некоректний MP4.",
    "Invalid MP4 file.",
    "Ungültige MP4-Datei.",
    "Archivo MP4 no válido."
  ],
  "Nieprawidłowa suma kontrolna pliku.": [
    "Некоректна контрольна сума файлу.",
    "File checksum mismatch.",
    "Dateiprüfsumme stimmt nicht überein.",
    "La suma de control no coincide."
  ],
  "Wybrano inny plik. Wybierz poprzedni albo usuń nieukończone przesyłanie.": [
    "Вибрано інший файл. Виберіть попередній або видаліть незавершене завантаження.",
    "Different file selected. Choose the previous file or delete the unfinished upload.",
    "Andere Datei gewählt. Vorherige Datei wählen oder unvollständigen Upload löschen.",
    "Se eligió otro archivo. Elige el anterior o elimina la subida incompleta."
  ],
  "Kazanie ma już wideo lub trwa jego przetwarzanie.": [
    "Проповідь уже має відео або воно обробляється.",
    "Sermon already has video or processing is underway.",
    "Predigt hat bereits ein Video oder wird verarbeitet.",
    "La predicación ya tiene vídeo o se está procesando."
  ],
  "Trwa przesyłanie w innym oknie. Poczekaj na jego zakończenie.": [
    "Триває завантаження в іншому вікні. Дочекайтеся завершення.",
    "Upload running in another window. Wait for completion.",
    "Upload in anderem Fenster aktiv. Abschluss abwarten.",
    "Hay una subida en otra ventana. Espera a que termine."
  ],
  "Serwer przyjmuje już kilka nagrań. Spróbuj później.": [
    "Сервер уже приймає кілька записів. Спробуйте пізніше.",
    "Server is receiving several recordings. Try later.",
    "Server empfängt bereits mehrere Aufnahmen. Später versuchen.",
    "El servidor está recibiendo varias grabaciones. Inténtalo más tarde."
  ],
  "Za mało wolnego miejsca na przetwarzanie wideo.": [
    "Недостатньо місця для обробки відео.",
    "Not enough space to process video.",
    "Nicht genug Platz für die Videoverarbeitung.",
    "No hay espacio suficiente para procesar vídeo."
  ],
  "Nie znaleziono przesyłania. Wybierz plik ponownie.": [
    "Завантаження не знайдено. Виберіть файл знову.",
    "Upload not found. Select the file again.",
    "Upload nicht gefunden. Datei erneut wählen.",
    "No se encontró la subida. Selecciona de nuevo el archivo."
  ],
  "Część nie należy do wybranego pliku.": [
    "Частина не належить вибраному файлу.",
    "Chunk does not belong to selected file.",
    "Teil gehört nicht zur ausgewählten Datei.",
    "La parte no pertenece al archivo elegido."
  ],
  "Brak części pliku.": [
    "Відсутня частина файлу.",
    "File chunk missing.",
    "Dateiteil fehlt.",
    "Falta una parte del archivo."
  ],
  "Niepełna część pliku.": [
    "Частина файлу неповна.",
    "Incomplete file chunk.",
    "Unvollständiger Dateiteil.",
    "Parte del archivo incompleta."
  ],
  "Za mało miejsca na wideo.": [
    "Недостатньо місця для відео.",
    "Not enough space for video.",
    "Nicht genug Platz für Video.",
    "No hay espacio suficiente para vídeo."
  ],
  "Za duża część pliku.": [
    "Частина файлу завелика.",
    "File chunk too large.",
    "Dateiteil zu groß.",
    "Parte del archivo demasiado grande."
  ],
  "Część jest niepełna lub uszkodzona. Zostanie wysłana ponownie.": [
    "Частина неповна або пошкоджена. Її буде надіслано знову.",
    "Chunk incomplete or damaged. It will be sent again.",
    "Teil unvollständig oder beschädigt. Er wird erneut gesendet.",
    "Parte incompleta o dañada. Se enviará de nuevo."
  ],
  "Nie znaleziono przesyłania.": [
    "Завантаження не знайдено.",
    "Upload not found.",
    "Upload nicht gefunden.",
    "Subida no encontrada."
  ],
  "Brakuje części pliku. Wznów przesyłanie.": [
    "Бракує частин файлу. Відновіть завантаження.",
    "File chunks missing. Resume upload.",
    "Dateiteile fehlen. Upload fortsetzen.",
    "Faltan partes del archivo. Reanuda la subida."
  ],
  "Połączenie przerwane. Zapisane części pozostają na serwerze. Wybierz ten sam plik, aby wznowić.": [
    "З’єднання перервано. Частини залишилися на сервері. Виберіть той самий файл для відновлення.",
    "Connection interrupted. Saved parts remain on server. Choose the same file to resume.",
    "Verbindung unterbrochen. Teile bleiben auf dem Server. Dieselbe Datei zum Fortsetzen wählen.",
    "Conexión interrumpida. Las partes quedan en el servidor. Elige el mismo archivo para reanudar."
  ],
  "Ta operacja nie przyjmuje dodatkowych pól.": [
    "Ця операція не приймає додаткових полів.",
    "This operation accepts no extra fields.",
    "Dieser Vorgang akzeptiert keine zusätzlichen Felder.",
    "Esta operación no admite campos adicionales."
  ],
  "To pole nie może być edytowane masowo.": [
    "Це поле не редагується масово.",
    "This field cannot be bulk edited.",
    "Dieses Feld kann nicht gemeinsam bearbeitet werden.",
    "Este campo no admite edición masiva."
  ],
  "Kategoria nie może być pusta.": [
    "Категорія не може бути порожньою.",
    "Category cannot be empty.",
    "Kategorie darf nicht leer sein.",
    "La categoría no puede estar vacía."
  ],
  "Uzupełnij tytuł w domyślnym języku.": [
    "Заповніть заголовок основною мовою.",
    "Enter a title in the default language.",
    "Titel in der Standardsprache eingeben.",
    "Introduce un título en el idioma principal."
  ],
  "Potwierdź prawa do obrazu.": [
    "Підтвердьте права на зображення.",
    "Confirm image rights.",
    "Bildrechte bestätigen.",
    "Confirma los derechos de la imagen."
  ],
  "Uzupełnij tytuł i termin wydarzenia.": [
    "Заповніть заголовок і дату події.",
    "Enter event title and date.",
    "Titel und Termin eingeben.",
    "Introduce título y fecha del evento."
  ],
  "Dodaj link zapisów w OpenCalendar.": [
    "Додайте посилання запису OpenCalendar.",
    "Add an OpenCalendar registration link.",
    "OpenCalendar-Anmeldelink hinzufügen.",
    "Añade un enlace de inscripción de OpenCalendar."
  ],
  "Potwierdź prawa do obrazów.": [
    "Підтвердьте права на зображення.",
    "Confirm image rights.",
    "Bildrechte bestätigen.",
    "Confirma los derechos de las imágenes."
  ],
  "Podaj tytuł, kaznodzieję, datę i nagranie.": [
    "Вкажіть заголовок, проповідника, дату й запис.",
    "Enter title, preacher, date and recording.",
    "Titel, Prediger, Datum und Aufnahme eingeben.",
    "Introduce título, predicador, fecha y grabación."
  ],
  "Podaj bezpośredni link HTTPS do MP3.": [
    "Вкажіть пряме HTTPS-посилання на MP3.",
    "Enter a direct HTTPS link to MP3.",
    "Direkten HTTPS-Link zur MP3 eingeben.",
    "Introduce un enlace HTTPS directo al MP3."
  ],
  "Wpis usunięty; nie udało się usunąć jego plików. Wymagane porządkowanie Storage.": [
    "Запис видалено; файли не вдалося видалити. Потрібне очищення Storage.",
    "Entry deleted; its files could not be deleted. Storage cleanup required.",
    "Eintrag gelöscht; Dateien konnten nicht gelöscht werden. Storage-Bereinigung erforderlich.",
    "Entrada eliminada; no se pudieron eliminar sus archivos. Se requiere limpiar Storage."
  ],
  "Nie udało się odczytać wpisu.": [
    "Не вдалося прочитати запис.",
    "Could not read the entry.",
    "Eintrag konnte nicht gelesen werden.",
    "No se pudo leer la entrada."
  ],
  "Wpis nie istnieje. Odśwież listę.": [
    "Запис не існує. Оновіть список.",
    "Entry does not exist. Refresh the list.",
    "Eintrag existiert nicht. Liste aktualisieren.",
    "La entrada no existe. Actualiza la lista."
  ],
  "Okres publikacji pokrywa się z inną modlitwą. Zmień daty lub zarchiwizuj poprzednią.": [
    "Період перетинається з іншою молитвою. Змініть дати або архівуйте попередню.",
    "Publication overlaps another prayer. Change dates or archive it.",
    "Zeitraum überschneidet sich mit anderem Gebet. Daten ändern oder vorheriges archivieren.",
    "El periodo se solapa con otra oración. Cambia fechas o archiva la anterior."
  ],
  "Wpis został zmieniony w innym oknie. Odśwież listę przed ponowieniem.": [
    "Запис змінено в іншому вікні. Оновіть список перед повтором.",
    "Entry changed in another window. Refresh before retrying.",
    "Eintrag in anderem Fenster geändert. Liste vor erneutem Versuch aktualisieren.",
    "Entrada modificada en otra ventana. Actualiza antes de reintentar."
  ],
  "Zmiana zapisana; odświeżenie publicznego cache wymaga ponowienia.": [
    "Зміну збережено; оновлення публічного кешу слід повторити.",
    "Change saved; public cache refresh must be retried.",
    "Änderung gespeichert; öffentlichen Cache erneut aktualisieren.",
    "Cambio guardado; debe reintentarse la actualización de la caché pública."
  ],
  "Wpis usunięty, ale pliki wymagają porządkowania.": [
    "Запис видалено, але файли потребують очищення.",
    "Entry deleted, but files need cleanup.",
    "Eintrag gelöscht, aber Dateien müssen bereinigt werden.",
    "Entrada eliminada, pero quedan archivos por limpiar."
  ],
  "Zmiana zapisana; nie udało się zachować wpisu historii wersji.": [
    "Зміну збережено; запис історії версій не збережено.",
    "Change saved; version history entry could not be saved.",
    "Änderung gespeichert; Versionseintrag konnte nicht gespeichert werden.",
    "Cambio guardado; no se pudo guardar el historial de versiones."
  ],
  "Przerwano połączenie. Odśwież listę, aby sprawdzić wynik.": [
    "З’єднання перервано. Оновіть список, щоб перевірити результат.",
    "Connection interrupted. Refresh the list to check results.",
    "Verbindung unterbrochen. Liste aktualisieren, um Ergebnis zu prüfen.",
    "Conexión interrumpida. Actualiza la lista para comprobar el resultado."
  ],
  "gotowe": [
    "Готово",
    "Ready",
    "Fertig",
    "Listo"
  ],
  "Menu": [
    "Меню",
    "Menu",
    "Menü",
    "Menú"
  ],
  "Autor": [
    "Автор",
    "Author",
    "Autor",
    "Autor"
  ],
  "wsparcie-misjonarza": [
    "pidtrymka-misionera",
    "mission-support",
    "missionshilfe",
    "apoyo-misionero"
  ],
  "Uzupełnij to pole.": [
    "Заповніть це поле.",
    "Complete this field.",
    "Fülle dieses Feld aus.",
    "Completa este campo."
  ],
  "Wpisz poprawny adres.": [
    "Введіть коректну адресу.",
    "Enter a valid address.",
    "Gib eine gültige Adresse ein.",
    "Introduce una dirección válida."
  ],
  "Wartość musi wynosić co najmniej {v0}.": [
    "Значення має бути не менше {v0}.",
    "Value must be at least {v0}.",
    "Wert muss mindestens {v0} sein.",
    "El valor debe ser al menos {v0}."
  ],
  "Wartość nie może przekraczać {v0}.": [
    "Значення не має перевищувати {v0}.",
    "Value must not exceed {v0}.",
    "Wert darf {v0} nicht überschreiten.",
    "El valor no debe superar {v0}."
  ],
  "Sprawdź format i długość tego pola.": [
    "Перевірте формат і довжину цього поля.",
    "Check this field’s format and length.",
    "Prüfe Format und Länge dieses Feldes.",
    "Revisa el formato y la longitud de este campo."
  ],
  "Supabase: {v0}": [
    "Supabase: {v0}",
    "Supabase: {v0}",
    "Supabase: {v0}",
    "Supabase: {v0}"
  ],
  "Nie udało się zapisać aktualności ({v0}).": [
    "Не вдалося зберегти новину ({v0}).",
    "Could not save article ({v0}).",
    "Nachricht konnte nicht gespeichert werden ({v0}).",
    "No se pudo guardar la noticia ({v0})."
  ],
  "Nie udało się zapisać tłumaczeń ({v0}).": [
    "Не вдалося зберегти переклади ({v0}).",
    "Could not save translations ({v0}).",
    "Übersetzungen konnten nicht gespeichert werden ({v0}).",
    "No se pudieron guardar las traducciones ({v0})."
  ],
  "Nie udało się odczytać aktualności ({v0}).": [
    "Не вдалося прочитати новину ({v0}).",
    "Could not read article ({v0}).",
    "Nachricht konnte nicht gelesen werden ({v0}).",
    "No se pudo leer la noticia ({v0})."
  ],
  "Nie udało się usunąć aktualności ({v0}).": [
    "Не вдалося видалити новину ({v0}).",
    "Could not delete article ({v0}).",
    "Nachricht konnte nicht gelöscht werden ({v0}).",
    "No se pudo eliminar la noticia ({v0})."
  ],
  "{v0}: sprawdź długość i treść pól.": [
    "{v0}: перевірте довжину та вміст полів.",
    "{v0}: check field lengths and content.",
    "{v0}: Feldlängen und Inhalte prüfen.",
    "{v0}: revisa la longitud y el contenido de los campos."
  ],
  "Nie udało się usunąć wydarzenia ({v0}).": [
    "Не вдалося видалити подію ({v0}).",
    "Could not delete event ({v0}).",
    "Veranstaltung konnte nicht gelöscht werden ({v0}).",
    "No se pudo eliminar el evento ({v0})."
  ],
  "Najpierw zapisz szkic kazania.": [
    "Спочатку збережіть чернетку проповіді.",
    "Save the sermon draft first.",
    "Zuerst den Predigtentwurf speichern.",
    "Guarda primero el borrador de la predicación."
  ],
  "Maksymalny rozmiar pliku: 100 MB.": [
    "Максимальний розмір файлу: 100 МБ.",
    "Maximum file size: 100 MB.",
    "Maximale Dateigröße: 100 MB.",
    "Tamaño máximo del archivo: 100 MB."
  ],
  "Limit pliku": [
    "Ліміт файлу",
    "File limit",
    "Dateilimit",
    "Límite del archivo"
  ],
  "Najpierw zapisz kazanie.": [
    "Спочатку збережіть проповідь.",
    "Save the sermon first.",
    "Zuerst die Predigt speichern.",
    "Guarda primero la predicación."
  ],
  "Link musi prowadzić do https://{v0}.": [
    "Посилання має вести на https://{v0}.",
    "The link must point to https://{v0}.",
    "Der Link muss zu https://{v0} führen.",
    "El enlace debe apuntar a https://{v0}."
  ],
  "Nie udało się pobrać listy ({v0}).": [
    "Не вдалося завантажити список ({v0}).",
    "Could not load list ({v0}).",
    "Liste konnte nicht geladen werden ({v0}).",
    "No se pudo cargar la lista ({v0})."
  ],
  "Nie udało się zapisać osoby ({v0}).": [
    "Не вдалося зберегти особу ({v0}).",
    "Could not save person ({v0}).",
    "Person konnte nicht gespeichert werden ({v0}).",
    "No se pudo guardar la persona ({v0})."
  ],
  "Nie udało się usunąć osoby ({v0}).": [
    "Не вдалося видалити особу ({v0}).",
    "Could not delete person ({v0}).",
    "Person konnte nicht gelöscht werden ({v0}).",
    "No se pudo eliminar la persona ({v0})."
  ],
  "Formularz przekracza limit 128 KB.": [
    "Форма перевищує ліміт 128 КБ.",
    "Form exceeds the 128 KB limit.",
    "Formular überschreitet 128 KB.",
    "El formulario supera 128 KB."
  ],
  "Oczekiwano formularza z plikiem.": [
    "Очікувалася форма з файлом.",
    "Expected a form with a file.",
    "Formular mit Datei erwartet.",
    "Se esperaba un formulario con archivo."
  ],
  "Ta operacja wymaga Administratora.": [
    "Для цієї операції потрібен адміністратор.",
    "This operation requires an administrator.",
    "Dieser Vorgang erfordert Administratorrechte.",
    "Esta operación requiere un administrador."
  ],
  "Formularz przekracza 128 KB.": [
    "Форма перевищує 128 КБ.",
    "Form exceeds 128 KB.",
    "Formular überschreitet 128 KB.",
    "El formulario supera 128 KB."
  ],
  "Najpierw zapisz szkic projektu.": [
    "Спочатку збережіть чернетку проєкту.",
    "Save the project draft first.",
    "Zuerst den Projektentwurf speichern.",
    "Guarda primero el borrador del proyecto."
  ],
  "Failed to fetch": [
    "Помилка з’єднання.",
    "Connection error.",
    "Verbindungsfehler.",
    "Error de conexión."
  ],
  "Load failed": [
    "Помилка з’єднання.",
    "Connection error.",
    "Verbindungsfehler.",
    "Error de conexión."
  ],
  "NetworkError when attempting to fetch resource.": [
    "Помилка з’єднання.",
    "Connection error.",
    "Verbindungsfehler.",
    "Error de conexión."
  ],
  "Invalid URL": [
    "Введіть коректну адресу.",
    "Enter a valid address.",
    "Gib eine gültige Adresse ein.",
    "Introduce una dirección válida."
  ]
};
