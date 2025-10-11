import React from 'react';

function SelectedPanel({ files, onClear }) {
  if (!files || files.length === 0) {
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
        <div><strong>Zaznaczone ({files.length})</strong></div>
        <div className="spacer" />
        <div><button onClick={onClear}>Wyczyść</button></div>
      </div>
      <ul>
        {files.map(f => <li key={f.id}>{f.name} {f.folder ? '(folder)' : ''}</li>)}
      </ul>
    </div>
  );
}

export default SelectedPanel;
