# Instrukcja testowania aplikacji

## 1. Przygotowanie środowiska

### Szybkie testy regresyjne
```bash
npm test
```
Skrypt automatycznie uruchamia backend w trybie `TEST_MODE` na dedykowanych portach, wykonuje testy API, integracyjne oraz test przechowywania tokenów, a następnie sprząta instancję serwera.

### Sprawdź klucze VAPID
```bash
cat backend/.vapid-keys.json
```

Zapisz sobie wartości `publicKey` i `privateKey` - będą potrzebne w kroku 3.

---

## 2. Uruchomienie aplikacji

### Wariant A: TEST_MODE (bez prawdziwych API)
```bash
# Terminal 1: Backend w trybie testowym
TEST_MODE=true node backend/index.js

# Terminal 2: Frontend dev server
cd frontend && npm run dev
```
Otwórz: http://localhost:5173

### Wariant B: Produkcja (z prawdziwymi API)
```bash
# Build frontend
npm run build:frontend

# Uruchom backend (serwuje również frontend)
node backend/index.js
```
Otwórz: http://localhost:3001

---

## 3. Konfiguracja powiadomień w UI

### A. Przejdź do sekcji **Konfiguracja**

### B. Skonfiguruj powiadomienia e-mail (opcjonalnie)
1. Włącz checkbox **"Włącz automatyczne raporty e-mail"**
2. Wypełnij pola:
   - **Adres nadawcy (from):** np. `noreply@yourdomain.com`
   - **Adresy odbiorców (to):** np. `admin@yourdomain.com`
   - **Host SMTP:** np. `smtp.gmail.com`
   - **Port:** `587` (dla TLS) lub `465` (dla SSL)
   - **Bezpieczne połączenie (TLS):** zaznacz jeśli port 587
   - **Użytkownik SMTP:** twój login
   - **Hasło SMTP:** hasło aplikacji (nie zwykłe hasło!)
3. Kliknij **"Wyślij testowy e-mail"** aby sprawdzić

**Uwaga dla Gmail:**
- Użyj "hasła aplikacji" zamiast zwykłego hasła
- Wygeneruj je na: https://myaccount.google.com/apppasswords

### C. Skonfiguruj Web Push
1. Włącz checkbox **"Włącz Web Push (wymaga kluczy VAPID)"**
2. Wklej klucze z `backend/.vapid-keys.json`:
   - **Publiczny klucz VAPID:** wklej wartość `publicKey`
   - **Prywatny klucz VAPID:** wklej wartość `privateKey`
   - **Subject:** wpisz `mailto:twoj-email@example.com`

### D. Zapisz konfigurację
1. Ustaw **Passphrase** (do szyfrowania konfiguracji)
2. Kliknij **"Zapisz konfigurację"**
3. Przeglądarka poprosi o zgodę na powiadomienia - kliknij **Zezwól**

---

## 4. Test transferu z powiadomieniami

### Krok 1: Zaloguj się
- W trybie **TEST_MODE**: użyj przycisku "Demo token" dla obu usług
- W trybie **produkcyjnym**: użyj "OAuth login"

### Krok 2: Przeglądaj pliki
1. Wybierz usługę (OneDrive lub Google Drive)
2. Kliknij "Odśwież" aby pobrać listę plików
3. Nawiguj przez foldery używając breadcrumbs
4. Zaznacz kilka plików (checkbox)

### Krok 3: Test drag & drop
1. Przeciągnij plik z komputera na panel z listą plików
2. Plik zostanie przesłany do wybranej usługi (OneDrive/Google Drive)

### Krok 4: Podgląd pliku
1. Kliknij przycisk "Podgląd" przy dowolnym pliku
2. Otworzy się modal z podglądem (jeśli dostępny)

### Krok 5: Transfer plików
1. W sekcji **"Transfer plików"** wybierz kierunek:
   - OneDrive → Google Drive
   - Google Drive → OneDrive
2. Wybierz metodę: **Stream** lub **Lokalny (temp)**
3. Kliknij **"Transferuj"**
4. Obserwuj:
   - **Paski postępu** w czasie rzeczywistym (WebSocket)
   - **Status WS online** w nagłówku strony
   - **Podsumowanie** po zakończeniu

### Krok 6: Sprawdź powiadomienia
Po zakończeniu transferu:
- **E-mail:** sprawdź skrzynkę pocztową (jeśli skonfigurowałeś SMTP)
- **Web Push:** pojawi się powiadomienie systemowe w przeglądarce
- **Panel statystyk:** kliknij "Odśwież" aby zobaczyć historię i metryki

---

## 5. Panel statystyk

W lewej kolumnie znajdziesz **Panel statystyk**:
- **Łącznie:** liczba wszystkich transferów
- **Sukcesy / Błędy:** agregaty
- **Średni czas:** czas transferu w ms
- **Łączny rozmiar:** suma bajtów przesłanych
- **Ostatnie transfery:** historia 8 ostatnich operacji

---

## 6. Rozwiązywanie problemów

### WebSocket nie łączy się
- Sprawdź czy backend działa na porcie 3001
- Sprawdź w konsoli przeglądarki czy są błędy WS
- Status w nagłówku powinien pokazywać **"WS online"** (zielony)

### Powiadomienia e-mail nie działają
1. Kliknij "Wyślij testowy e-mail"
2. Sprawdź logi backend w terminalu
3. Dla Gmail: upewnij się, że używasz "hasła aplikacji"
4. Sprawdź port i ustawienia TLS/SSL

### Powiadomienia Push nie działają
1. Sprawdź czy przeglądarka ma zgodę na powiadomienia (ustawienia przeglądarki)
2. Sprawdź czy klucze VAPID są poprawne
3. W trybie dev (Vite) WebSocket może nie działać - użyj `npm run build:frontend` i `node backend/index.js`

### Drag & drop nie działa
- Upewnij się, że przeciągasz pliki **na panel z listą plików**
- Powinieneś zobaczyć podpowiedź "Upuść pliki, aby przesłać..."

---

## 7. Czyszczenie

Jeśli chcesz zacząć od nowa:
1. Kliknij **"Usuń konfigurację"** w ConfigPanel
2. Kliknij **"Wyczyść tokeny"**
3. W panelu statystyk możesz zresetować liczniki

---

## Demo przepływ (TEST_MODE)

```bash
# Terminal 1
TEST_MODE=true node backend/index.js

# Terminal 2
cd frontend && npm run dev

# Przeglądarka: http://localhost:5173
# 1. Konfiguracja → ustaw passphrase → Zapisz
# 2. Konfiguracja → włącz Web Push → wklej klucze VAPID → Zapisz
# 3. Logowanie → Demo token (dla obu usług)
# 4. Lista plików → Odśwież (pojawią się mock pliki)
# 5. Zaznacz kilka plików
# 6. Transfer plików → Transferuj
# 7. Obserwuj paski postępu i powiadomienie push po zakończeniu
# 8. Statystyki → Odśwież → zobacz historię
```

Powodzenia! 🚀
