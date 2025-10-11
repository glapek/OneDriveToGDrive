import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import TransferOptions from './TransferOptions';

function TransferPanel({ selectedFiles = [], clientId, progressMap = {}, onTransferStart, onSummarySent }) {
  const [method, setMethod] = useState('stream');
  const [direction, setDirection] = useState('onedrive-to-gdrive');
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState(null);
  const [results, setResults] = useState([]);
  const [onedriveToken, setOnedriveToken] = useState('');
  const [gdriveToken, setGdriveToken] = useState('');
  const [transferOptions, setTransferOptions] = useState({
    targetFolderId: 'root',
    addTimestamp: false,
    removeAfterTransfer: false
  });
  const [transferStartTime, setTransferStartTime] = useState(null);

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

  const handleTransfer = async (options) => {
    setTransferOptions(options);
    setStatus(null);
    setResults([]);
    setTransferStartTime(Date.now());
    onTransferStart?.();
    setRunning(true);
    
    const summaryItems = [];
    const startedAt = Date.now();

    // Dla każdego pliku:
    for (const file of selectedFiles) {
      const body = {
        fileId: file.id,
        fileName: file.name,
        size: file.size,
        isFolder: file.folder,
        sourceToken: onedriveToken || undefined,
        targetToken: gdriveToken || undefined,
        clientId,
        ...options  // targetFolderId, addTimestamp, removeAfterTransfer
      };

      try {
        const res = await fetch('/files/onedrive-to-gdrive', {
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
          direction: 'onedrive-to-gdrive',
          elapsedMs: data.elapsedMs || 0
        });
        
        setResults((prev) => [...prev, entry]);
      } catch (err) {
        summaryItems.push({
          id: file.id,
          name: file.name,
          status: 'error',
          error: err.message,
          direction: 'onedrive-to-gdrive',
          elapsedMs: 0
        });
        setResults((prev) => [...prev, { 
          fileId: file.id, 
          fileName: file.name, 
          success: false, 
          error: err.message, 
          elapsedMs: 0 
        }]);
      }
    }

    const elapsedTotal = Date.now() - startedAt;
    const summary = {
      success: summaryItems.every((item) => item.status === 'success'),
      items: summaryItems,
      elapsedMs: elapsedTotal,
      direction: 'onedrive-to-gdrive',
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
      <div className="card-header">Transfer</div>
      <div className="card-body">
        <TransferOptions
          selectedFiles={selectedFiles}
          onTransfer={handleTransfer}
          running={running}
        />
        
        {/* Progress bars */}
        {selectedFiles.length > 0 && (
          <div className="progress-section">
            <h4>Postęp transferu</h4>
            <div className="progress-list">
              {selectedFiles.map(file => {
                const progress = progressMap[file.id];
                return (
                  <div key={file.id} className="progress-item">
                    <div className="progress-info">
                      <span className="file-name">{file.name}</span>
                      <span className="file-size">{file.size ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : ''}</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className={`progress-fill ${progress?.error ? 'error' : ''}`} 
                        style={{ width: `${progress?.progress || 0}%` }}
                      />
                    </div>
                    <div className="progress-text">
                      {progress?.error ? `❌ ${progress.error}` : `${progress?.stage || 'oczekuje'} - ${progress?.progress || 0}%`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Podsumowanie wyników */}
        {results.length > 0 && (
          <div className="summary-section">
            <h4>Podsumowanie</h4>
            <div className="summary-stats">
              <div className="stat-item">
                <span className="stat-label">Przeniesionych:</span>
                <span className="stat-value">{results.filter(r => r.success).length}/{results.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Czas:</span>
                <span className="stat-value">
                  {transferStartTime ? ((Date.now() - transferStartTime) / 1000).toFixed(1) + 's' : '—'}
                </span>
              </div>
            </div>
            
            <div className="results-list">
              {results.map((result, idx) => (
                <div key={idx} className={`result-item ${result.success ? 'success' : 'error'}`}>
                  <span className="result-icon">{result.success ? '✅' : '❌'}</span>
                  <span className="result-name">{result.fileName}</span>
                  {result.error && <span className="result-error">({result.error})</span>}
                  <span className="result-time">{result.elapsedMs}ms</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {status && (
          <div className={`status-message ${status.includes('pomyślnie') ? 'success' : 'error'}`}>
            {status}
          </div>
        )}
      </div>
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
