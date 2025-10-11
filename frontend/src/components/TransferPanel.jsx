import React from 'react';
import { useState } from 'react';

function TransferPanel({ selectedFiles = [] }) {
  const [method, setMethod] = useState('stream');
  const [direction, setDirection] = useState('onedrive-to-gdrive');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });

  const handleTransfer = async () => {
    if (!selectedFiles || selectedFiles.length === 0) return alert('Brak zaznaczonych plików');
    const onedriveToken = prompt('Podaj token OneDrive', 'test');
    const gdriveToken = prompt('Podaj token Google Drive', 'test');
    let successes = 0;
    setRunning(true);
    setProgress({ done: 0, total: selectedFiles.length });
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
      setProgress(p => ({ ...p, done: p.done + 1 }));
    }
    setRunning(false);
    alert(`Transfer zakończony: ${successes}/${selectedFiles.length} plików`);
  };

  return (
    <div className="card">
      <h2>Transfer plików</h2>
      <div className="flex" style={{ gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <select value={direction} onChange={e => setDirection(e.target.value)}>
          <option value="onedrive-to-gdrive">OneDrive → Google Drive</option>
          <option value="gdrive-to-onedrive">Google Drive → OneDrive</option>
        </select>
        <select value={method} onChange={e => setMethod(e.target.value)}>
          <option value="stream">Stream</option>
          <option value="local">Lokalny (temp)</option>
        </select>
        <button onClick={handleTransfer} disabled={running}>{running ? 'Trwa transfer...' : 'Transferuj zaznaczone'}</button>
      </div>
      {progress.total > 0 && (
        <div className="status-card"><strong>Postęp:</strong> {progress.done}/{progress.total}</div>
      )}
    </div>
  );
}

export default TransferPanel;

import PropTypes from 'prop-types';
TransferPanel.propTypes = {
  selectedFiles: PropTypes.array,
};
