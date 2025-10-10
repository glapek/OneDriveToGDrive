import React from 'react';


import { useState } from 'react';

function FileList() {
  const [files, setFiles] = useState([]);
  const [service, setService] = useState('onedrive');
  const [selected, setSelected] = useState([]);

  const handleList = async () => {
    const token = prompt('Podaj token dostępu');
    const res = await fetch(`/files/${service}/list?token=${token}`);
    const data = await res.json();
    setFiles(data);
  };

  const toggle = (file) => {
    const exists = selected.find(s => s.id === file.id);
    let next;
    if (exists) next = selected.filter(s => s.id !== file.id);
    else next = [...selected, file];
    setSelected(next);
    if (props.onSelectionChange) props.onSelectionChange(next);
  };

  return (
    <div>
      <h2>Lista plików</h2>
      <select value={service} onChange={e => setService(e.target.value)}>
        <option value="onedrive">OneDrive</option>
        <option value="gdrive">Google Drive</option>
      </select>
      <button onClick={handleList}>Pobierz pliki</button>
      <ul>
        {files.map(f => (
          <li key={f.id}>
            <label>
              <input type="checkbox" checked={!!selected.find(s => s.id === f.id)} onChange={() => toggle(f)} /> {f.name}
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default FileList;
