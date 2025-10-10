// Auth routes
const express = require('express');
const router = express.Router();
const onedrive = require('../services/onedrive');
const gdrive = require('../services/gdrive');
const config = require('../config');
const tokenStore = require('../tokenStore');

// OneDrive OAuth
router.get('/onedrive/oauth', (req, res) => {
  res.json({ url: onedrive.getOAuthUrl() });
});

// Google Drive OAuth
router.get('/gdrive/oauth', (req, res) => {
  res.json({ url: gdrive.getOAuthUrl() });
});

// OneDrive API token login
router.post('/onedrive/token', (req, res) => {
  const { token } = req.body;
  const ok = onedrive.loginWithToken(token);
  if (ok) tokenStore.setToken('onedrive', token);
  res.json({ success: ok });
});

// Google Drive API token login
router.post('/gdrive/token', (req, res) => {
  const { token } = req.body;
  const ok = gdrive.loginWithToken(token);
  if (ok) tokenStore.setToken('gdrive', token);
  res.json({ success: ok });
});

// Get stored tokens (for debug/demo)
router.get('/tokens', (req, res) => {
  res.json({ onedrive: !!tokenStore.getToken('onedrive'), gdrive: !!tokenStore.getToken('gdrive') });
});

// Clear tokens
router.post('/tokens/clear', (req, res) => {
  tokenStore.clearTokens();
  res.json({ success: true });
});

// Save encrypted config (CLIENT_IDs etc.)
router.post('/config', (req, res) => {
  const { passphrase, data } = req.body;
  if (!passphrase || !data) return res.status(400).json({ error: 'passphrase and data required' });
  try {
    config.saveConfig(data, passphrase);
    config.setCurrentConfig(data);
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
    res.setHeader('Content-Type', 'application/json');
    res.json({ success: true, data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Delete encrypted config
router.post('/config/delete', (req, res) => {
  try {
    const fs = require('fs');
    if (fs.existsSync(config.CONFIG_PATH)) fs.unlinkSync(config.CONFIG_PATH);
    config.setCurrentConfig(null);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Callback OAuth OneDrive
router.get('/onedrive/callback', async (req, res) => {
  const code = req.query.code;
  // Tu należy wymienić kod na token (implementacja uproszczona)
  // Zwróć kod użytkownikowi do ręcznego użycia (w produkcji: zapis do sesji)
  res.send(`Kod autoryzacji OneDrive: ${code}`);
});

// Callback OAuth Google Drive
router.get('/gdrive/callback', async (req, res) => {
  const code = req.query.code;
  // Tu należy wymienić kod na token (implementacja uproszczona)
  // Zwróć kod użytkownikowi do ręcznego użycia (w produkcji: zapis do sesji)
  res.send(`Kod autoryzacji Google Drive: ${code}`);
});

module.exports = router;
