// File routes
const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const router = express.Router();

const onedrive = require('../services/onedrive');
const gdrive = require('../services/gdrive');
const ws = require('../ws');
const stats = require('../stats');

const uploadDir = path.join(__dirname, '..', 'temp', 'uploads');
if (!fs.existsSync(uploadDir)) {
	fs.mkdirSync(uploadDir, { recursive: true });
}
const upload = multer({ dest: uploadDir });

function cleanupTemp(filePath) {
	if (!filePath) return;
	try {
		if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
	} catch (err) {
		console.warn('Nie udało się usunąć pliku tymczasowego:', err.message);
	}
}

function emitProgress(clientId, data) {
	if (!clientId) return;
	ws.sendProgress(clientId, data);
}

// Listowanie plików OneDrive z obsługą folderów
router.get('/onedrive/list', async (req, res) => {
	const token = req.query.token;
	const folderId = req.query.folderId || 'root';
	try {
		const files = await onedrive.listFiles(token, folderId);
		res.json({ items: files, folderId });
	} catch (err) {
		console.error('onedrive list error', err);
		res.status(500).json({ items: [], folderId });
	}
});

// Listowanie plików Google Drive z obsługą folderów
router.get('/gdrive/list', async (req, res) => {
	const token = req.query.token;
	const folderId = req.query.folderId || 'root';
	try {
		const files = await gdrive.listFiles(token, folderId);
		res.json({ items: files, folderId });
	} catch (err) {
		console.error('gdrive list error', err);
		res.status(500).json({ items: [], folderId });
	}
});

router.get('/onedrive/preview', async (req, res) => {
	const { fileId, token } = req.query;
	if (!fileId) return res.status(400).json({ error: 'Brak fileId' });
	try {
		const preview = await onedrive.getPreviewLink(fileId, token);
		res.json(preview);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

router.get('/gdrive/preview', async (req, res) => {
	const { fileId, token } = req.query;
	if (!fileId) return res.status(400).json({ error: 'Brak fileId' });
	try {
		const preview = await gdrive.getPreviewLink(fileId, token);
		res.json(preview);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// List folders only (for target folder selection)
router.get('/onedrive/folders', async (req, res) => {
	const token = req.query.token;
	const folderId = req.query.folderId || 'root';
	try {
		const items = await onedrive.listFiles(token, folderId);
		const folders = items.filter(item => item.folder);
		res.json({ items: folders, folderId });
	} catch (err) {
		console.error('onedrive folders error', err);
		res.status(500).json({ items: [], folderId });
	}
});

router.get('/gdrive/folders', async (req, res) => {
	const token = req.query.token;
	const folderId = req.query.folderId || 'root';
	try {
		const items = await gdrive.listFiles(token, folderId);
		const folders = items.filter(item => item.folder);
		res.json({ items: folders, folderId });
	} catch (err) {
		console.error('gdrive folders error', err);
		res.status(500).json({ items: [], folderId });
	}
});

// Create folder endpoints
router.post('/onedrive/create-folder', async (req, res) => {
	const { folderName, parentFolderId, token } = req.body;
	try {
		if (!folderName || !token) {
			return res.status(400).json({ error: 'folderName i token są wymagane' });
		}
		const folderId = await onedrive.createFolder(folderName, token, parentFolderId || 'root');
		res.json({ success: true, folderId });
	} catch (err) {
		console.error('OneDrive create folder error:', err);
		res.status(500).json({ error: err.message });
	}
});

router.post('/gdrive/create-folder', async (req, res) => {
	const { folderName, parentFolderId, token } = req.body;
	try {
		if (!folderName || !token) {
			return res.status(400).json({ error: 'folderName i token są wymagane' });
		}
		const folderId = await gdrive.createFolder(folderName, token, parentFolderId || 'root');
		res.json({ success: true, folderId });
	} catch (err) {
		console.error('Google Drive create folder error:', err);
		res.status(500).json({ error: err.message });
	}
});

async function handleTransfer({
	downloadStreamFn,
	downloadTempFn,
	uploadFn,
	createFolderFn,
	listFilesFn,
	deleteItemFn,
	source,
	target,
	req,
	res
}) {
	const { 
		fileId, 
		fileName, 
		size, 
		method, 
		sourceToken, 
		targetToken, 
		clientId,
		isFolder,
		targetFolderId,
		addTimestamp,
		removeAfterTransfer
	} = req.body;
	
	const direction = `${source}-to-${target}`;
	const start = Date.now();
	let success = false;
	let errorMessage = null;
	
	// Helper: add timestamp to filename
	const getTimestampedName = (name) => {
		if (!addTimestamp) return name;
		const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
		const ext = path.extname(name);
		const base = path.basename(name, ext);
		return `${base}_${timestamp}${ext}`;
	};
	
	// Recursive folder transfer
	async function transferFolder(folderId, folderName, targetParentId) {
		emitProgress(clientId, { 
			fileId: folderId, 
			fileName: folderName, 
			direction, 
			stage: 'folder-start', 
			progress: 10 
		});
		
		// Create folder in target
		const newFolderName = getTimestampedName(folderName);
		const newFolderId = await createFolderFn(newFolderName, targetToken, targetParentId);
		
		emitProgress(clientId, { 
			fileId: folderId, 
			fileName: folderName, 
			direction, 
			stage: 'folder-created', 
			progress: 30 
		});
		
		// List contents of source folder
		const items = await listFilesFn(sourceToken, folderId);
		
		// Transfer each item
		for (let i = 0; i < items.length; i++) {
			const item = items[i];
			const itemProgress = 30 + (i / items.length) * 60;
			
			if (item.folder) {
				// Recursive folder transfer
				await transferFolder(item.id, item.name, newFolderId);
			} else {
				// File transfer
				await transferFile(item.id, item.name, item.size || 0, newFolderId);
			}
			
			emitProgress(clientId, { 
				fileId: folderId, 
				fileName: folderName, 
				direction, 
				stage: 'folder-progress', 
				progress: itemProgress 
			});
		}
		
		emitProgress(clientId, { 
			fileId: folderId, 
			fileName: folderName, 
			direction, 
			stage: 'folder-done', 
			progress: 100 
		});
		
		// Delete source folder if requested
		if (removeAfterTransfer && deleteItemFn) {
			await deleteItemFn(folderId, sourceToken);
			emitProgress(clientId, { 
				fileId: folderId, 
				fileName: folderName, 
				direction, 
				stage: 'source-deleted', 
				progress: 100 
			});
		}
	}
	
	// File transfer
	async function transferFile(fId, fName, fSize, targetParentId) {
		let tempPath = null;
		const startTime = Date.now();
		let bytesTransferred = 0;
		let lastProgressTime = startTime;
		let lastBytesTransferred = 0;
		
		try {
			emitProgress(clientId, { 
				fileId: fId, 
				fileName: fName, 
				direction, 
				stage: 'start', 
				progress: 5,
				size: fSize,
				transferred: 0,
				speed: 0
			});
			
			const finalName = getTimestampedName(fName);
			
			if (method === 'stream') {
				const stream = await downloadStreamFn(fId, sourceToken);
				tempPath = path.join(uploadDir, `${fId}-${Date.now()}.tmp`);
				const writeStream = fs.createWriteStream(tempPath);
				
				// Track progress
				stream.on('data', (chunk) => {
					bytesTransferred += chunk.length;
					const now = Date.now();
					const elapsed = (now - lastProgressTime) / 1000; // seconds
					
					// Emit progress every 500ms
					if (elapsed >= 0.5) {
						const bytesSinceLast = bytesTransferred - lastBytesTransferred;
						const currentSpeed = bytesSinceLast / elapsed; // bytes/sec
						const avgSpeed = bytesTransferred / ((now - startTime) / 1000);
						const progressPercent = fSize > 0 ? Math.min(95, (bytesTransferred / fSize) * 100) : 50;
						
						emitProgress(clientId, { 
							fileId: fId, 
							fileName: fName, 
							direction, 
							stage: 'downloading', 
							progress: progressPercent,
							size: fSize,
							transferred: bytesTransferred,
							speed: currentSpeed,
							avgSpeed: avgSpeed,
							eta: currentSpeed > 0 ? (fSize - bytesTransferred) / currentSpeed : 0
						});
						
						lastProgressTime = now;
						lastBytesTransferred = bytesTransferred;
					}
				});
				
				await new Promise((resolve, reject) => {
					stream.pipe(writeStream);
					stream.on('end', resolve);
					stream.on('error', reject);
					writeStream.on('error', reject);
				});
				
				emitProgress(clientId, { 
					fileId: fId, 
					fileName: fName, 
					direction, 
					stage: 'downloaded', 
					progress: 95,
					size: fSize,
					transferred: bytesTransferred,
					speed: 0
				});
				
				await uploadFn(tempPath, targetToken, targetParentId, finalName);
				emitProgress(clientId, { fileId: fId, fileName: fName, direction, stage: 'uploaded', progress: 99 });
			} else {
				emitProgress(clientId, { fileId: fId, fileName: fName, direction, stage: 'download', progress: 25, size: fSize });
				tempPath = await downloadTempFn(fId, sourceToken);
				emitProgress(clientId, { fileId: fId, fileName: fName, direction, stage: 'downloaded', progress: 50, size: fSize });
				await uploadFn(tempPath, targetToken, targetParentId, finalName);
				emitProgress(clientId, { fileId: fId, fileName: fName, direction, stage: 'uploaded', progress: 90, size: fSize });
			}
			
			const totalTime = (Date.now() - startTime) / 1000;
			const finalSpeed = fSize / totalTime;
			
			emitProgress(clientId, { 
				fileId: fId, 
				fileName: fName, 
				direction, 
				stage: 'done', 
				progress: 100,
				size: fSize,
				transferred: fSize,
				speed: 0,
				avgSpeed: finalSpeed,
				duration: totalTime
			});
			
			// Delete source file if requested
			if (removeAfterTransfer && deleteItemFn) {
				await deleteItemFn(fId, sourceToken);
				emitProgress(clientId, { 
					fileId: fId, 
					fileName: fName, 
					direction, 
					stage: 'source-deleted', 
					progress: 100 
				});
			}
			
			stats.recordTransfer({ id: fId, name: fName || fId, size: fSize, success: true, elapsedMs: Date.now() - start, direction });
		} catch (err) {
			console.error(`Błąd transferu pliku ${fName}:`, err.message);
			emitProgress(clientId, { fileId: fId, fileName: fName, direction, stage: 'error', progress: 0, error: err.message });
			stats.recordTransfer({ id: fId, name: fName || fId, size: fSize, success: false, elapsedMs: Date.now() - start, direction });
			throw err;
		} finally {
			cleanupTemp(tempPath);
		}
	}
	
	try {
		console.log(`Transfer ${direction}: fileId=${fileId}, fileName=${fileName}, method=${method}, isFolder=${isFolder}`);
		
		if (isFolder) {
			await transferFolder(fileId, fileName, targetFolderId);
			success = true;
		} else {
			await transferFile(fileId, fileName, size, targetFolderId);
			success = true;
		}
	} catch (err) {
		errorMessage = err.message;
		console.error(`Błąd transferu ${direction}:`, err.message);
		if (process.env.DEBUG_STACK === 'true') {
			console.error(err.stack);
		}
	}

	const elapsed = Date.now() - start;
	res.json({ success, error: errorMessage, elapsedMs: elapsed });
}

router.post('/onedrive-to-gdrive', async (req, res) => {
	await handleTransfer({
		downloadStreamFn: (fileId, token) => onedrive.getFileStream(fileId, token),
		downloadTempFn: (fileId, token) => onedrive.downloadFileToTemp(fileId, token),
		uploadFn: (tempPath, token, targetFolderId, fileName) => gdrive.uploadFileFromPath(tempPath, token, targetFolderId, fileName),
		createFolderFn: (name, token, parentId) => gdrive.createFolder(name, token, parentId),
		listFilesFn: (token, folderId) => onedrive.listFiles(token, folderId),
		deleteItemFn: (itemId, token) => onedrive.deleteItem(itemId, token),
		source: 'onedrive',
		target: 'gdrive',
		req,
		res
	});
});

router.post('/gdrive-to-onedrive', async (req, res) => {
	await handleTransfer({
		downloadStreamFn: (fileId, token) => gdrive.getFileStream(fileId, token),
		downloadTempFn: (fileId, token) => gdrive.downloadFileToTemp(fileId, token),
		uploadFn: (tempPath, token, targetFolderId, fileName) => onedrive.uploadFileFromPath(tempPath, token, targetFolderId, fileName),
		createFolderFn: (name, token, parentId) => onedrive.createFolder(name, token, parentId),
		listFilesFn: (token, folderId) => gdrive.listFiles(token, folderId),
		deleteItemFn: (itemId, token) => gdrive.deleteItem(itemId, token),
		source: 'gdrive',
		target: 'onedrive',
		req,
		res
	});
});

router.post('/upload', upload.single('file'), async (req, res) => {
	if (!req.file) {
		return res.status(400).json({ error: 'Brak pliku' });
	}
	const { target, token, clientId } = req.body;
	const filePath = req.file.path;
	const fileName = req.file.originalname;
	try {
		if (target === 'onedrive') {
			emitProgress(clientId, { fileId: fileName, fileName, direction: 'local-to-onedrive', stage: 'upload', progress: 30 });
			await onedrive.uploadFileFromPath(filePath, token);
		} else if (target === 'gdrive') {
			emitProgress(clientId, { fileId: fileName, fileName, direction: 'local-to-gdrive', stage: 'upload', progress: 30 });
			await gdrive.uploadFileFromPath(filePath, token);
		} else {
			return res.status(400).json({ error: 'Nieznany target' });
		}
		emitProgress(clientId, { fileId: fileName, fileName, direction: `local-to-${target}`, stage: 'uploaded', progress: 100 });
		stats.recordTransfer({ id: fileName, name: fileName, size: req.file.size, success: true, elapsedMs: 0, direction: `local-to-${target}` });
		res.json({ success: true });
	} catch (err) {
		console.error('Upload error:', err.message);
		emitProgress(clientId, { fileId: fileName, fileName, direction: `local-to-${target}`, stage: 'error', progress: 0, error: err.message });
		res.status(500).json({ error: err.message });
	} finally {
		cleanupTemp(filePath);
	}
});

module.exports = router;
