#!/bin/bash

# Quick start script dla OneDrive↔Google Drive Transfer App

echo "🚀 OneDrive ↔ Google Drive Transfer - Quick Start"
echo ""

# Sprawdź czy są zainstalowane zależności
if [ ! -d "node_modules" ]; then
    echo "📦 Instaluję zależności..."
    npm install
    cd frontend && npm install && cd ..
fi

# Sprawdź czy są wygenerowane klucze VAPID
if [ ! -f "backend/.vapid-keys.json" ]; then
    echo "🔑 Generuję klucze VAPID dla Web Push..."
    npx web-push generate-vapid-keys --json > backend/.vapid-keys.json
    echo "✅ Klucze VAPID zapisane w backend/.vapid-keys.json"
fi

# Build frontend
echo "🏗️  Buduję frontend..."
npm run build:frontend

echo ""
echo "✅ Gotowe!"
echo ""
echo "📋 Następne kroki:"
echo "   1. Klucze VAPID znajdziesz w: backend/.vapid-keys.json"
echo "   2. Uruchom backend: node backend/index.js"
echo "   3. Otwórz: http://localhost:3001"
echo "   4. Skonfiguruj powiadomienia w ConfigPanel"
echo ""
echo "📖 Szczegółowa instrukcja: TESTING.md"
echo ""
echo "💡 Tryb demo (bez prawdziwych API):"
echo "   TEST_MODE=true node backend/index.js"
echo ""
