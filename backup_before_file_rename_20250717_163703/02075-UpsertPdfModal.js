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

const fileInputStyle = { ...inputBaseStyle };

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

// Inspection PDF Upsert Modal Implementation
const InspectionUpsertPdfModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || 'Unknown Page';
  const chatbot_id = modalProps?.config?.chatbot_id; // Extract chatbot_id
  const chatbot_endpoint = modalProps?.config?.chatbot_endpoint; // Extract endpoint if available

  // State for file and submission
  const [pdfFile, setPdfFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ message: '', type: '' }); // 'success' or 'error'

  const handleFileChange = (event) => {
    setPdfFile(event.target.files[0]);
    setSubmitStatus({ message: '', type: '' }); // Clear status on new file selection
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

    if (!pdfFile) {
      setSubmitStatus({ message: 'Please select a PDF file to upload.', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    // Use the inspection-specific API endpoint
    const apiUrl = `${chatbot_endpoint}/${chatbot_id}`;

    const formData = new FormData();
    // Key 'pdf_file' needs to match the expected key in the API endpoint
    formData.append('pdf_file', pdfFile, pdfFile.name);
    formData.append('question', 'Upsert PDF Document'); // Or derive dynamically
    // Append any other necessary data from modalProps or form fields to overrideConfig
    formData.append('overrideConfig[triggerPage]', triggerPage);
    formData.append('overrideConfig[department]', 'inspection');
    formData.append('overrideConfig[document_type]', 'inspection_document');

    console.log("Submitting Inspection PDF Upsert:", apiUrl);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        // No 'Content-Type' header needed for FormData
        // Add Authorization header if required
        // headers: { 'Authorization': `Bearer ${your_token}` },
        body: formData,
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error("API Error Response:", errorBody);
        throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
      }

      const result = await response.json(); // Or response.text()

      console.log("Inspection API Success Response:", result);
      setSubmitStatus({ 
        message: `PDF processed successfully! Document uploaded to inspection vector store.`, 
        type: 'success' 
      });
      
      // Optionally close modal on success after a delay
      setTimeout(() => {
        closeModal();
      }, 2000);

    } catch (error) {
      console.error("Error submitting Inspection PDF Upsert:", error);
      setSubmitStatus({ message: `Submission failed: ${error.message}`, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Inspection - Upsert PDF Document
      </h2>
      <form onSubmit={handleSubmit} style={formStyle}>
        {/* Display basic info */}
        <p style={{ fontSize: '0.8rem', color: '#555', marginBottom: '15px' }}>
          Triggered from: {triggerPage} <br />
          Department: Inspection <br />
          Endpoint: {chatbot_endpoint}/{chatbot_id}
        </p>

        {/* File Input */}
        <div>
          <label htmlFor="inspection-upsert-pdf-file" style={labelStyle}>
            Select PDF File
          </label>
          <input
            type="file"
            id="inspection-upsert-pdf-file"
            accept=".pdf,.md,.txt,.docx"
            style={fileInputStyle}
            onChange={handleFileChange}
            required // Make file selection mandatory
          />
           {pdfFile && <p style={{ fontSize: '0.75rem', marginTop: '-10px', marginBottom: '15px' }}>Selected: {pdfFile.name}</p>}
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
            disabled={isSubmitting || !pdfFile} // Disable if submitting or no file selected
          >
            {isSubmitting ? 'Processing...' : 'Upload & Process'}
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

export default InspectionUpsertPdfModal;
