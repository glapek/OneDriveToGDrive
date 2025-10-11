const express = require('express');
const router = express.Router();
const stats = require('../stats');

router.get('/', (req, res) => {
  res.json(stats.getStats());
});

router.post('/reset', (req, res) => {
  stats.reset();
  res.json({ success: true });
});

module.exports = router;
