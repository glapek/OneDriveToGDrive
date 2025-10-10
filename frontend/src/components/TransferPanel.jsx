import React from 'react';
import { useState } from 'react';

function TransferPanel({ selectedFiles = [] }) {
  const [method, setMethod] = useState('stream');
  const [direction, setDirection] = useState('onedrive-to-gdrive');

  const handleTransfer = async () => {
    if (!selectedFiles || selectedFiles.length === 0) return alert('Brak zaznaczonych plików');
    const onedriveToken = prompt('Podaj token OneDrive');
    const gdriveToken = prompt('Podaj token Google Drive');
    let successes = 0;
    for (const f of selectedFiles) {
      const body = { fileId: f.id, method };
      if (direction === 'onedrive-to-gdrive') {
        body.onedriveToken = onedriveToken;
        body.gdriveToken = gdriveToken;
      } else {
        body.gdriveToken = gdriveToken;
        body.onedriveToken = onedriveToken;
      }
      const res = await fetch(`/files/${direction}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (data.success) successes++;
    }
    alert(`Transfer zakończony: ${successes}/${selectedFiles.length} plików`);
  };

  return (
    <div>
      <h2>Transfer plików</h2>
      <select value={direction} onChange={e => setDirection(e.target.value)}>
        <option value="onedrive-to-gdrive">OneDrive → Google Drive</option>
        <option value="gdrive-to-onedrive">Google Drive → OneDrive</option>
      </select>
      <select value={method} onChange={e => setMethod(e.target.value)}>
        <option value="stream">Stream</option>
        <option value="local">Lokalny (temp)</option>
      </select>
      <button onClick={handleTransfer}>Transferuj zaznaczone</button>
    </div>
  );
}

export default TransferPanel;
