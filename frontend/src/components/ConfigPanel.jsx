import { useState } from 'react';
import PropTypes from 'prop-types';

function ConfigPanel({ onConfigChanged }) {
  const [onedriveClientId, setOnedriveClientId] = useState('');
  const [onedriveClientSecret, setOnedriveClientSecret] = useState('');
  const [gdriveClientId, setGdriveClientId] = useState('');
  const [gdriveClientSecret, setGdriveClientSecret] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [emailFrom, setEmailFrom] = useState('');
  const [emailTo, setEmailTo] = useState('');
  const [emailHost, setEmailHost] = useState('');
  const [emailPort, setEmailPort] = useState(587);
  const [emailSecure, setEmailSecure] = useState(false);
  const [emailUser, setEmailUser] = useState('');
  const [emailPass, setEmailPass] = useState('');
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushPublicKey, setPushPublicKey] = useState('');
  const [pushPrivateKey, setPushPrivateKey] = useState('');
  const [pushSubject, setPushSubject] = useState('mailto:admin@example.com');

  const handleSave = async () => {
    if (!passphrase) {
      alert('Passphrase jest wymagany do zapisania konfiguracji.');
      return;
    }

    const data = {
      onedrive: {
        clientId: onedriveClientId,
        clientSecret: onedriveClientSecret || undefined
      },
      gdrive: {
        clientId: gdriveClientId,
        clientSecret: gdriveClientSecret || undefined
      },
      notifications: {}
    };

    if (emailEnabled) {
      data.notifications.email = {
        enabled: true,
        from: emailFrom,
        to: emailTo,
        host: emailHost,
        port: Number(emailPort) || 587,
        secure: emailSecure,
        user: emailUser,
        pass: emailPass
      };
    }

    if (pushEnabled) {
      data.notifications.push = {
        enabled: true,
        publicKey: pushPublicKey,
        privateKey: pushPrivateKey,
        subject: pushSubject
      };
    }

    if (!Object.keys(data.notifications).length) {
      delete data.notifications;
    }

    const res = await fetch('/auth/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase, data })
    });
    const j = await res.json();
    if (j.success) {
      alert('Zapisano konfigurację');
      onConfigChanged?.();
    } else {
      alert('Błąd: ' + (j.error || 'unknown'));
    }
  };

  const handleLoad = async () => {
    const p = prompt('Passphrase to load config');
    if (!p) return;
    const res = await fetch('/auth/config/load', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: p })
    });
    const j = await res.json();
    if (j.success) {
      setOnedriveClientId(j.data.onedrive?.clientId || '');
      setOnedriveClientSecret(j.data.onedrive?.clientSecret || '');
      setGdriveClientId(j.data.gdrive?.clientId || '');
      setGdriveClientSecret(j.data.gdrive?.clientSecret || '');
      const emailCfg = j.data.notifications?.email;
      const pushCfg = j.data.notifications?.push;
      setEmailEnabled(!!emailCfg?.enabled);
      setEmailFrom(emailCfg?.from || '');
      setEmailTo(emailCfg?.to || '');
      setEmailHost(emailCfg?.host || '');
      setEmailPort(emailCfg?.port || 587);
      setEmailSecure(!!emailCfg?.secure);
      setEmailUser(emailCfg?.user || '');
      setEmailPass(emailCfg?.pass || '');
      setPushEnabled(!!pushCfg?.enabled);
      setPushPublicKey(pushCfg?.publicKey || '');
      setPushPrivateKey(pushCfg?.privateKey || '');
      setPushSubject(pushCfg?.subject || 'mailto:admin@example.com');
      alert('Załadowano konfigurację');
      onConfigChanged?.();
    } else {
      alert('Błąd: ' + (j.error || 'unknown'));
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
      setEmailEnabled(false);
      setPushEnabled(false);
      alert('Usunięto konfigurację');
      onConfigChanged?.();
    } else alert('Błąd: ' + (j.error || 'unknown'));
  };

  const handleShowTokens = async () => {
    const res = await fetch('/auth/tokens');
    const j = await res.json();
    alert(`OneDrive token zapisany: ${j.onedrive}\nGoogle Drive token zapisany: ${j.gdrive}`);
  };

  const handleClearTokens = async () => {
    if (!confirm('Wyczyścić przechowywane tokeny?')) return;
    const res = await fetch('/auth/tokens/clear', { method: 'POST' });
    const j = await res.json();
    if (j.success) alert('Tokeny wyczyszczone'); else alert('Błąd');
  };

  const sendTestEmail = async () => {
    const res = await fetch('/notifications/email/test', { method: 'POST' });
    const data = await res.json();
    if (data.success) alert('Wysłano testowy e-mail');
    else alert('Błąd wysyłki: ' + (data.error || 'unknown'));
  };

  return (
    <div className="card">
      <h2>Konfiguracja</h2>
      <p className="muted" style={{ marginTop: 0 }}>Podaj CLIENT_ID i CLIENT_SECRET (wymagany do OAuth) dla obu usług.</p>

      <h3 style={{ marginTop: '16px', fontSize: '1rem', color: 'var(--accent)' }}>OneDrive</h3>
      <div className="stack" style={{ display: 'grid', gap: '8px', marginTop: '8px' }}>
        <input placeholder="OneDrive CLIENT_ID" value={onedriveClientId} onChange={(e) => setOnedriveClientId(e.target.value)} />
        <input placeholder="OneDrive CLIENT_SECRET (dla OAuth)" type="password" value={onedriveClientSecret} onChange={(e) => setOnedriveClientSecret(e.target.value)} />
      </div>

      <h3 style={{ marginTop: '16px', fontSize: '1rem', color: 'var(--accent)' }}>Google Drive</h3>
      <div className="stack" style={{ display: 'grid', gap: '8px', marginTop: '8px' }}>
        <input placeholder="Google Drive CLIENT_ID" value={gdriveClientId} onChange={(e) => setGdriveClientId(e.target.value)} />
        <input placeholder="Google Drive CLIENT_SECRET (dla OAuth)" type="password" value={gdriveClientSecret} onChange={(e) => setGdriveClientSecret(e.target.value)} />
      </div>

      <div className="stack" style={{ display: 'grid', gap: '8px', marginTop: '16px' }}>
        <input placeholder="Passphrase (służy do szyfrowania)" type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} />
      </div>

      <section className="notifications" style={{ marginTop: '16px' }}>
        <h3 style={{ fontSize: '1rem', color: 'var(--accent)' }}>Powiadomienia e-mail</h3>
        <label className="muted" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
          <input type="checkbox" checked={emailEnabled} onChange={(e) => setEmailEnabled(e.target.checked)} /> Włącz automatyczne raporty e-mail
        </label>
        {emailEnabled && (
          <div className="stack" style={{ display: 'grid', gap: '8px', marginTop: '8px' }}>
            <input placeholder="Adres nadawcy (from)" value={emailFrom} onChange={(e) => setEmailFrom(e.target.value)} />
            <input placeholder="Adresy odbiorców (to)" value={emailTo} onChange={(e) => setEmailTo(e.target.value)} />
            <input placeholder="Host SMTP" value={emailHost} onChange={(e) => setEmailHost(e.target.value)} />
            <input placeholder="Port" type="number" value={emailPort} onChange={(e) => setEmailPort(e.target.value)} />
            <label className="muted" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={emailSecure} onChange={(e) => setEmailSecure(e.target.checked)} /> Bezpieczne połączenie (TLS)
            </label>
            <input placeholder="Użytkownik SMTP" value={emailUser} onChange={(e) => setEmailUser(e.target.value)} />
            <input placeholder="Hasło SMTP" type="password" value={emailPass} onChange={(e) => setEmailPass(e.target.value)} />
            <button onClick={sendTestEmail}>Wyślij testowy e-mail</button>
          </div>
        )}
      </section>

      <section className="notifications" style={{ marginTop: '16px' }}>
        <h3 style={{ fontSize: '1rem', color: 'var(--accent)' }}>Powiadomienia Web Push</h3>
        <label className="muted" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
          <input type="checkbox" checked={pushEnabled} onChange={(e) => setPushEnabled(e.target.checked)} /> Włącz Web Push (wymaga kluczy VAPID)
        </label>
        {pushEnabled && (
          <div className="stack" style={{ display: 'grid', gap: '8px', marginTop: '8px' }}>
            <textarea placeholder="Publiczny klucz VAPID" value={pushPublicKey} onChange={(e) => setPushPublicKey(e.target.value)} rows={2} />
            <textarea placeholder="Prywatny klucz VAPID" value={pushPrivateKey} onChange={(e) => setPushPrivateKey(e.target.value)} rows={2} />
            <input placeholder="Subject (np. mailto:admin@example.com)" value={pushSubject} onChange={(e) => setPushSubject(e.target.value)} />
            <p className="muted">Po zapisaniu konfiguracji przeglądarka spróbuje zapisać subskrypcję push.</p>
          </div>
        )}
      </section>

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

ConfigPanel.propTypes = {
  onConfigChanged: PropTypes.func
};

export default ConfigPanel;
