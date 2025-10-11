import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';

const INITIAL_STACKS = {
  onedrive: [{ id: 'root', name: 'Root' }],
  gdrive: [{ id: 'root', name: 'Root' }]
};

function FileList({ onSelectionChange, selectedFiles = [], onPreview, clientId, onUploadComplete }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [service, setService] = useState('onedrive');
  const [error, setError] = useState(null);
  const [filterText, setFilterText] = useState('');
  const [folderStacks, setFolderStacks] = useState(INITIAL_STACKS);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [customToken, setCustomToken] = useState('');
  const selectionRef = useRef(selectedFiles);

  useEffect(() => {
    selectionRef.current = selectedFiles;
  }, [selectedFiles]);

  const currentStack = folderStacks[service] || [{ id: 'root', name: 'Root' }];
  const currentFolder = currentStack[currentStack.length - 1];

  const clearSelectionForService = useCallback(() => {
    if (!onSelectionChange) return;
    const next = selectionRef.current.filter((item) => item.service !== service);
    if (next.length !== selectionRef.current.length) {
      onSelectionChange(next);
    }
  }, [onSelectionChange, service]);

  const fetchFolder = useCallback(async (folderId = 'root') => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set('folderId', folderId || 'root');
      if (customToken) params.set('token', customToken);
      const res = await fetch(`/files/${service}/list?${params.toString()}`);
      if (!res.ok) throw new Error('Nie udało się pobrać listy plików');
      const payload = await res.json();
      const items = Array.isArray(payload) ? payload : payload.items || [];
      const enriched = items.map((item) => ({ ...item, service }));
      setFiles(enriched);
      clearSelectionForService();
    } catch (err) {
      setError(err.message || 'Błąd pobierania listy');
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }, [service, customToken, clearSelectionForService]);

  useEffect(() => {
    fetchFolder(currentFolder?.id || 'root');
  }, [service, currentFolder?.id, fetchFolder]);

  const filteredFiles = useMemo(() => {
    if (!filterText.trim()) return files;
    const lower = filterText.toLowerCase();
    return files.filter((f) => f.name.toLowerCase().includes(lower));
  }, [filterText, files]);

  const toggle = (file) => {
    if (file.folder) return;
    const exists = selectionRef.current.find((s) => s.id === file.id && s.service === file.service);
    let next;
    if (exists) next = selectionRef.current.filter((s) => !(s.id === file.id && s.service === file.service));
    else next = [...selectionRef.current, file];
    onSelectionChange?.(next);
  };

  const handleSelectAll = () => {
    const selectable = filteredFiles.filter((f) => !f.folder);
    const others = selectionRef.current.filter((f) => f.service !== service);
    onSelectionChange?.([...others, ...selectable]);
  };

  const handleDeselectAll = () => {
    const others = selectionRef.current.filter((f) => f.service !== service);
    onSelectionChange?.(others);
  };

  const changeService = (value) => {
    setService(value);
    setFiles([]);
  };

  const enterFolder = (folder) => {
    if (!folder.folder) return;
    setFolderStacks((prev) => ({
      ...prev,
      [service]: [...(prev[service] || []), { id: folder.id, name: folder.name }]
    }));
  };

  const goToBreadcrumb = (index) => {
    setFolderStacks((prev) => {
      const stack = prev[service] || [];
      const nextStack = stack.slice(0, index + 1);
      return { ...prev, [service]: nextStack };
    });
  };

  const handleRefresh = () => {
    fetchFolder(currentFolder?.id || 'root');
  };

  const uploadFile = async (file) => {
    setUploadStatus(`Przesyłam ${file.name}…`);
    const body = new FormData();
    body.append('file', file);
    body.append('target', service);
    body.append('clientId', clientId || '');
    if (customToken) body.append('token', customToken);
    const res = await fetch('/files/upload', {
      method: 'POST',
      body
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => ({}));
      throw new Error(payload.error || 'Nie udało się przesłać pliku');
    }
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setDragActive(false);
    const dropped = Array.from(event.dataTransfer.files || []);
    if (!dropped.length) return;
    try {
      for (const file of dropped) {
        // eslint-disable-next-line no-await-in-loop
        await uploadFile(file);
      }
      setUploadStatus(`Przesłano ${dropped.length} plików`);
      onUploadComplete?.();
      fetchFolder(currentFolder?.id || 'root');
    } catch (err) {
      setUploadStatus(err.message);
    } finally {
      setTimeout(() => setUploadStatus(null), 4000);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    setDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    if (event.target === event.currentTarget) {
      setDragActive(false);
    }
  };

  const handlePreview = async (file) => {
    if (file.folder) return;
    try {
      const params = new URLSearchParams();
      params.set('fileId', file.id);
      if (customToken) params.set('token', customToken);
      const res = await fetch(`/files/${file.service}/preview?${params.toString()}`);
      if (!res.ok) throw new Error('Brak danych podglądu');
      const preview = await res.json();
      onPreview?.({ ...file, preview });
    } catch (err) {
      alert(err.message || 'Nie udało się uzyskać podglądu');
    }
  };

  return (
    <div className={`card file-panel ${dragActive ? 'drag-active' : ''}`} onDragEnter={handleDragOver} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
      <div className="list-header">
        <h2>Przegląd plików</h2>
        <span className="badge">{service === 'onedrive' ? 'OneDrive' : 'Google Drive'}</span>
      </div>

      <div className="flex" style={{ flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
        <select value={service} onChange={(e) => changeService(e.target.value)}>
          <option value="onedrive">OneDrive</option>
          <option value="gdrive">Google Drive</option>
        </select>
        <button onClick={handleRefresh} disabled={loading}>{loading ? 'Ładowanie…' : 'Odśwież'}</button>
        <input
          placeholder="Opcjonalny token dostępu"
          value={customToken}
          onChange={(e) => setCustomToken(e.target.value)}
          style={{ flex: 1, minWidth: '160px' }}
        />
      </div>

      <div className="breadcrumbs">
        {currentStack.map((crumb, index) => (
          <button key={crumb.id || index} className="breadcrumb" onClick={() => goToBreadcrumb(index)} disabled={index === currentStack.length - 1}>
            {crumb.name || 'Root'}
          </button>
        ))}
      </div>

      {uploadStatus && <div className="status-card" style={{ marginTop: '8px' }}>{uploadStatus}</div>}
      {dragActive && <div className="drop-hint">Upuść pliki, aby przesłać do {service === 'onedrive' ? 'OneDrive' : 'Google Drive'}</div>}

      <div className="flex" style={{ flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
        <input
          type="text"
          placeholder="Filtruj po nazwie…"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          style={{ flex: '1', minWidth: '200px' }}
        />
        <button onClick={handleSelectAll}>Zaznacz wszystkie</button>
        <button onClick={handleDeselectAll}>Odznacz</button>
      </div>

      <div className="muted" style={{ marginTop: '8px' }}>
        Zaznaczono: <strong className="selected-count">{selectionRef.current.filter((f) => f.service === service).length}</strong> / {filteredFiles.filter((f) => !f.folder).length} (widoczne pliki)
      </div>

      {error && <div className="card error" style={{ marginTop: '12px' }}>Błąd: {error}</div>}

      {loading ? (
        <div className="status-card" style={{ marginTop: '12px' }}>Ładowanie listy plików…</div>
      ) : filteredFiles.length === 0 ? (
        <div className="status-card" style={{ marginTop: '12px' }}>Brak plików w tym katalogu.</div>
      ) : (
        <ul className="file-list" style={{ marginTop: '12px' }}>
          {filteredFiles.map((file) => {
            const checked = !!selectionRef.current.find((item) => item.id === file.id && item.service === file.service);
            return (
              <li key={file.id} className={file.folder ? 'folder' : ''}>
                <div className="file-row">
                  <div className="file-main">
                    <input type="checkbox" onChange={() => toggle(file)} checked={checked} disabled={file.folder} />
                    <button className="file-name" onClick={() => (file.folder ? enterFolder(file) : handlePreview(file))}>
                      {file.name}
                    </button>
                    {file.folder && <span className="muted">folder</span>}
                    {!file.folder && file.size != null && <span className="muted">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>}
                  </div>
                  {!file.folder && <button className="muted" onClick={() => handlePreview(file)}>Podgląd</button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

FileList.propTypes = {
  onSelectionChange: PropTypes.func,
  selectedFiles: PropTypes.array,
  onPreview: PropTypes.func,
  clientId: PropTypes.string,
  onUploadComplete: PropTypes.func
};

export default FileList;
