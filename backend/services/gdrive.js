// Google Drive service
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const configModule = require('../config');
const encryptedTokenStorage = require('../encryptedTokenStorage');
const USE_HTTPS = process.env.USE_HTTPS === 'true';
const PORT = process.env.PORT || 3001;
const REDIRECT_URI = `${USE_HTTPS ? 'https' : 'http'}://localhost:${PORT}/auth/gdrive/callback`;
const SCOPES = ['https://www.googleapis.com/auth/drive'];

function getOAuthUrl() {
  const cfg = configModule.getCurrentConfig();
  const CLIENT_ID = cfg && cfg.gdrive && cfg.gdrive.clientId ? cfg.gdrive.clientId : process.env.GDRIVE_CLIENT_ID || '';
  if (!CLIENT_ID && process.env.TEST_MODE !== 'true') console.warn('Google Drive CLIENT_ID not configured. Use ConfigPanel to set it.');
  const oauth2Client = new google.auth.OAuth2(CLIENT_ID, '', REDIRECT_URI);
  return oauth2Client.generateAuthUrl({ access_type: 'offline', scope: SCOPES });
}

/**
 * Wymień authorization code na access token + refresh token
 */
async function exchangeCodeForTokens(code) {
  if (process.env.TEST_MODE === 'true') {
    return {
      access_token: 'mock-gdrive-access-' + Date.now(),
      refresh_token: 'mock-gdrive-refresh-' + Date.now(),
      expires_in: 3600
    };
  }
  
  const cfg = configModule.getCurrentConfig();
  const CLIENT_ID = cfg && cfg.gdrive && cfg.gdrive.clientId ? cfg.gdrive.clientId : process.env.GDRIVE_CLIENT_ID;
  const CLIENT_SECRET = cfg && cfg.gdrive && cfg.gdrive.clientSecret ? cfg.gdrive.clientSecret : process.env.GDRIVE_CLIENT_SECRET;
  
  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('Google Drive CLIENT_ID i CLIENT_SECRET są wymagane do OAuth exchange');
  }
  
  const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);
  const { tokens } = await oauth2Client.getToken(code);
  
  return {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    expires_in: tokens.expiry_date ? Math.floor((tokens.expiry_date - Date.now()) / 1000) : 3600
  };
}

/**
 * Odśwież access token używając refresh token
 */
async function refreshAccessToken(refreshToken) {
  if (process.env.TEST_MODE === 'true') {
    return {
      access_token: 'mock-gdrive-refreshed-' + Date.now(),
      refresh_token: refreshToken,
      expires_in: 3600
    };
  }
  
  const cfg = configModule.getCurrentConfig();
  const CLIENT_ID = cfg && cfg.gdrive && cfg.gdrive.clientId ? cfg.gdrive.clientId : process.env.GDRIVE_CLIENT_ID;
  const CLIENT_SECRET = cfg && cfg.gdrive && cfg.gdrive.clientSecret ? cfg.gdrive.clientSecret : process.env.GDRIVE_CLIENT_SECRET;
  
  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('Google Drive CLIENT_ID i CLIENT_SECRET są wymagane do token refresh');
  }
  
  const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  
  const { credentials } = await oauth2Client.refreshAccessToken();
  
  return {
    access_token: credentials.access_token,
    refresh_token: credentials.refresh_token || refreshToken,
    expires_in: credentials.expiry_date ? Math.floor((credentials.expiry_date - Date.now()) / 1000) : 3600
  };
}

function loginWithToken(token) {
	// Tu można zapisać token do sesji/użytkownika
	return !!token;
}

function getClient(token) {
  const cfg = configModule.getCurrentConfig();
  const CLIENT_ID = cfg && cfg.gdrive && cfg.gdrive.clientId ? cfg.gdrive.clientId : process.env.GDRIVE_CLIENT_ID || '';
	const oauth2Client = new google.auth.OAuth2(CLIENT_ID, '', REDIRECT_URI);
	oauth2Client.setCredentials({ access_token: token });
	return google.drive({ version: 'v3', auth: oauth2Client });
}

/**
 * Pobierz access token z parametru lub z encrypted storage
 * Automatycznie odświeża token jeśli wygasł
 */
async function getAccessToken(providedToken) {
  if (providedToken) {
    return providedToken;
  }
  
  // Spróbuj załadować z encrypted storage
  try {
    let tokens = await encryptedTokenStorage.loadTokens('gdrive');
    
    if (!tokens || !tokens.access_token) {
      return null;
    }
    
    // Sprawdź czy token wygasł
    if (encryptedTokenStorage.isTokenExpired(tokens)) {
      console.log('Google Drive access token wygasł, odświeżam...');
      
      if (!tokens.refresh_token) {
        console.error('Brak refresh token, nie można odświeżyć');
        return null;
      }
      
      // Odśwież token
      const newTokenData = await refreshAccessToken(tokens.refresh_token);
      const expiresAt = new Date(Date.now() + (newTokenData.expires_in * 1000)).toISOString();
      
      // Zapisz nowe tokeny
      await encryptedTokenStorage.saveTokens('gdrive', {
        access_token: newTokenData.access_token,
        refresh_token: newTokenData.refresh_token,
        expires_at: expiresAt
      });
      
      console.log('Google Drive token odświeżony pomyślnie');
      return newTokenData.access_token;
    }
    
    return tokens.access_token;
  } catch (err) {
    console.error('Nie udało się załadować/odświeżyć tokena Google Drive:', err.message);
  }
  
  return null;
}

async function listFiles(token, folderId = 'root') {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    // Symulacja: zwróć przykładowe pliki
    return [
      { id: folderId === 'root' ? 'g1' : `${folderId}-g1`, name: 'gdrive1.docx', folder: false, parentId: folderId },
      { id: folderId === 'root' ? 'g2' : `${folderId}-g2`, name: 'gfolder1', folder: true, parentId: folderId },
      { id: folderId === 'root' ? 'g3' : `${folderId}-g3`, name: 'gdrive2.jpg', folder: false, parentId: folderId }
    ];
  }
  
  if (!accessToken) {
    throw new Error('Google Drive access token nie jest dostępny');
  }
  
  try {
    const drive = getClient(accessToken);
    const isRoot = !folderId || folderId === 'root';
    const listParams = {
      pageSize: 100,
      fields: 'files(id, name, mimeType, size, parents, webViewLink)',
      q: isRoot ? "'root' in parents and trashed = false" : `'${folderId}' in parents and trashed = false`
    };
    const res = await drive.files.list(listParams);
    return res.data.files.map((f) => ({
      id: f.id,
      name: f.name,
      folder: f.mimeType === 'application/vnd.google-apps.folder',
      size: f.size ? Number(f.size) : 0,
      mimeType: f.mimeType,
      parentId: isRoot ? 'root' : folderId,
      webViewLink: f.webViewLink || null
    }));
  } catch {
    return [];
  }
}

async function getMetadata(fileId, token) {
  if (process.env.TEST_MODE === 'true') {
    return { id: fileId, name: `Plik ${fileId}`, mimeType: 'application/pdf', webViewLink: `https://example.com/${fileId}` };
  }
  const accessToken = await getAccessToken(token);
  if (!accessToken) {
    throw new Error('Google Drive access token nie jest dostępny');
  }
  const drive = getClient(accessToken);
  const res = await drive.files.get({ fileId, fields: 'id, name, mimeType, size, webViewLink, thumbnailLink' });
  return res.data;
}

async function getPreviewLink(fileId, token) {
  const meta = await getMetadata(fileId, token);
  return {
    url: meta.webViewLink || null,
    mimeType: meta.mimeType || null,
    thumbnailLink: meta.thumbnailLink || null
  };
}

async function getFileStream(fileId, token) {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    const { Readable } = require('stream');
    const content = `Test content from GDrive file ${fileId}`;
    return Readable.from([content]);
  }
  
  if (!accessToken) {
    throw new Error('Google Drive access token nie jest dostępny');
  }
  
  const drive = getClient(accessToken);
  const res = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'stream' });
  return res.data;
}

async function downloadFileToTemp(fileId, token) {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    const tempPath = path.join(__dirname, '../temp', `${fileId}.tmp`);
    fs.writeFileSync(tempPath, `Test file content for GDrive ${fileId}`);
    return tempPath;
  }
  
  if (!accessToken) {
    throw new Error('Google Drive access token nie jest dostępny');
  }
  
  const drive = getClient(accessToken);
  const res = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'stream' });
  const tempPath = path.join(__dirname, '../temp', `${fileId}.tmp`);
  const writeStream = fs.createWriteStream(tempPath);
  await new Promise((resolve, reject) => {
    res.data.pipe(writeStream);
    res.data.on('end', resolve);
    res.data.on('error', reject);
  });
  return tempPath;
}

async function uploadFileFromPath(filePath, token, targetFolderId = null, fileName = null) {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    // Symulacja: zawsze sukces
    console.log(`Symulacja uploadu do Google Drive: ${filePath} -> folder ${targetFolderId}`);
    return 'mock_gdrive_id_' + Date.now();
  }
  
  if (!accessToken) {
    throw new Error('Google Drive access token nie jest dostępny');
  }
  
  const drive = getClient(accessToken);
  const name = fileName || path.basename(filePath);
  const fileMetadata = { 
    name,
    ...(targetFolderId && { parents: [targetFolderId] })
  };
  const media = {
    mimeType: 'application/octet-stream',
    body: fs.createReadStream(filePath)
  };
  const res = await drive.files.create({
    resource: fileMetadata,
    media,
    fields: 'id'
  });
  return res.data.id;
}

async function createFolder(folderName, token, parentFolderId = null) {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    console.log(`Symulacja utworzenia folderu Google Drive: ${folderName} w ${parentFolderId || 'root'}`);
    return 'mock_gdrive_folder_' + Date.now();
  }
  
  if (!accessToken) {
    throw new Error('Google Drive access token nie jest dostępny');
  }
  
  const drive = getClient(accessToken);
  const fileMetadata = {
    name: folderName,
    mimeType: 'application/vnd.google-apps.folder',
    ...(parentFolderId && { parents: [parentFolderId] })
  };
  
  const res = await drive.files.create({
    resource: fileMetadata,
    fields: 'id'
  });
  return res.data.id;
}

async function deleteItem(itemId, token) {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    console.log(`Symulacja usunięcia elementu Google Drive: ${itemId}`);
    return true;
  }
  
  if (!accessToken) {
    throw new Error('Google Drive access token nie jest dostępny');
  }
  
  const drive = getClient(accessToken);
  await drive.files.delete({ fileId: itemId });
  return true;
}

module.exports = { 
  getOAuthUrl, 
  exchangeCodeForTokens,
  refreshAccessToken,
  loginWithToken, 
  listFiles, 
  getFileStream, 
  downloadFileToTemp, 
  uploadFileFromPath,
  getPreviewLink,
  getMetadata,
  createFolder,
  deleteItem
};
