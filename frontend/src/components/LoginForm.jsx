import React, { useState, useEffect } from 'react';

function LoginForm() {
  const [onedriveToken, setOnedriveToken] = useState('');
  const [gdriveToken, setGdriveToken] = useState('');
  const [status, setStatus] = useState({ onedrive: false, gdrive: false });

  useEffect(() => { fetchStatus(); }, []);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/auth/tokens');
      const j = await res.json();
      setStatus(j);
    } catch (e) {
      console.error('fetchStatus error:', e);
      setStatus({ onedrive: false, gdrive: false });
    }
  };

  const handleLogin = async (service) => {
    if (service === 'OneDrive OAuth') {
      const res = await fetch('/auth/onedrive/oauth');
      const data = await res.json();
      const popup = window.open(data.url, 'OneDrive OAuth', 'width=600,height=700');
      
      // Poll dla zamknięcia popup i odświeżenia statusu
      const pollTimer = setInterval(() => {
        if (popup.closed) {
          clearInterval(pollTimer);
          fetchStatus();
        }
      }, 500);
    } else if (service === 'Google Drive OAuth') {
      const res = await fetch('/auth/gdrive/oauth');
      const data = await res.json();
      const popup = window.open(data.url, 'Google Drive OAuth', 'width=600,height=700');
      
      // Poll dla zamknięcia popup i odświeżenia statusu
      const pollTimer = setInterval(() => {
        if (popup.closed) {
          clearInterval(pollTimer);
          fetchStatus();
        }
      }, 500);
    } else if (service === 'OneDrive API') {
      const res = await fetch('/auth/onedrive/token', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: onedriveToken })
      });
      const j = await res.json();
      if (j.success) { alert('Zalogowano przez API OneDrive'); fetchStatus(); }
    } else if (service === 'Google Drive API') {
      const res = await fetch('/auth/gdrive/token', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: gdriveToken })
      });
      const j = await res.json();
      if (j.success) { alert('Zalogowano przez API Google Drive'); fetchStatus(); }
    }
  };

  const clearTokens = async () => {
    await fetch('/auth/tokens/clear', { method: 'POST' });
    fetchStatus();
  };

  return (
    <div className="card">
      <h2>Logowanie</h2>
      <p className="muted">Zaloguj się przez OAuth lub wprowadź token API, aby backend mógł wykonywać operacje.</p>
      <div className="login-grid">
        <div className="login-block">
          <h3>OneDrive</h3>
          <div className={`status-pill ${status.onedrive ? 'ok' : 'pending'}`}>{status.onedrive ? 'Token zapisany' : 'Token brak'}</div>
          <div className="login-actions">
            <button onClick={() => handleLogin('OneDrive OAuth')}>OAuth login</button>
            <input placeholder="OneDrive API token" value={onedriveToken} onChange={e => setOnedriveToken(e.target.value)} />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => handleLogin('OneDrive API')}>Zapisz token</button>
              <button onClick={() => setOnedriveToken('test')}>Demo token</button>
            </div>
          </div>
        </div>
        <div className="login-block">
          <h3>Google Drive</h3>
          <div className={`status-pill ${status.gdrive ? 'ok' : 'pending'}`}>{status.gdrive ? 'Token zapisany' : 'Token brak'}</div>
          <div className="login-actions">
            <button onClick={() => handleLogin('Google Drive OAuth')}>OAuth login</button>
            <input placeholder="Google Drive API token" value={gdriveToken} onChange={e => setGdriveToken(e.target.value)} />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => handleLogin('Google Drive API')}>Zapisz token</button>
              <button onClick={() => setGdriveToken('test')}>Demo token</button>
            </div>
          </div>
        </div>
      </div>
      <div className="flex" style={{ marginTop: '16px', justifyContent: 'flex-end', gap: '8px' }}>
        <button onClick={clearTokens}>Wyczyść tokeny</button>
      </div>
    </div>
  );
}

export default LoginForm;
