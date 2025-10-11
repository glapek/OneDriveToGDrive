# VAPID Keys dla Web Push Notifications

Te klucze zostały wygenerowane automatycznie poleceniem:
```
npx web-push generate-vapid-keys --json
```

**UWAGA:** Ten plik jest w .gitignore i NIE POWINIEN być commitowany do repo.

## Jak użyć

1. Otwórz plik `backend/.vapid-keys.json`
2. Skopiuj wartości `publicKey` i `privateKey`
3. W aplikacji (ConfigPanel) wprowadź:
   - **Publiczny klucz VAPID** → wklej wartość `publicKey`
   - **Prywatny klucz VAPID** → wklej wartość `privateKey`
   - **Subject** → wpisz `mailto:twoj-email@example.com`
4. Włącz checkbox "Włącz Web Push"
5. Zapisz konfigurację

Przeglądarka automatycznie poprosi o zgodę na powiadomienia push.

## Testowanie

Po skonfigurowaniu kluczy możesz przetestować powiadomienia wykonując transfer plików - po zakończeniu zostanie wysłane powiadomienie push ze statystykami.
