// SSL Certificate Setup dla localhost
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const SSL_DIR = path.join(__dirname, 'ssl');
const CERT_PATH = path.join(SSL_DIR, 'localhost.crt');
const KEY_PATH = path.join(SSL_DIR, 'localhost.key');

function ensureSSLDir() {
	if (!fs.existsSync(SSL_DIR)) {
		fs.mkdirSync(SSL_DIR, { recursive: true });
	}
}

function certificateExists() {
	return fs.existsSync(CERT_PATH) && fs.existsSync(KEY_PATH);
}

function getCertificatePaths() {
	return {
		cert: CERT_PATH,
		key: KEY_PATH,
		exists: certificateExists()
	};
}

function tryMkcert() {
	try {
		// Sprawdź czy mkcert jest zainstalowany
		execSync('which mkcert', { stdio: 'pipe' });
		console.log('✓ Znaleziono mkcert');
		
		ensureSSLDir();
		
		// Generuj certyfikat dla localhost
		execSync(`mkcert -cert-file "${CERT_PATH}" -key-file "${KEY_PATH}" localhost 127.0.0.1 ::1`, {
			stdio: 'inherit',
			cwd: SSL_DIR
		});
		
		console.log(`✓ Certyfikat wygenerowany: ${CERT_PATH}`);
		console.log(`✓ Klucz wygenerowany: ${KEY_PATH}`);
		
		return {
			success: true,
			method: 'mkcert',
			cert: CERT_PATH,
			key: KEY_PATH,
			installInstructions: getMkcertInstallInstructions()
		};
	} catch {
		return null;
	}
}

function tryOpenSSL() {
	try {
		ensureSSLDir();
		
		// Generuj self-signed certyfikat z OpenSSL
		const command = `openssl req -x509 -newkey rsa:4096 -nodes \
			-keyout "${KEY_PATH}" \
			-out "${CERT_PATH}" \
			-days 365 \
			-subj "/C=PL/ST=State/L=City/O=OneDriveToGDrive/CN=localhost" \
			-addext "subjectAltName=DNS:localhost,IP:127.0.0.1"`;
		
		execSync(command, { stdio: 'pipe' });
		
		console.log(`✓ Certyfikat OpenSSL wygenerowany: ${CERT_PATH}`);
		console.log(`✓ Klucz OpenSSL wygenerowany: ${KEY_PATH}`);
		
		return {
			success: true,
			method: 'openssl',
			cert: CERT_PATH,
			key: KEY_PATH,
			installInstructions: getOpenSSLInstallInstructions()
		};
	} catch (err) {
		console.error('Błąd OpenSSL:', err.message);
		return null;
	}
}

function generateCertificate() {
	if (certificateExists()) {
		console.log('✓ Certyfikat już istnieje');
		return {
			success: true,
			method: 'existing',
			cert: CERT_PATH,
			key: KEY_PATH,
			installInstructions: null
		};
	}
	
	console.log('Generowanie certyfikatu SSL dla localhost...');
	
	// Spróbuj najpierw mkcert (łatwiejszy)
	let result = tryMkcert();
	if (result) return result;
	
	console.log('mkcert niedostępny, próbuję OpenSSL...');
	
	// Fallback na OpenSSL
	result = tryOpenSSL();
	if (result) return result;
	
	throw new Error('Nie można wygenerować certyfikatu - brak mkcert i OpenSSL');
}

function getMkcertInstallInstructions() {
	const platform = os.platform();
	
	const instructions = {
		darwin: `
🍎 macOS - Instalacja certyfikatu mkcert:

Certyfikat został wygenerowany! Teraz zainstaluj go w systemie:

1. Zainstaluj mkcert CA (jeśli jeszcze nie zrobiono):
   mkcert -install

2. Zrestartuj przeglądarkę

3. Aplikacja będzie działać na: https://localhost:3001

Gotowe! 🎉
`,
		linux: `
🐧 Linux - Instalacja certyfikatu mkcert:

Certyfikat został wygenerowany! Teraz zainstaluj go w systemie:

1. Zainstaluj mkcert CA:
   mkcert -install

2. Dla Chrome/Chromium - certyfikat zostanie automatycznie zaufany
3. Dla Firefox - może wymagać dodatkowej konfiguracji

4. Zrestartuj przeglądarkę

5. Aplikacja będzie działać na: https://localhost:3001
`,
		win32: `
🪟 Windows - Instalacja certyfikatu mkcert:

Certyfikat został wygenerowany! Teraz zainstaluj go w systemie:

1. Zainstaluj mkcert CA (uruchom jako Administrator):
   mkcert -install

2. Zrestartuj przeglądarkę

3. Aplikacja będzie działać na: https://localhost:3001
`
	};
	
	return instructions[platform] || instructions.linux;
}

function getOpenSSLInstallInstructions() {
	const platform = os.platform();
	
	const instructions = {
		darwin: `
🍎 macOS - Instalacja self-signed certyfikatu OpenSSL:

⚠️  Self-signed certyfikat wymaga ręcznej instalacji:

1. Otwórz Keychain Access (Dostęp do pęku kluczy)
2. Przeciągnij plik: ${CERT_PATH}
3. Znajdź certyfikat "localhost" w liście
4. Kliknij prawym → "Get Info"
5. Rozwiń "Trust" → ustaw "Always Trust"
6. Zamknij i potwierdź hasłem
7. Zrestartuj przeglądarkę

Lub użyj komendy:
sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain "${CERT_PATH}"

Aplikacja będzie działać na: https://localhost:3001

💡 TIP: Zainstaluj mkcert dla łatwiejszego zarządzania:
   brew install mkcert
`,
		linux: `
🐧 Linux - Instalacja self-signed certyfikatu OpenSSL:

⚠️  Self-signed certyfikat wymaga ręcznej instalacji:

Dla Chrome/Chromium:
1. Otwórz chrome://settings/certificates
2. "Authorities" → "Import"
3. Wybierz: ${CERT_PATH}
4. Zaznacz "Trust this certificate for identifying websites"

Dla Firefox:
1. Otwórz about:preferences#privacy
2. "View Certificates" → "Authorities" → "Import"
3. Wybierz: ${CERT_PATH}
4. Zaznacz "Trust this CA to identify websites"

Systemowo (Ubuntu/Debian):
sudo cp "${CERT_PATH}" /usr/local/share/ca-certificates/localhost.crt
sudo update-ca-certificates

Zrestartuj przeglądarkę!
`,
		win32: `
🪟 Windows - Instalacja self-signed certyfikatu OpenSSL:

⚠️  Self-signed certyfikat wymaga ręcznej instalacji:

1. Kliknij prawym na: ${CERT_PATH}
2. "Install Certificate..."
3. Wybierz "Local Machine" (wymaga uprawnień Admin)
4. "Place all certificates in the following store"
5. "Browse..." → "Trusted Root Certification Authorities"
6. "Finish"
7. Zrestartuj przeglądarkę

Aplikacja będzie działać na: https://localhost:3001

💡 TIP: Zainstaluj mkcert dla łatwiejszego zarządzania:
   choco install mkcert
`
	};
	
	return instructions[platform] || instructions.linux;
}

function getSetupStatus() {
	const exists = certificateExists();
	const platform = os.platform();
	
	return {
		certificateExists: exists,
		certPath: CERT_PATH,
		keyPath: KEY_PATH,
		platform,
		hasMkcert: checkMkcert(),
		hasOpenSSL: checkOpenSSL()
	};
}

function checkMkcert() {
	try {
		execSync('which mkcert', { stdio: 'pipe' });
		return true;
	} catch {
		return false;
	}
}

function checkOpenSSL() {
	try {
		execSync('openssl version', { stdio: 'pipe' });
		return true;
	} catch {
		return false;
	}
}

module.exports = {
	generateCertificate,
	getCertificatePaths,
	certificateExists,
	getSetupStatus,
	getMkcertInstallInstructions,
	getOpenSSLInstallInstructions
};
