import React from "react";
import {
  Modal,
  Button
} from "react-bootstrap";
import CVProcessingAgent from "../01500-cv-processing-agent.js";

const CVProcessingModal = ({ 
  modalProps 
}) => {
  const { 
    show = true, 
    onClose, 
    modalTitle = "CV Processing & Recruitment" 
  } = modalProps;

  // Enhanced close handler with proper event handling
  const handleClose = (e) => {
    console.log('[CVProcessingModal] Close triggered');
    if (onClose && typeof onClose === 'function') {
      console.log('[CVProcessingModal] Calling onClose');
      onClose();
    } else {
      console.warn('[CVProcessingModal] No onClose function provided');
    }
  };

  return (
    <Modal 
      show={show} 
      onHide={handleClose} 
      size="xl" 
      centered
      fullscreen
      backdrop={true}
      keyboard={true}
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="bi bi-file-person me-2" style={{ color: "#FFA500" }}></i>
          {modalTitle}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0">
        <div style={{ minHeight: '80vh' }}>
          <CVProcessingAgent />
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button 
          variant="secondary" 
          onClick={handleClose}
          size="sm"
        >
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default CVProcessingModal;
