const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const TOKENS_PATH = path.join(__dirname, '.tokens.enc');
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const SALT_LENGTH = 32;
const TAG_LENGTH = 16;

// Globalne hasło (ustawiane przez użytkownika)
let globalPassphrase = null;

/**
 * Ustaw passphrase dla szyfrowania tokenów
 */
function setPassphrase(passphrase) {
  if (!passphrase || typeof passphrase !== 'string') {
    throw new Error('Passphrase musi być niepustym stringiem');
  }
  globalPassphrase = passphrase;
}

/**
 * Sprawdź czy passphrase jest ustawiony
 */
function hasPassphrase() {
  return globalPassphrase !== null;
}

/**
 * Generuj klucz z passphrase używając scrypt
 */
function deriveKey(passphrase, salt) {
  return crypto.scryptSync(passphrase, salt, KEY_LENGTH);
}

/**
 * Szyfruj dane
 */
function encrypt(data, passphrase) {
  const salt = crypto.randomBytes(SALT_LENGTH);
  const key = deriveKey(passphrase, salt);
  const iv = crypto.randomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  const jsonData = JSON.stringify(data);
  let encrypted = cipher.update(jsonData, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  // Format: salt(32) + iv(16) + tag(16) + encrypted
  return Buffer.concat([
    salt,
    iv,
    tag,
    Buffer.from(encrypted, 'hex')
  ]);
}

/**
 * Odszyfruj dane
 */
function decrypt(encryptedBuffer, passphrase) {
  const salt = encryptedBuffer.slice(0, SALT_LENGTH);
  const iv = encryptedBuffer.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const tag = encryptedBuffer.slice(SALT_LENGTH + IV_LENGTH, SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
  const encrypted = encryptedBuffer.slice(SALT_LENGTH + IV_LENGTH + TAG_LENGTH);
  
  const key = deriveKey(passphrase, salt);
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  
  let decrypted = decipher.update(encrypted.toString('hex'), 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return JSON.parse(decrypted);
}

/**
 * Zapisz tokeny dla serwisu
 * @param {string} service - 'onedrive' lub 'gdrive'
 * @param {object} tokens - { access_token, refresh_token?, expires_at? }
 */
async function saveTokens(service, tokens) {
  if (!globalPassphrase) {
    throw new Error('Passphrase nie jest ustawiony. Użyj setPassphrase() najpierw.');
  }
  
  if (!service || !tokens || !tokens.access_token) {
    throw new Error('Service i tokens.access_token są wymagane');
  }
  
  // Wczytaj istniejące tokeny lub utwórz nową strukturę
  let allTokens = {};
  if (fs.existsSync(TOKENS_PATH)) {
    try {
      const encryptedData = fs.readFileSync(TOKENS_PATH);
      allTokens = decrypt(encryptedData, globalPassphrase);
    } catch (err) {
      console.error('Błąd odczytu istniejących tokenów, tworzę nowy plik:', err.message);
    }
  }
  
  // Zaktualizuj tokeny dla danego serwisu
  allTokens[service] = {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token || null,
    expires_at: tokens.expires_at || null,
    updated_at: new Date().toISOString()
  };
  
  // Zaszyfruj i zapisz
  const encryptedData = encrypt(allTokens, globalPassphrase);
  fs.writeFileSync(TOKENS_PATH, encryptedData);
  
  console.log(`Tokeny dla ${service} zapisane (encrypted)`);
}

/**
 * Wczytaj tokeny dla serwisu
 * @param {string} service - 'onedrive' lub 'gdrive'
 * @returns {object|null} - { access_token, refresh_token, expires_at } lub null
 */
async function loadTokens(service) {
  if (!globalPassphrase) {
    throw new Error('Passphrase nie jest ustawiony. Użyj setPassphrase() najpierw.');
  }
  
  if (!fs.existsSync(TOKENS_PATH)) {
    return null;
  }
  
  try {
    const encryptedData = fs.readFileSync(TOKENS_PATH);
    const allTokens = decrypt(encryptedData, globalPassphrase);
    return allTokens[service] || null;
  } catch (err) {
    console.error('Błąd odczytu tokenów:', err.message);
    throw new Error('Nie udało się odszyfrować tokenów. Sprawdź passphrase.');
  }
}

/**
 * Usuń tokeny dla serwisu
 */
async function deleteTokens(service) {
  if (!globalPassphrase) {
    throw new Error('Passphrase nie jest ustawiony.');
  }
  
  if (!fs.existsSync(TOKENS_PATH)) {
    return;
  }
  
  try {
    const encryptedData = fs.readFileSync(TOKENS_PATH);
    const allTokens = decrypt(encryptedData, globalPassphrase);
    
    delete allTokens[service];
    
    // Jeśli nie ma więcej tokenów, usuń plik
    if (Object.keys(allTokens).length === 0) {
      fs.unlinkSync(TOKENS_PATH);
      console.log('Wszystkie tokeny usunięte, plik .tokens.enc usunięty');
    } else {
      // W przeciwnym razie zapisz zaktualizowane dane
      const encryptedData = encrypt(allTokens, globalPassphrase);
      fs.writeFileSync(TOKENS_PATH, encryptedData);
      console.log(`Tokeny dla ${service} usunięte`);
    }
  } catch (err) {
    console.error('Błąd usuwania tokenów:', err.message);
    throw err;
  }
}

/**
 * Usuń wszystkie tokeny (cały plik)
 */
async function clearAllTokens() {
  if (fs.existsSync(TOKENS_PATH)) {
    fs.unlinkSync(TOKENS_PATH);
    console.log('Wszystkie tokeny usunięte (.tokens.enc)');
  }
}

/**
 * Sprawdź czy tokeny dla serwisu istnieją
 */
async function hasTokens(service) {
  if (!globalPassphrase) {
    return false;
  }
  
  if (!fs.existsSync(TOKENS_PATH)) {
    return false;
  }
  
  try {
    const tokens = await loadTokens(service);
    return tokens !== null && tokens.access_token !== null;
  } catch {
    return false;
  }
}

/**
 * Sprawdź czy token wygasł
 */
function isTokenExpired(tokens) {
  if (!tokens || !tokens.expires_at) {
    return false; // Brak informacji o expiry, zakładamy że ważny
  }
  
  const expiresAt = new Date(tokens.expires_at).getTime();
  const now = Date.now();
  
  // Token wygasł jeśli expires_at < now (z 5min buforem)
  return expiresAt < now + (5 * 60 * 1000);
}

module.exports = {
  setPassphrase,
  hasPassphrase,
  saveTokens,
  loadTokens,
  deleteTokens,
  clearAllTokens,
  hasTokens,
  isTokenExpired
};
