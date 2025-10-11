import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';

function FolderPickerModal({ isOpen, onClose, service, token, onSelect }) {
  const [stack, setStack] = useState([{ id: 'root', name: 'Root' }]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStack([{ id: 'root', name: 'Root' }]);
  }, [isOpen, service]);

  const currentFolder = useMemo(() => stack[stack.length - 1] || { id: 'root', name: 'Root' }, [stack]);

  useEffect(() => {
    if (!isOpen) return;
    const fetchFolders = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set('folderId', currentFolder.id || 'root');
        if (token) params.set('token', token);
        const res = await fetch(`/files/${service}/folders?${params.toString()}`);
        if (!res.ok) throw new Error('Nie udało się pobrać listy folderów');
        const payload = await res.json();
        setFolders((payload.items || []).map((item) => ({ id: item.id, name: item.name || item.id })));
      } catch (err) {
        setError(err.message);
        setFolders([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFolders();
  }, [isOpen, service, token, currentFolder.id]);

  const enterFolder = (folder) => {
    setStack((prev) => [...prev, { id: folder.id, name: folder.name || folder.id }]);
  };

  const goToBreadcrumb = (index) => {
    setStack((prev) => prev.slice(0, index + 1));
  };

  const confirmSelection = () => {
    onSelect?.({ id: currentFolder.id || 'root', name: currentFolder.name || 'Root' });
    onClose?.();
  };

  const createNewFolder = async () => {
    if (!newFolderName.trim()) {
      setError('Nazwa folderu nie może być pusta');
      return;
    }
    
    setCreating(true);
    setError(null);
    
    try {
      const res = await fetch(`/files/${service}/create-folder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folderName: newFolderName.trim(),
          parentFolderId: currentFolder.id || 'root',
          token
        })
      });
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Nie udało się utworzyć folderu');
      }
      
      const data = await res.json();
      const newFolder = { id: data.folderId, name: newFolderName.trim() };
      
      // Dodaj nowy folder do listy
      setFolders(prev => [...prev, newFolder]);
      setNewFolderName('');
      
      // Opcjonalnie: automatycznie wejdź do nowo utworzonego folderu
      enterFolder(newFolder);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const serviceLabel = service === 'onedrive' ? 'OneDrive' : 'Google Drive';

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '520px' }} onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">📁 Choose Target Folder</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="muted" style={{ marginBottom: '12px' }}>Przeglądanie: {serviceLabel}</div>
          <div className="breadcrumbs" style={{ marginBottom: '12px' }}>
            {stack.map((crumb, index) => (
              <button
                key={crumb.id || index}
                className="breadcrumb"
                onClick={() => goToBreadcrumb(index)}
                disabled={index === stack.length - 1}
              >
                {crumb.name || 'Root'}
              </button>
            ))}
          </div>
          {error && <div className="card error" style={{ marginBottom: '12px' }}>{error}</div>}
          {loading ? (
            <div className="status-card">Ładowanie folderów…</div>
          ) : folders.length === 0 ? (
            <div className="status-card">Brak podfolderów w tym katalogu.</div>
          ) : (
            <ul className="folder-picker-list">
              {folders.map((folder) => (
                <li key={folder.id}>
                  <button className="folder-row" onClick={() => enterFolder(folder)}>
                    <span>📁 {folder.name}</span>
                    <span className="muted">Otwórz</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          
          {/* Sekcja tworzenia nowego folderu */}
          <div style={{ marginTop: '16px', padding: '12px', border: '1px solid #333', borderRadius: '6px', backgroundColor: '#1a1a1a' }}>
            <div style={{ marginBottom: '8px', fontWeight: '500' }}>➕ Utwórz nowy folder</div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="input"
                placeholder="Nazwa nowego folderu"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createNewFolder()}
                disabled={creating}
                style={{ flex: 1 }}
              />
              <button 
                className="btn btn-primary" 
                onClick={createNewFolder}
                disabled={creating || !newFolderName.trim()}
              >
                {creating ? 'Tworzenie...' : 'Utwórz'}
              </button>
            </div>
          </div>
        </div>
        <div className="modal-footer">`
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={confirmSelection}>
            Wybierz „{currentFolder.name || 'Root'}”
          </button>
        </div>
      </div>
    </div>
  );
}

FolderPickerModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func,
  service: PropTypes.oneOf(['onedrive', 'gdrive']).isRequired,
  token: PropTypes.string,
  onSelect: PropTypes.func
};

export default FolderPickerModal;
