import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '—';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const idx = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / (1024 ** idx);
  return `${value.toFixed(1)} ${units[idx]}`;
}

function StatisticsPanel({ refreshToken }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/stats');
      if (!res.ok) throw new Error('Nie udało się pobrać statystyk');
      const data = await res.json();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Błąd pobierania statystyk');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, refreshToken]);

  return (
    <div className="card">
      <div className="list-header">
        <h2>Statystyki</h2>
        <button onClick={fetchStats} disabled={loading}>{loading ? 'Odświeżanie…' : 'Odśwież'}</button>
      </div>
      {error && <div className="card error">{error}</div>}
      {!stats && !loading ? (
        <div className="muted">Brak danych statystycznych.</div>
      ) : (
        stats && (
          <div className="stack" style={{ gap: '6px', marginTop: '12px' }}>
            <div className="flex" style={{ gap: '10px', flexWrap: 'wrap' }}>
              <span><strong>Łącznie:</strong> {stats.totalTransfers}</span>
              <span><strong>Sukcesy:</strong> {stats.successes}</span>
              <span><strong>Błędy:</strong> {stats.failures}</span>
              <span><strong>Średni czas:</strong> {stats.averageDuration} ms</span>
              <span><strong>Łączny rozmiar:</strong> {formatBytes(stats.totalBytes)}</span>
            </div>
            {stats.history?.length ? (
              <div className="history">
                <h3 style={{ fontSize: '1rem', marginTop: '8px' }}>Ostatnie transfery</h3>
                <ul className="history-list">
                  {stats.history.slice(0, 8).map((item) => (
                    <li key={`${item.timestamp}-${item.id}`}>
                      <span className={`badge ${item.success ? 'ok' : 'pending'}`}>{item.success ? 'OK' : 'Błąd'}</span>
                      <span>{item.name}</span>
                      <span className="muted">{item.direction}</span>
                      <span className="muted">{item.elapsedMs} ms</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="muted">Brak historii transferów.</div>
            )}
          </div>
        )
      )}
    </div>
  );
}

StatisticsPanel.propTypes = {
  refreshToken: PropTypes.number
};

export default StatisticsPanel;
