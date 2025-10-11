import React, { useEffect, useRef, useState } from 'react';

function LoginForm() {
  const [onedriveToken, setOnedriveToken] = useState('');
  const [gdriveToken, setGdriveToken] = useState('');
  const [status, setStatus] = useState({ onedrive: false, gdrive: false });
  const [feedback, setFeedback] = useState(null);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    fetchStatus();
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const showFeedback = (text, tone = 'info') => {
    setFeedback({ text, tone });
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 4000);
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch('/auth/tokens');
      const data = await res.json();
      setStatus(data || { onedrive: false, gdrive: false });
    } catch (err) {
      console.error('fetchStatus error:', err);
      setStatus({ onedrive: false, gdrive: false });
      showFeedback('Nie udało się sprawdzić statusu tokenów.', 'error');
    }
  };

  const startOAuth = async (provider) => {
    const endpoint = provider === 'onedrive' ? '/auth/onedrive/oauth' : '/auth/gdrive/oauth';
    try {
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error('Nie udało się zainicjować OAuth');
      const data = await res.json();
      if (!data.url) throw new Error('Brak adresu autoryzacji');
      const popup = window.open(data.url, `${provider}-oauth`, 'width=640,height=760');
      if (!popup) throw new Error('Popup został zablokowany');
      const pollTimer = setInterval(() => {
        if (popup.closed) {
          clearInterval(pollTimer);
          fetchStatus();
          showFeedback(`${provider === 'onedrive' ? 'OneDrive' : 'Google Drive'} OAuth zakończony.`, 'success');
        }
      }, 500);
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  };

  const submitToken = async (provider) => {
    const token = provider === 'onedrive' ? onedriveToken.trim() : gdriveToken.trim();
    if (!token) {
      showFeedback('Podaj token dostępu.', 'warning');
      return;
    }
    try {
      const res = await fetch(`/auth/${provider}/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload.success) {
        throw new Error(payload.error || 'Nie udało się zapisać tokena');
      }
      if (provider === 'onedrive') setOnedriveToken('');
      else setGdriveToken('');
      showFeedback('Token zapisany.', 'success');
      fetchStatus();
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  };

  const clearTokens = async () => {
    try {
      const res = await fetch('/auth/tokens/clear', { method: 'POST' });
      if (!res.ok) throw new Error('Nie udało się wyczyścić tokenów');
      showFeedback('Tokeny wyczyszczone.', 'success');
      fetchStatus();
    } catch (err) {
      showFeedback(err.message, 'error');
    }
  };

  return (
    <div className="card">
      <div className="card-header flex-between">
        <span>🔐 Connections</span>
        <div className="flex gap-sm">
          <button className="btn btn-ghost btn-sm" onClick={fetchStatus}>🔄 Refresh</button>
          <button className="btn btn-ghost btn-sm" onClick={clearTokens}>🗑️ Clear</button>
        </div>
      </div>
      <div className="card-body">
        <div className="flex gap-sm mb-md" style={{ flexWrap: 'wrap' }}>
          <span className={`badge ${status.onedrive ? 'badge-success' : 'badge-warning'}`}>
            OneDrive {status.onedrive ? 'connected' : 'offline'}
          </span>
          <span className={`badge ${status.gdrive ? 'badge-success' : 'badge-warning'}`}>
            Google Drive {status.gdrive ? 'connected' : 'offline'}
          </span>
        </div>

        <div className="grid grid-2" style={{ gap: 'var(--spacing-lg)' }}>
          <div>
            <div className="section-title">OAuth Sign-In</div>
            <p className="muted" style={{ marginBottom: '12px' }}>Otwiera nowe okno przeglądarki z logowaniem.</p>
            <div className="flex" style={{ flexDirection: 'column', gap: '12px' }}>
              <button className="btn btn-primary" onClick={() => startOAuth('onedrive')}>Sign in with OneDrive</button>
              <button className="btn btn-primary" onClick={() => startOAuth('gdrive')}>Sign in with Google Drive</button>
            </div>
          </div>

          <div>
            <div className="section-title">Manual Tokens</div>
            <p className="muted" style={{ marginBottom: '12px' }}>Dla konta testowego lub niestandardowych uprawnień.</p>
            <div className="input-group">
              <label className="input-label">OneDrive Token</label>
              <input
                className="input"
                type="text"
                placeholder="Paste OneDrive access token"
                value={onedriveToken}
                onChange={e => setOnedriveToken(e.target.value)}
              />
              <button className="btn btn-secondary" onClick={() => submitToken('onedrive')}>
                Save OneDrive Token
              </button>
            </div>
            <div className="input-group">
              <label className="input-label">Google Drive Token</label>
              <input
                className="input"
                type="text"
                placeholder="Paste Google Drive token"
                value={gdriveToken}
                onChange={e => setGdriveToken(e.target.value)}
              />
              <button className="btn btn-secondary" onClick={() => submitToken('gdrive')}>
                Save Google Token
              </button>
            </div>
          </div>
        </div>

        {feedback && (
          <div
            style={{
              marginTop: '16px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-lg)',
              background: feedback.tone === 'error' ? 'rgba(255,59,48,0.12)' : feedback.tone === 'success' ? 'rgba(52,199,89,0.12)' : 'var(--surface-secondary)',
              color: feedback.tone === 'error' ? 'var(--danger)' : feedback.tone === 'success' ? 'var(--success)' : 'var(--text-secondary)'
            }}
          >
            {feedback.text}
          </div>
        )}
      </div>
    </div>
  );
}

export default LoginForm;
