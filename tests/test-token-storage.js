// Test encrypted token storage
const encryptedTokenStorage = require('../backend/encryptedTokenStorage');
const fs = require('fs');
const path = require('path');

const TOKENS_PATH = path.join(__dirname, '../backend/.tokens.enc');

async function runTests() {
  console.log('=== Test Encrypted Token Storage ===\n');
  
  // Cleanup przed testem
  if (fs.existsSync(TOKENS_PATH)) {
    fs.unlinkSync(TOKENS_PATH);
    console.log('✓ Oczyszczono stary plik .tokens.enc');
  }
  
  // Test 1: Ustawienie passphrase
  console.log('\nTest 1: Ustawienie passphrase');
  try {
    encryptedTokenStorage.setPassphrase('test-passphrase-123');
    console.log('✓ Passphrase ustawione');
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Test 2: Zapis tokenów OneDrive
  console.log('\nTest 2: Zapis tokenów OneDrive');
  try {
    await encryptedTokenStorage.saveTokens('onedrive', {
      access_token: 'mock-onedrive-access-token',
      refresh_token: 'mock-onedrive-refresh-token',
      expires_at: new Date(Date.now() + 3600000).toISOString()
    });
    console.log('✓ Tokeny OneDrive zapisane');
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Test 3: Zapis tokenów Google Drive
  console.log('\nTest 3: Zapis tokenów Google Drive');
  try {
    await encryptedTokenStorage.saveTokens('gdrive', {
      access_token: 'mock-gdrive-access-token',
      refresh_token: 'mock-gdrive-refresh-token',
      expires_at: new Date(Date.now() + 7200000).toISOString()
    });
    console.log('✓ Tokeny Google Drive zapisane');
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Test 4: Sprawdź czy plik istnieje
  console.log('\nTest 4: Sprawdź plik .tokens.enc');
  if (!fs.existsSync(TOKENS_PATH)) {
    console.error('✗ Plik .tokens.enc nie istnieje');
    process.exit(1);
  }
  const fileSize = fs.statSync(TOKENS_PATH).size;
  console.log(`✓ Plik .tokens.enc istnieje (${fileSize} bytes)`);
  
  // Test 5: Odczyt tokenów OneDrive
  console.log('\nTest 5: Odczyt tokenów OneDrive');
  try {
    const tokens = await encryptedTokenStorage.loadTokens('onedrive');
    if (!tokens || tokens.access_token !== 'mock-onedrive-access-token') {
      throw new Error('Nieprawidłowe tokeny OneDrive');
    }
    console.log('✓ Tokeny OneDrive odczytane poprawnie');
    console.log('  access_token:', tokens.access_token);
    console.log('  refresh_token:', tokens.refresh_token);
    console.log('  expires_at:', tokens.expires_at);
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Test 6: Odczyt tokenów Google Drive
  console.log('\nTest 6: Odczyt tokenów Google Drive');
  try {
    const tokens = await encryptedTokenStorage.loadTokens('gdrive');
    if (!tokens || tokens.access_token !== 'mock-gdrive-access-token') {
      throw new Error('Nieprawidłowe tokeny Google Drive');
    }
    console.log('✓ Tokeny Google Drive odczytane poprawnie');
    console.log('  access_token:', tokens.access_token);
    console.log('  refresh_token:', tokens.refresh_token);
    console.log('  expires_at:', tokens.expires_at);
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Test 7: hasTokens
  console.log('\nTest 7: hasTokens()');
  try {
    const hasOnedrive = await encryptedTokenStorage.hasTokens('onedrive');
    const hasGdrive = await encryptedTokenStorage.hasTokens('gdrive');
    if (!hasOnedrive || !hasGdrive) {
      throw new Error('hasTokens() zwraca false mimo zapisanych tokenów');
    }
    console.log('✓ hasTokens() działa poprawnie');
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Test 8: isTokenExpired
  console.log('\nTest 8: isTokenExpired()');
  try {
    const tokens = await encryptedTokenStorage.loadTokens('onedrive');
    const expired = encryptedTokenStorage.isTokenExpired(tokens);
    if (expired) {
      throw new Error('Token nie powinien być wygasły');
    }
    console.log('✓ isTokenExpired() działa poprawnie (token ważny)');
    
    // Test z wygasłym tokenem
    const expiredTokens = {
      access_token: 'test',
      expires_at: new Date(Date.now() - 3600000).toISOString()
    };
    const isExpired = encryptedTokenStorage.isTokenExpired(expiredTokens);
    if (!isExpired) {
      throw new Error('Token powinien być oznaczony jako wygasły');
    }
    console.log('✓ isTokenExpired() wykrywa wygasłe tokeny');
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Test 9: Usunięcie pojedynczego tokena
  console.log('\nTest 9: Usunięcie tokena OneDrive');
  try {
    await encryptedTokenStorage.deleteTokens('onedrive');
    const hasOnedrive = await encryptedTokenStorage.hasTokens('onedrive');
    const hasGdrive = await encryptedTokenStorage.hasTokens('gdrive');
    if (hasOnedrive) {
      throw new Error('Token OneDrive nie został usunięty');
    }
    if (!hasGdrive) {
      throw new Error('Token Google Drive został usunięty przez pomyłkę');
    }
    console.log('✓ Token OneDrive usunięty, Google Drive pozostał');
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Test 10: clearAllTokens
  console.log('\nTest 10: clearAllTokens()');
  try {
    await encryptedTokenStorage.clearAllTokens();
    if (fs.existsSync(TOKENS_PATH)) {
      throw new Error('Plik .tokens.enc nie został usunięty');
    }
    console.log('✓ Wszystkie tokeny usunięte, plik .tokens.enc usunięty');
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Test 11: Błędny passphrase
  console.log('\nTest 11: Błędny passphrase przy odczycie');
  try {
    // Zapisz z dobrym passphrase
    encryptedTokenStorage.setPassphrase('good-passphrase');
    await encryptedTokenStorage.saveTokens('onedrive', { access_token: 'test' });
    
    // Spróbuj odczytać z błędnym passphrase
    encryptedTokenStorage.setPassphrase('wrong-passphrase');
    try {
      await encryptedTokenStorage.loadTokens('onedrive');
      throw new Error('Powinien rzucić błąd przy błędnym passphrase');
    } catch (err) {
      if (err.message.includes('odszyfrować')) {
        console.log('✓ Błędny passphrase wykryty poprawnie');
      } else {
        throw err;
      }
    }
  } catch (err) {
    console.error('✗ Błąd:', err.message);
    process.exit(1);
  }
  
  // Cleanup
  console.log('\n=== Cleanup ===');
  if (fs.existsSync(TOKENS_PATH)) {
    fs.unlinkSync(TOKENS_PATH);
    console.log('✓ Plik testowy .tokens.enc usunięty');
  }
  
  console.log('\n=== ✓ Wszystkie testy przeszły pomyślnie ===');
}

runTests().catch(err => {
  console.error('Nieoczekiwany błąd:', err);
  process.exit(1);
});
