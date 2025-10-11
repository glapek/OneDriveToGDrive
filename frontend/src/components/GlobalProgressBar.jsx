import React from 'react';
import PropTypes from 'prop-types';

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatSpeed(bytesPerSec) {
  return formatBytes(bytesPerSec) + '/s';
}

function formatTime(seconds) {
  if (!seconds || seconds === Infinity) return '--:--';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function GlobalProgressBar({ 
  totalFiles, 
  completedFiles, 
  currentFile, 
  currentProgress, 
  currentSpeed, 
  avgSpeed,
  totalSize,
  transferredSize
}) {
  const overallProgress = totalFiles > 0 ? (completedFiles / totalFiles) * 100 : 0;
  const isActive = currentFile && completedFiles < totalFiles;
  
  return (
    <div style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      backgroundColor: '#0d0d0d',
      borderBottom: '2px solid #00ff00',
      padding: '16px 20px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#00ff00' }}>
          {isActive ? (
            <>
              🔄 Transferuję: <span style={{ color: '#fff' }}>{currentFile}</span>
            </>
          ) : completedFiles === totalFiles && totalFiles > 0 ? (
            <>✅ Transfer zakończony ({totalFiles} plików)</>
          ) : (
            <>⏸ Oczekiwanie...</>
          )}
        </div>
        <div style={{ fontSize: '13px', color: '#aaa' }}>
          {completedFiles} / {totalFiles} plików
        </div>
      </div>
      
      {/* Overall progress bar */}
      <div style={{
        width: '100%',
        height: '24px',
        backgroundColor: '#1a1a1a',
        borderRadius: '12px',
        overflow: 'hidden',
        marginBottom: '8px',
        border: '1px solid #333'
      }}>
        <div style={{
          width: `${overallProgress}%`,
          height: '100%',
          backgroundColor: isActive ? '#00ff00' : '#00aa00',
          transition: 'width 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '11px',
          fontWeight: '600',
          color: '#000'
        }}>
          {overallProgress > 5 && `${Math.round(overallProgress)}%`}
        </div>
      </div>
      
      {/* Stats row */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
        gap: '12px',
        fontSize: '12px'
      }}>
        <div>
          <span style={{ color: '#888' }}>Aktualna prędkość:</span>{' '}
          <span style={{ color: '#00ff00', fontWeight: '600' }}>
            {currentSpeed > 0 ? formatSpeed(currentSpeed) : '--'}
          </span>
        </div>
        <div>
          <span style={{ color: '#888' }}>Średnia prędkość:</span>{' '}
          <span style={{ color: '#0af', fontWeight: '600' }}>
            {avgSpeed > 0 ? formatSpeed(avgSpeed) : '--'}
          </span>
        </div>
        <div>
          <span style={{ color: '#888' }}>Transfer:</span>{' '}
          <span style={{ color: '#fff', fontWeight: '600' }}>
            {formatBytes(transferredSize)} / {formatBytes(totalSize)}
          </span>
        </div>
        {isActive && currentProgress > 0 && (
          <div>
            <span style={{ color: '#888' }}>Aktualny plik:</span>{' '}
            <span style={{ color: '#ff0', fontWeight: '600' }}>
              {Math.round(currentProgress)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

GlobalProgressBar.propTypes = {
  totalFiles: PropTypes.number.isRequired,
  completedFiles: PropTypes.number.isRequired,
  currentFile: PropTypes.string,
  currentProgress: PropTypes.number,
  currentSpeed: PropTypes.number,
  avgSpeed: PropTypes.number,
  totalSize: PropTypes.number,
  transferredSize: PropTypes.number
};

GlobalProgressBar.defaultProps = {
  currentFile: null,
  currentProgress: 0,
  currentSpeed: 0,
  avgSpeed: 0,
  totalSize: 0,
  transferredSize: 0
};

export default GlobalProgressBar;
