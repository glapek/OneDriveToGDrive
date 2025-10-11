import React from 'react';
import PropTypes from 'prop-types';

function PreviewModal({ file, onClose }) {
  if (!file) return null;
  const { name, preview } = file;
  const embedUrl = preview?.embedUrl || preview?.url;
  const externalUrl = preview?.url;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2>Podgląd — {name}</h2>
          <button onClick={onClose} aria-label="Zamknij podgląd">Zamknij</button>
        </div>
        <div className="modal-body">
          {embedUrl ? (
            <iframe title={`Podgląd ${name}`} src={embedUrl} className="preview-frame" />
          ) : (
            <p className="muted">Brak dostępnego podglądu. Użyj przycisku poniżej, aby otworzyć w nowej karcie.</p>
          )}
        </div>
        <div className="modal-footer">
          {externalUrl && <a href={externalUrl} target="_blank" rel="noreferrer">Otwórz w nowej karcie</a>}
          <button onClick={onClose}>Zamknij</button>
        </div>
      </div>
    </div>
  );
}

PreviewModal.propTypes = {
  file: PropTypes.shape({
    name: PropTypes.string,
    preview: PropTypes.shape({
      url: PropTypes.string,
      embedUrl: PropTypes.string
    })
  }),
  onClose: PropTypes.func.isRequired
};

export default PreviewModal;
