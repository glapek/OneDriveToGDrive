import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';

function TransferPanel({ selectedFiles = [], clientId, progressMap = {}, onTransferStart, onSummarySent }) {
  const [method, setMethod] = useState('stream');
  const [direction, setDirection] = useState('onedrive-to-gdrive');
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState(null);
  const [results, setResults] = useState([]);
  const [onedriveToken, setOnedriveToken] = useState('');
  const [gdriveToken, setGdriveToken] = useState('');

  const sourceService = direction === 'onedrive-to-gdrive' ? 'onedrive' : 'gdrive';
  const targetService = sourceService === 'onedrive' ? 'gdrive' : 'onedrive';

  const filesToTransfer = useMemo(
    () => selectedFiles.filter((file) => !file.folder && file.service === sourceService),
    [selectedFiles, sourceService]
  );

  const buildProgress = useMemo(() => {
    return filesToTransfer.map((file) => {
      const key = `${direction}:${file.id}`;
      const event = progressMap[key];
      const percent = event?.progress ?? 0;
      return {
        file,
        stage: event?.stage || 'oczekuje',
        percent,
        error: event?.error || null
      };
    });
  }, [filesToTransfer, progressMap, direction]);

  const handleTransfer = async () => {
    if (!filesToTransfer.length) {
      alert('Brak plików do transferu dla wybranego kierunku');
      return;
    }
    setStatus(null);
    setResults([]);
    onTransferStart?.();
    setRunning(true);
    const summaryItems = [];
    const startedAt = Date.now();

    for (const file of filesToTransfer) {
      const body = {
        fileId: file.id,
        fileName: file.name,
        size: file.size,
        method,
        clientId,
        sourceToken: sourceService === 'onedrive' ? (onedriveToken || undefined) : (gdriveToken || undefined),
        targetToken: targetService === 'onedrive' ? (onedriveToken || undefined) : (gdriveToken || undefined)
      };
      try {
        const res = await fetch(`/files/${direction}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        const data = await res.json();
        const entry = {
          fileId: file.id,
          fileName: file.name,
          success: !!data.success,
          error: data.error || null,
          elapsedMs: data.elapsedMs || 0
        };
        summaryItems.push({
          id: file.id,
          name: file.name,
          status: data.success ? 'success' : 'error',
          error: data.error || null,
          direction,
          elapsedMs: data.elapsedMs || 0
        });
        setResults((prev) => [...prev, entry]);
      } catch (err) {
        summaryItems.push({
          id: file.id,
          name: file.name,
          status: 'error',
          error: err.message,
          direction,
          elapsedMs: 0
        });
        setResults((prev) => [...prev, { fileId: file.id, fileName: file.name, success: false, error: err.message, elapsedMs: 0 }]);
      }
    }

    const elapsedTotal = Date.now() - startedAt;
    const summary = {
      success: summaryItems.every((item) => item.status === 'success'),
      items: summaryItems,
      elapsedMs: elapsedTotal,
      direction,
      startedAt,
      finishedAt: Date.now()
    };

    try {
      await fetch('/notifications/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ summary })
      });
      onSummarySent?.();
    } catch (err) {
      console.warn('Nie udało się wysłać raportu powiadomień:', err.message);
    }

    setRunning(false);
    setStatus(summary.success ? 'Transfer zakończony pomyślnie.' : 'Transfer ukończony z błędami.');
  };

  return (
    <div className="card">
      <h2>Transfer plików</h2>
      <div className="flex" style={{ gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
        <select value={direction} onChange={(e) => setDirection(e.target.value)} disabled={running}>
          <option value="onedrive-to-gdrive">OneDrive → Google Drive</option>
          <option value="gdrive-to-onedrive">Google Drive → OneDrive</option>
        </select>
        <select value={method} onChange={(e) => setMethod(e.target.value)} disabled={running}>
          <option value="stream">Stream</option>
          <option value="local">Lokalny (temp)</option>
        </select>
        <button onClick={handleTransfer} disabled={running}>{running ? 'Trwa transfer…' : `Transferuj (${filesToTransfer.length})`}</button>
      </div>

      <div className="token-row">
        <input
          placeholder="Override token OneDrive (opcjonalnie)"
          value={onedriveToken}
          onChange={(e) => setOnedriveToken(e.target.value)}
          disabled={running}
        />
        <input
          placeholder="Override token Google Drive (opcjonalnie)"
          value={gdriveToken}
          onChange={(e) => setGdriveToken(e.target.value)}
          disabled={running}
        />
      </div>

      {!filesToTransfer.length && (
        <div className="status-card" style={{ marginTop: '12px' }}>
          Wybierz pliki z sekcji {sourceService === 'onedrive' ? 'OneDrive' : 'Google Drive'}.
        </div>
      )}

      {buildProgress.length > 0 && (
        <div className="progress-list" style={{ marginTop: '12px', display: 'grid', gap: '8px' }}>
          {buildProgress.map(({ file, percent, stage, error }) => (
            <div key={file.id} className="progress-item">
              <div className="flex" style={{ justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>{file.name}</span>
                <span className="muted">{percent}%</span>
              </div>
              <div className="progress-bar">
                <div className={`progress-fill ${error ? 'error' : ''}`} style={{ width: `${percent}%` }} />
              </div>
              <div className="muted" style={{ marginTop: '4px' }}>{error ? `Błąd: ${error}` : `Etap: ${stage}`}</div>
            </div>
          ))}
        </div>
      )}

      {results.length > 0 && (
        <div className="status-card" style={{ marginTop: '12px' }}>
          <strong>Podsumowanie:</strong>
          <ul>
            {results.map((item) => (
              <li key={item.fileId} className={item.success ? 'ok' : 'pending'}>
                {item.fileName} — {item.success ? 'OK' : `Błąd (${item.error || 'nieznany'})`}
              </li>
            ))}
          </ul>
        </div>
      )}

      {status && <div className="status-card" style={{ marginTop: '12px' }}>{status}</div>}
    </div>
  );
}

TransferPanel.propTypes = {
  selectedFiles: PropTypes.array,
  clientId: PropTypes.string,
  progressMap: PropTypes.object,
  onTransferStart: PropTypes.func,
  onSummarySent: PropTypes.func
};

export default TransferPanel;
