# 🎯 FRONTEND INTEGRATION TODO

## KROK 1: App.jsx - Podstawowa struktura

### 1.1 Imports

```jsx
// Zamień:
// import './styles.css';
import './styles-modern.css';

// Dodaj:
import SSLSetupWizard from './components/SSLSetupWizard';
import SettingsModal from './components/SettingsModal';
```

### 1.2 State Management

```jsx
function App() {
  // Istniejące state...
  const [tokens, setTokens] = useState({ onedrive: null, gdrive: null });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [wsOnline, setWsOnline] = useState(false);
  // ... etc

  // NOWE:
  const [showSSLWizard, setShowSSLWizard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // ...
}
```

### 1.3 SSL Wizard przy pierwszym uruchomieniu

```jsx
useEffect(() => {
  // Sprawdź czy SSL setup był już pokazany
  const sslSetupComplete = localStorage.getItem('ssl-setup-complete');
  
  // Jeśli HTTP i nie było setupu, pokaż wizard
  if (!sslSetupComplete && window.location.protocol === 'http:') {
    setShowSSLWizard(true);
  }
}, []);
```

### 1.4 Header z Settings button

```jsx
return (
  <div className="app">
    {/* HEADER */}
    <div className="header">
      <div className="header-content">
        <h1>OneDrive ↔ Google Drive Transfer</h1>
        <div className="header-actions">
          {wsOnline && (
            <span className="badge badge-success">WS Online</span>
          )}
          <button 
            className="btn btn-secondary"
            onClick={() => setShowSettings(true)}
          >
            ⚙️  Settings
          </button>
        </div>
      </div>
    </div>

    {/* MAIN CONTENT */}
    <div className="container">
      {/* ... existing components ... */}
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
  </div>
);
```

### 1.5 handleSaveSettings

```jsx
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
        await setupPushNotifications(formData.push.publicKey);
      }
    }
  } catch (err) {
    alert('❌ Save failed: ' + err.message);
  }
};
```

---

## KROK 2: Aktualizacja komponentów

### 2.1 FileList.jsx

**Zamień klasy:**

```jsx
// PRZED:
<div className="file-panel">
  <div className="file-list">
    <div className="file-row">
      <span className="file-name">document.pdf</span>
    </div>
  </div>
</div>

// PO (bez zmian - styles-modern.css ma te same klasy!):
// Klasy pozostają takie same, ale teraz używają nowego designu
```

**UWAGA:** `styles-modern.css` używa tych samych nazw klas co `styles.css`, więc większość komponentów zadziała bez zmian!

### 2.2 TransferPanel.jsx

**Dodaj TransferOptions:**

```jsx
import TransferOptions from './TransferOptions';

function TransferPanel({ selectedFiles, tokens, clientId, progressMap }) {
  const [transferOptions, setTransferOptions] = useState({
    targetFolderId: 'root',
    addTimestamp: false,
    removeAfterTransfer: false
  });

  const handleTransfer = async (options) => {
    setTransferOptions(options);
    
    // Dla każdego pliku:
    for (const file of selectedFiles) {
      await fetch('/files/onedrive-to-gdrive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileId: file.id,
          fileName: file.name,
          size: file.size,
          isFolder: file.folder,
          sourceToken: tokens.onedrive,
          targetToken: tokens.gdrive,
          clientId,
          ...options  // targetFolderId, addTimestamp, removeAfterTransfer
        })
      });
    }
  };

  return (
    <div className="card">
      <div className="card-header">Transfer</div>
      <div className="card-body">
        <TransferOptions
          selectedFiles={selectedFiles}
          onTransfer={handleTransfer}
        />
        
        {/* Progress bars */}
        {selectedFiles.map(file => {
          const progress = progressMap[file.id];
          return (
            <div key={file.id} className="progress-container">
              <div>{file.name}</div>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${progress?.progress || 0}%` }}
                />
              </div>
              <div className="progress-text">{progress?.stage || 'waiting'}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

### 2.3 StatisticsPanel.jsx

**Dodaj collapse:**

```jsx
function StatisticsPanel({ stats, onRefresh }) {
  const [collapsed, setCollapsed] = useState(
    localStorage.getItem('stats-collapsed') === 'true'
  );

  const toggleCollapse = () => {
    setCollapsed(prev => {
      localStorage.setItem('stats-collapsed', String(!prev));
      return !prev;
    });
  };

  return (
    <div className="card">
      <div className="card-header flex-between">
        <span>📊 Statistics</span>
        <button 
          className="btn btn-ghost btn-sm" 
          onClick={toggleCollapse}
        >
          {collapsed ? '▼ Show' : '▲ Hide'}
        </button>
      </div>
      
      {!collapsed && (
        <div className="card-body">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Transfers</div>
              <div className="stat-value">{stats.totalTransfers}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Success Rate</div>
              <div className="stat-value">
                {((stats.successes / stats.totalTransfers) * 100).toFixed(1)}%
              </div>
            </div>
            {/* ... więcej statystyk ... */}
          </div>
          
          <button className="btn btn-secondary" onClick={onRefresh}>
            🔄 Refresh
          </button>
        </div>
      )}
    </div>
  );
}
```

### 2.4 LoginForm.jsx

**Użyj nowych klas:**

```jsx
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
    
    <button className="btn btn-primary btn-lg" onClick={handleLogin}>
      Login
    </button>
  </div>
</div>
```

---

## KROK 3: Usunięcia

### 3.1 ConfigPanel.jsx

**USUŃ z main view** - teraz w SettingsModal!

```jsx
// PRZED:
<ConfigPanel config={config} onSave={handleSave} />

// PO:
// Usunięte - konfiguracja teraz w SettingsModal dostępnym przez przycisk w headerze
```

---

## KROK 4: Testing Checklist

### 4.1 Visual Testing

- [ ] Header wygląda modern (glassmorphism, backdrop-filter)
- [ ] Buttons mają rounded corners (pill shape)
- [ ] Cards mają subtle shadows
- [ ] Progress bars mają shimmer animation
- [ ] Modals mają slide-up animation
- [ ] Dark mode działa (jeśli system w dark mode)

### 4.2 Functional Testing

- [ ] SSL Wizard pojawia się przy pierwszym uruchomieniu (HTTP)
- [ ] Settings modal otwiera się z przycisku ⚙️
- [ ] Wszystkie 4 zakładki w Settings działają
- [ ] Transfer Options pokazuje się w TransferPanel
- [ ] Timestamp checkbox działa
- [ ] Remove after transfer ma confirmation
- [ ] Statistics collapse/expand działa
- [ ] WebSocket progress bars się aktualizują

### 4.3 SSL Testing

```bash
# 1. Uruchom backend HTTP:
TEST_MODE=true node backend/index.js

# 2. Otwórz aplikację - SSL Wizard się pojawi

# 3. Generate certificate

# 4. Follow instructions (install cert)

# 5. Restart z HTTPS:
USE_HTTPS=true TEST_MODE=true node backend/index.js

# 6. Sprawdź https://localhost:3001
```

### 4.4 Transfer Testing

- [ ] Transfer pojedynczego pliku
- [ ] Transfer folderu (rekursywny)
- [ ] Transfer z timestamp (sprawdź nazwę w target)
- [ ] Transfer z remove after (sprawdź czy źródło usunięte)
- [ ] Transfer do custom target folder

---

## KROK 5: Performance Optimization (Opcjonalne)

### 5.1 Code Splitting

```jsx
// App.jsx
import { lazy, Suspense } from 'react';

const SettingsModal = lazy(() => import('./components/SettingsModal'));
const SSLSetupWizard = lazy(() => import('./components/SSLSetupWizard'));

// Użyj z Suspense:
<Suspense fallback={<div className="spinner" />}>
  {showSettings && <SettingsModal ... />}
</Suspense>
```

### 5.2 Memoization

```jsx
import { useMemo, useCallback } from 'react';

// Dla drogich obliczeń:
const filteredFiles = useMemo(() => {
  return files.filter(f => f.name.includes(searchTerm));
}, [files, searchTerm]);

// Dla callbacks przekazywanych do child components:
const handleTransfer = useCallback(async (options) => {
  // ...
}, [selectedFiles, tokens]);
```

---

## KROK 6: Final Build & Deploy

```bash
# 1. Lint check:
npm run lint

# 2. Fix any issues

# 3. Build frontend:
npm run build:frontend

# 4. Start backend:
USE_HTTPS=true node backend/index.js

# 5. Open https://localhost:3001

# 6. Test all features

# 7. Commit:
git add .
git commit -m "feat: modern UI, folder transfer, SSL setup, settings modal"
git push
```

---

## Estimated Time

- **KROK 1 (App.jsx):** 30 min
- **KROK 2 (Components):** 45 min
- **KROK 3 (Cleanup):** 10 min
- **KROK 4 (Testing):** 30 min
- **KROK 5 (Optimization):** 20 min (optional)
- **KROK 6 (Deploy):** 15 min

**Total:** ~2.5 godziny

---

## Troubleshooting

### Problem: Styles nie działają
**Solution:** Sprawdź czy w App.jsx:
```jsx
import './styles-modern.css';  // NIE styles.css!
```

### Problem: SSL Wizard nie pojawia się
**Solution:** 
```jsx
// Wyczyść localStorage:
localStorage.removeItem('ssl-setup-complete');
// Reload page
```

### Problem: Modals nie zamykają się
**Solution:** Sprawdź event propagation:
```jsx
<div className="modal-backdrop" onClick={onClose}>
  <div className="modal" onClick={e => e.stopPropagation()}>
    {/* content */}
  </div>
</div>
```

### Problem: Progress bars nie animują się
**Solution:** Sprawdź czy WebSocket działa:
```jsx
console.log('WS status:', wsOnline);
console.log('Progress map:', progressMap);
```

### Problem: Dark mode nie działa
**Solution:** CSS używa `@media (prefers-color-scheme: dark)` - zmień ustawienia systemu lub dodaj manual toggle.

---

## Next Features (Po integracji)

1. **Folder Picker Modal** - Browse folders wizualnie zamiast wklejać ID
2. **Drag & Drop do target folder** - Przeciągnij pliki na folder w liście
3. **Progress percentage** - Realny % bazowany na bajtach, nie etapach
4. **Cancel transfer** - Przycisk stop podczas transferu
5. **Batch operations** - Select all, deselect all, invert selection
6. **Search/Filter** - Wyszukiwarka plików w FileList
7. **File preview thumbnails** - Miniatury obrazów w liście
8. **Transfer queue** - Kolejka transferów z priorytetem
