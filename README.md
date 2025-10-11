# OneDrive ↔ Google Drive Transfer

[![CI](https://github.com/glapek/OneDriveToGDrive/actions/workflows/ci.yml/badge.svg)](https://github.com/glapek/OneDriveToGDrive/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

Aplikacja webowa do transferu plików pomiędzy OneDrive Personal a Google Drive z pełnym OAuth 2.0 flow, encrypted storage, i modern Apple-inspired UI.

## � Recent changes (short)

- v1.0.2 (2025-10-11): Backend now emits per-file byte-level progress with current speed, average speed and ETA; frontend adds a sticky global progress bar and per-file speed display. Improvements to large-transfer UX and progress reliability.
- v1.0.1 (2025-01-11): Hotfix for OneDrive stream compatibility (fixed "stream.pipe is not a function") and improved OAuth callback error messages. Additional write-stream error handling in transfers.
- HTTPS / OAuth: `USE_HTTPS=true` is fully supported; redirect URIs are now generated from the running protocol/port. If you run under HTTPS, make sure your registered redirect URIs in Azure/Google are `https://localhost:3001/auth/onedrive/callback` and `https://localhost:3001/auth/gdrive/callback` (or your domain).
- Dev start helper: a robust launcher script may be available at `/Users/dg/Desktop/start.sh` to start the backend with HTTPS by default, rotate logs and manage the process lifecycle.

## 🀽� Dokumentacja

### Setup & Quick Start

- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - ⚡ Szybki przewodnik (komendy, konfiguracja, troubleshooting)
- **[SETUP_COMPLETE.md](SETUP_COMPLETE.md)** - Podsumowanie wykonanych kroków
- **[UPDATE_SUMMARY.md](UPDATE_SUMMARY.md)** - 🚀 **NOWE** - Podsumowanie ostatnich zmian
- **[FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md)** - 🎯 **NOWE** - Instrukcja integracji frontendu

### Testing & Configuration

- **[TESTING.md](TESTING.md)** - Kompleksowa instrukcja testowania i konfiguracji
- **[SMTP_CONFIG.md](SMTP_CONFIG.md)** - Przykłady konfiguracji SMTP dla różnych dostawców
- **[backend/VAPID_SETUP.md](backend/VAPID_SETUP.md)** - Setup Web Push notifications

### Development

- **[API_REFERENCE.md](API_REFERENCE.md)** - 📖 **NOWE** - Dokumentacja API endpointów
- **[STYLE_MIGRATION_GUIDE.md](STYLE_MIGRATION_GUIDE.md)** - 🎨 **NOWE** - Przewodnik migracji stylów
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Zasady kontrybuowania
- **[PROJECT_SUMMARY.md](PROJECT_SUMMARY.md)** - Szczegółowe podsumowanie projektu

## Funkcje

### 🔐 Autoryzacja

- **Pełny OAuth 2.0 flow** z code→token exchange i refresh tokens
- **API token login** dla szybkich testów (bez OAuth)
- **Encrypted token storage** (AES-256-GCM) - tokeny persistent po restarcie
- **Automatyczny token refresh** gdy access token wygasa

### 📁 Operacje na plikach

- **Listowanie plików i folderów** z obu usług z nawigacją breadcrumbs
- **Rekursywny transfer folderów** 🆕 - całe struktury katalogów z zachowaniem hierarchii
- **Wybór folderu docelowego** 🆕 - transfer do wybranego katalogu
- **Timestamp w nazwie** 🆕 - automatyczne dodanie timestampa do nazwy (conflict resolution)
- **Remove after transfer** 🆕 - opcjonalne usunięcie źródła po potwierdzonym transferze
- **Multi-select** dla wielu plików/folderów naraz
- **Per-plikowe progress bary** w czasie rzeczywistym (WebSocket)
- **Drag & drop upload** lokalnych plików do obu chmur
- **Podgląd plików** (preview) przed transferem

### 🔔 Powiadomienia i monitoring

- Konfigurowalne raporty **e-mail** po zakończeniu transferu (SMTP) - [SMTP_CONFIG.md](SMTP_CONFIG.md)
- **Web Push notifications** (VAPID) z service workerem - [VAPID_SETUP.md](backend/VAPID_SETUP.md)
- Panel **statystyk** z historią ostatnich transferów i agregatami
- **Live backend health** monitoring (co 5s)
- **Real-time WebSocket** status w nagłówku aplikacji

### 🔒 HTTPS & SSL

- **Auto-setup certyfikatu** 🆕 - wizard generujący self-signed cert (mkcert/OpenSSL)
- **Instrukcje instalacji** per-platform (macOS, Linux, Windows)
- **USE_HTTPS=true** environment variable dla automatycznego HTTPS
- **Wsparcie dla localhost** Web Push notifications

### 🎨 Interfejs użytkownika

- **Modern Apple-inspired design** 🆕 - glassmorphism, SF Pro fonts, subtle shadows
- **Dark mode support** 🆕 - automatyczny przez prefers-color-scheme
- **Settings Modal** 🆕 - konfiguracja w modern popup z zakładkami (General/OAuth/Email/Push)
- **SSL Setup Wizard** 🆕 - first-run experience dla HTTPS setup
- **Responsive UI** z CSS Grid i flexbox
- **Smooth animations** - fade, slide, shimmer effects
- **Status badges** pokazujące stan tokenów i WebSocket

### 🔒 Bezpieczeństwo

- **AES-256-GCM encryption** dla konfiguracji i tokenów
- **Scrypt key derivation** z passphrase
- Wszystkie dane szyfrowane lokalnie (backend/.config.enc, backend/.tokens.enc)
- CLIENT_SECRET przechowywany encrypted, nigdy nie wysyłany do frontendu
- **VAPID keys** stored securely (.gitignored)

### 🧪 Development

- **TEST_MODE** dla pracy bez prawdziwych API keys
- Mock responses dla wszystkich operacji API
- Comprehensive test suite (API, integration, token storage)
- CI/CD ready z GitHub Actions i Docker

## Quick Start

### ⚡ Szybki start (automatyczny)

```bash
./quick-start.sh
```

Skrypt automatycznie:

- Zainstaluje wszystkie zależności (backend + frontend)
- Wygeneruje klucze VAPID dla Web Push
- Zbuduje frontend

Po wykonaniu przejdź do sekcji "Konfiguracja" poniżej.

### 🔧 Ręczna instalacja

```bash
# Root dependencies
npm install

# Frontend dependencies
cd frontend && npm install && cd ..

# Generuj klucze VAPID
npx web-push generate-vapid-keys --json > backend/.vapid-keys.json
```

### Tryb developerski (TEST_MODE)

```bash
# Terminal 1: Backend z symulacją
TEST_MODE=true node backend/index.js

# Terminal 2: Frontend dev server
cd frontend && npm run dev
```

Otwórz http://localhost:5173 — aplikacja będzie działać z mock danymi (nie potrzeba CLIENT_IDs).

📖 **Szczegółowa instrukcja testowania:** [TESTING.md](TESTING.md)

### Tryb produkcyjny (prawdziwe API)

1. **Uzyskaj CLIENT_IDs** (zobacz sekcję poniżej)
2. **Uruchom backend:**

   ```bash
   node backend/index.js
   ```
3. **Zbuduj i serwuj frontend:**

   ```bash
   npm run build:frontend
   # Frontend będzie dostępny na http://localhost:3001
   ```
4. **W UI ConfigPanel:**

   - Wpisz OneDrive CLIENT_ID
   - Wpisz Google Drive CLIENT_ID
   - Ustaw passphrase (do szyfrowania)
   - Kliknij "Zapisz konfigurację"
5. **Zaloguj się przez OAuth:**

   - Kliknij "OAuth login" dla OneDrive
   - Kliknij "OAuth login" dla Google Drive
   - Autoryzuj aplikację w oknie popup
   - Tokeny zostaną zapisane automatycznie

## Jak uzyskać CLIENT_IDs

### OneDrive (Microsoft Azure AD)

1. **Przejdź do Azure Portal:**

   - https://portal.azure.com
   - Zaloguj się kontem Microsoft
2. **Zarejestruj aplikację:**

   - Szukaj "Azure Active Directory" → "App registrations"
   - Kliknij "+ New registration"
   - **Name:** OneDrive Transfer App (dowolna nazwa)
   - **Supported account types:** "Accounts in any organizational directory and personal Microsoft accounts"
   - **Redirect URI:**
     - Platform: Web
     - URI: `http://localhost:3001/auth/onedrive/callback`
   - Kliknij "Register"
3. **Zapisz CLIENT_ID:**

   - Na stronie Overview aplikacji skopiuj **Application (client) ID**
   - To jest Twój OneDrive CLIENT_ID
4. **Ustaw uprawnienia:**

   - Lewe menu → "API permissions"
   - Kliknij "+ Add a permission"
   - Wybierz "Microsoft Graph"
   - Wybierz "Delegated permissions"
   - Zaznacz:
     - `Files.ReadWrite`
     - `Files.ReadWrite.All`
     - `offline_access` (dla refresh tokens)
   - Kliknij "Add permissions"
   - **WAŻNE:** Kliknij "Grant admin consent" (jeśli masz uprawnienia)
5. **(Wymagane dla OAuth) Client Secret:**

   - Lewe menu → "Certificates & secrets"
   - Kliknij "+ New client secret"
   - Opisz (np. "OAuth Secret") i ustaw ważność (np. 24 miesiące)
   - Zapisz **Value** — to Twój CLIENT_SECRET
   - **WAŻNE:** Skopiuj teraz, nie będzie widoczny później!
   - CLIENT_SECRET jest wymagany do pełnego OAuth flow (code→token exchange)
   - Zapisz w ConfigPanel razem z CLIENT_ID, lub ustaw w env var `ONEDRIVE_CLIENT_SECRET`

### Google Drive (Google Cloud Console)

1. **Przejdź do Google Cloud Console:**

   - https://console.cloud.google.com
   - Zaloguj się kontem Google
2. **Utwórz nowy projekt:**

   - Kliknij dropdown projektu (górny lewy róg)
   - Kliknij "NEW PROJECT"
   - **Project name:** OneDrive-GDrive-Transfer
   - Kliknij "CREATE"
   - Poczekaj ~30s, przełącz się na nowy projekt
3. **Włącz Google Drive API:**

   - Menu (☰) → "APIs & Services" → "Library"
   - Szukaj "Google Drive API"
   - Kliknij na wynik i kliknij "ENABLE"
4. **Utwórz OAuth Consent Screen:**

   - Menu → "APIs & Services" → "OAuth consent screen"
   - **User Type:** External (dla kont osobistych)
   - Kliknij "CREATE"
   - **App name:** OneDrive to GDrive Transfer
   - **User support email:** Twój email
   - **Developer contact:** Twój email
   - Kliknij "SAVE AND CONTINUE"
   - **Scopes:** Kliknij "ADD OR REMOVE SCOPES"
     - Zaznacz: `https://www.googleapis.com/auth/drive`
     - Kliknij "UPDATE" → "SAVE AND CONTINUE"
   - **Test users:** (jeśli app nie published) Dodaj swój email
   - Kliknij "SAVE AND CONTINUE" → "BACK TO DASHBOARD"
5. **Utwórz credentials:**

   - Menu → "APIs & Services" → "Credentials"
   - Kliknij "+ CREATE CREDENTIALS" → "OAuth client ID"
   - **Application type:** Web application
   - **Name:** OneDrive GDrive Web Client
   - **Authorized redirect URIs:** Kliknij "+ ADD URI"
     - `http://localhost:3001/auth/gdrive/callback`
   - Kliknij "CREATE"
6. **Zapisz CLIENT_ID i CLIENT_SECRET:**

   - Popup pokaże **Your Client ID** i **Your Client Secret**
   - Skopiuj **Client ID** — to Twój Google Drive CLIENT_ID
   - Skopiuj **Client secret** — potrzebny do pełnego OAuth flow
   - Możesz je zawsze zobaczyć w "Credentials" → nazwa klienta

## Konfiguracja i tokeny

### Encrypted Storage

Aplikacja używa **AES-256-GCM encryption** z scrypt key derivation do bezpiecznego przechowywania:

- **Konfiguracji (CLIENT_IDs):** plik `backend/.config.enc`
- **Tokenów dostępowych:** plik `backend/.tokens.enc`

Oba pliki są szyfrowane tym samym passphrase, które definiujesz w zakładce **General** w oknie ustawień (⚙️ w nagłówku aplikacji).

### Workflow

1. **Zapisz konfigurację:**

   - Kliknij przycisk **⚙️ Settings** w nagłówku, ustaw passphrase w zakładce *General* i wprowadź identyfikatory w zakładce *OAuth*
   - Po kliknięciu **Save Settings** konfiguracja zostanie zaszyfrowana i zapisana w `backend/.config.enc`
   - Ten sam passphrase będzie używany do szyfrowania tokenów
2. **Zaloguj się przez OAuth lub API token:**

   - Kliknij "OAuth login" (pełny OAuth flow z refresh tokens)
   - LUB wpisz API token ręcznie (dla demo/testów)
   - Tokeny zostaną zaszyfrowane i zapisane w `backend/.tokens.enc`
3. **Tokeny są persistent:**

   - Po restarcie aplikacji tokeny są automatycznie ładowane z encrypted storage
   - Usługa sprawdza najpierw token podany w request, potem ładuje z storage
   - Tokeny wygasają zgodnie z `expires_at` (sprawdzane przez `isTokenExpired()`)
4. **Usuń konfigurację:**

   - Użyj `POST /auth/config/delete`, aby usunąć zaszyfrowaną konfigurację (również czyści tokeny)
   - Użyj `POST /auth/tokens/clear`, aby usunąć tylko tokeny
5. **Status tokenów:**

   - Panel **Connections** pokazuje badge dla OneDrive/Google i przycisk `🔄 Refresh`
   - Możesz również wywołać `GET /auth/tokens`
   - HealthPanel odświeża status backendu i tokenów co 5s

## Testy

```bash
# Pełny pakiet (uruchamia backend w trybie TEST_MODE na dedykowanych portach)
npm test

# Testy API z istniejącym backendem (np. gdy masz już lokalny serwer)
TEST_BASE_URL=http://127.0.0.1:3001 node tests/test.js

# Testy integracyjne z istniejącym backendem
TEST_BASE_URL=http://127.0.0.1:3001 node tests/integration.test.js

# Testy encrypted token storage (bez backendu)
node tests/test-token-storage.js
```

## Struktura projektu

```
OneDriveToGDrive/
├── backend/
│   ├── index.js                   # Express server
│   ├── config.js                  # Encrypted config storage (AES-256)
│   ├── encryptedTokenStorage.js   # Encrypted token storage (AES-256)
│   ├── routes/
│   │   ├── auth.js                # OAuth + token/config endpoints
│   │   └── files.js               # List + transfer endpoints
│   └── services/
│       ├── onedrive.js            # Microsoft Graph API client
│       └── gdrive.js              # Google Drive API client
├── frontend/
│   ├── src/
│   │   ├── App.jsx                # Main app component
│   │   ├── ErrorBoundary.jsx      # UI fallback for runtime errors
│   │   ├── main.jsx               # Vite entry mounting App
│   │   ├── components/
│   │   │   ├── LoginForm.jsx          # OAuth + API token login
│   │   │   ├── FileList.jsx           # Unified file/folder browser
│   │   │   ├── SelectedPanel.jsx      # Summary of current selection
│   │   │   ├── TransferPanel.jsx      # Transfer execution + summary
│   │   │   ├── TransferOptions.jsx    # Direction and advanced options
│   │   │   ├── FolderPickerModal.jsx  # Target folder chooser
│   │   │   ├── SettingsModal.jsx      # Encrypted config + notifications
│   │   │   ├── SSLSetupWizard.jsx     # HTTPS certificate helper
│   │   │   ├── StatisticsPanel.jsx    # Transfer statistics
│   │   │   ├── HealthPanel.jsx        # Backend & token status
│   │   │   └── ThemeToggle.jsx        # Light/dark theme switch
│   │   ├── styles-modern.css          # Global design system
│   │   └── styles.css                 # Legacy styles (deprecated)
│   └── vite.config.js                 # Vite proxy config
├── tests/
│   ├── test.js                    # API tests
│   ├── integration.test.js        # Integration tests
│   └── test-token-storage.js      # Encrypted storage tests
├── Dockerfile                     # Multi-stage build
└── .github/workflows/ci.yml       # GitHub Actions CI

```

## Docker & Deployment

### Docker Build & Run

```bash
# Build image
docker build -t onedrive-gdrive-transfer .

# Run container
docker run -d \
  -p 3001:3001 \
  -v $(pwd)/backend/.config.enc:/app/backend/.config.enc \
  -v $(pwd)/backend/.tokens.enc:/app/backend/.tokens.enc \
  -v $(pwd)/backend/temp:/app/backend/temp \
  -e TEST_MODE=false \
  --name onedrive-gdrive \
  onedrive-gdrive-transfer

# Check logs
docker logs -f onedrive-gdrive

# Stop
docker stop onedrive-gdrive
docker rm onedrive-gdrive
```

### Docker Compose (opcjonalne)

Stwórz `docker-compose.yml`:

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3001:3001"
    volumes:
      - ./backend/.config.enc:/app/backend/.config.enc
      - ./backend/.tokens.enc:/app/backend/.tokens.enc
      - ./backend/temp:/app/backend/temp
    environment:
      - TEST_MODE=false
    restart: unless-stopped
```

Uruchom: `docker-compose up -d`

### Production Deployment Checklist

- [ ] **Zarejestruj aplikacje** w Azure AD i Google Cloud Console
- [ ] **Ustaw CLIENT_IDs i CLIENT_SECRETs** przez ConfigPanel UI
- [ ] **HTTPS**: Użyj reverse proxy (nginx, Caddy) z Let's Encrypt SSL
- [ ] **Redirect URIs**: Zmień na HTTPS w Azure AD / Google Console (np. `https://yourdomain.com/auth/onedrive/callback`)
- [ ] **Environment Variables**: Ustaw `TEST_MODE=false`
- [ ] **Firewall**: Otwórz port 3001 lub mapuj przez reverse proxy
- [ ] **Backup**: Regularnie backupuj `.config.enc` i `.tokens.enc`
- [ ] **Monitoring**: Dodaj health check (`/health` endpoint)
- [ ] **Rate Limiting**: Rozważ nginx rate limiting lub express-rate-limit
- [ ] **CORS**: Skonfiguruj dozwolone origins jeśli frontend na innej domenie

### Przykład nginx reverse proxy

```nginx
server {
    listen 80;
    server_name yourdomain.com;
  
    # Redirect to HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;
  
    ssl_certificate /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;
  
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Systemd Service (Linux)

Stwórz `/etc/systemd/system/onedrive-gdrive.service`:

```ini
[Unit]
Description=OneDrive to Google Drive Transfer App
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/onedrive-gdrive
ExecStart=/usr/bin/node backend/index.js
Restart=on-failure
RestartSec=10
Environment="TEST_MODE=false"

[Install]
WantedBy=multi-user.target
```

Uruchom:

```bash
sudo systemctl daemon-reload
sudo systemctl enable onedrive-gdrive
sudo systemctl start onedrive-gdrive
sudo systemctl status onedrive-gdrive
```

## Bezpieczeństwo

⚠️ **Uwaga:** Ta aplikacja używa lokalnego encrypted storage (AES-256-GCM) z passphrase. Dla produkcji rozważ:

- Użycie dedykowanego secret managera (HashiCorp Vault, AWS Secrets Manager)
- HTTPS dla OAuth redirects (WYMAGANE w produkcji)
- Secure HttpOnly cookies dla tokenów
- Rate limiting na endpointach
- Firewall / Security Groups ograniczające dostęp
- Regular security audits i dependency updates

## Troubleshooting

**Frontend pokazuje pustą stronę:**

- Sprawdź Console (F12) w przeglądarce
- Upewnij się że backend działa: `curl http://localhost:3001/health`
- Upewnij się że Vite proxy działa: sprawdź `frontend/vite.config.js`

**OAuth redirect nie działa:**

- Sprawdź czy redirect URI w Azure AD / Google Console dokładnie pasuje do `http://localhost:3001/auth/{service}/callback` (lub HTTPS w produkcji)
- Upewnij się że CLIENT_ID i CLIENT_SECRET są poprawnie zapisane w ConfigPanel
- Sprawdź logi backendu: `docker logs onedrive-gdrive` lub `journalctl -u onedrive-gdrive -f`

**Transfer plików kończy się błędem:**

- Upewnij się że tokeny są zapisane (kliknij "Pokaż status tokenów")
- Sprawdź uprawnienia API (OneDrive: Files.ReadWrite, Google: drive scope)
- Zobacz logi backendu i Network tab w DevTools
- Upewnij się że `backend/temp` jest writable

**Docker container nie startuje:**

- Sprawdź logi: `docker logs onedrive-gdrive`
- Upewnij się że volumes są poprawnie zmapowane
- Sprawdź czy port 3001 nie jest zajęty: `lsof -i:3001`

## Rozwój dalszy

### Planowane funkcje

- 📧 Email notifications dla zakończonych transferów (nodemailer) - DONE
- 🔔 Push notifications (Web Push API) - DONE
- 📊 Statistics panel z metrics (total transfers, success rate, avg speed)
- 🖼️ File preview dla images/videos/documents - DONE
- 📁 Folder tree navigation z breadcrumbs - DONE
- ⬆️ Drag & drop upload
- ⚡ Per-file progress bars (WebSocket/SSE) - DONE
- 👤 User settings panel (SMTP config, notification preferences) - DONE

Chcesz pomóc? Pull requests są mile widziane! 🚀

## Licencja

MIT

---

**Autor:** glapek
**Repo:** [github.com/glapek/OneDriveToGDrive](https://github.com/glapek/OneDriveToGDrive)
