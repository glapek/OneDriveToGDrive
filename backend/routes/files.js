// File routes
const express = require('express');
const router = express.Router();

const onedrive = require('../services/onedrive');
const gdrive = require('../services/gdrive');

// Listowanie plików OneDrive
// Listowanie plików OneDrive
router.get('/onedrive/list', async (req, res) => {
	const token = req.query.token;
	try {
		const files = await onedrive.listFiles(token);
		res.json(files);
	} catch (err) {
		console.error('onedrive list error', err);
		res.status(500).json([]);
	}
});

// Listowanie plików Google Drive
// Listowanie plików Google Drive
router.get('/gdrive/list', async (req, res) => {
	const token = req.query.token;
	try {
		const files = await gdrive.listFiles(token);
		res.json(files);
	} catch (err) {
		console.error('gdrive list error', err);
		res.status(500).json([]);
	}
});

const fs = require('fs');

// Transfer z OneDrive do Google Drive
router.post('/onedrive-to-gdrive', async (req, res) => {
	const { fileId, onedriveToken, gdriveToken, method } = req.body;
	let result = false;
	try {
		if (method === 'stream') {
			// Pobierz stream z OneDrive, wyślij do Google Drive
			const stream = await onedrive.getFileStream(fileId, onedriveToken);
			// Google Drive API nie obsługuje bezpośredniego uploadu streamu, więc zapis do temp
			const tempPath = `/tmp/${fileId}.tmp`;
			const writeStream = fs.createWriteStream(tempPath);
			await new Promise((resolve, reject) => {
				stream.pipe(writeStream);
				stream.on('end', resolve);
				stream.on('error', reject);
			});
			await gdrive.uploadFileFromPath(tempPath, gdriveToken);
			fs.unlinkSync(tempPath);
			result = true;
		} else {
			// Pobierz plik do temp, wyślij do Google Drive, usuń temp
			const tempPath = await onedrive.downloadFileToTemp(fileId, onedriveToken);
			await gdrive.uploadFileFromPath(tempPath, gdriveToken);
			fs.unlinkSync(tempPath);
			result = true;
		}
	} catch (e) {
		result = false;
	}
	res.json({ success: result });
});

// Transfer z Google Drive do OneDrive
router.post('/gdrive-to-onedrive', async (req, res) => {
	const { fileId, gdriveToken, onedriveToken, method } = req.body;
	let result = false;
	try {
		if (method === 'stream') {
			// Pobierz stream z Google Drive, wyślij do OneDrive
			const stream = await gdrive.getFileStream(fileId, gdriveToken);
			const tempPath = `/tmp/${fileId}.tmp`;
			const writeStream = fs.createWriteStream(tempPath);
			await new Promise((resolve, reject) => {
				stream.pipe(writeStream);
				stream.on('end', resolve);
				stream.on('error', reject);
			});
			await onedrive.uploadFileFromPath(tempPath, onedriveToken);
			fs.unlinkSync(tempPath);
			result = true;
		} else {
			// Pobierz plik do temp, wyślij do OneDrive, usuń temp
			const tempPath = await gdrive.downloadFileToTemp(fileId, gdriveToken);
			await onedrive.uploadFileFromPath(tempPath, onedriveToken);
			fs.unlinkSync(tempPath);
			result = true;
		}
	} catch (e) {
		result = false;
	}
	res.json({ success: result });
});

module.exports = router;
