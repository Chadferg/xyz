import React from 'react';
import Modal from '@components/modal/components/00170-Modal.js'; // Corrected path
import { useModal } from '@components/modal/hooks/00170-useModal.js'; // Corrected path

// Placeholder for the Development Modal
export const DevelopmentModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || 'Unknown Page';

  return (
    <Modal> {/* Use the base Modal component */}
      <h2>Development Modal (Placeholder)</h2>
      <p>This is a generic placeholder modal for features under development.</p>
      <p>Triggered from: {triggerPage}</p>
      <p>Props received: {JSON.stringify(modalProps)}</p>
      {/* TODO: Add relevant content or remove */}
      <button onClick={closeModal}>Close Placeholder</button>
    </Modal>
  );
};

export default DevelopmentModal; // Default export for lazy loading
