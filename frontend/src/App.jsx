import React, { useCallback, useEffect, useState, useMemo } from 'react';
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
import GlobalProgressBar from './components/GlobalProgressBar';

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
  const [configSnapshot, setConfigSnapshot] = useState(null);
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
    if (!configSnapshot?.notifications?.push?.enabled) return;
    setupPushNotifications();
  }, [configSnapshot?.notifications?.push?.enabled, setupPushNotifications]);

  // SSL Setup Wizard przy pierwszym uruchomieniu
  useEffect(() => {
    const sslSetupComplete = localStorage.getItem('ssl-setup-complete');
    if (!sslSetupComplete && window.location.protocol === 'http:') {
      setShowSSLWizard(true);
    }
  }, []);

  useEffect(() => {
    const fetchCurrentConfig = async () => {
      try {
        const res = await fetch('/auth/config/current');
        if (!res.ok) return;
        const payload = await res.json();
        if (payload.success && payload.data) {
          setConfigSnapshot(payload.data);
        }
      } catch (err) {
        console.warn('Config fetch failed:', err.message);
      }
    };
    fetchCurrentConfig();
  }, []);

  const handleSaveSettings = async (formState) => {
    const { passphrase, onedrive, gdrive, notifications } = formState;
    const payload = {
      passphrase,
      data: {
        onedrive,
        gdrive,
        notifications
      }
    };

    const res = await fetch('/auth/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const responseData = await res.json().catch(() => ({}));
    if (!res.ok || !responseData.success) {
      throw new Error(responseData.error || 'Failed to save configuration');
    }

    setConfigSnapshot(payload.data);

    if (payload.data.notifications?.push?.enabled) {
      await setupPushNotifications();
    }

    alert('✅ Settings saved!');
    return { success: true, data: payload.data };
  };

  const handleConfigLoaded = useCallback((data) => {
    if (data) {
      setConfigSnapshot(data);
    }
  }, []);

  // Oblicz globalne statystyki transferu
  const globalStats = useMemo(() => {
    const entries = Object.values(progressMap);
    if (entries.length === 0) {
      return {
        totalFiles: 0,
        completedFiles: 0,
        currentFile: null,
        currentProgress: 0,
        currentSpeed: 0,
        avgSpeed: 0,
        totalSize: 0,
        transferredSize: 0
      };
    }

    const completed = entries.filter(e => e.stage === 'done' || e.stage === 'error').length;
    const active = entries.find(e => e.stage && e.stage !== 'done' && e.stage !== 'error' && e.stage !== 'queued');
    
    const totalSize = entries.reduce((sum, e) => sum + (e.size || 0), 0);
    const transferredSize = entries.reduce((sum, e) => {
      if (e.stage === 'done') return sum + (e.size || 0);
      return sum + (e.transferred || 0);
    }, 0);

    const speeds = entries.filter(e => e.avgSpeed > 0).map(e => e.avgSpeed);
    const avgSpeed = speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;

    return {
      totalFiles: entries.length,
      completedFiles: completed,
      currentFile: active?.fileName || null,
      currentProgress: active?.progress || 0,
      currentSpeed: active?.speed || 0,
      avgSpeed,
      totalSize,
      transferredSize
    };
  }, [progressMap]);

  return (
    <div className="app-shell">
      <ThemeToggle />

      {/* Global Progress Bar */}
      {globalStats.totalFiles > 0 && (
        <GlobalProgressBar {...globalStats} />
      )}

      <header className="header">`
        <div className="header-content">
          <div>
            <h1>OneDrive ↔ Google Drive Bridge</h1>
            <p className="muted" style={{ marginTop: '4px' }}>Synchronize files between Microsoft OneDrive and Google Drive securely.</p>
          </div>
          <div className="header-actions">
            <span className={`badge ${wsStatus === 'connected' ? 'badge-success' : 'badge-warning'}`}>
              {wsStatus === 'connected' ? 'WS Connected' : 'WS Offline'}
            </span>
            <button
              className="btn btn-secondary"
              onClick={() => setShowSettings(true)}
            >
              ⚙️ Settings
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="app-layout">
          <div className="left-col">
            <LoginForm />
            <HealthPanel />
            <StatisticsPanel refreshToken={statsToken} />
          </div>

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
        </div>
      </main>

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
          config={configSnapshot}
          onSave={handleSaveSettings}
          onConfigLoaded={handleConfigLoaded}
        />
      )}

      <PreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}

export default App;
