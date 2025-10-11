# Przykładowa konfiguracja SMTP dla popularnych dostawców

## Gmail

```
Host: smtp.gmail.com
Port: 587
Secure (TLS): ✓ włączone
User: twoj-email@gmail.com
Pass: [hasło aplikacji - NIE zwykłe hasło!]
```

**Generowanie hasła aplikacji:**
1. Przejdź do: https://myaccount.google.com/apppasswords
2. Zaloguj się do konta Google
3. Wybierz "Poczta" i "Inne urządzenie"
4. Wpisz nazwę (np. "OneDrive Bridge")
5. Kliknij "Generuj"
6. Skopiuj 16-znakowe hasło (bez spacji)

**Uwaga:** Musisz mieć włączoną weryfikację dwuetapową.

---

## Outlook.com / Hotmail

```
Host: smtp-mail.outlook.com
Port: 587
Secure (TLS): ✓ włączone
User: twoj-email@outlook.com
Pass: [twoje hasło do konta]
```

---

## Yahoo Mail

```
Host: smtp.mail.yahoo.com
Port: 587
Secure (TLS): ✓ włączone
User: twoj-email@yahoo.com
Pass: [hasło aplikacji]
```

**Generowanie hasła aplikacji:**
1. Przejdź do ustawień konta Yahoo
2. Account Security → Generate app password
3. Wybierz "Other App" i wpisz nazwę
4. Użyj wygenerowanego hasła

---

## SendGrid (profesjonalne)

```
Host: smtp.sendgrid.net
Port: 587
Secure (TLS): ✓ włączone
User: apikey
Pass: [Twój API key z SendGrid]
```

**Uzyskanie API key:**
1. Załóż darmowe konto na: https://sendgrid.com
2. Settings → API Keys → Create API Key
3. Nadaj uprawnienie "Mail Send"
4. Skopiuj klucz

**Limit darmowy:** 100 emaili/dzień

---

## Mailgun (profesjonalne)

```
Host: smtp.mailgun.org
Port: 587
Secure (TLS): ✓ włączone
User: [z panelu Mailgun]
Pass: [z panelu Mailgun]
```

**Uwaga:** Wymaga weryfikacji domeny dla produkcji.

---

## Mailtrap (tylko do testów!)

```
Host: smtp.mailtrap.io
Port: 2525
Secure (TLS): ✗ wyłączone
User: [z panelu Mailtrap]
Pass: [z panelu Mailtrap]
```

⚠️ **To jest testowy SMTP** - emaile NIE są wysyłane do odbiorców, tylko przechwytywane w interfejsie Mailtrap. Idealny do testowania!

---

## Własny serwer SMTP

Jeśli masz własny serwer pocztowy:

```
Host: mail.twoja-domena.pl
Port: 587 (lub 465 dla SSL)
Secure (TLS): ✓ dla 587, ✓ dla 465
User: twoja-skrzynka@twoja-domena.pl
Pass: [hasło do skrzynki]
```

---

## Testowanie konfiguracji

Po wprowadzeniu danych w ConfigPanel:
1. Kliknij **"Wyślij testowy e-mail"**
2. Sprawdź logi w terminalu backend
3. Sprawdź skrzynkę odbiorczą (folder spam!)

### Typowe problemy:

**"Authentication failed"**
- Sprawdź user/pass
- Dla Gmail: czy używasz hasła aplikacji?
- Dla Yahoo: czy wygenerowałeś hasło aplikacji?

**"Connection timeout"**
- Sprawdź port (587 dla TLS, 465 dla SSL)
- Sprawdź czy checkbox "Secure" jest zgodny z portem
- Sprawdź firewall

**Email nie dochodzi**
- Sprawdź folder spam
- Sprawdź czy adres "from" jest poprawny
- Niektórzy dostawcy wymagają zweryfikowanego adresu nadawcy

---

## Zalecenia

### Dla testów:
- **Mailtrap** - najlepszy do developmentu
- **Gmail z hasłem aplikacji** - szybkie do sprawdzenia

### Dla produkcji:
- **SendGrid** lub **Mailgun** - profesjonalne, wysokie limity, dobre delivery rates
- **Własny serwer** - jeśli masz domenę i infrastrukturę

---

## Bezpieczeństwo

⚠️ **NIE commituj haseł do repo!**
- Dane SMTP są zapisywane w `backend/.config.enc` (encrypted)
- Plik ten jest w `.gitignore`
- Passphrase potrzebna do odszyfowania nie jest nigdzie zapisywana
