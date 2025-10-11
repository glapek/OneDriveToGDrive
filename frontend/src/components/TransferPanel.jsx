import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import TransferOptions from './TransferOptions';
import FolderPickerModal from './FolderPickerModal';

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatSpeed(bytesPerSec) {
  if (bytesPerSec === 0) return '--';
  return formatBytes(bytesPerSec) + '/s';
}

function TransferPanel({ selectedFiles = [], clientId, progressMap = {}, onTransferStart, onSummarySent }) {
  const [direction, setDirection] = useState('onedrive-to-gdrive');
  const [method, setMethod] = useState('stream');
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState(null);
  const [results, setResults] = useState([]);
  const [transferOptions, setTransferOptions] = useState({ targetFolderId: 'root', addTimestamp: false, removeAfterTransfer: false });
  const [tokenOverrides, setTokenOverrides] = useState({ onedrive: '', gdrive: '' });
  const [startedAt, setStartedAt] = useState(null);
  const [showFolderPicker, setShowFolderPicker] = useState(false);

  const sourceService = direction === 'onedrive-to-gdrive' ? 'onedrive' : 'gdrive';
  const targetService = sourceService === 'onedrive' ? 'gdrive' : 'onedrive';

  const filesToTransfer = useMemo(
    () => selectedFiles.filter((file) => file.service === sourceService),
    [selectedFiles, sourceService]
  );

  const otherSelectionCount = selectedFiles.length - filesToTransfer.length;

  const progressEntries = useMemo(() => (
    filesToTransfer.map((file) => {
      const key = `${direction}:${file.id}`;
      const event = progressMap[key];
      return {
        file,
        percent: event?.progress ?? 0,
        stage: event?.stage || 'queued',
        error: event?.error || null,
        speed: event?.speed || 0,
        avgSpeed: event?.avgSpeed || 0,
        transferred: event?.transferred || 0,
        size: event?.size || file.size || 0
      };
    })
  ), [filesToTransfer, progressMap, direction]);

  const updateTransferOptions = (next) => {
    setTransferOptions(next);
  };

  const updateTokenOverride = (service, value) => {
    setTokenOverrides((prev) => ({ ...prev, [service]: value }));
  };

  const handleTransfer = async () => {
    if (!filesToTransfer.length) {
      setStatus({ text: 'Brak plików do transferu dla wybranego kierunku.', tone: 'warning' });
      return;
    }

  setRunning(true);
  setStatus(null);
  setResults([]);
  const runStartedAt = Date.now();
  setStartedAt(runStartedAt);
    onTransferStart?.();

    const endpoint = direction === 'onedrive-to-gdrive' ? '/files/onedrive-to-gdrive' : '/files/gdrive-to-onedrive';
  const summaryItems = [];

    for (const file of filesToTransfer) {
      const body = {
        fileId: file.id,
        fileName: file.name,
        size: file.size,
        isFolder: !!file.folder,
        method,
        clientId,
        sourceToken: tokenOverrides[sourceService] || undefined,
        targetToken: tokenOverrides[targetService] || undefined,
        ...transferOptions
      };

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(payload.error || 'Transfer API error');
        }

        const success = !!payload.success;
        const resultEntry = {
          fileId: file.id,
          fileName: file.name,
          success,
          error: success ? null : (payload.error || 'Unknown error'),
          elapsedMs: payload.elapsedMs || 0,
          direction
        };
        summaryItems.push({
          id: file.id,
          name: file.name,
          status: success ? 'success' : 'error',
          error: resultEntry.error,
          direction,
          elapsedMs: resultEntry.elapsedMs
        });
        setResults((prev) => [...prev, resultEntry]);
      } catch (err) {
        summaryItems.push({
          id: file.id,
          name: file.name,
          status: 'error',
          error: err.message,
          direction,
          elapsedMs: 0
        });
        setResults((prev) => [...prev, {
          fileId: file.id,
          fileName: file.name,
          success: false,
          error: err.message,
          elapsedMs: 0,
          direction
        }]);
      }
    }

    const summary = {
      success: summaryItems.every((item) => item.status === 'success'),
      items: summaryItems,
      elapsedMs: Date.now() - runStartedAt,
      direction,
      startedAt: runStartedAt,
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
    setStatus({
      text: summary.success ? '✅ Transfer zakończony pomyślnie.' : '⚠️ Transfer ukończony z błędami.',
      tone: summary.success ? 'success' : 'error'
    });
  };

  const handleFolderSelect = (folder) => {
    if (!folder) return;
    setTransferOptions((prev) => ({ ...prev, targetFolderId: folder.id || 'root' }));
  };

  return (
    <div className="card">
      <div className="card-header flex-between">
        <span>🚚 Transfer</span>
        <span className="muted">Źródło: {sourceService === 'onedrive' ? 'OneDrive' : 'Google Drive'} → Cel: {targetService === 'onedrive' ? 'OneDrive' : 'Google Drive'}</span>
      </div>
      <div className="card-body">
        <TransferOptions
          direction={direction}
          onDirectionChange={setDirection}
          method={method}
          onMethodChange={setMethod}
          options={transferOptions}
          onOptionsChange={updateTransferOptions}
          running={running}
          filesCount={filesToTransfer.length}
          otherSelectionCount={otherSelectionCount}
          onTransfer={handleTransfer}
          onBrowseTarget={() => setShowFolderPicker(true)}
          tokenOverrides={tokenOverrides}
          onTokenOverrideChange={updateTokenOverride}
          sourceService={sourceService}
          targetService={targetService}
        />

        {progressEntries.length > 0 && (
          <div className="progress-section">
            <h4>Postęp transferu</h4>
            <div className="progress-list">
              {progressEntries.map(({ file, percent, stage, error, speed, avgSpeed, transferred, size }) => (
                <div key={file.id} className="progress-item">
                  <div className="progress-info">
                    <span className="file-name">{file.name}</span>
                    <div style={{ display: 'flex', gap: '12px', fontSize: '12px' }}>
                      <span className="file-size">
                        {size ? `${formatBytes(transferred)} / ${formatBytes(size)}` : file.folder ? 'folder' : ''}
                      </span>
                      {speed > 0 && (
                        <span style={{ color: '#00ff00', fontWeight: '600' }}>
                          ⚡ {formatSpeed(speed)}
                        </span>
                      )}
                      {avgSpeed > 0 && stage === 'done' && (
                        <span style={{ color: '#0af' }}>
                          📊 Średnia: {formatSpeed(avgSpeed)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div className={`progress-fill ${error ? 'error' : ''}`} style={{ width: `${percent}%` }} />
                  </div>
                  <div className="progress-text">
                    {error ? `❌ ${error}` : `${stage} — ${Math.round(percent)}%`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="summary-section">
            <h4>Podsumowanie</h4>
            <div className="summary-stats">
              <div className="stat-item">
                <span className="stat-label">Sukcesy</span>
                <span className="stat-value">{results.filter((r) => r.success).length}/{results.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Kierunek</span>
                <span className="stat-value">{direction.replace('-', ' → ')}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Czas</span>
                <span className="stat-value">{startedAt ? `${((Date.now() - startedAt) / 1000).toFixed(1)}s` : '—'}</span>
              </div>
            </div>
            <div className="results-list">
              {results.map((result) => (
                <div key={`${result.fileId}-${result.direction}`} className={`result-item ${result.success ? 'success' : 'error'}`}>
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
          <div className={`status-message ${status.tone === 'success' ? 'success' : status.tone === 'error' ? 'error' : ''}`} style={{ marginTop: '16px' }}>
            {status.text}
          </div>
        )}
      </div>

      <FolderPickerModal
        isOpen={showFolderPicker}
        onClose={() => setShowFolderPicker(false)}
        service={targetService}
        token={tokenOverrides[targetService]}
        onSelect={handleFolderSelect}
      />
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
