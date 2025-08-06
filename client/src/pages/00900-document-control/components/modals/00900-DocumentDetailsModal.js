import React from 'react';

const DocumentDetailsModal = ({ isOpen, onClose, documentData }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <h2>Document Details</h2>
        {/* TODO: Display document details here */}
        <p>Placeholder for document details.</p>
        <button onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default DocumentDetailsModal;
