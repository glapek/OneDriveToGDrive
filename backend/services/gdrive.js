// Google Drive service
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const configModule = require('../config');
const REDIRECT_URI = 'http://localhost:3001/auth/gdrive/callback';
const SCOPES = ['https://www.googleapis.com/auth/drive'];

function getOAuthUrl() {
  const cfg = configModule.getCurrentConfig();
  const CLIENT_ID = cfg && cfg.gdrive && cfg.gdrive.clientId ? cfg.gdrive.clientId : process.env.GDRIVE_CLIENT_ID || '';
  if (!CLIENT_ID && process.env.TEST_MODE !== 'true') console.warn('Google Drive CLIENT_ID not configured. Use ConfigPanel to set it.');
  const oauth2Client = new google.auth.OAuth2(CLIENT_ID, '', REDIRECT_URI);
  return oauth2Client.generateAuthUrl({ access_type: 'offline', scope: SCOPES });
}

function loginWithToken(token) {
	// Tu można zapisać token do sesji/użytkownika
	return !!token;
}

function getClient(token) {
	const oauth2Client = new google.auth.OAuth2(CLIENT_ID, '', REDIRECT_URI);
	oauth2Client.setCredentials({ access_token: token });
	return google.drive({ version: 'v3', auth: oauth2Client });
}

async function listFiles(token) {
  if (process.env.TEST_MODE === 'true') {
    // Symulacja: zwróć przykładowe pliki
    return [
      { id: 'g1', name: 'gdrive1.docx', folder: false },
      { id: 'g2', name: 'gfolder1', folder: true },
      { id: 'g3', name: 'gdrive2.jpg', folder: false }
    ];
  }
  try {
    const drive = getClient(token);
    const res = await drive.files.list({ pageSize: 20, fields: 'files(id, name, mimeType)' });
    return res.data.files.map(f => ({ id: f.id, name: f.name, folder: f.mimeType === 'application/vnd.google-apps.folder' }));
  } catch (e) {
    return [];
  }
}async function getFileStream(fileId, token) {
  if (process.env.TEST_MODE === 'true') {
    const { Readable } = require('stream');
    const content = `Test content from GDrive file ${fileId}`;
    return Readable.from([content]);
  }
  const drive = getClient(token);
  const res = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'stream' });
  return res.data;
}

async function downloadFileToTemp(fileId, token) {
  if (process.env.TEST_MODE === 'true') {
    const tempPath = path.join(__dirname, '../temp', `${fileId}.tmp`);
    fs.writeFileSync(tempPath, `Test file content for GDrive ${fileId}`);
    return tempPath;
  }
  const drive = getClient(token);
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

async function uploadFileFromPath(filePath, token) {
  if (process.env.TEST_MODE === 'true') {
    // Symulacja: zawsze sukces
    console.log(`Symulacja uploadu do Google Drive: ${filePath}`);
    return 'mock_gdrive_id_' + Date.now();
  }
  const drive = getClient(token);
  const fileName = path.basename(filePath);
  const fileMetadata = { name: fileName };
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
}module.exports = { getOAuthUrl, loginWithToken, listFiles, getFileStream, downloadFileToTemp, uploadFileFromPath };
