import React from 'react';
import LoginForm from './components/LoginForm';
import FileList from './components/FileList';
import TransferPanel from './components/TransferPanel';
import ConfigPanel from './components/ConfigPanel';
import { useState } from 'react';

function App() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  return (
    <div>
      <h1>OneDrive ↔ Google Drive Transfer</h1>
      <ConfigPanel />
      <LoginForm />
      <TransferPanel selectedFiles={selectedFiles} />
      <FileList onSelectionChange={setSelectedFiles} />
    </div>
  );
}

export default App;
