import React, { useState } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';

// --- Style Definitions (Copied from previous modals) ---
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

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
};

const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#FFDAB9", // Light Orange (PeachPuff)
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

// Upsert URL Modal Implementation
const UpsertUrlModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || 'Unknown Page';
  const chatbot_id = modalProps?.config?.chatbot_id; // Extract chatbot_id
  const chatbot_endpoint = modalProps?.config?.chatbot_endpoint; // Extract endpoint if available

  // State for URL input and submission
  const [url, setUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ message: '', type: '' }); // 'success' or 'error'

  const handleUrlChange = (event) => {
    setUrl(event.target.value);
    setSubmitStatus({ message: '', type: '' }); // Clear status on input change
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

    if (!url.trim()) {
      setSubmitStatus({ message: 'Please enter a valid URL.', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    // Basic URL validation (can be enhanced)
    try {
      new URL(url); // Check if it's a valid URL structure
    } catch (_) {
      setSubmitStatus({ message: 'Invalid URL format. Please include http:// or https://', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    // TODO: Determine the correct API endpoint.
    // const apiUrl = chatbot_endpoint || `YOUR_FLOWISE_N8N_ENDPOINT/${chatbot_id}`; // Replace with actual logic

    const payload = {
      question: 'Upsert URL Content', // Or derive dynamically
      overrideConfig: {
        // Pass the URL and other relevant data
        source_url: url, // Key 'source_url' needs to match Flowise/n8n expectation
        triggerPage,
        // Add any other necessary data from modalProps or form fields
        // Example: document_title: 'Website Content'
      }
    };

    console.log("Submitting URL Upsert to Flowise/n8n:", apiUrl);
    console.log("Payload:", JSON.stringify(payload, null, 2));

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add Authorization header if required
          // 'Authorization': `Bearer ${your_token}`
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error("API Error Response:", errorBody);
        throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
      }

      const result = await response.json(); // Or response.text()

      console.log("Flowise/n8n API Success Response:", result);
      // TODO: Process the result
      setSubmitStatus({ message: 'URL processed successfully! (Placeholder)', type: 'success' });
      // Optionally close modal on success
      // setTimeout(closeModal, 2000);

    } catch (error) {
      console.error("Error submitting URL Upsert:", error);
      setSubmitStatus({ message: `Submission failed: ${error.message}`, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Upsert URL Content
      </h2>
      <form onSubmit={handleSubmit} style={formStyle}>
        {/* Display basic info */}
        <p style={{ fontSize: '0.8rem', color: '#555', marginBottom: '15px' }}>
          Triggered from: {triggerPage} <br />
          {/* Config: {JSON.stringify(modalProps?.config)} */}
        </p>

        {/* URL Input */}
        <div>
          <label htmlFor="upsert-url-input" style={labelStyle}>
            Enter URL
          </label>
          <input
            type="url" // Use type="url" for basic browser validation
            id="upsert-url-input"
            placeholder="https://example.com"
            style={inputBaseStyle}
            value={url}
            onChange={handleUrlChange}
            required // Make URL input mandatory
          />
        </div>

        {/* TODO: Add any other relevant form fields here if needed */}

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
            disabled={isSubmitting || !url.trim()} // Disable if submitting or URL is empty
          >
            {isSubmitting ? 'Processing...' : 'Fetch & Process'}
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

export default UpsertUrlModal;
