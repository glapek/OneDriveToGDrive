// Entry point backend
// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const app = express();
const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/files');
const notificationRoutes = require('./routes/notifications');
const statsRoutes = require('./routes/stats');
const sslRoutes = require('./routes/ssl');
const config = require('./config');
const ws = require('./ws');
const sslSetup = require('./ssl-setup');

app.use(express.json());
app.use('/auth', authRoutes);
app.use('/files', fileRoutes);
app.use('/notifications', notificationRoutes);
app.use('/stats', statsRoutes);
app.use('/ssl', sslRoutes);

// Health (register before static/catch-all to avoid being overridden)
app.get('/health', (req, res) => res.json({ ok: true }));

// Serve frontend static build if present
const expressStatic = require('express').static;
const distPath = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(distPath)) {
  app.use('/', expressStatic(distPath));
  // Only serve index.html for paths that are not API routes
  app.get('*', (req, res, next) => {
  if (req.path.startsWith('/auth') || req.path.startsWith('/files') || req.path.startsWith('/notifications') || req.path.startsWith('/stats') || req.path.startsWith('/ssl') || req.path === '/health') return next();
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
const USE_HTTPS = process.env.USE_HTTPS === 'true';

// Ensure temp dir exists
try {
  const tempDir = require('path').join(__dirname, 'temp');
  if (!require('fs').existsSync(tempDir)) require('fs').mkdirSync(tempDir, { recursive: true });
} catch (e) {
  console.warn('Nie udało się utworzyć temp dir:', e.message);
}

let server;

if (USE_HTTPS) {
  const certPaths = sslSetup.getCertificatePaths();
  
  if (!certPaths.exists) {
    console.error('❌ HTTPS włączone ale brak certyfikatu!');
    console.log('Generuję certyfikat...');
    try {
      const result = sslSetup.generateCertificate();
      console.log('✓ Certyfikat wygenerowany:', result.method);
      if (result.installInstructions) {
        console.log(result.installInstructions);
      }
    } catch (err) {
      console.error('❌ Nie można wygenerować certyfikatu:', err.message);
      console.log('Uruchamiam na HTTP...');
      server = http.createServer(app);
    }
  }
  
  if (certPaths.exists || sslSetup.certificateExists()) {
    const httpsOptions = {
      key: fs.readFileSync(sslSetup.getCertificatePaths().key),
      cert: fs.readFileSync(sslSetup.getCertificatePaths().cert)
    };
    server = https.createServer(httpsOptions, app);
    console.log('🔒 HTTPS enabled');
  }
} else {
  server = http.createServer(app);
  console.log('🔓 HTTP mode (use USE_HTTPS=true for HTTPS)');
}

ws.init(server);

server.listen(PORT, () => {
  const protocol = USE_HTTPS && sslSetup.certificateExists() ? 'https' : 'http';
  console.log(`Backend running on ${protocol}://localhost:${PORT}`);
  
  if (USE_HTTPS && !sslSetup.certificateExists()) {
    console.log('⚠️  HTTPS was requested but certificate not found. Running on HTTP.');
    console.log('   Run: node -e "require(\'./backend/ssl-setup\').generateCertificate()"');
  }
});
