import React, { useEffect, useState } from 'react';

function HealthPanel() {
  const [health, setHealth] = useState(null);
  const [tokens, setTokens] = useState(null);

  const ping = async () => {
    try {
      const h = await fetch('/health');
      const hj = await h.json();
      setHealth(hj.ok === true);
    } catch (e) {
      console.error('health ping error', e);
      setHealth(false);
    }
    try {
      const t = await fetch('/auth/tokens');
      const tj = await t.json();
      setTokens(tj);
    } catch (e) {
      console.error('tokens ping error', e);
      setTokens({ onedrive: false, gdrive: false });
    }
  };

  useEffect(() => { ping(); const id = setInterval(ping, 5000); return () => clearInterval(id); }, []);

  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div>
          <strong>Backend:</strong> {health === null ? '...' : (health ? <span style={{ color: '#86efac' }}>OK</span> : <span style={{ color: '#fca5a5' }}>OFF</span>)}
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <strong>Tokens:</strong> {tokens ? `OD:${tokens.onedrive ? 'yes' : 'no'} · GD:${tokens.gdrive ? 'yes' : 'no'}` : '...'}
        </div>
      </div>
    </div>
  );
}

export default HealthPanel;
