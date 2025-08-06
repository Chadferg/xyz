import React, { useState } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';

// --- Style Definitions ---
const formStyle = {
  // Basic form styling if needed
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000", // Black text
  fontSize: "0.8rem",
};

const inputBaseStyle = {
  width: "100%",
  padding: "8px",
  marginBottom: "15px",
  border: "1px solid #ccc",
  borderRadius: "4px",
  boxSizing: "border-box",
  backgroundColor: "#ffffff",
  color: "#000000",
  fontSize: "0.8rem",
};

const textInputStyle = { ...inputBaseStyle };

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
};

const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#FF8C00", // Dark Orange (inspection theme)
  color: "#000000",
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc", // Light gray
  color: "#000000",
  marginRight: "10px",
};

const footerStyle = {
  marginTop: "20px",
  textAlign: "right",
};
// --- End Style Definitions ---

// Inspection URL Upsert Modal Implementation
const InspectionUpsertUrlModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || 'Unknown Page';
  const chatbot_id = modalProps?.config?.chatbot_id; // Extract chatbot_id
  const chatbot_endpoint = modalProps?.config?.chatbot_endpoint; // Extract endpoint if available

  // State for URL and submission
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ message: '', type: '' }); // 'success' or 'error'

  const handleUrlChange = (event) => {
    setUrl(event.target.value);
    setSubmitStatus({ message: '', type: '' }); // Clear status on new input
  };

  const handleTitleChange = (event) => {
    setTitle(event.target.value);
  };

  const handleDescriptionChange = (event) => {
    setDescription(event.target.value);
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ message: '', type: '' });

    if (!chatbot_id) {
      console.error("Error: chatbot_id is missing from modalProps.config");
      setSubmitStatus({ message: 'Configuration error: Chatbot ID is missing.', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    if (!url) {
      setSubmitStatus({ message: 'Please enter a URL to process.', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    if (!isValidUrl(url)) {
      setSubmitStatus({ message: 'Please enter a valid URL (including http:// or https://).', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    // Use the inspection-specific API endpoint (URL version)
    const apiUrl = `${chatbot_endpoint}/${chatbot_id.replace('upsert', 'url-upsert')}`;

    const formData = new FormData();
    formData.append('url', url);
    formData.append('title', title || 'Inspection Document');
    formData.append('description', description || 'Document uploaded via inspection URL upsert');
    formData.append('question', 'Upsert URL Document');
    // Append any other necessary data from modalProps or form fields to overrideConfig
    formData.append('overrideConfig[triggerPage]', triggerPage);
    formData.append('overrideConfig[department]', 'inspection');
    formData.append('overrideConfig[document_type]', 'inspection_url_document');

    console.log("Submitting Inspection URL Upsert:", apiUrl);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error("API Error Response:", errorBody);
        throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
      }

      const result = await response.json();

      console.log("Inspection URL API Success Response:", result);
      setSubmitStatus({ 
        message: `URL processed successfully! Document content extracted and uploaded to inspection vector store.`, 
        type: 'success' 
      });
      
      // Optionally close modal on success after a delay
      setTimeout(() => {
        closeModal();
      }, 2000);

    } catch (error) {
      console.error("Error submitting Inspection URL Upsert:", error);
      setSubmitStatus({ message: `Submission failed: ${error.message}`, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Inspection - Upsert URL Document
      </h2>
      <form onSubmit={handleSubmit} style={formStyle}>
        {/* Display basic info */}
        <p style={{ fontSize: '0.8rem', color: '#555', marginBottom: '15px' }}>
          Triggered from: {triggerPage} <br />
          Department: Inspection <br />
          Endpoint: {chatbot_endpoint}/{chatbot_id?.replace('upsert', 'url-upsert')}
        </p>

        {/* URL Input */}
        <div>
          <label htmlFor="inspection-upsert-url" style={labelStyle}>
            Document URL *
          </label>
          <input
            type="url"
            id="inspection-upsert-url"
            placeholder="https://example.com/document.pdf"
            style={textInputStyle}
            value={url}
            onChange={handleUrlChange}
            required
          />
        </div>

        {/* Title Input */}
        <div>
          <label htmlFor="inspection-upsert-title" style={labelStyle}>
            Document Title (Optional)
          </label>
          <input
            type="text"
            id="inspection-upsert-title"
            placeholder="Enter document title"
            style={textInputStyle}
            value={title}
            onChange={handleTitleChange}
          />
        </div>

        {/* Description Input */}
        <div>
          <label htmlFor="inspection-upsert-description" style={labelStyle}>
            Description (Optional)
          </label>
          <textarea
            id="inspection-upsert-description"
            placeholder="Enter document description"
            style={{...textInputStyle, minHeight: "60px", resize: "vertical"}}
            value={description}
            onChange={handleDescriptionChange}
          />
        </div>

        {/* Footer Buttons */}
        <div style={footerStyle}>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={closeModal}
          >
            Close
          </button>
          <button
            type="submit"
            style={primaryButtonStyle}
            disabled={isSubmitting || !url}
          >
            {isSubmitting ? 'Processing...' : 'Process URL'}
          </button>
        </div>

        {/* Submission Status Message */}
        {submitStatus.message && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            borderRadius: '4px',
            backgroundColor: submitStatus.type === 'success' ? '#d4edda' : '#f8d7da',
            color: submitStatus.type === 'success' ? '#155724' : '#721c24',
            border: `1px solid ${submitStatus.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
          }}>
            {submitStatus.message}
          </div>
        )}
      </form>
    </Modal>
  );
};

export default InspectionUpsertUrlModal;
