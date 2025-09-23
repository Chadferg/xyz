import React from 'react';
import Modal from '@components/modal/components/00170-Modal';
import LegalAgent from './00435-03-legal-agent';

const LegalAgentModal = ({ isOpen, onClose, contractId, documentContext }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Legal Contract Analysis"
      size="large"
      className="legal-agent-modal"
    >
      <LegalAgent 
        contractId={contractId} 
        documentContext={documentContext} 
      />
    </Modal>
  );
};

export default LegalAgentModal;
