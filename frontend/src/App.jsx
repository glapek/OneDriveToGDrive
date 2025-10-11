import React, { useCallback, useEffect, useMemo, useState } from 'react';
import LoginForm from './components/LoginForm';
import FileList from './components/FileList';
import TransferPanel from './components/TransferPanel';
import ConfigPanel from './components/ConfigPanel';
import SelectedPanel from './components/SelectedPanel';
import HealthPanel from './components/HealthPanel';
import ThemeToggle from './components/ThemeToggle';
import StatisticsPanel from './components/StatisticsPanel';
import PreviewModal from './components/PreviewModal';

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

  const socketBadge = useMemo(() => (
    <span className={`badge ${wsStatus === 'connected' ? 'ok' : 'pending'}`}>
      {wsStatus === 'connected' ? 'WS online' : 'WS offline'}
    </span>
  ), [wsStatus]);

  return (
    <div className="container">
      <ThemeToggle />
      <header className="hero-card">
        <div>
          <h1>OneDrive ↔ Google Drive Transfer</h1>
          <p className="muted">Skonfiguruj połączenia, zaloguj się i przenieś pliki między chmurami.</p>
        </div>
        {socketBadge}
      </header>
      <HealthPanel />
      <main className="layout">
        <section>
          <ConfigPanel onConfigChanged={handleRefreshStats} />
          <LoginForm />
          <StatisticsPanel refreshToken={statsToken} />
        </section>
        <section>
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
        </section>
      </main>
      <PreviewModal file={previewFile} onClose={() => setPreviewFile(null)} />
    </div>
  );
}

export default App;
