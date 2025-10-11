import React, { useCallback, useEffect, useMemo, useState } from 'react';
import './styles-modern.css';
import LoginForm from './components/LoginForm';
import FileList from './components/FileList';
import TransferPanel from './components/TransferPanel';
import SelectedPanel from './components/SelectedPanel';
import HealthPanel from './components/HealthPanel';
import ThemeToggle from './components/ThemeToggle';
import StatisticsPanel from './components/StatisticsPanel';
import PreviewModal from './components/PreviewModal';
import SSLSetupWizard from './components/SSLSetupWizard';
import SettingsModal from './components/SettingsModal';

const STORAGE_KEY = 'bridge-client-id';

function generateClientId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `client-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function App() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewFile, setPreviewFile] = useState(null);
  const [progressMap, setProgressMap] = useState({});
  const [wsStatus, setWsStatus] = useState('disconnected');
  const [statsToken, setStatsToken] = useState(0);
  const [showSSLWizard, setShowSSLWizard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [clientId, setClientId] = useState(() => {
    if (typeof window === 'undefined') return generateClientId();
    const existing = window.localStorage.getItem(STORAGE_KEY);
    if (existing) return existing;
    const generated = generateClientId();
    window.localStorage.setItem(STORAGE_KEY, generated);
    return generated;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, clientId);
    }
  }, [clientId]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let socket;
    let reconnectTimer;

    function connect() {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const socketUrl = `${protocol}://${window.location.host}/ws?clientId=${clientId}`;
      socket = new WebSocket(socketUrl);
      socket.onopen = () => {
        setWsStatus('connected');
      };
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'connected' && message.clientId && message.clientId !== clientId) {
            setClientId(message.clientId);
            return;
          }
          if (message.type === 'transfer-progress' && message.fileId) {
            setProgressMap((prev) => ({
              ...prev,
              [`${message.direction || 'transfer'}:${message.fileId}`]: {
                ...message,
                receivedAt: Date.now()
              }
            }));
          }
        } catch (err) {
          console.warn('Nie udało się sparsować wiadomości WebSocket:', err);
        }
      };
      socket.onclose = () => {
        setWsStatus('disconnected');
        reconnectTimer = setTimeout(connect, 3000);
      };
      socket.onerror = () => {
        try {
          socket.close();
        } catch {
          /* ignore */
        }
      };
    }

    connect();
    return () => {
      clearTimeout(reconnectTimer);
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [clientId]);

  const clearSelected = useCallback(() => setSelectedFiles([]), []);

  const handleRefreshStats = useCallback(() => {
    setStatsToken((token) => token + 1);
  }, []);

  const handleTransferStart = useCallback(() => {
    setProgressMap({});
  }, []);

  const urlBase64ToUint8Array = useCallback((base64String) => {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; i += 1) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }, []);

  const setupPushNotifications = useCallback(async () => {
  if (typeof window === 'undefined') return;
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || typeof Notification === 'undefined') return;
    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js');
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return;

      const response = await fetch('/notifications/push/public-key');
      if (!response.ok) return;
      const { publicKey } = await response.json();
      if (!publicKey) return;

  const convertedKey = urlBase64ToUint8Array(publicKey);
  const existingSub = await registration.pushManager.getSubscription();
  const sub = existingSub || await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: convertedKey });
      await fetch('/notifications/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: sub })
      });
    } catch (err) {
      console.warn('Push registration failed:', err.message);
    }
  }, [urlBase64ToUint8Array]);

  useEffect(() => {
    setupPushNotifications();
  }, [setupPushNotifications]);

  // SSL Setup Wizard przy pierwszym uruchomieniu
  useEffect(() => {
    const sslSetupComplete = localStorage.getItem('ssl-setup-complete');
    if (!sslSetupComplete && window.location.protocol === 'http:') {
      setShowSSLWizard(true);
    }
  }, []);

  const handleSaveSettings = async (formData) => {
    try {
      const res = await fetch('/auth/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        alert('✅ Settings saved!');
        
        // Jeśli push notifications włączone, setup subscription
        if (formData.push.enabled) {
          await setupPushNotifications();
        }
      }
    } catch (err) {
      alert('❌ Save failed: ' + err.message);
    }
  };

  return (
    <div>
      {/* HEADER */}
      <div style={{ textAlign: 'center', marginBottom: '2em', padding: '1em' }}>
        <h1 style={{ margin: '0 0 0.5em 0', fontSize: '2em', fontWeight: '600' }}>
          OneDrive ↔ Google Drive Transfer
        </h1>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1em', alignItems: 'center' }}>
          {wsStatus === 'connected' && (
            <span className="badge badge-success">WS Online</span>
          )}
          <button 
            className="btn btn-secondary"
            onClick={() => setShowSettings(true)}
          >
            ⚙️ Settings
          </button>
        </div>
      </div>

      <div className="app-layout">
      {/* LEFT COLUMN */}
      <div className="left-col">
        <LoginForm />
        <StatisticsPanel refreshToken={statsToken} />
      </div>

      {/* RIGHT COLUMN */}
      <div className="right-col">
        <FileList
          clientId={clientId}
          selectedFiles={selectedFiles}
          onSelectionChange={setSelectedFiles}
          onPreview={setPreviewFile}
          onUploadComplete={handleRefreshStats}
        />
        <SelectedPanel files={selectedFiles} onClear={clearSelected} />
        <TransferPanel
          clientId={clientId}
          selectedFiles={selectedFiles}
          progressMap={progressMap}
          onTransferStart={handleTransferStart}
          onSummarySent={handleRefreshStats}
        />
      </div>

      {/* MODALS */}
      {showSSLWizard && (
        <SSLSetupWizard
          onComplete={() => {
            localStorage.setItem('ssl-setup-complete', 'true');
            setShowSSLWizard(false);
          }}
          onSkip={() => {
            localStorage.setItem('ssl-setup-complete', 'true');
            setShowSSLWizard(false);
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          config={{}}  // TODO: load current config
          onSave={handleSaveSettings}
        />
      )}

      <PreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />

      {/* MODALS */}
      {showSSLWizard && (
        <SSLSetupWizard
          onComplete={() => {
            localStorage.setItem('ssl-setup-complete', 'true');
            setShowSSLWizard(false);
          }}
          onSkip={() => {
            localStorage.setItem('ssl-setup-complete', 'true');
            setShowSSLWizard(false);
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
          config={{}}  // TODO: load current config
          onSave={handleSaveSettings}
        />
      )}
    </div>
    </div>
  );
}

export default App;
