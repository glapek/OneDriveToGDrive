const express = require('express');
const router = express.Router();
const notifications = require('../notifications');

router.get('/push/public-key', (req, res) => {
  const pushConfig = notifications.getPushConfig();
  if (!pushConfig || !pushConfig.publicKey) {
    return res.status(404).json({ error: 'Push notifications are not configured' });
  }
  res.json({ publicKey: pushConfig.publicKey, subject: pushConfig.subject || null });
});

router.post('/push/subscribe', (req, res) => {
  const { subscription } = req.body;
  if (!subscription) {
    return res.status(400).json({ error: 'Brak obiektu subscription' });
  }
  const saved = notifications.saveSubscription(subscription);
  res.json({ success: saved });
});

router.post('/push/unsubscribe', (req, res) => {
  const { endpoint } = req.body;
  if (!endpoint) {
    return res.status(400).json({ error: 'Wymagany endpoint' });
  }
  notifications.removeSubscription(endpoint);
  res.json({ success: true });
});

router.post('/report', async (req, res) => {
  const { summary } = req.body;
  if (!summary || !Array.isArray(summary.items)) {
    return res.status(400).json({ error: 'Invalid summary payload' });
  }
  try {
    await notifications.dispatchTransferSummary(summary);
    res.json({ success: true });
  } catch (err) {
    console.error('Błąd wysyłania raportu powiadomień:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post('/email/test', async (req, res) => {
  const emailConfig = notifications.getEmailConfig();
  if (!emailConfig) {
    return res.status(400).json({ error: 'Email notifications not configured' });
  }
  try {
    await notifications.sendEmailNotification({
      subject: 'Test powiadomień e-mail',
      text: 'To jest testowe powiadomienie z OneDrive↔GoogleDrive Bridge.',
      html: '<p>To jest <strong>testowe</strong> powiadomienie z OneDrive↔GoogleDrive Bridge.</p>'
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
