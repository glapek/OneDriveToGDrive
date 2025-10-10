const fetch = require('node-fetch');

const BASE = 'http://localhost:3001';

async function testListOneDrive() {
  const res = await fetch(`${BASE}/files/onedrive/list?token=mock`);
  const data = await res.json();
  console.log('OneDrive list:', data);
  return Array.isArray(data) && data.length > 0;
}

async function testListGDrive() {
  const res = await fetch(`${BASE}/files/gdrive/list?token=mock`);
  const data = await res.json();
  console.log('GDrive list:', data);
  return Array.isArray(data) && data.length > 0;
}

async function testTransfer() {
  // Use mocked IDs from simulation
  const body = { fileId: '1', onedriveToken: 'mock', gdriveToken: 'mock', method: 'local' };
  const res = await fetch(`${BASE}/files/onedrive-to-gdrive`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const data = await res.json();
  console.log('Transfer onedrive->gdrive:', data);
  return data.success === true;
}

(async () => {
  console.log('Starting API tests (assumes TEST_MODE=true server running)');
  const a = await testListOneDrive();
  const b = await testListGDrive();
  const c = await testTransfer();
  const ok = a && b && c;
  console.log(`Tests ${ok ? 'PASSED' : 'FAILED'}`);
  process.exit(ok ? 0 : 2);
})();
