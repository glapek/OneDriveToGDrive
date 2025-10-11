# 🚀 Quick Reference - OneDrive ↔ Google Drive Transfer

## Szybki start (3 komendy)

```bash
./quick-start.sh           # Instalacja + generowanie kluczy VAPID
./verify-setup.sh          # Weryfikacja instalacji
node backend/index.js      # Uruchomienie (http://localhost:3001)
```

---

## Tryby uruchomienia

### 🧪 TEST_MODE (demo, bez API keys)
```bash
# Terminal 1
TEST_MODE=true node backend/index.js

# Terminal 2
cd frontend && npm run dev

# Otwórz: http://localhost:5173
```

### 🚀 Produkcja (prawdziwe API)
```bash
npm run build:frontend
node backend/index.js
# Otwórz: http://localhost:3001
```

> Jeśli chcesz uruchomić z HTTPS lokalnie (zalecane dla OAuth popupów), ustaw zmienną środowiskową `USE_HTTPS=true` lub użyj helpera startowego (jeśli istnieje):

```bash
USE_HTTPS=true node backend/index.js
# lub (jeśli przygotowano)
/Users/dg/Desktop/start.sh
```

Uwaga: Jeśli uruchamiasz pod HTTPS, pamiętaj zaktualizować Redirect URIs w Azure / Google Console do `https://localhost:3001/auth/onedrive/callback` i `https://localhost:3001/auth/gdrive/callback`.

---

## Konfiguracja w UI

### 1. OAuth Setup (prawdziwe API)
```
ConfigPanel → CLIENT_IDs → Passphrase → Zapisz
LoginForm → OAuth login (obie usługi)
```

### 2. Web Push (powiadomienia)
```
ConfigPanel → Web Push → Włącz
Publiczny klucz: [z backend/.vapid-keys.json]
Prywatny klucz: [z backend/.vapid-keys.json]
Subject: mailto:twoj@email.com
Zapisz → Zezwól na powiadomienia
```

### 3. E-mail (opcjonalnie)
```
ConfigPanel → E-mail → Włącz
Host: smtp.gmail.com
Port: 587
User: twoj@gmail.com
Pass: [hasło aplikacji!]
From/To: twoj@gmail.com
Test e-mail → Zapisz
```

---

## Podstawowe operacje

### Przeglądanie plików
```
1. FileList → Wybierz usługę (OneDrive/Google)
2. Odśwież → pojawi się lista
3. Kliknij folder → nawiguj breadcrumbs
4. Filtr → wyszukaj po nazwie
```

### Transfer plików
```
1. Zaznacz pliki (checkbox)
2. TransferPanel → Wybierz kierunek
3. Wybierz metodę (stream/local)
4. Transferuj → obserwuj progress bary
```

### Drag & Drop upload
```
1. Przeciągnij plik na FileList
2. Upuść → automatyczny upload
3. Odśwież → zobacz przesłany plik
```

### Podgląd
```
Kliknij "Podgląd" → modal z preview
```

---

## Komendy npm

```bash
npm install              # Instalacja zależności
npm run build:frontend   # Build React app
npm run dev              # Vite dev server (frontend)
npm start                # Uruchom backend
npm test                 # Wszystkie testy
npm run lint             # ESLint check
```

---

## Kluczowe pliki

```
backend/
  .config.enc           # Encrypted konfiguracja (CLIENT_IDs, SMTP, VAPID)
  .tokens.enc           # Encrypted OAuth tokeny
  .vapid-keys.json      # Klucze Web Push (NIE commituj!)
  .subscriptions.json   # Push subscriptions
  temp/                 # Pliki tymczasowe transferu

frontend/
  dist/                 # Zbudowany frontend
  public/
    service-worker.js   # Service worker dla Web Push
```

---

## Porty

```
3001  - Backend (produkcja)
5173  - Vite dev server (development)
```

---

## Sprawdzanie statusu

### Backend health
```bash
curl http://localhost:3001/health
# {"ok":true}
```

### WebSocket
```
UI → Nagłówek → "WS online" (zielony badge)
```

### Tokeny
```
UI → ConfigPanel → "Pokaż status tokenów"
```

### Statystyki
```
UI → StatisticsPanel → Odśwież
```

---

## Troubleshooting

| Problem | Rozwiązanie |
|---------|-------------|
| `npm install` fails | `rm -rf node_modules && npm install` |
| Port zajęty | `lsof -ti:3001 \| xargs kill` |
| WS offline | Restart backend + F5 w przeglądarce |
| Push nie działa | Sprawdź zgodę w ustawieniach przeglądarki |
| Email nie dochodzi | Gmail: hasło aplikacji, nie zwykłe! |
| Pliki nie listują | TEST_MODE: Demo token, Prod: OAuth login |

---

## Bezpieczeństwo

### ⚠️ NIE commituj
```
.env
backend/.config.enc
backend/.tokens.enc
backend/.vapid-keys.json
backend/.subscriptions.json
```

### ✅ Commituj
```
Wszystko inne (kod, dokumentacja, testy)
```

### 🔐 Encrypted storage
```
Passphrase → NIGDZIE nie zapisywana
Wymagana przy każdym załadowaniu konfiguracji
```

---

## Przykładowy workflow

```bash
# 1. Setup (raz)
./quick-start.sh

# 2. Konfiguracja (UI)
Otwórz http://localhost:3001
ConfigPanel → Passphrase + Web Push → Zapisz
LoginForm → Demo token (lub OAuth)

# 3. Transfer
FileList → Odśwież → Zaznacz pliki
TransferPanel → Transferuj
→ Powiadomienie push po zakończeniu!

# 4. Sprawdź statystyki
StatisticsPanel → Odśwież → Zobacz historię
```

---

## Zasoby

- 📖 [TESTING.md](TESTING.md) - Pełna instrukcja
- 📧 [SMTP_CONFIG.md](SMTP_CONFIG.md) - Setup Gmail/SendGrid/etc
- 🔔 [backend/VAPID_SETUP.md](backend/VAPID_SETUP.md) - Web Push
- ✅ [SETUP_COMPLETE.md](SETUP_COMPLETE.md) - Co zostało zrobione

---

**Wsparcie:** Sprawdź logi w terminalu backend (szczegółowe błędy)
