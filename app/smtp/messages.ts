export const smtpMessages: Record<string, readonly [string,string,string,string]> = {
  "Poczta i logowanie": [
    "Пошта та вхід",
    "Mail and sign-in",
    "E-Mail und Anmeldung",
    "Correo e inicio de sesión"
  ],
  "Tryb lokalny: wiadomości pozostają w lokalnym odbiorniku poczty.": [
    "Локальний режим: листи залишаються в локальному поштовому приймачі.",
    "Local mode: messages stay in the local mail receiver.",
    "Lokaler Modus: Nachrichten bleiben im lokalen Postfach.",
    "Modo local: los mensajes permanecen en el receptor de correo local."
  ],
  "Drugi etap": [
    "Другий етап",
    "Second step",
    "Zweiter Schritt",
    "Segundo paso"
  ],
  "włączony": [
    "увімкнено",
    "enabled",
    "aktiviert",
    "activado"
  ],
  "wyłączony": [
    "вимкнено",
    "disabled",
    "deaktiviert",
    "desactivado"
  ],
  "Zapis zmiany SMTP wyłącza drugi etap i wymaga ponownego testu.": [
    "Збереження змін SMTP вимикає другий етап і потребує нового тесту.",
    "Saving SMTP changes disables the second step and requires a new test.",
    "Das Speichern von SMTP-Änderungen deaktiviert den zweiten Schritt und erfordert einen neuen Test.",
    "Guardar cambios de SMTP desactiva el segundo paso y requiere otra prueba."
  ],
  "Ustawienia SMTP": [
    "Налаштування SMTP",
    "SMTP settings",
    "SMTP-Einstellungen",
    "Configuración SMTP"
  ],
  "Host SMTP": [
    "Хост SMTP",
    "SMTP host",
    "SMTP-Host",
    "Servidor SMTP"
  ],
  "Port SMTP": [
    "Порт SMTP",
    "SMTP port",
    "SMTP-Port",
    "Puerto SMTP"
  ],
  "Użytkownik SMTP": [
    "Користувач SMTP",
    "SMTP username",
    "SMTP-Benutzername",
    "Usuario SMTP"
  ],
  "Hasło SMTP": [
    "Пароль SMTP",
    "SMTP password",
    "SMTP-Passwort",
    "Contraseña SMTP"
  ],
  "Adres nadawcy": [
    "Адреса відправника",
    "Sender address",
    "Absenderadresse",
    "Dirección del remitente"
  ],
  "Hasło nie jest odsyłane z serwera. Przy zapisie wpisz je ponownie, jeśli serwer go wymaga.": [
    "Пароль не повертається із сервера. Під час збереження введіть його знову, якщо сервер цього вимагає.",
    "The server never returns the password. Re-enter it when saving if the mail server requires one.",
    "Der Server gibt das Passwort nie zurück. Gib es beim Speichern erneut ein, falls der Mailserver es benötigt.",
    "El servidor nunca devuelve la contraseña. Al guardar, introdúcela de nuevo si el servidor de correo la requiere."
  ],
  "Dozwolony jest tylko host 127.0.0.1 i adresy @example.invalid.": [
    "Дозволено лише хост 127.0.0.1 та адреси @example.invalid.",
    "Only host 127.0.0.1 and @example.invalid addresses are allowed.",
    "Nur Host 127.0.0.1 und Adressen mit @example.invalid sind erlaubt.",
    "Solo se permiten el servidor 127.0.0.1 y direcciones @example.invalid."
  ],
  "Zapisz SMTP": [
    "Зберегти SMTP",
    "Save SMTP",
    "SMTP speichern",
    "Guardar SMTP"
  ],
  "Sprawdź dostarczenie kodu": [
    "Перевірити доставку коду",
    "Check code delivery",
    "Codezustellung prüfen",
    "Comprobar entrega del código"
  ],
  "Test trafia wyłącznie na adres zalogowanego administratora. Maksymalnie 5 prób, kolejna wysyłka po minucie.": [
    "Тест надсилається лише на адресу поточного адміністратора. Не більше 5 спроб, повторне надсилання через хвилину.",
    "The test goes only to the signed-in administrator. Up to 5 attempts; resend after one minute.",
    "Der Test geht nur an den angemeldeten Administrator. Bis zu 5 Versuche; erneuter Versand nach einer Minute.",
    "La prueba se envía solo al administrador conectado. Hasta 5 intentos; reenvío tras un minuto."
  ],
  "Wyślij kod testowy": [
    "Надіслати тестовий код",
    "Send test code",
    "Testcode senden",
    "Enviar código de prueba"
  ],
  "Kod testowy": [
    "Тестовий код",
    "Test code",
    "Testcode",
    "Código de prueba"
  ],
  "Potwierdź kod testowy": [
    "Підтвердити тестовий код",
    "Confirm test code",
    "Testcode bestätigen",
    "Confirmar código de prueba"
  ],
  "Włącz dwuetapowe logowanie": [
    "Увімкнути двоетапний вхід",
    "Enable two-step sign-in",
    "Anmeldung in zwei Schritten aktivieren",
    "Activar inicio de sesión en dos pasos"
  ],
  "Wyłącz dwuetapowe logowanie": [
    "Вимкнути двоетапний вхід",
    "Disable two-step sign-in",
    "Anmeldung in zwei Schritten deaktivieren",
    "Desactivar inicio de sesión en dos pasos"
  ],
  "Wczytaj aktualne ustawienia": [
    "Завантажити поточні налаштування",
    "Load current settings",
    "Aktuelle Einstellungen laden",
    "Cargar configuración actual"
  ],
  "Wczytano aktualne ustawienia.": [
    "Поточні налаштування завантажено.",
    "Current settings loaded.",
    "Aktuelle Einstellungen geladen.",
    "Configuración actual cargada."
  ],
  "Nie można odczytać ustawień SMTP.": [
    "Не вдалося завантажити налаштування SMTP.",
    "Unable to load SMTP settings.",
    "SMTP-Einstellungen konnten nicht geladen werden.",
    "No se pudo cargar la configuración SMTP."
  ],
  "Operacja SMTP nie powiodła się.": [
    "Операція SMTP не вдалася.",
    "SMTP operation failed.",
    "SMTP-Vorgang fehlgeschlagen.",
    "Falló la operación SMTP."
  ],
  "Kod wysłano na adres Twojego konta. Wpisz go w ciągu 5 minut.": [
    "Код надіслано на адресу вашого облікового запису. Введіть його протягом 5 хвилин.",
    "Code sent to your account email. Enter it within 5 minutes.",
    "Code an deine Konto-Adresse gesendet. Gib ihn innerhalb von 5 Minuten ein.",
    "Código enviado al correo de tu cuenta. Introdúcelo en 5 minutos."
  ],
  "Dostarczenie kodu potwierdzone. Możesz włączyć drugi etap.": [
    "Доставку коду підтверджено. Можна ввімкнути другий етап.",
    "Code delivery confirmed. You can enable the second step.",
    "Codezustellung bestätigt. Du kannst den zweiten Schritt aktivieren.",
    "Entrega del código confirmada. Puedes activar el segundo paso."
  ],
  "Drugi etap włączony. Zaloguj się ponownie, używając kodu.": [
    "Другий етап увімкнено. Увійдіть знову з кодом.",
    "Second step enabled. Sign in again using a code.",
    "Zweiter Schritt aktiviert. Melde dich erneut mit einem Code an.",
    "Segundo paso activado. Vuelve a iniciar sesión con un código."
  ],
  "Drugi etap wyłączony.": [
    "Другий етап вимкнено.",
    "Second step disabled.",
    "Zweiter Schritt deaktiviert.",
    "Segundo paso desactivado."
  ],
  "Ustawienia zapisane.": [
    "Налаштування збережено.",
    "Settings saved.",
    "Einstellungen gespeichert.",
    "Configuración guardada."
  ],
  "Zapisz SMTP lub odczekaj minutę przed kolejnym testem.": [
    "Збережіть SMTP або зачекайте хвилину перед новим тестом.",
    "Save SMTP or wait one minute before another test.",
    "Speichere SMTP oder warte eine Minute vor dem nächsten Test.",
    "Guarda SMTP o espera un minuto antes de otra prueba."
  ],
  "Wpisz kod z wiadomości.": [
    "Введіть код із листа.",
    "Enter the code from the message.",
    "Gib den Code aus der Nachricht ein.",
    "Introduce el código del mensaje."
  ],
  "Test wygasł lub przekroczono limit prób.": [
    "Тест прострочено або перевищено кількість спроб.",
    "Test expired or attempt limit reached.",
    "Test abgelaufen oder Versuchslimit erreicht.",
    "La prueba caducó o se alcanzó el límite de intentos."
  ],
  "Nieprawidłowy lub wygasły kod.": [
    "Код неправильний або прострочений.",
    "Incorrect or expired code.",
    "Falscher oder abgelaufener Code.",
    "Código incorrecto o caducado."
  ],
  "Nieprawidłowy odbiorca kodu.": [
    "Неправильний одержувач коду.",
    "Incorrect code recipient.",
    "Falscher Codeempfänger.",
    "Destinatario del código incorrecto."
  ],
  "Ustawienia zmieniono lub SMTP nie ma potwierdzonego testu. Odśwież i sprawdź kod.": [
    "Налаштування змінено або тест SMTP не підтверджено. Оновіть і перевірте код.",
    "Settings changed or SMTP has no confirmed test. Reload and check the code.",
    "Einstellungen geändert oder SMTP-Test nicht bestätigt. Lade neu und prüfe den Code.",
    "La configuración cambió o no hay una prueba SMTP confirmada. Recarga y comprueba el código."
  ],
  "Operacja SMTP nie powiodła się. Sprawdź ustawienia i lokalny odbiornik poczty.": [
    "Операція SMTP не вдалася. Перевірте налаштування та локальний приймач пошти.",
    "SMTP operation failed. Check settings and the local mail receiver.",
    "SMTP-Vorgang fehlgeschlagen. Prüfe Einstellungen und lokalen Mailempfänger.",
    "Falló la operación SMTP. Revisa la configuración y el receptor de correo local."
  ],
  "Nieprawidłowe SMTP. Tryb lokalny wymaga 127.0.0.1, portu 1024–65535 i adresu @example.invalid.": [
    "Неправильний SMTP. Локальний режим вимагає 127.0.0.1, порт 1024–65535 та адресу @example.invalid.",
    "Invalid SMTP. Local mode requires 127.0.0.1, port 1024–65535 and an @example.invalid address.",
    "Ungültiges SMTP. Lokal sind 127.0.0.1, Port 1024–65535 und eine @example.invalid-Adresse erforderlich.",
    "SMTP no válido. El modo local requiere 127.0.0.1, puerto 1024–65535 y una dirección @example.invalid."
  ],
  "Zabezpieczenie połączenia": ["Захист з’єднання", "Connection security", "Verbindungssicherheit", "Seguridad de conexión"],
  "STARTTLS (wymagany)": ["STARTTLS (обов’язковий)", "STARTTLS (required)", "STARTTLS (erforderlich)", "STARTTLS (obligatorio)"],
  "TLS od początku": ["TLS від початку", "TLS from connection start", "TLS ab Verbindungsbeginn", "TLS desde el inicio"],
  "Lokalny odbiornik — bez TLS": ["Локальний приймач — без TLS", "Local receiver — without TLS", "Lokaler Empfänger — ohne TLS", "Receptor local — sin TLS"],
  "Skonfiguruj serwer poczty i potwierdź kod przed włączeniem drugiego etapu.": ["Налаштуйте поштовий сервер і підтвердьте код перед увімкненням другого етапу.", "Configure the mail server and confirm a code before enabling the second step.", "Konfiguriere den Mailserver und bestätige einen Code, bevor du den zweiten Schritt aktivierst.", "Configura el servidor de correo y confirma un código antes de activar el segundo paso."],
  "Tryb lokalny: tylko lokalny odbiornik i adresy @example.invalid.": ["Локальний режим: лише локальний приймач і адреси @example.invalid.", "Local mode: only a local receiver and @example.invalid addresses.", "Lokaler Modus: nur ein lokaler Empfänger und Adressen mit @example.invalid.", "Modo local: solo un receptor local y direcciones @example.invalid."],
  "TLS jest wymagany. Certyfikat i nazwa serwera są sprawdzane. Podaj użytkownika i hasło lub pozostaw oba puste dla przekaźnika.": ["TLS обов’язковий. Сертифікат і ім’я сервера перевіряються. Введіть користувача й пароль або залиште обидва поля порожніми для ретранслятора.", "TLS is required. The certificate and server name are checked. Enter a username and password, or leave both empty for a relay.", "TLS ist erforderlich. Zertifikat und Servername werden geprüft. Gib Benutzername und Passwort ein oder lasse beide für einen Relayserver leer.", "TLS es obligatorio. Se comprueban el certificado y el nombre del servidor. Introduce usuario y contraseña o deja ambos vacíos para un servidor de retransmisión."],
  "Sprawdź host, port, zabezpieczenie, dane logowania i adres nadawcy.": ["Перевірте хост, порт, захист, дані входу й адресу відправника.", "Check the host, port, security, credentials and sender address.", "Prüfe Host, Port, Sicherheit, Zugangsdaten und Absenderadresse.", "Revisa el host, puerto, seguridad, credenciales y dirección del remitente."],
  "Operacja SMTP nie powiodła się. Sprawdź ustawienia i dostępność serwera poczty.": ["Операція SMTP не вдалася. Перевірте налаштування й доступність поштового сервера.", "SMTP operation failed. Check settings and mail server availability.", "SMTP-Vorgang fehlgeschlagen. Prüfe Einstellungen und Erreichbarkeit des Mailservers.", "Falló la operación SMTP. Revisa la configuración y la disponibilidad del servidor de correo."]
};
