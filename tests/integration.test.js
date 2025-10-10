const fetch = require('node-fetch');
const BASE = 'http://localhost:3001';

async function run() {
  console.log('Integration test: config save/load/delete + tokens');
  // Save config
  const cfg = { onedrive: { clientId: 'od-client' }, gdrive: { clientId: 'gd-client' } };
  let res = await fetch(`${BASE}/auth/config`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ passphrase: 'pass', data: cfg }) });
  console.log('save config status', res.status);
  let j = await res.json();
  console.log(j);
  // Load
  res = await fetch(`${BASE}/auth/config/load`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ passphrase: 'pass' }) });
  j = await res.json();
  console.log('load', j);
  // tokens empty
  res = await fetch(`${BASE}/auth/tokens`);
  j = await res.json();
  console.log('tokens', j);
  // save tokens
  res = await fetch(`${BASE}/auth/onedrive/token`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: 't1' }) });
  console.log('save onedrive token', (await res.json()));
  res = await fetch(`${BASE}/auth/gdrive/token`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: 't2' }) });
  console.log('save gdrive token', (await res.json()));
  res = await fetch(`${BASE}/auth/tokens`);
  console.log('tokens now', await res.json());
  // delete config
  res = await fetch(`${BASE}/auth/config/delete`, { method: 'POST' });
  console.log('delete config', await res.json());
  // clear tokens
  res = await fetch(`${BASE}/auth/tokens/clear`, { method: 'POST' });
  console.log('clear tokens', await res.json());
  console.log('Integration test finished');
}

run().catch(e => { console.error(e); process.exit(2); });
