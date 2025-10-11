#!/bin/bash

echo "🧪 Testowanie kompletnej instalacji..."
echo ""

# 1. Sprawdź czy są wszystkie pliki
echo "📋 Sprawdzam pliki konfiguracyjne..."

if [ ! -f "backend/.vapid-keys.json" ]; then
    echo "❌ Brak backend/.vapid-keys.json"
    echo "   Wygeneruj: npx web-push generate-vapid-keys --json > backend/.vapid-keys.json"
    exit 1
fi

if [ ! -d "node_modules" ]; then
    echo "❌ Brak node_modules"
    echo "   Zainstaluj: npm install"
    exit 1
fi

if [ ! -d "frontend/dist" ]; then
    echo "⚠️  Brak frontend/dist (nie jest wymagany w dev mode)"
    echo "   Build: npm run build:frontend"
fi

echo "✅ Wszystkie wymagane pliki obecne"
echo ""

# 2. Pokaż klucze VAPID
echo "🔑 Klucze VAPID (potrzebne do konfiguracji Web Push):"
cat backend/.vapid-keys.json | python3 -m json.tool 2>/dev/null || cat backend/.vapid-keys.json
echo ""

# 3. Sprawdź porty
echo "🔍 Sprawdzam czy porty są wolne..."
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 3001 jest zajęty (backend już działa?)"
else
    echo "✅ Port 3001 wolny"
fi

if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 5173 jest zajęty (vite już działa?)"
else
    echo "✅ Port 5173 wolny"
fi
echo ""

# 4. Test kompilacji
echo "🏗️  Sprawdzam czy kod się kompiluje..."
npm run build:frontend > /tmp/build-test.log 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Frontend build OK"
else
    echo "❌ Błąd kompilacji frontendu (sprawdź /tmp/build-test.log)"
    exit 1
fi
echo ""

# 5. Test lintera
echo "🔍 Sprawdzam kod (eslint)..."
npm run lint > /tmp/lint-test.log 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Linter OK"
else
    echo "⚠️  Ostrzeżenia lintera (sprawdź /tmp/lint-test.log)"
fi
echo ""

# 6. Instrukcje uruchomienia
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Wszystko gotowe do uruchomienia!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📝 Tryb TEST_MODE (mock dane, bez API keys):"
echo "   Terminal 1: TEST_MODE=true node backend/index.js"
echo "   Terminal 2: cd frontend && npm run dev"
echo "   Otwórz: http://localhost:5173"
echo ""
echo "🚀 Tryb PRODUKCYJNY (prawdziwe API):"
echo "   node backend/index.js"
echo "   Otwórz: http://localhost:3001"
echo ""
echo "📖 Pełna instrukcja: TESTING.md"
echo "📧 Konfiguracja SMTP: SMTP_CONFIG.md"
echo "🔔 Setup Web Push: backend/VAPID_SETUP.md"
echo ""
