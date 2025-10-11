import React from 'react';


import { useState } from 'react';

function FileList({ onSelectionChange, selectedFiles = [] }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [service, setService] = useState('onedrive');
  const [error, setError] = useState(null);

  const handleList = async () => {
    const token = prompt('Podaj token dostępu');
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/files/${service}/list?token=${token}`);
      if (!res.ok) throw new Error('Błąd pobierania listy');
      const data = await res.json();
      setFiles(data);
      if (onSelectionChange) onSelectionChange([]);
    } catch (err) {
      setError(err.message || String(err));
      setFiles([]);
      if (onSelectionChange) onSelectionChange([]);
    } finally {
      setLoading(false);
    }
  };

  const toggle = (file) => {
    const exists = selectedFiles.find(s => s.id === file.id);
    let next;
  if (exists) next = selectedFiles.filter(s => s.id !== file.id);
    else next = [...selectedFiles, file];
    if (onSelectionChange) onSelectionChange(next);
  };

  return (
    <div className="card">
      <div className="list-header">
        <h2>Lista plików</h2>
        <span className="badge">{service === 'onedrive' ? 'OneDrive' : 'Google Drive'}</span>
      </div>
      <div className="flex" style={{ flexWrap: 'wrap', gap: '8px' }}>
        <select value={service} onChange={e => setService(e.target.value)}>
          <option value="onedrive">OneDrive</option>
          <option value="gdrive">Google Drive</option>
        </select>
  <button onClick={handleList} disabled={loading}>{loading ? 'Ładowanie...' : 'Pobierz pliki'}</button>
  <span className="muted">Zaznaczono: <strong className="selected-count">{selectedFiles.length}</strong></span>
      </div>
      {error && <div className="card error" style={{ marginTop: '12px' }}>Błąd: {error}</div>}
      {loading ? (
        <div className="status-card" style={{ marginTop: '12px' }}>Ładuję listę plików...</div>
      ) : files.length === 0 ? (
        <div className="status-card" style={{ marginTop: '12px' }}>Brak plików. Kliknij „Pobierz pliki”.</div>
      ) : (
        <ul style={{ marginTop: '12px' }}>
          {files.map(f => (
            <li key={f.id}>
              <label>
                <input type="checkbox" checked={!!selectedFiles.find(s => s.id === f.id)} onChange={() => toggle(f)} /> {f.name} {f.folder ? <span className="muted">(folder)</span> : null}
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FileList;
