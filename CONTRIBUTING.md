# Contributing to OneDrive ↔ Google Drive Transfer

Dziękujemy za zainteresowanie projektem! 🎉

## Jak zacząć?

1. **Fork repository**
2. **Clone na lokalny komputer:**
   ```bash
   git clone https://github.com/your-username/OneDriveToGDrive.git
   cd OneDriveToGDrive
   ```
3. **Zainstaluj dependencies:**
   ```bash
   npm install
   cd frontend && npm install && cd ..
   ```
4. **Uruchom w trybie dev:**
   ```bash
   # Terminal 1: Backend w TEST_MODE
   TEST_MODE=true node backend/index.js
   
   # Terminal 2: Frontend dev server
   cd frontend && npm run dev
   ```

## Development Guidelines

### Code Style
- **Backend:** Node.js + Express (CommonJS modules)
- **Frontend:** React 18 + Vite (ESX modules)
- **Formatting:** Używaj ESLint (automatyczny przez npm run lint)
- **Nazewnictwo:** camelCase dla zmiennych/funkcji, PascalCase dla komponentów React

### Struktura commitów
```
type(scope): krótki opis

Dłuższy opis jeśli potrzebny.

Fixes #123
```

**Types:** feat, fix, docs, style, refactor, test, chore

**Przykłady:**
- `feat(auth): add persistent token storage with AES encryption`
- `fix(ui): resolve dark mode flash on initial load`
- `docs(readme): add Docker deployment instructions`

### Testowanie

**Przed wysłaniem PR:**
1. Uruchom wszystkie testy:
   ```bash
   npm test
   ```
2. Zbuduj frontend:
   ```bash
   npm run build:frontend
   ```
3. Sprawdź linting:
   ```bash
   npm run lint
   ```

### Pull Request Process

1. **Stwórz feature branch:**
   ```bash
   git checkout -b feature/amazing-feature
   ```

2. **Commit changes:**
   ```bash
   git add .
   git commit -m "feat(scope): add amazing feature"
   ```

3. **Push do Twojego forka:**
   ```bash
   git push origin feature/amazing-feature
   ```

4. **Otwórz Pull Request** z opisem:
   - Co zostało zmienione?
   - Dlaczego ta zmiana jest potrzebna?
   - Jak to przetestować?
   - Screenshots (jeśli UI changes)

### Priorytety rozwoju

**High Priority:**
- 🐛 Bug fixes i regresje po zmianach UI/transferów
- ✅ Automatyczne testy (folder transfer, config encryption, notifications)
- 🔒 Security & privacy (rotacja kluczy, audyty zależności)
- 📚 Dokumentacja i przykłady konfiguracji produkcyjnej

**Medium Priority:**
- ⚙️ Kolejkowanie / wznawianie transferów i możliwość anulowania
- 📈 Rozbudowa panelu statystyk (historia, eksport raportów)
- � Usprawnienia powiadomień (unsubscribe, test payloads, retry logic)
- 🌐 Dostępność i lokalizacja interfejsu

**Nice to Have:**
- �️ Zaplanowane transfery i automatyczna synchronizacja
- 🖼️ Zaawansowany podgląd plików (miniatury, streaming video)
- 📁 Porównanie struktur oraz wykrywanie duplikatów
- 🤝 Integracje z dodatkowymi usługami chmurowymi

## Zgłaszanie błędów

**Issue template:**

```markdown
### Opis problemu
Krótki opis co nie działa.

### Kroki do reprodukcji
1. Przejdź do...
2. Kliknij na...
3. Zobacz błąd...

### Oczekiwane zachowanie
Co powinno się stać?

### Rzeczywiste zachowanie
Co się dzieje zamiast tego?

### Środowisko
- OS: [np. macOS 14]
- Browser: [np. Chrome 120]
- Node version: [np. 20.10.0]
- TEST_MODE: [true/false]

### Logi / Screenshots
Załącz console errors, backend logs, screenshots.
```

## Pytania?

- **Issues:** [github.com/glapek/OneDriveToGDrive/issues](https://github.com/glapek/OneDriveToGDrive/issues)
- **Discussions:** Możesz otworzyć Discussion dla Q&A

## License

Kontrybuując do tego projektu, zgadzasz się że Twój kod będzie licencjonowany pod MIT License.

---

**Dziękujemy za wkład w projekt!** 🚀
