import React from 'react';


import { useState } from 'react';

function FileList({ onSelectionChange, selectedFiles = [] }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [service, setService] = useState('onedrive');
  const [error, setError] = useState(null);
  const [filterText, setFilterText] = useState('');

  const handleList = async () => {
  const token = prompt('Podaj token dostępu', 'test');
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
  
  const handleSelectAll = () => {
    const filtered = getFilteredFiles();
    if (onSelectionChange) onSelectionChange(filtered);
  };
  
  const handleDeselectAll = () => {
    if (onSelectionChange) onSelectionChange([]);
  };
  
  const getFilteredFiles = () => {
    if (!filterText.trim()) return files;
    const lower = filterText.toLowerCase();
    return files.filter(f => f.name.toLowerCase().includes(lower));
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
      </div>
      
      {files.length > 0 && (
        <>
          <div className="flex" style={{ flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
            <input 
              type="text" 
              placeholder="Filtruj po nazwie..." 
              value={filterText} 
              onChange={e => setFilterText(e.target.value)}
              style={{ flex: '1', minWidth: '200px' }}
            />
            <button onClick={handleSelectAll}>Zaznacz wszystkie</button>
            <button onClick={handleDeselectAll}>Odznacz wszystkie</button>
          </div>
          <div className="muted" style={{ marginTop: '8px' }}>
            Zaznaczono: <strong className="selected-count">{selectedFiles.length}</strong> / {getFilteredFiles().length} (widoczne) / {files.length} (wszystkie)
          </div>
        </>
      )}
      
      {error && <div className="card error" style={{ marginTop: '12px' }}>Błąd: {error}</div>}
      {loading ? (
        <div className="status-card" style={{ marginTop: '12px' }}>Ładuję listę plików...</div>
      ) : files.length === 0 ? (
        <div className="status-card" style={{ marginTop: '12px' }}>Brak plików. Kliknij „Pobierz pliki".</div>
      ) : (
        <ul style={{ marginTop: '12px' }}>
          {getFilteredFiles().map(f => (
            <li key={f.id}>
              <label>
                <input type="checkbox" checked={!!selectedFiles.find(s => s.id === f.id)} onChange={() => toggle(f)} /> {f.name} {f.folder ? <span className="muted">(folder)</span> : null}
              </label>
            </li>
          ))}
          {getFilteredFiles().length === 0 && files.length > 0 && (
            <li className="muted">Brak plików pasujących do filtra "{filterText}"</li>
          )}
        </ul>
      )}
    </div>
  );
}

export default FileList;

// minimal PropTypes to make linters happy
import PropTypes from 'prop-types';
FileList.propTypes = {
  onSelectionChange: PropTypes.func,
  selectedFiles: PropTypes.array,
};
