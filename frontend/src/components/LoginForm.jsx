import React from 'react';


import { useState } from 'react';

function LoginForm() {
  const [onedriveToken, setOnedriveToken] = useState('');
  const [gdriveToken, setGdriveToken] = useState('');

  const handleLogin = async (service) => {
    if (service === 'OneDrive OAuth') {
      const res = await fetch('/auth/onedrive/oauth');
      const data = await res.json();
      window.open(data.url, '_blank');
    } else if (service === 'Google Drive OAuth') {
      const res = await fetch('/auth/gdrive/oauth');
      const data = await res.json();
      window.open(data.url, '_blank');
    } else if (service === 'OneDrive API') {
      await fetch('/auth/onedrive/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: onedriveToken })
      });
      alert('Zalogowano przez API OneDrive');
    } else if (service === 'Google Drive API') {
      await fetch('/auth/gdrive/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: gdriveToken })
      });
      alert('Zalogowano przez API Google Drive');
    }
  };

  return (
    <div>
      <h2>Logowanie</h2>
      <button onClick={() => handleLogin('OneDrive OAuth')}>Zaloguj przez OneDrive OAuth</button>
      <input placeholder="OneDrive API token" value={onedriveToken} onChange={e => setOnedriveToken(e.target.value)} />
      <button onClick={() => handleLogin('OneDrive API')}>Zaloguj przez API</button>
      <br />
      <button onClick={() => handleLogin('Google Drive OAuth')}>Zaloguj przez Google Drive OAuth</button>
      <input placeholder="Google Drive API token" value={gdriveToken} onChange={e => setGdriveToken(e.target.value)} />
      <button onClick={() => handleLogin('Google Drive API')}>Zaloguj przez API</button>
    </div>
  );
}

export default LoginForm;
