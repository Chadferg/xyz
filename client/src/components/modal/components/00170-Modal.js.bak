import React from 'react';
import styles from '../styles/modal.module.css';

const Modal = ({ children, isOpen = true, onClose, ...props }) => {
  // When used with ModalProvider, isOpen defaults to true since the component is only rendered when modal should be open
  if (!isOpen) return null;
  
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()} {...props}>
        {children}
      </div>
    </div>
  );
};

export default Modal;
