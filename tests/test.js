const fetch = require('node-fetch');
const { startTestServer, stopTestServer } = require('./support/testServer');

const BASE = process.env.TEST_BASE_URL;

async function testListOneDrive(baseUrl) {
  const res = await fetch(`${baseUrl}/files/onedrive/list?token=mock`);
  if (!res.ok) {
    throw new Error(`OneDrive list endpoint returned ${res.status}`);
  }
  const data = await res.json();
  console.log('OneDrive list:', data);
  const items = Array.isArray(data) ? data : data.items;
  return Array.isArray(items) && items.length > 0;
}

async function testListGDrive(baseUrl) {
  const res = await fetch(`${baseUrl}/files/gdrive/list?token=mock`);
  if (!res.ok) {
    throw new Error(`Google Drive list endpoint returned ${res.status}`);
  }
  const data = await res.json();
  console.log('GDrive list:', data);
  const items = Array.isArray(data) ? data : data.items;
  return Array.isArray(items) && items.length > 0;
}

async function testTransfer(baseUrl) {
  const body = { fileId: '1', onedriveToken: 'mock', gdriveToken: 'mock', method: 'local' };
  const res = await fetch(`${baseUrl}/files/onedrive-to-gdrive`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    throw new Error(`Transfer endpoint returned ${res.status}`);
  }
  const data = await res.json();
  console.log('Transfer onedrive->gdrive:', data);
  return data.success === true;
}

(async () => {
  let server;
  let baseUrl = BASE;
  try {
    if (!baseUrl) {
  server = await startTestServer({ port: 43101 });
      baseUrl = server.baseUrl;
      console.log(`Test server started at ${baseUrl}`);
    }

    console.log('Starting API tests');
    const a = await testListOneDrive(baseUrl);
    const b = await testListGDrive(baseUrl);
    const c = await testTransfer(baseUrl);
    const ok = a && b && c;
    console.log(`Tests ${ok ? 'PASSED' : 'FAILED'}`);
    process.exit(ok ? 0 : 2);
  } catch (error) {
    console.error('API test failure:', error.message);
    if (process.env.DEBUG_STACK === 'true') {
      console.error(error);
    }
    process.exit(1);
  } finally {
    if (server) {
      await stopTestServer(server);
    }
  }
})();
