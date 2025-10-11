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
  const [collapsed, setCollapsed] = useState(
    localStorage.getItem('stats-collapsed') === 'true'
  );

  const toggleCollapse = () => {
    setCollapsed(prev => {
      localStorage.setItem('stats-collapsed', String(!prev));
      return !prev;
    });
  };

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
      <div className="card-header flex-between">
        <span>📊 Statistics</span>
        <button 
          className="btn btn-ghost btn-sm" 
          onClick={toggleCollapse}
        >
          {collapsed ? '▼ Show' : '▲ Hide'}
        </button>
      </div>
      
      {!collapsed && (
        <div className="card-body">
          {loading && <div className="muted">Ładowanie statystyk...</div>}
          {error && <div className="card error">{error}</div>}
          {!stats && !loading && !error && <div className="muted">Brak danych statystycznych.</div>}
          {stats && (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Transfers</div>
                <div className="stat-value">{stats.totalTransfers || 0}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Success Rate</div>
                <div className="stat-value">
                  {stats.totalTransfers > 0 ? ((stats.successes / stats.totalTransfers) * 100).toFixed(1) : 0}%
                </div>
              </div>
              {/* ... więcej statystyk ... */}
            </div>
          )}
          
          <button className="btn btn-secondary" onClick={fetchStats} disabled={loading}>
            {loading ? 'Odświeżanie…' : '🔄 Refresh'}
          </button>
        </div>
      )}
    </div>
  );
}

StatisticsPanel.propTypes = {
  refreshToken: PropTypes.number
};

export default StatisticsPanel;
