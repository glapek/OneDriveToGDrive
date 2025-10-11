#!/bin/bash

# Regeneruj klucze VAPID dla Web Push notifications

echo "🔑 Generowanie nowych kluczy VAPID..."
echo ""

if [ -f "backend/.vapid-keys.json" ]; then
    echo "⚠️  Plik backend/.vapid-keys.json już istnieje!"
    echo ""
    read -p "Czy chcesz go nadpisać? (tak/nie): " answer
    if [ "$answer" != "tak" ]; then
        echo "❌ Anulowano"
        exit 1
    fi
    echo ""
    echo "📋 Stare klucze (backup):"
    cat backend/.vapid-keys.json
    echo ""
    cp backend/.vapid-keys.json backend/.vapid-keys.json.backup
    echo "✅ Backup zapisany jako backend/.vapid-keys.json.backup"
    echo ""
fi

npx web-push generate-vapid-keys --json > backend/.vapid-keys.json

if [ $? -eq 0 ]; then
    echo "✅ Wygenerowano nowe klucze VAPID!"
    echo ""
    echo "📋 Nowe klucze:"
    cat backend/.vapid-keys.json | python3 -m json.tool 2>/dev/null || cat backend/.vapid-keys.json
    echo ""
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "⚠️  WAŻNE: Musisz teraz zaktualizować konfigurację w UI!"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "1. Otwórz aplikację: http://localhost:3001"
    echo "2. Przejdź do ConfigPanel"
    echo "3. Sekcja 'Powiadomienia Web Push' → Włącz"
    echo "4. Wklej nowe klucze (z pliku powyżej)"
    echo "5. Zapisz konfigurację"
    echo ""
    echo "💡 Stare subskrypcje przestaną działać - użytkownicy"
    echo "   muszą ponownie zezwolić na powiadomienia."
    echo ""
else
    echo "❌ Błąd generowania kluczy"
    exit 1
fi
