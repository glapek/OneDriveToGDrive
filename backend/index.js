// Entry point backend
const express = require('express');
const app = express();
const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/files');
const config = require('./config');

app.use(express.json());
app.use('/auth', authRoutes);
app.use('/files', fileRoutes);

const fs = require('fs');
const path = require('path');

// Health (register before static/catch-all to avoid being overridden)
app.get('/health', (req, res) => res.json({ ok: true }));

// Serve frontend static build if present
const expressStatic = require('express').static;
const distPath = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(distPath)) {
  app.use('/', expressStatic(distPath));
  // Only serve index.html for paths that are not API routes
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/auth') || req.path.startsWith('/files') || req.path === '/health') return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Load encrypted config if present
if (process.env.TEST_MODE !== 'true') {
  try {
    // Try to load without passphrase (not possible) - just check existence
    if (!require('fs').existsSync(config.CONFIG_PATH)) {
      console.log('Brak zapisanej konfiguracji. Uruchom UI /auth/config lub użyj frontend ConfigPanel, aby zapisać CLIENT_IDs.');
    }
  } catch (e) {
    console.log('Błąd przy sprawdzaniu konfiguracji:', e.message);
  }
} else {
  console.log('Uruchomiono w trybie TEST_MODE (symulacja).');
}

console.log('TEST_MODE=', process.env.TEST_MODE);

const PORT = process.env.PORT || 3001;
// Ensure temp dir exists
try {
  const tempDir = require('path').join(__dirname, 'temp');
  if (!require('fs').existsSync(tempDir)) require('fs').mkdirSync(tempDir, { recursive: true });
} catch (e) {
  console.warn('Nie udało się utworzyć temp dir:', e.message);
}
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
