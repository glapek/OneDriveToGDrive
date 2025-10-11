# API Reference - Nowe endpointy

## 📁 Files API (Rozszerzone)

### GET /files/onedrive/folders
Listuje **tylko foldery** z OneDrive (do wyboru target folder)

**Query params:**
- `token` - OneDrive access token
- `folderId` - ID folderu (default: 'root')

**Response:**
```json
{
  "items": [
    { "id": "folder-123", "name": "Documents", "folder": true, "parentId": "root" },
    { "id": "folder-456", "name": "Photos", "folder": true, "parentId": "root" }
  ],
  "folderId": "root"
}
```

---

### GET /files/gdrive/folders
Listuje **tylko foldery** z Google Drive

**Query params:**
- `token` - Google Drive access token
- `folderId` - ID folderu (default: 'root')

**Response:** (analogicznie jak OneDrive)

---

### POST /files/onedrive-to-gdrive (ROZSZERZONE)
Transfer pliku/folderu z OneDrive → Google Drive

**Body (nowe pola):**
```json
{
  "fileId": "abc123",
  "fileName": "document.pdf",
  "size": 1024,
  "isFolder": false,
  "method": "stream",
  "sourceToken": "onedrive-token",
  "targetToken": "gdrive-token",
  "clientId": "ws-client-id",
  
  // NOWE:
  "targetFolderId": "root",           // ID folderu docelowego
  "addTimestamp": true,                // Dodaj timestamp do nazwy
  "removeAfterTransfer": false         // Usuń źródło po sukcesie
}
```

**Response:**
```json
{
  "success": true,
  "error": null,
  "elapsedMs": 3500
}
```

**Behavior:**
- Jeśli `isFolder: true` → rekursywny transfer całej struktury
- Jeśli `addTimestamp: true` → plik zapisany jako `document_2025-10-11T12-34-56.pdf`
- Jeśli `removeAfterTransfer: true` → źródło usuwane po potwierdzeniu uploaded stage
- Progress events via WebSocket:
  - `folder-start`, `folder-created`, `folder-progress`, `folder-done`
  - `start`, `download`, `downloaded`, `uploaded`, `done`
  - `source-deleted` (jeśli removeAfterTransfer)

---

### POST /files/gdrive-to-onedrive (ROZSZERZONE)
Analogicznie jak onedrive-to-gdrive

---

## 🔒 SSL API (NOWE)

### GET /ssl/status
Sprawdź status certyfikatu SSL

**Response:**
```json
{
  "certificateExists": true,
  "certPath": "/path/to/backend/ssl/localhost.crt",
  "keyPath": "/path/to/backend/ssl/localhost.key",
  "platform": "darwin",
  "hasMkcert": true,
  "hasOpenSSL": true
}
```

---

### POST /ssl/generate
Generuj certyfikat SSL (mkcert lub OpenSSL)

**Response (mkcert):**
```json
{
  "success": true,
  "method": "mkcert",
  "cert": "/path/to/localhost.crt",
  "key": "/path/to/localhost.key",
  "installInstructions": "🍎 macOS - Instalacja...\n\n1. mkcert -install\n..."
}
```

**Response (openssl):**
```json
{
  "success": true,
  "method": "openssl",
  "cert": "/path/to/localhost.crt",
  "key": "/path/to/localhost.key",
  "installInstructions": "🍎 macOS - Self-signed...\n\nsudo security add-trusted-cert..."
}
```

**Error:**
```json
{
  "error": "Nie można wygenerować certyfikatu - brak mkcert i OpenSSL"
}
```

---

### GET /ssl/paths
Pobierz ścieżki do cert/key

**Response:**
```json
{
  "cert": "/path/to/localhost.crt",
  "key": "/path/to/localhost.key",
  "exists": true
}
```

---

## WebSocket Progress Events (ROZSZERZONE)

### Folder Transfer Events

**folder-start:**
```json
{
  "fileId": "folder-123",
  "fileName": "Documents",
  "direction": "onedrive-to-gdrive",
  "stage": "folder-start",
  "progress": 10
}
```

**folder-created:**
```json
{
  "fileId": "folder-123",
  "fileName": "Documents",
  "direction": "onedrive-to-gdrive",
  "stage": "folder-created",
  "progress": 30
}
```

**folder-progress:**
```json
{
  "fileId": "folder-123",
  "fileName": "Documents",
  "direction": "onedrive-to-gdrive",
  "stage": "folder-progress",
  "progress": 65  // 30 + (items processed / total items) * 60
}
```

**folder-done:**
```json
{
  "fileId": "folder-123",
  "fileName": "Documents",
  "direction": "onedrive-to-gdrive",
  "stage": "folder-done",
  "progress": 100
}
```

### File Delete Event

**source-deleted:**
```json
{
  "fileId": "file-123",
  "fileName": "document.pdf",
  "direction": "onedrive-to-gdrive",
  "stage": "source-deleted",
  "progress": 100
}
```

---

## Backend Module API

### ssl-setup.js

```javascript
const sslSetup = require('./backend/ssl-setup');

// Generate certificate
const result = sslSetup.generateCertificate();
// { success, method, cert, key, installInstructions }

// Check if exists
const exists = sslSetup.certificateExists();
// true | false

// Get paths
const paths = sslSetup.getCertificatePaths();
// { cert, key, exists }

// Get full status
const status = sslSetup.getSetupStatus();
// { certificateExists, certPath, keyPath, platform, hasMkcert, hasOpenSSL }
```

---

### services/onedrive.js (NOWE FUNKCJE)

```javascript
const onedrive = require('./backend/services/onedrive');

// Create folder
const folderId = await onedrive.createFolder('My Folder', token, parentFolderId);

// Upload to specific folder with custom name
const fileId = await onedrive.uploadFileFromPath(
  '/tmp/file.pdf',
  token,
  'folder-123',      // targetFolderId
  'renamed_file.pdf' // custom fileName
);

// Delete item (file or folder)
await onedrive.deleteItem('item-id', token);
```

---

### services/gdrive.js (NOWE FUNKCJE)

```javascript
const gdrive = require('./backend/services/gdrive');

// Create folder
const folderId = await gdrive.createFolder('My Folder', token, parentFolderId);

// Upload to specific folder
const fileId = await gdrive.uploadFileFromPath(
  '/tmp/file.pdf',
  token,
  'folder-123',
  'custom_name.pdf'
);

// Delete item
await gdrive.deleteItem('item-id', token);
```

---

## Environment Variables (NOWE)

```bash
# HTTPS Mode
USE_HTTPS=true node backend/index.js
# → Uruchamia serwer na https://localhost:3001
# → Automatycznie generuje certyfikat jeśli nie istnieje

# HTTP Mode (default)
node backend/index.js
# → http://localhost:3001
```

---

## Example: Complete Folder Transfer Flow

```javascript
// 1. List folders to choose target
const foldersRes = await fetch('/files/gdrive/folders?token=xxx&folderId=root');
const { items: folders } = await foldersRes.json();

// 2. Transfer folder with options
const transferRes = await fetch('/files/onedrive-to-gdrive', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    fileId: 'source-folder-123',
    fileName: 'My Documents',
    isFolder: true,
    sourceToken: 'onedrive-token',
    targetToken: 'gdrive-token',
    clientId: 'ws-client-abc',
    targetFolderId: 'gdrive-folder-456',
    addTimestamp: true,
    removeAfterTransfer: false
  })
});

// 3. WebSocket progress monitoring
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.stage === 'folder-start') {
    console.log('Starting folder transfer...');
  } else if (data.stage === 'folder-progress') {
    console.log(`Progress: ${data.progress}%`);
  } else if (data.stage === 'folder-done') {
    console.log('Folder transfer complete!');
  }
};

// 4. Result
const { success, elapsedMs } = await transferRes.json();
```

---

## Example: SSL Setup Flow

```javascript
// 1. Check status
const statusRes = await fetch('/ssl/status');
const status = await statusRes.json();

if (!status.certificateExists) {
  // 2. Generate
  const genRes = await fetch('/ssl/generate', { method: 'POST' });
  const result = await genRes.json();
  
  // 3. Show instructions
  console.log(result.installInstructions);
  alert('Follow the instructions to install certificate');
  
  // 4. User installs cert manually
  
  // 5. Restart backend with HTTPS
  // USE_HTTPS=true node backend/index.js
}
```
