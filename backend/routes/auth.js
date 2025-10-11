// Auth routes
const express = require('express');
const router = express.Router();
const onedrive = require('../services/onedrive');
const gdrive = require('../services/gdrive');
const config = require('../config');
const encryptedTokenStorage = require('../encryptedTokenStorage');

// OneDrive OAuth
router.get('/onedrive/oauth', (req, res) => {
  res.json({ url: onedrive.getOAuthUrl() });
});

// Google Drive OAuth
router.get('/gdrive/oauth', (req, res) => {
  res.json({ url: gdrive.getOAuthUrl() });
});

// OneDrive API token login
router.post('/onedrive/token', async (req, res) => {
  const { token } = req.body;
  const ok = onedrive.loginWithToken(token);
  if (ok) {
    try {
      // Wymaga passphrase - sprawdź czy jest ustawiony
      if (!encryptedTokenStorage.hasPassphrase()) {
        return res.status(400).json({ error: 'Passphrase nie jest ustawiony. Załaduj konfigurację najpierw.' });
      }
      await encryptedTokenStorage.saveTokens('onedrive', { access_token: token });
    } catch (err) {
      console.error('Błąd zapisu tokena OneDrive:', err.message);
      return res.status(500).json({ error: 'Nie udało się zapisać tokena' });
    }
  }
  res.json({ success: ok });
});

// Google Drive API token login
router.post('/gdrive/token', async (req, res) => {
  const { token } = req.body;
  const ok = gdrive.loginWithToken(token);
  if (ok) {
    try {
      if (!encryptedTokenStorage.hasPassphrase()) {
        return res.status(400).json({ error: 'Passphrase nie jest ustawiony. Załaduj konfigurację najpierw.' });
      }
      await encryptedTokenStorage.saveTokens('gdrive', { access_token: token });
    } catch (err) {
      console.error('Błąd zapisu tokena Google Drive:', err.message);
      return res.status(500).json({ error: 'Nie udało się zapisać tokena' });
    }
  }
  res.json({ success: ok });
});

// Get stored tokens (for debug/demo)
router.get('/tokens', async (req, res) => {
  try {
    const onedriveExists = await encryptedTokenStorage.hasTokens('onedrive');
    const gdriveExists = await encryptedTokenStorage.hasTokens('gdrive');
    res.json({ onedrive: onedriveExists, gdrive: gdriveExists });
  } catch {
    // Jeśli passphrase nie jest ustawiony, zwróć false dla obu
    res.json({ onedrive: false, gdrive: false });
  }
});

// Clear tokens
router.post('/tokens/clear', async (req, res) => {
  try {
    await encryptedTokenStorage.clearAllTokens();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save encrypted config (CLIENT_IDs etc.)
router.post('/config', (req, res) => {
  const { passphrase, data } = req.body;
  if (!passphrase || !data) return res.status(400).json({ error: 'passphrase and data required' });
  try {
    config.saveConfig(data, passphrase);
    config.setCurrentConfig(data);
    // Ustaw passphrase również dla token storage
    encryptedTokenStorage.setPassphrase(passphrase);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Load encrypted config
router.post('/config/load', (req, res) => {
  const { passphrase } = req.body;
  if (!passphrase) return res.status(400).json({ error: 'passphrase required' });
  try {
    const data = config.loadConfig(passphrase);
    if (!data) return res.status(400).json({ error: 'invalid passphrase or no config' });
    config.setCurrentConfig(data);
    // Ustaw passphrase również dla token storage
    encryptedTokenStorage.setPassphrase(passphrase);
    res.setHeader('Content-Type', 'application/json');
    res.json({ success: true, data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET fallback for load (query param)
router.get('/config/load', (req, res) => {
  const passphrase = req.query.passphrase;
  if (!passphrase) return res.status(400).json({ error: 'passphrase required' });
  try {
    const data = config.loadConfig(passphrase);
    if (!data) return res.status(400).json({ error: 'invalid passphrase or no config' });
    config.setCurrentConfig(data);
    // Ustaw passphrase również dla token storage
    encryptedTokenStorage.setPassphrase(passphrase);
    res.setHeader('Content-Type', 'application/json');
    res.json({ success: true, data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/config/current', (req, res) => {
  try {
    const data = config.getCurrentConfig();
    if (!data) {
      return res.json({ success: false, data: null });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete encrypted config
router.post('/config/delete', async (req, res) => {
  try {
    const fs = require('fs');
    if (fs.existsSync(config.CONFIG_PATH)) fs.unlinkSync(config.CONFIG_PATH);
    config.setCurrentConfig(null);
    // Usuń także tokeny
    await encryptedTokenStorage.clearAllTokens();
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Callback OAuth OneDrive
router.get('/onedrive/callback', async (req, res) => {
  console.log('Incoming OneDrive callback', { query: req.query });
  const code = req.query.code;
  const error = req.query.error;
  const errorDescription = req.query.error_description;
  
  if (error) {
    console.error(`OneDrive OAuth error: ${error}`, errorDescription);
    
    // server_error często oznacza problem z konfiguracją Azure AD
    if (error === 'server_error') {
      return res.send(`
        <h1>⚠️ OneDrive OAuth Warning</h1>
        <p><strong>Błąd:</strong> ${error}</p>
        <p><strong>Opis:</strong> ${errorDescription || 'Brak opisu'}</p>
        <h2>Możliwe przyczyny:</h2>
        <ul>
          <li>Nieprawidłowy Redirect URI w Azure Portal (musi być dokładnie: http://localhost:3001/auth/onedrive/callback)</li>
          <li>Brakujące uprawnienia API w rejestracji aplikacji Azure AD</li>
          <li>Wymagane uprawnienia: Files.Read, Files.ReadWrite, offline_access</li>
          <li>Czasowy problem z serwerami Microsoft - spróbuj ponownie za chwilę</li>
        </ul>
        <p><a href="/">Powrót do aplikacji</a></p>
      `);
    }
    
    return res.send(`❌ Błąd autoryzacji OneDrive: ${error} - ${errorDescription || 'Brak opisu'}`);
  }
  
  if (!code) {
    return res.send('❌ Brak kodu autoryzacji');
  }
  
  try {
    // Wymień kod na tokeny
    const tokenData = await onedrive.exchangeCodeForTokens(code);
    
    // Oblicz expires_at
    const expiresAt = new Date(Date.now() + (tokenData.expires_in * 1000)).toISOString();
    
    // Zapisz tokeny w encrypted storage
    if (!encryptedTokenStorage.hasPassphrase()) {
      return res.send('⚠️ Passphrase nie jest ustawiony. Załaduj konfigurację najpierw, potem spróbuj ponownie OAuth.');
    }
    
    await encryptedTokenStorage.saveTokens('onedrive', {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_at: expiresAt
    });
    
    res.send(`
      <h1>✅ OneDrive - Autoryzacja pomyślna!</h1>
      <p>Tokeny zostały zapisane (encrypted).</p>
      <p>Możesz zamknąć to okno i wrócić do aplikacji.</p>
      <script>
        setTimeout(() => window.close(), 3000);
      </script>
    `);
  } catch (err) {
    console.error('OneDrive OAuth callback error:', err);
    res.send(`❌ Błąd wymiany kodu na token: ${err.message}`);
  }
});

// Callback OAuth Google Drive
router.get('/gdrive/callback', async (req, res) => {
  console.log('Incoming GDrive callback', { query: req.query });
  const code = req.query.code;
  const error = req.query.error;
  
  if (error) {
    return res.send(`❌ Błąd autoryzacji Google Drive: ${error}`);
  }
  
  if (!code) {
    return res.send('❌ Brak kodu autoryzacji');
  }
  
  try {
    // Wymień kod na tokeny
    const tokenData = await gdrive.exchangeCodeForTokens(code);
    
    // Oblicz expires_at
    const expiresAt = new Date(Date.now() + (tokenData.expires_in * 1000)).toISOString();
    
    // Zapisz tokeny w encrypted storage
    if (!encryptedTokenStorage.hasPassphrase()) {
      return res.send('⚠️ Passphrase nie jest ustawiony. Załaduj konfigurację najpierw, potem spróbuj ponownie OAuth.');
    }
    
    await encryptedTokenStorage.saveTokens('gdrive', {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_at: expiresAt
    });
    
    res.send(`
      <h1>✅ Google Drive - Autoryzacja pomyślna!</h1>
      <p>Tokeny zostały zapisane (encrypted).</p>
      <p>Możesz zamknąć to okno i wrócić do aplikacji.</p>
      <script>
        setTimeout(() => window.close(), 3000);
      </script>
    `);
  } catch (err) {
    console.error('Google Drive OAuth callback error:', err);
    res.send(`❌ Błąd wymiany kodu na token: ${err.message}`);
  }
});

module.exports = router;
