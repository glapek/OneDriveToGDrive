import React from 'react';
import LoginForm from './components/LoginForm';
import FileList from './components/FileList';
import TransferPanel from './components/TransferPanel';
import ConfigPanel from './components/ConfigPanel';
import SelectedPanel from './components/SelectedPanel';
import HealthPanel from './components/HealthPanel';
import ThemeToggle from './components/ThemeToggle';
import { useState } from 'react';

function App() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const clearSelected = () => setSelectedFiles([]);

  return (
    <div className="container">
      <ThemeToggle />
      <header className="hero-card">
        <div>
          <h1>OneDrive ↔ Google Drive Transfer</h1>
          <p className="muted">Skonfiguruj połączenia, zaloguj się i przenieś pliki między chmurami.</p>
        </div>
      </header>
      <HealthPanel />
      <main className="layout">
        <section>
          <ConfigPanel />
          <LoginForm />
        </section>
        <section>
          <FileList selectedFiles={selectedFiles} onSelectionChange={setSelectedFiles} />
          <SelectedPanel files={selectedFiles} onClear={clearSelected} />
          <TransferPanel selectedFiles={selectedFiles} />
        </section>
      </main>
    </div>
  );
}

export default App;
