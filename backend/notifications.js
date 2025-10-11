const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const webPush = require('web-push');
const { getCurrentConfig } = require('./config');

const SUBSCRIPTIONS_PATH = path.join(__dirname, '.subscriptions.json');

// Lazy cache to avoid re-creating transport on every call
let cachedTransporter = null;
let cachedTransportKey = null;

function readSubscriptions() {
  try {
    if (!fs.existsSync(SUBSCRIPTIONS_PATH)) {
      return [];
    }
    const raw = fs.readFileSync(SUBSCRIPTIONS_PATH, 'utf8');
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Nie udało się wczytać subskrypcji push:', err.message);
    return [];
  }
}

function writeSubscriptions(subscriptions) {
  try {
    fs.writeFileSync(SUBSCRIPTIONS_PATH, JSON.stringify(subscriptions, null, 2), 'utf8');
  } catch (err) {
    console.error('Nie udało się zapisać subskrypcji push:', err.message);
  }
}

function normalizeSubscription(subscription) {
  if (!subscription || !subscription.endpoint) return null;
  return subscription;
}

function saveSubscription(subscription) {
  const normalized = normalizeSubscription(subscription);
  if (!normalized) return false;
  const subscriptions = readSubscriptions();
  const exists = subscriptions.some((item) => item.endpoint === normalized.endpoint);
  if (!exists) {
    subscriptions.push(normalized);
    writeSubscriptions(subscriptions);
  }
  return true;
}

function removeSubscription(endpoint) {
  const subscriptions = readSubscriptions();
  const filtered = subscriptions.filter((item) => item.endpoint !== endpoint);
  if (filtered.length !== subscriptions.length) {
    writeSubscriptions(filtered);
  }
}

function getEmailConfig() {
  const cfg = getCurrentConfig();
  if (!cfg || !cfg.notifications || !cfg.notifications.email || !cfg.notifications.email.enabled) {
    return null;
  }
  return cfg.notifications.email;
}

function getPushConfig() {
  const cfg = getCurrentConfig();
  if (!cfg || !cfg.notifications || !cfg.notifications.push || !cfg.notifications.push.enabled) {
    return null;
  }
  return cfg.notifications.push;
}

function buildTransporter(config) {
  if (!config) return null;
  const transportKey = [config.host, config.port, config.secure, config.user].join('|');
  if (cachedTransporter && cachedTransportKey === transportKey) {
    return cachedTransporter;
  }
  cachedTransportKey = transportKey;
  cachedTransporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: !!config.secure,
    auth: config.user && config.pass ? { user: config.user, pass: config.pass } : undefined
  });
  return cachedTransporter;
}

async function sendEmailNotification({ subject, text, html }) {
  const emailConfig = getEmailConfig();
  if (!emailConfig) return false;
  try {
    const transporter = buildTransporter(emailConfig);
    await transporter.sendMail({
      from: emailConfig.from,
      to: emailConfig.to,
      subject,
      text,
      html
    });
    return true;
  } catch (err) {
    console.error('Nie udało się wysłać e-maila:', err.message);
    return false;
  }
}

function configureWebPush() {
  const pushConfig = getPushConfig();
  if (!pushConfig) return false;
  try {
    webPush.setVapidDetails(pushConfig.subject || 'mailto:admin@example.com', pushConfig.publicKey, pushConfig.privateKey);
    return true;
  } catch (err) {
    console.error('Błąd konfiguracji Web Push:', err.message);
    return false;
  }
}

async function sendPushNotification(payload) {
  const pushConfig = getPushConfig();
  if (!pushConfig) return false;
  if (!configureWebPush()) return false;
  const subscriptions = readSubscriptions();
  if (!subscriptions.length) {
    return false;
  }
  const message = JSON.stringify(payload);
  const sendPromises = subscriptions.map(async (subscription) => {
    try {
      await webPush.sendNotification(subscription, message);
    } catch (err) {
      console.warn('Subskrypcja push nieaktywna, usuwam:', err.message);
      removeSubscription(subscription.endpoint);
    }
  });
  await Promise.all(sendPromises);
  return true;
}

function formatSummaryPlain(summary) {
  const lines = ['Raport transferu plików:'];
  summary.items.forEach((item) => {
    lines.push(`• ${item.name}: ${item.status}${item.error ? ` (${item.error})` : ''}`);
  });
  lines.push(`Łączny czas: ${summary.elapsedMs} ms`);
  return lines.join('\n');
}

function formatSummaryHtml(summary) {
  const rows = summary.items
    .map((item) => `<li>${item.name}: <strong>${item.status}</strong>${item.error ? ` — ${item.error}` : ''}</li>`)
    .join('');
  return `
    <h2>Raport transferu plików</h2>
    <ul>${rows}</ul>
    <p><strong>Łączny czas:</strong> ${summary.elapsedMs} ms</p>
  `;
}

async function dispatchTransferSummary(summary) {
  const subject = summary.success
    ? `Transfer zakończony — ${summary.items.filter((item) => item.status === 'success').length} sukcesów`
    : 'Transfer zakończony z błędami';
  const text = formatSummaryPlain(summary);
  const html = formatSummaryHtml(summary);
  await sendEmailNotification({ subject, text, html });
  await sendPushNotification({ type: 'transfer-summary', summary });
}

module.exports = {
  saveSubscription,
  removeSubscription,
  dispatchTransferSummary,
  sendPushNotification,
  sendEmailNotification,
  getPushConfig,
  getEmailConfig,
  readSubscriptions,
  SUBSCRIPTIONS_PATH
};
