# OneDrive ↔ Google Drive Transfer

Aplikacja webowa do transferu plików pomiędzy OneDrive Personal a Google Drive.

## Instalacja

1. `npm install`
2. `npm run start` (backend na porcie 3001)
3. `npm run dev` (frontend na porcie 5173)

## Funkcje
- Logowanie do OneDrive i Google Drive (OAuth oraz przez API token)
- Listowanie plików i katalogów
- Transfer plików pomiędzy usługami (stream lub lokalny temp z czyszczeniem)
- UI do obsługi wszystkich powyższych funkcji

## Użycie
1. Otwórz http://localhost:5173
2. Zaloguj się do obu usług (OAuth lub API token)
3. Wybierz pliki do transferu
4. Wybierz kierunek i metodę transferu
5. Uruchom transfer

## Konfiguracja API
- Dla OneDrive: zarejestruj aplikację w Azure AD, ustaw CLIENT_ID w onedrive.js
- Dla Google Drive: zarejestruj aplikację w Google Cloud Console, ustaw CLIENT_ID w gdrive.js
 - Dla OneDrive: zarejestruj aplikację w Azure AD i wprowadź CLIENT_ID w UI ConfigPanel
 - Dla Google Drive: zarejestruj aplikację w Google Cloud Console i wprowadź CLIENT_ID w UI ConfigPanel

Konfiguracja i tokeny
- Zapisz CLIENT_IDs i passphrase w `ConfigPanel` w UI. Dane są szyfrowane i zapisywane na dysku aplikacji.
- Usuń konfigurację z UI przez przycisk "Usuń konfigurację".
- Możesz sprawdzić czy API tokeny zostały zapisane (po zalogowaniu przez API token) przyciskiem "Pokaż status tokenów".

Testy
- Uruchom serwer w trybie symulacji: `TEST_MODE=true npm run start`
- Uruchom automatyczne testy API: `npm run test:api` (symulacja listowania i transferu)
