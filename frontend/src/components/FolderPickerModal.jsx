import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';

function FolderPickerModal({ isOpen, onClose, service, token, onSelect }) {
  const [stack, setStack] = useState([{ id: 'root', name: 'Root' }]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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
        </div>
        <div className="modal-footer">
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
