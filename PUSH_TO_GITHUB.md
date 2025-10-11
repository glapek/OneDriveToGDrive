# Instrukcja: Push do GitHub Public Repository

## Opcja 1: Nowe publiczne repozytorium

### Krok 1: Stwórz repo na GitHub
1. Przejdź do https://github.com/new
2. **Repository name:** `OneDriveToGDrive`
3. **Description:** "Transfer files between OneDrive Personal and Google Drive with OAuth 2.0 and encrypted storage"
4. **Visibility:** ✅ Public
5. **NIE** inicjalizuj z README (już mamy lokalnie)
6. Kliknij **Create repository**

### Krok 2: Podłącz lokalne repo do GitHub
```bash
cd /Users/dg/OneDriveToGDrive

# Dodaj GitHub jako remote
git remote add origin https://github.com/glapek/OneDriveToGDrive.git

# Lub jeśli używasz SSH:
# git remote add origin git@github.com:glapek/OneDriveToGDrive.git

# Wypchnij kod
git push -u origin main
```

### Krok 3: Weryfikacja
Sprawdź https://github.com/glapek/OneDriveToGDrive

---

## Opcja 2: Zmiana istniejącego repo z private na public

Jeśli masz już repo prywatne:

1. Przejdź do https://github.com/glapek/OneDriveToGDrive/settings
2. Scrolluj do **Danger Zone**
3. Kliknij **Change visibility** → **Change to public**
4. Potwierdź wpisując nazwę repo

---

## Pre-Push Security Checklist ✅

- [x] Brak hardcoded secrets (checked przez grep)
- [x] `.env` w `.gitignore`
- [x] `.config.enc` i `.tokens.enc` w `.gitignore`
- [x] `node_modules/` w `.gitignore`
- [x] Wszystkie secrets ładowane z env vars lub encrypted config
- [x] README dokumentacja kompletna
- [x] LICENSE file dodany (MIT)
- [x] CONTRIBUTING.md dodany
- [x] Testy przechodzą (`npm test`)
- [x] Frontend build działa (`npm run build:frontend`)
- [x] Docker instrukcje dodane

## GitHub Repository Settings (po push)

### 1. Description & Topics
**Settings → General:**
- Description: "Transfer files between OneDrive Personal and Google Drive with OAuth 2.0 and encrypted storage"
- Website: (opcjonalnie jeśli masz demo)
- Topics: `onedrive`, `google-drive`, `oauth2`, `file-transfer`, `react`, `nodejs`, `express`, `encryption`, `aes-256-gcm`

### 2. GitHub Actions (opcjonalne)
Workflow już istnieje w `.github/workflows/ci.yml` - automatycznie uruchomi się przy push.

### 3. Branch Protection (opcjonalnie)
**Settings → Branches → Add rule:**
- Branch name pattern: `main`
- ✅ Require pull request reviews before merging
- ✅ Require status checks to pass before merging

### 4. Issues & Discussions
**Settings → Features:**
- ✅ Issues (włącz dla bug reports)
- ✅ Discussions (opcjonalnie dla Q&A)

### 5. README Badges (opcjonalnie)
Dodaj na górę README.md:

```markdown
[![CI](https://github.com/glapek/OneDriveToGDrive/workflows/CI/badge.svg)](https://github.com/glapek/OneDriveToGDrive/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)](https://nodejs.org/)
```

---

## Po Push - Weryfikacja

1. **Sprawdź README:** https://github.com/glapek/OneDriveToGDrive
2. **GitHub Actions:** Czy CI pipeline przeszedł? (zakładka Actions)
3. **Issues template:** Opcjonalnie dodaj `.github/ISSUE_TEMPLATE/`
4. **Social Share:**
   - Tweet o projekcie
   - Post na LinkedIn / Dev.to
   - Submit do Awesome Lists (jeśli pasuje)

---

## Zarządzanie Future Updates

### Feature Development
```bash
# Stwórz feature branch
git checkout -b feature/email-notifications

# Pracuj nad feature...
git add .
git commit -m "feat(notifications): add email notifications with nodemailer"

# Push feature branch
git push origin feature/email-notifications

# Otwórz Pull Request na GitHub
# Review → Merge do main
```

### Hotfix
```bash
git checkout -b hotfix/oauth-redirect
# Fix...
git commit -m "fix(auth): resolve OAuth redirect loop"
git push origin hotfix/oauth-redirect
# PR → Merge
```

### Release Tags
```bash
# Po major feature
git tag -a v1.0.0 -m "Release v1.0.0: Production-ready with OAuth and encryption"
git push origin v1.0.0

# GitHub automatycznie utworzy Release
```

---

## Gotowe! 🚀

Twój projekt jest teraz publiczny i gotowy do share z community!

**Next Steps:**
- Star własne repo (tradycja 😄)
- Share link na social media
- Monitor Issues i Pull Requests
- Respond do contributors

**Linki:**
- Repo: https://github.com/glapek/OneDriveToGDrive
- Issues: https://github.com/glapek/OneDriveToGDrive/issues
- Actions: https://github.com/glapek/OneDriveToGDrive/actions
