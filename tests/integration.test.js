const fetch = require('node-fetch');
const { startTestServer, stopTestServer } = require('./support/testServer');

const PRESET_BASE = process.env.TEST_BASE_URL;

async function run(baseUrl) {
  console.log('Integration test: config save/load/delete + tokens');
  const cfg = { onedrive: { clientId: 'od-client' }, gdrive: { clientId: 'gd-client' } };

  let res = await fetch(`${baseUrl}/auth/config`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passphrase: 'pass', data: cfg })
  });
  console.log('save config status', res.status);
  let j = await res.json();
  console.log(j);

  res = await fetch(`${baseUrl}/auth/config/load`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passphrase: 'pass' })
  });
  j = await res.json();
  console.log('load', j);

  res = await fetch(`${baseUrl}/auth/tokens`);
  j = await res.json();
  console.log('tokens', j);

  res = await fetch(`${baseUrl}/auth/onedrive/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: 't1' })
  });
  console.log('save onedrive token', await res.json());

  res = await fetch(`${baseUrl}/auth/gdrive/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: 't2' })
  });
  console.log('save gdrive token', await res.json());

  res = await fetch(`${baseUrl}/auth/tokens`);
  console.log('tokens now', await res.json());

  res = await fetch(`${baseUrl}/auth/config/delete`, { method: 'POST' });
  console.log('delete config', await res.json());

  res = await fetch(`${baseUrl}/auth/tokens/clear`, { method: 'POST' });
  console.log('clear tokens', await res.json());
  console.log('Integration test finished');
}

(async () => {
  let server;
  let baseUrl = PRESET_BASE;
  try {
    if (!baseUrl) {
  server = await startTestServer({ port: 43102 });
      baseUrl = server.baseUrl;
      console.log(`Test server started at ${baseUrl}`);
    }
    await run(baseUrl);
    process.exit(0);
  } catch (error) {
    console.error('Integration test failure:', error.message);
    if (process.env.DEBUG_STACK === 'true') {
      console.error(error);
    }
    process.exit(2);
  } finally {
    if (server) {
      await stopTestServer(server);
    }
  }
})();
