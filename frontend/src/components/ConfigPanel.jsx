import { useState } from 'react';

function ConfigPanel() {
  const [onedriveClientId, setOnedriveClientId] = useState('');
  const [onedriveClientSecret, setOnedriveClientSecret] = useState('');
  const [gdriveClientId, setGdriveClientId] = useState('');
  const [gdriveClientSecret, setGdriveClientSecret] = useState('');
  const [passphrase, setPassphrase] = useState('');

  const handleSave = async () => {
    const data = { 
      onedrive: { 
        clientId: onedriveClientId,
        clientSecret: onedriveClientSecret || undefined
      }, 
      gdrive: { 
        clientId: gdriveClientId,
        clientSecret: gdriveClientSecret || undefined
      } 
    };
    const res = await fetch('/auth/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase, data })
    });
    const j = await res.json();
    if (j.success) alert('Zapisano konfigurację'); else alert('Błąd: ' + (j.error||'unknown'));
  };

  const handleLoad = async () => {
    const p = prompt('Passphrase to load config');
    if (!p) return;
    const res = await fetch('/auth/config/load', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ passphrase: p }) });
    const j = await res.json();
    if (j.success) {
      setOnedriveClientId(j.data.onedrive.clientId || '');
      setOnedriveClientSecret(j.data.onedrive.clientSecret || '');
      setGdriveClientId(j.data.gdrive.clientId || '');
      setGdriveClientSecret(j.data.gdrive.clientSecret || '');
      alert('Załadowano konfigurację');
    } else {
      alert('Błąd: ' + (j.error||'unknown'));
    }
  };

  const handleDelete = async () => {
    if (!confirm('Na pewno usunąć zapisaną konfigurację?')) return;
    const res = await fetch('/auth/config/delete', { method: 'POST' });
    const j = await res.json();
    if (j.success) {
      setOnedriveClientId('');
      setOnedriveClientSecret('');
      setGdriveClientId('');
      setGdriveClientSecret('');
      alert('Usunięto konfigurację');
    } else alert('Błąd: ' + (j.error||'unknown'));
  };

  const handleShowTokens = async () => {
    const res = await fetch('/auth/tokens');
    const j = await res.json();
    alert(`OneDrive token saved: ${j.onedrive}\nGoogle Drive token saved: ${j.gdrive}`);
  };

  const handleClearTokens = async () => {
    if (!confirm('Wyczyścić przechowywane tokeny?')) return;
    const res = await fetch('/auth/tokens/clear', { method: 'POST' });
    const j = await res.json();
    if (j.success) alert('Tokeny wyczyszczone'); else alert('Błąd');
  };

  return (
    <div className="card">
      <h2>Konfiguracja</h2>
      <p className="muted" style={{ marginTop: 0 }}>Podaj CLIENT_ID i CLIENT_SECRET (wymagany do OAuth) dla obu usług.</p>
      
      <h3 style={{ marginTop: '16px', fontSize: '1rem', color: 'var(--accent)' }}>OneDrive</h3>
      <div className="stack" style={{ display: 'grid', gap: '8px', marginTop: '8px' }}>
        <input placeholder="OneDrive CLIENT_ID" value={onedriveClientId} onChange={e => setOnedriveClientId(e.target.value)} />
        <input placeholder="OneDrive CLIENT_SECRET (dla OAuth)" type="password" value={onedriveClientSecret} onChange={e => setOnedriveClientSecret(e.target.value)} />
      </div>
      
      <h3 style={{ marginTop: '16px', fontSize: '1rem', color: 'var(--accent)' }}>Google Drive</h3>
      <div className="stack" style={{ display: 'grid', gap: '8px', marginTop: '8px' }}>
        <input placeholder="Google Drive CLIENT_ID" value={gdriveClientId} onChange={e => setGdriveClientId(e.target.value)} />
        <input placeholder="Google Drive CLIENT_SECRET (dla OAuth)" type="password" value={gdriveClientSecret} onChange={e => setGdriveClientSecret(e.target.value)} />
      </div>
      
      <div className="stack" style={{ display: 'grid', gap: '8px', marginTop: '16px' }}>
        <input placeholder="Passphrase (służy do szyfrowania)" type="password" value={passphrase} onChange={e => setPassphrase(e.target.value)} />
      </div>
      
      <div className="flex" style={{ flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
        <button onClick={handleSave}>Zapisz konfigurację</button>
        <button onClick={handleLoad}>Wczytaj konfigurację</button>
        <button onClick={handleDelete}>Usuń konfigurację</button>
      </div>
      <div className="flex" style={{ flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
        <button onClick={handleShowTokens}>Pokaż status tokenów</button>
        <button onClick={handleClearTokens}>Wyczyść tokeny</button>
      </div>
    </div>
  );
}

export default ConfigPanel;
