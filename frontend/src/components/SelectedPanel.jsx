import React, { useMemo } from 'react';
import PropTypes from 'prop-types';

function SelectedPanel({ files, onClear }) {
  const grouped = useMemo(() => {
    const result = { onedrive: [], gdrive: [] };
    (files || []).forEach((file) => {
      result[file.service || 'onedrive'].push(file);
    });
    return result;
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
        grouped[service].length ? (
          <div key={service} style={{ marginTop: '8px' }}>
            <div className="muted" style={{ marginBottom: '4px' }}>{service === 'onedrive' ? 'OneDrive' : 'Google Drive'} ({grouped[service].length})</div>
            <ul>
              {grouped[service].map((file) => (
                <li key={`${service}-${file.id}`}>
                  {file.name} {!file.folder && file.size ? `(${(file.size / (1024 * 1024)).toFixed(2)} MB)` : ''}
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
