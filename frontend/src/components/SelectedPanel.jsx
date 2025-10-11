import React, { useMemo } from 'react';
import PropTypes from 'prop-types';

function SelectedPanel({ files, onClear }) {
  const grouped = useMemo(() => {
    const base = { onedrive: { all: [], folders: [], files: [] }, gdrive: { all: [], folders: [], files: [] } };
    (files || []).forEach((item) => {
      const key = item.service || 'onedrive';
      base[key].all.push(item);
      if (item.folder) base[key].folders.push(item);
      else base[key].files.push(item);
    });
    return base;
  }, [files]);

  const total = files?.length || 0;

  if (!total) {
    return (
      <div className="card status-card">
        <strong>Brak zaznaczonych plików</strong>
        <div className="muted" style={{ marginTop: '4px' }}>Użyj listy, aby wybrać pliki do transferu.</div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex">
        <div><strong>Zaznaczone ({total})</strong></div>
        <div className="spacer" />
        <div><button onClick={onClear}>Wyczyść</button></div>
      </div>
      {['onedrive', 'gdrive'].map((service) => (
        grouped[service].all.length ? (
          <div key={service} style={{ marginTop: '8px' }}>
            <div className="muted" style={{ marginBottom: '4px' }}>
              {service === 'onedrive' ? 'OneDrive' : 'Google Drive'} ({grouped[service].all.length}) —
              {' '}foldery: {grouped[service].folders.length}, pliki: {grouped[service].files.length}
            </div>
            <ul>
              {grouped[service].all.map((file) => (
                <li key={`${service}-${file.id}`}>
                  {file.folder ? '📁' : '📄'} {file.name}{' '}
                  {!file.folder && file.size ? `(${(file.size / (1024 * 1024)).toFixed(2)} MB)` : ''}
                </li>
              ))}
            </ul>
          </div>
        ) : null
      ))}
    </div>
  );
}

SelectedPanel.propTypes = {
  files: PropTypes.array,
  onClear: PropTypes.func
};

export default SelectedPanel;
