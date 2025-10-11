// OneDrive service
const { Client } = require('@microsoft/microsoft-graph-client');
require('isomorphic-fetch');
const fs = require('fs');
const path = require('path');

const configModule = require('../config');
const encryptedTokenStorage = require('../encryptedTokenStorage');
const USE_HTTPS = process.env.USE_HTTPS === 'true';
const PORT = process.env.PORT || 3001;
const REDIRECT_URI = `${USE_HTTPS ? 'https' : 'http'}://localhost:${PORT}/auth/onedrive/callback`;
const SCOPES = 'Files.ReadWrite offline_access';

function getOAuthUrl() {
  const cfg = configModule.getCurrentConfig();
  const CLIENT_ID = cfg && cfg.onedrive && cfg.onedrive.clientId ? cfg.onedrive.clientId : process.env.ONEDRIVE_CLIENT_ID || '';
  if (!CLIENT_ID && process.env.TEST_MODE !== 'true') console.warn('OneDrive CLIENT_ID not configured. Use ConfigPanel to set it.');
  return `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${CLIENT_ID}&response_type=code&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=${encodeURIComponent(SCOPES)}`;
}

/**
 * Wymień authorization code na access token + refresh token
 */
async function exchangeCodeForTokens(code) {
  if (process.env.TEST_MODE === 'true') {
    // Symulacja: zwróć mock tokeny
    return {
      access_token: 'mock-onedrive-access-' + Date.now(),
      refresh_token: 'mock-onedrive-refresh-' + Date.now(),
      expires_in: 3600
    };
  }
  
  const cfg = configModule.getCurrentConfig();
  const CLIENT_ID = cfg && cfg.onedrive && cfg.onedrive.clientId ? cfg.onedrive.clientId : process.env.ONEDRIVE_CLIENT_ID;
  const CLIENT_SECRET = cfg && cfg.onedrive && cfg.onedrive.clientSecret ? cfg.onedrive.clientSecret : process.env.ONEDRIVE_CLIENT_SECRET;
  
  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('OneDrive CLIENT_ID i CLIENT_SECRET są wymagane do OAuth exchange');
  }
  
  const tokenUrl = 'https://login.microsoftonline.com/common/oauth2/v2.0/token';
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    code: code,
    redirect_uri: REDIRECT_URI,
    grant_type: 'authorization_code'
  });
  
  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OneDrive token exchange failed: ${error}`);
  }
  
  const data = await response.json();
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_in: data.expires_in
  };
}

/**
 * Odśwież access token używając refresh token
 */
async function refreshAccessToken(refreshToken) {
  if (process.env.TEST_MODE === 'true') {
    return {
      access_token: 'mock-onedrive-refreshed-' + Date.now(),
      refresh_token: refreshToken,
      expires_in: 3600
    };
  }
  
  const cfg = configModule.getCurrentConfig();
  const CLIENT_ID = cfg && cfg.onedrive && cfg.onedrive.clientId ? cfg.onedrive.clientId : process.env.ONEDRIVE_CLIENT_ID;
  const CLIENT_SECRET = cfg && cfg.onedrive && cfg.onedrive.clientSecret ? cfg.onedrive.clientSecret : process.env.ONEDRIVE_CLIENT_SECRET;
  
  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('OneDrive CLIENT_ID i CLIENT_SECRET są wymagane do token refresh');
  }
  
  const tokenUrl = 'https://login.microsoftonline.com/common/oauth2/v2.0/token';
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    refresh_token: refreshToken,
    grant_type: 'refresh_token'
  });
  
  const response = await fetch(tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: params.toString()
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OneDrive token refresh failed: ${error}`);
  }
  
  const data = await response.json();
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token || refreshToken,
    expires_in: data.expires_in
  };
}

function loginWithToken(token) {
	// Tu można zapisać token do sesji/użytkownika
	return !!token;
}

function getClient(token) {
	return Client.init({
		authProvider: (done) => {
			done(null, token);
		}
	});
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
    let tokens = await encryptedTokenStorage.loadTokens('onedrive');
    
    if (!tokens || !tokens.access_token) {
      return null;
    }
    
    // Sprawdź czy token wygasł
    if (encryptedTokenStorage.isTokenExpired(tokens)) {
      console.log('OneDrive access token wygasł, odświeżam...');
      
      if (!tokens.refresh_token) {
        console.error('Brak refresh token, nie można odświeżyć');
        return null;
      }
      
      // Odśwież token
      const newTokenData = await refreshAccessToken(tokens.refresh_token);
      const expiresAt = new Date(Date.now() + (newTokenData.expires_in * 1000)).toISOString();
      
      // Zapisz nowe tokeny
      await encryptedTokenStorage.saveTokens('onedrive', {
        access_token: newTokenData.access_token,
        refresh_token: newTokenData.refresh_token,
        expires_at: expiresAt
      });
      
      console.log('OneDrive token odświeżony pomyślnie');
      return newTokenData.access_token;
    }
    
    return tokens.access_token;
  } catch (err) {
    console.error('Nie udało się załadować/odświeżyć tokena OneDrive:', err.message);
  }
  
  return null;
}

async function listFiles(token, folderId = 'root') {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    // Symulacja: zwróć przykładowe pliki
    return [
      { id: folderId === 'root' ? '1' : `${folderId}-1`, name: 'test1.txt', folder: false, parentId: folderId },
      { id: folderId === 'root' ? '2' : `${folderId}-2`, name: 'folder1', folder: true, parentId: folderId },
      { id: folderId === 'root' ? '3' : `${folderId}-3`, name: 'test2.pdf', folder: false, parentId: folderId }
    ];
  }
  
  if (!accessToken) {
    throw new Error('OneDrive access token nie jest dostępny');
  }
  
  try {
    const client = getClient(accessToken);
    const apiPath = folderId && folderId !== 'root'
      ? `/me/drive/items/${folderId}/children`
      : '/me/drive/root/children';
    const res = await client.api(apiPath).get();
    return res.value.map((f) => ({
      id: f.id,
      name: f.name,
      folder: !!f.folder,
      size: f.size || 0,
      mimeType: f.file && f.file.mimeType ? f.file.mimeType : null,
      parentId: folderId || 'root'
    }));
  } catch {
    return [];
  }
}

async function getItemMetadata(fileId, token) {
  if (process.env.TEST_MODE === 'true') {
    return { id: fileId, name: `Plik ${fileId}`, size: 0, mimeType: 'text/plain', webUrl: `https://example.com/${fileId}` };
  }
  const accessToken = await getAccessToken(token);
  if (!accessToken) {
    throw new Error('OneDrive access token nie jest dostępny');
  }
  const client = getClient(accessToken);
  const data = await client.api(`/me/drive/items/${fileId}`).get();
  return {
    id: data.id,
    name: data.name,
    size: data.size,
    mimeType: data.file && data.file.mimeType ? data.file.mimeType : null,
    webUrl: data.webUrl
  };
}

async function getPreviewLink(fileId, token) {
  if (process.env.TEST_MODE === 'true') {
    return { url: `https://example.com/preview/${fileId}` };
  }
  const accessToken = await getAccessToken(token);
  if (!accessToken) {
    throw new Error('OneDrive access token nie jest dostępny');
  }
  const client = getClient(accessToken);
  const response = await client.api(`/me/drive/items/${fileId}/preview`).post({});
  return {
    url: response?.getUrl || response?.previewUrl || response?.webUrl || null,
    embedUrl: response?.embedUrl || null
  };
}

async function getFileStream(fileId, token) {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    const { Readable } = require('stream');
    const content = `Test content from OneDrive file ${fileId}`;
    const s = Readable.from([content]);
    return s;
  }
  
  if (!accessToken) {
    throw new Error('OneDrive access token nie jest dostępny');
  }
  
  const client = getClient(accessToken);
  // Microsoft Graph Client .getStream() returns a Response stream, need to convert to Node.js stream
  const response = await client.api(`/me/drive/items/${fileId}/content`).getStream();
  
  // Convert web stream to Node.js stream
  const { Readable } = require('stream');
  if (response.body && typeof response.body.pipe === 'function') {
    // Already a Node.js stream
    return response.body;
  } else if (response.body) {
    // Web ReadableStream - convert to Node.js stream
    return Readable.fromWeb(response.body);
  } else {
    // Fallback: response itself might be a stream
    return Readable.fromWeb(response);
  }
}

async function downloadFileToTemp(fileId, token) {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    const tempPath = path.join(__dirname, '../temp', `${fileId}.tmp`);
    fs.writeFileSync(tempPath, `Test file content for OneDrive ${fileId}`);
    return tempPath;
  }
  
  if (!accessToken) {
    throw new Error('OneDrive access token nie jest dostępny');
  }
  
  const client = getClient(accessToken);
  const response = await client.api(`/me/drive/items/${fileId}/content`).getStream();
  const tempPath = path.join(__dirname, '../temp', `${fileId}.tmp`);
  const writeStream = fs.createWriteStream(tempPath);
  
  // Convert web stream to Node.js stream if needed
  const { Readable } = require('stream');
  let stream;
  if (response.body && typeof response.body.pipe === 'function') {
    stream = response.body;
  } else if (response.body) {
    stream = Readable.fromWeb(response.body);
  } else {
    stream = Readable.fromWeb(response);
  }
  
  await new Promise((resolve, reject) => {
    stream.pipe(writeStream);
    stream.on('end', resolve);
    stream.on('error', reject);
    writeStream.on('error', reject);
  });
  return tempPath;
}

async function uploadFileFromPath(filePath, token, targetFolderId = 'root', fileName = null) {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    // Symulacja: zawsze sukces
    console.log(`Symulacja uploadu do OneDrive: ${filePath} -> folder ${targetFolderId}`);
    return 'mock_onedrive_id_' + Date.now();
  }
  
  if (!accessToken) {
    throw new Error('OneDrive access token nie jest dostępny');
  }
  
  const client = getClient(accessToken);
  const name = fileName || path.basename(filePath);
  const fileBuffer = fs.readFileSync(filePath);
  
  let uploadPath;
  if (targetFolderId === 'root' || !targetFolderId) {
    uploadPath = `/me/drive/root:/${name}:/content`;
  } else {
    uploadPath = `/me/drive/items/${targetFolderId}:/${name}:/content`;
  }
  
  const res = await client.api(uploadPath).put(fileBuffer);
  return res.id;
}

async function createFolder(folderName, token, parentFolderId = 'root') {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    console.log(`Symulacja utworzenia folderu OneDrive: ${folderName} w ${parentFolderId}`);
    return 'mock_folder_' + Date.now();
  }
  
  if (!accessToken) {
    throw new Error('OneDrive access token nie jest dostępny');
  }
  
  const client = getClient(accessToken);
  const apiPath = parentFolderId === 'root' 
    ? '/me/drive/root/children'
    : `/me/drive/items/${parentFolderId}/children`;
  
  const folderData = {
    name: folderName,
    folder: {},
    '@microsoft.graph.conflictBehavior': 'rename'
  };
  
  const res = await client.api(apiPath).post(folderData);
  return res.id;
}

async function deleteItem(itemId, token) {
  const accessToken = await getAccessToken(token);
  
  if (process.env.TEST_MODE === 'true') {
    console.log(`Symulacja usunięcia elementu OneDrive: ${itemId}`);
    return true;
  }
  
  if (!accessToken) {
    throw new Error('OneDrive access token nie jest dostępny');
  }
  
  const client = getClient(accessToken);
  await client.api(`/me/drive/items/${itemId}`).delete();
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
  getItemMetadata,
  createFolder,
  deleteItem
};
