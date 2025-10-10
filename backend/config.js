const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ALGO = 'aes-256-gcm';
const CONFIG_PATH = path.join(__dirname, '.config.enc');

function deriveKey(passphrase) {
  // simple key derivation (scrypt)
  return crypto.scryptSync(passphrase, 'onedrive-gdrive-salt', 32);
}

function saveConfig(obj, passphrase) {
  const key = deriveKey(passphrase);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const text = JSON.stringify(obj);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  const payload = Buffer.concat([iv, tag, encrypted]);
  fs.writeFileSync(CONFIG_PATH, payload);
}

function loadConfig(passphrase) {
  if (!fs.existsSync(CONFIG_PATH)) return null;
  const payload = fs.readFileSync(CONFIG_PATH);
  const iv = payload.slice(0, 12);
  const tag = payload.slice(12, 28);
  const encrypted = payload.slice(28);
  const key = deriveKey(passphrase);
  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return JSON.parse(decrypted.toString('utf8'));
}

module.exports = { saveConfig, loadConfig, CONFIG_PATH };
// In-memory current config (decrypted)
let currentConfig = null;

function setCurrentConfig(obj) {
  currentConfig = obj;
}

function getCurrentConfig() {
  return currentConfig;
}

module.exports = { saveConfig, loadConfig, CONFIG_PATH, setCurrentConfig, getCurrentConfig };
