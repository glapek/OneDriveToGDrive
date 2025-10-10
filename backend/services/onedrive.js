// OneDrive service
const { Client } = require('@microsoft/microsoft-graph-client');
require('isomorphic-fetch');
const fs = require('fs');
const path = require('path');

const configModule = require('../config');
const REDIRECT_URI = 'http://localhost:3001/auth/onedrive/callback';
const SCOPES = 'Files.ReadWrite offline_access';

function getOAuthUrl() {
  const cfg = configModule.getCurrentConfig();
  const CLIENT_ID = cfg && cfg.onedrive && cfg.onedrive.clientId ? cfg.onedrive.clientId : process.env.ONEDRIVE_CLIENT_ID || '';
  if (!CLIENT_ID && process.env.TEST_MODE !== 'true') console.warn('OneDrive CLIENT_ID not configured. Use ConfigPanel to set it.');
  return `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${CLIENT_ID}&response_type=code&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=${encodeURIComponent(SCOPES)}`;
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

async function listFiles(token) {
  if (process.env.TEST_MODE === 'true') {
    // Symulacja: zwróć przykładowe pliki
    return [
      { id: '1', name: 'test1.txt', folder: false },
      { id: '2', name: 'folder1', folder: true },
      { id: '3', name: 'test2.pdf', folder: false }
    ];
  }
  try {
    const client = getClient(token);
    const res = await client.api('/me/drive/root/children').get();
    return res.value.map(f => ({ id: f.id, name: f.name, folder: !!f.folder }));
  } catch (e) {
    return [];
  }
}async function getFileStream(fileId, token) {
  if (process.env.TEST_MODE === 'true') {
    const { Readable } = require('stream');
    const content = `Test content from OneDrive file ${fileId}`;
    const s = Readable.from([content]);
    return s;
  }
  const client = getClient(token);
  const stream = await client.api(`/me/drive/items/${fileId}/content`).getStream();
  return stream;
}

async function downloadFileToTemp(fileId, token) {
  if (process.env.TEST_MODE === 'true') {
    const tempPath = path.join(__dirname, '../temp', `${fileId}.tmp`);
    fs.writeFileSync(tempPath, `Test file content for OneDrive ${fileId}`);
    return tempPath;
  }
  const client = getClient(token);
  const stream = await client.api(`/me/drive/items/${fileId}/content`).getStream();
  const tempPath = path.join(__dirname, '../temp', `${fileId}.tmp`);
  const writeStream = fs.createWriteStream(tempPath);
  await new Promise((resolve, reject) => {
    stream.pipe(writeStream);
    stream.on('end', resolve);
    stream.on('error', reject);
  });
  return tempPath;
}

async function uploadFileFromPath(filePath, token) {
  if (process.env.TEST_MODE === 'true') {
    // Symulacja: zawsze sukces
    console.log(`Symulacja uploadu do OneDrive: ${filePath}`);
    return 'mock_onedrive_id_' + Date.now();
  }
  const client = getClient(token);
  const fileName = path.basename(filePath);
  const fileBuffer = fs.readFileSync(filePath);
  const res = await client.api(`/me/drive/root:/${fileName}:/content`).put(fileBuffer);
  return res.id;
}module.exports = { getOAuthUrl, loginWithToken, listFiles, getFileStream, downloadFileToTemp, uploadFileFromPath };
