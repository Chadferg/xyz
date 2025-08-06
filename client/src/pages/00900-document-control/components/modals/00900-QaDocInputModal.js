import React from 'react';

const QaDocInputModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <h2>Ask Document Question Input</h2>
        {/* TODO: Implement form for asking document question input */}
        <p>Placeholder for ask document question input form.</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default QaDocInputModal;
