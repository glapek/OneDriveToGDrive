import React, { useState } from 'react';
import PropTypes from 'prop-types';

function Collapsible({ title, defaultOpen = true, children, badge }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="card">
      <div 
        className="card-header flex-between" 
        style={{ cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>{isOpen ? '▼' : '▶'}</span>
          <span>{title}</span>
          {badge && <span className="badge badge-info">{badge}</span>}
        </div>
        <span className="muted" style={{ fontSize: '12px' }}>
          {isOpen ? 'Kliknij aby zwinąć' : 'Kliknij aby rozwinąć'}
        </span>
      </div>
      {isOpen && (
        <div className="card-body">
          {children}
        </div>
      )}
    </div>
  );
}

Collapsible.propTypes = {
  title: PropTypes.string.isRequired,
  defaultOpen: PropTypes.bool,
  children: PropTypes.node.isRequired,
  badge: PropTypes.string
};

export default Collapsible;
