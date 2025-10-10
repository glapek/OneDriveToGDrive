// Entry point backend
const express = require('express');
const app = express();
const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/files');
const config = require('./config');

app.use(express.json());
app.use('/auth', authRoutes);
app.use('/files', fileRoutes);

// Serve frontend static build if present
const expressStatic = require('express').static;
const fs = require('fs');
const path = require('path');
const distPath = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(distPath)) {
  app.use('/', expressStatic(distPath));
  app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
}

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
