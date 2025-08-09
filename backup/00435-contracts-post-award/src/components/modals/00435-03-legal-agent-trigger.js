import React from 'react';
import { useModal } from '@components/modal/hooks/0170-useModal';

const LegalAgentTrigger = ({ contractId, documentContext }) => {
  const { openModal } = useModal();

  const handleClick = () => {
    openModal('A-00435-03-001-legal-analysis', {
      contractId,
      documentContext,
      chatbot_id: '00435-legal-agent',
      pageType: 'contracts-post-award',
      agentType: 'legal'
    });
  };

  return (
    <button 
      onClick={handleClick} 
      className="legal-agent-trigger"
      title="Legal Contract Analysis"
    >
      ⚖️ Legal Analysis
    </button>
  );
};

export default LegalAgentTrigger;
