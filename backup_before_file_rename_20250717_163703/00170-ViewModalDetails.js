import React from 'react';
import PropTypes from 'prop-types';
import Modal from '@components/modal/components/00170-Modal'; // Import the generic Modal component
import { useModal } from '@components/modal/hooks/00170-useModal.js'; // For closing the modal

const ViewModalDetails = ({ modalData }) => {
  const { closeModal } = useModal();

  if (!modalData) {
    return <div>Error: No modal data provided.</div>;
  }

  // Basic styling for readability
  const detailStyle = { marginBottom: '10px', paddingBottom: '5px', borderBottom: '1px solid #eee' };
  const labelStyle = { fontWeight: 'bold', marginRight: '10px', minWidth: '150px', display: 'inline-block' };

  // Wrap the content in the Modal component
  return (
    <Modal>
      <div className="view-modal-details" style={{ padding: '20px', maxHeight: '70vh', overflowY: 'auto' }}>
        <h2>Modal Details: {modalData.display_name} ({modalData.modal_key})</h2>
        <div style={detailStyle}>
          <span style={labelStyle}>Modal Key:</span>
        <span>{modalData.modal_key}</span>
      </div>
      <div style={detailStyle}>
        <span style={labelStyle}>Display Name:</span>
        <span>{modalData.display_name}</span>
      </div>
      <div style={detailStyle}>
        <span style={labelStyle}>Component Path:</span>
        <span>{modalData.component_path}</span>
      </div>
      <div style={detailStyle}>
        <span style={labelStyle}>Target Page Prefix:</span>
        <span>{modalData.target_page_prefix || 'N/A'}</span>
      </div>
      <div style={detailStyle}>
        <span style={labelStyle}>Target State:</span>
        <span>{modalData.target_state || 'N/A'}</span>
      </div>
      <div style={detailStyle}>
        <span style={labelStyle}>Chatbot ID:</span>
        <span>{modalData.chatbot_id || 'N/A'}</span>
      </div>
      <div style={detailStyle}>
        <span style={labelStyle}>Type:</span>
        <span>{modalData.is_legacy ? 'Legacy' : 'React'}</span>
      </div>
      <div style={detailStyle}>
        <span style={labelStyle}>ID:</span>
        <span>{modalData.id}</span>
      </div>
        {/* Add other relevant fields if necessary */}

        <button onClick={closeModal} style={{ marginTop: '20px' }}>Close</button>
      </div>
    </Modal>
  );
};

ViewModalDetails.propTypes = {
  modalData: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired, // Allow string or number
    modal_key: PropTypes.string.isRequired,
    display_name: PropTypes.string.isRequired,
    component_path: PropTypes.string.isRequired,
    target_page_prefix: PropTypes.string,
    target_state: PropTypes.string,
    chatbot_id: PropTypes.string,
    is_legacy: PropTypes.bool,
    // Add other expected prop types
  }).isRequired,
};

export default ViewModalDetails;
