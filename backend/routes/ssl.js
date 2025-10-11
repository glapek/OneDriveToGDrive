// SSL Setup Routes
const express = require('express');
const router = express.Router();
const sslSetup = require('../ssl-setup');

// Get SSL setup status
router.get('/status', (req, res) => {
	try {
		const status = sslSetup.getSetupStatus();
		res.json(status);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Generate certificate
router.post('/generate', (req, res) => {
	try {
		const result = sslSetup.generateCertificate();
		res.json(result);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

// Get certificate paths
router.get('/paths', (req, res) => {
	try {
		const paths = sslSetup.getCertificatePaths();
		res.json(paths);
	} catch (err) {
		res.status(500).json({ error: err.message });
	}
});

module.exports = router;
