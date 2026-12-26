# Community Website Platform

[English](README.md) · [Українська](README.uk.md) · [Polski](README.pl.md)

Otwarta platforma do tworzenia i prowadzenia strony kościoła na własnym serwerze. Twórz strony, zmieniaj wygląd, publikuj aktualności i kazania oraz zarządzaj wydarzeniami i zapisami w panelu administracyjnym dostępnym w przeglądarce.

Każda instalacja ma własne konta, bazę danych, pliki i ustawienia. Codzienna edycja treści i wyglądu nie wymaga programowania. Instalacja serwerowa wymaga podstawowej znajomości administracji Linux i Docker lub pomocy administratora hostingu.

## Możliwości

- **Strony:** gotowe szablony i bloki, duplikowanie, ukrywanie, zmiana kolejności, prywatne szkice, podgląd i publikacja.
- **Wygląd:** wspólne kolory, typografia, odstępy, zaokrąglone lub proste narożniki, nagłówek, menu, stopka, opcjonalny efekt szkła i historia opublikowanego projektu.
- **Media i treści:** interaktywne galerie, wielojęzyczne podpisy i teksty alternatywne, wideo, aktualności, kazania, kontakty, mapy i grupy.
- **Wydarzenia:** terminy jednorazowe i cykliczne, strefy czasowe, zapisy, limit miejsc lub brak limitu, zamykanie i ponowne otwieranie zapisów oraz anulowanie kodem.
- **Prywatność:** listy uczestników dostępne tylko administratorowi, konfigurowalna zgoda, wersje opublikowanej polityki, okres przechowywania, eksport i usuwanie danych.
- **Języki:** polski, ukraiński, angielski, niemiecki i hiszpański dla witryny oraz panelu; języki wybiera się niezależnie.
- **Konta:** logowanie adresem email i hasłem, role administratora i autora oraz opcjonalny drugi etap z kodem email, wyłączony do chwili otrzymania i potwierdzenia kodu testowego.

Szczegóły działania i ograniczenia opisuje [angielski przewodnik po funkcjach](FEATURES.md).

## Instalacja na własnym serwerze

Zacznij od [angielskiej instrukcji samodzielnego wdrożenia](docs/SELF-HOSTING.md). Przygotuj oddzielny, samodzielnie hostowany stos Supabase Postgres/Auth/Storage, Node.js 22.13+ i npm. Instrukcja obejmuje wymagania zaplecza, prywatną konfigurację, migracje, instalację i stałe uruchomienie. Stos deweloperski Supabase CLI nie jest metodą instalacji produkcyjnej.

Instalacja używa oddzielnych kont: operator serwera wykonuje konfigurację, migracje i kontrole wymagające Docker, a konto bez uprawnień administracyjnych buduje i uruchamia aplikację. Wykonuj [kolejne polecenia instrukcji](docs/SELF-HOSTING.md), uwzględniając właściciela plików, usługę systemd i dostęp przez lokalny tunel SSH. Konto aplikacji nie potrzebuje dostępu do Docker.

Otwórz `/install` pod adresem lokalnym lub przez bezpieczne połączenie przygotowane przez administratora. Wybierz języki witryny, język domyślny, jeden język panelu i strefę czasową. Utwórz pierwszego administratora, podając własny email i hasło oraz prywatny token instalacyjny wygenerowany przez kreator konfiguracji. Nie ma wspólnego domyślnego hasła. Operator serwera usuwa jednorazowy token i ponownie uruchamia usługę zgodnie z instrukcją.

Przed udostępnieniem strony sprawdź HTTPS, domenę, zaporę i odwrotne proxy zgodnie z instrukcją. Edycja treści nie wymaga zmian kodu; przygotowanie serwera pozostaje zadaniem administratora. Przed zbieraniem danych osobowych dodaj własne treści i politykę prywatności oraz skonfiguruj zgodę. Zapisy na wydarzenia są domyślnie wyłączone na poziomie serwera.

## Kopie zapasowe

Korzystaj z [angielskiej instrukcji kopii i przywracania](docs/BACKUP-RESTORE.md). Przed wykonaniem zimnej kopii zatrzymaj aplikację. Kopie zawierają prywatne konta, pliki i klucze: przechowuj je poza repozytorium i publicznymi katalogami. Sprawdź odtwarzanie w pustym, odizolowanym środowisku.

## Współpraca

```sh
npm ci
npm test
npm run lint
npm run build
npm run typecheck
```

Używaj fikcyjnych danych i osobnego zaplecza. Zasady współpracy, zgłaszania podatności i uzyskiwania pomocy opisano po angielsku: [Contributing](CONTRIBUTING.md), [Security](SECURITY.md), [Support](SUPPORT.md), [Code of Conduct](CODE_OF_CONDUCT.md).

## Stan wydania i licencja

Wersja 0.1.3 jest stabilnym wydaniem kodu źródłowego.  Instalacja przez przeglądarkę, logowanie lokalnym kodem e-mail i pierwsza publikacja strony przeszły test w czystej Linux VM; zobacz [weryfikację przeglądarki](docs/BROWSER-INSTALLATION.md). Zawiera licznik ponownego wysłania kodu w pięciu językach oraz [poprawkę mobilnego formularza logowania](docs/MOBILE-SIGN-IN.md). Przetłumaczono także komunikaty po zmianie hasła we wszystkich pięciu językach panelu, również gdy nie udało się potwierdzić zmiany lub zakończenia innych sesji. [Weryfikacja lokalna](docs/LOCAL-ACCEPTANCE.md) objęła instalację, odtworzenie kopii i szerokości ekranu telefonu. Pozostają niezależna próba instalacji przez nowego użytkownika, testy na fizycznych telefonach i sprawdzenie sieci docelowego serwera. Nie deklarujemy pełnej certyfikacji dostępności ani wydajności pod obciążeniem produkcyjnym.

Polecenie `npm run release:prepare -- /absolute/path/to/new-release-directory` przygotowuje lokalny pakiet z manifestem plików i sumą SHA-256. Zobacz [listę kontrolną](docs/RELEASE-CHECKLIST.md), [informacje o wydaniu](docs/RELEASE-NOTES.md) i [historię zmian](CHANGELOG.md).

Własny kod projektu jest udostępniany na [licencji MIT](LICENSE). Zachowaj licencje komponentów zewnętrznych w `public/licenses` i `vendor`.

Pełną instalację na Linuksie i rozruch usługi systemd sprawdzono w [oddzielnej lokalnej VM, raport po angielsku](docs/LINUX-VM-ACCEPTANCE.md).
