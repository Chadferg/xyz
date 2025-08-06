import React from 'react';
import { useModal } from '@components/modal/hooks/00170-useModal'; // Updated path
import ModalPortal from '@components/modal/components/00170-ModalPortal'; // Updated path
// Removed CSS module import: import styles from '@components/modal/styles/modal.module.css';

// Define styles as JS objects
const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalContentStyle = {
  backgroundColor: 'white',
  padding: '20px',
  borderRadius: '5px',
  minWidth: '500px', // Increased minWidth
  maxWidth: '90%', // Increased maxWidth
  maxHeight: '80%',
  overflowY: 'auto',
  position: 'relative',
};

const closeButtonStyle = {
  position: 'absolute',
  top: '10px',
  right: '10px',
  background: 'none',
  border: 'none',
  fontSize: '1.5rem',
  cursor: 'pointer',
  color: '#333',
  // Note: :hover effect cannot be applied via inline styles easily
};


// Base Modal component providing the wrapper structure
// It expects the specific modal content as `children`
const Modal = ({ children, showCloseButton = true }) => { // Remove 'export' keyword
  // Get the closeModal function from the hook
  const { closeModal } = useModal();

  // Note: We don't need `isOpen` from useModal here because
  // the ModalProvider's rendering logic already ensures this component
  // is only rendered when a modal should be open.

  return (
    <ModalPortal>
      {/* Overlay covering the background */}
      <div style={modalOverlayStyle} onClick={closeModal}>
        {/* Content container - stop propagation to prevent closing when clicking inside */}
        <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
          {/* Render the specific modal content passed as children */}
          {children}

          {/* Optional close button */}
          {showCloseButton && (
            <button
              style={closeButtonStyle}
              onClick={closeModal}
              aria-label="Close modal" // Accessibility
              // Add hover effect via JS if needed, or rely on global styles
            >
              &times; {/* HTML entity for 'X' */}
            </button>
          )}
        </div>
      </div>
    </ModalPortal>
  );
};

export default Modal; // Add default export
