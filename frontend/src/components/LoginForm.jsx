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
      <div className="card-header">🔐 Login</div>
      <div className="card-body">
        <div className="input-group">
          <label className="input-label">OneDrive Token</label>
          <input
            className="input"
            type="text"
            placeholder="Paste OneDrive access token"
            value={onedriveToken}
            onChange={e => setOnedriveToken(e.target.value)}
          />
        </div>
        
        <div className="input-group">
          <label className="input-label">Google Drive Token</label>
          <input
            className="input"
            type="text"
            placeholder="Paste Google Drive access token"
            value={gdriveToken}
            onChange={e => setGdriveToken(e.target.value)}
          />
        </div>
        
        <button className="btn btn-primary btn-lg" onClick={handleLogin}>
          Login
        </button>
      </div>
    </div>
  );
}

export default LoginForm;
