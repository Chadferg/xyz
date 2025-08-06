import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const QuantitySurveyingUpsertTextModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const { triggerPage, modalConfig, onFlowSuccess } = modalProps || {};

  const [textContent, setTextContent] = useState('');
  const [title, setTitle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!textContent.trim()) {
      alert("Please enter some text content.");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append("text", textContent);
      formData.append("metadata", JSON.stringify({
        title: title || "Untitled Text",
        contentType: "text",
        discipline: "Quantity Surveying"
      }));

      const flowiseBaseUrl = process.env.REACT_APP_FLOWISE_HOST || 'http://localhost:3000';
      const chatbot_id = modalConfig?.chatbot_id;
      
      if (!chatbot_id) {
        console.warn("No chatbot_id provided, skipping API call");
        closeModal();
        return;
      }

      const response = await fetch(`${flowiseBaseUrl}/api/v1/prediction/${chatbot_id}`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Text upload successful:", data);
      alert("Text content uploaded successfully!");

      if (typeof onFlowSuccess === 'function') {
        onFlowSuccess(modalConfig.target_state);
      }

    } catch (error) {
      console.error("Error uploading text:", error);
      alert(`Upload failed: ${error.message}`);
    } finally {
      setIsSubmitting(false);
      closeModal();
    }
  }, [textContent, title, modalConfig, onFlowSuccess, closeModal]);

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Upload Text Content (Quantity Surveying)
      </h2>
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Title (Optional):
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a title for this text content"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              marginBottom: "15px"
            }}
          />
        </div>

        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Text Content:
          </label>
          <textarea
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="Enter your text content here..."
            rows={10}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              resize: "vertical"
            }}
          />
        </div>
        
        <div style={{ textAlign: "right", marginTop: "20px" }}>
          <button
            type="button"
            onClick={closeModal}
            style={{
              padding: "10px 15px",
              marginRight: "10px",
              backgroundColor: "#cccccc",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              padding: "10px 15px",
              backgroundColor: "#FFDAB9",
              color: "#000000",
              border: "none",
              borderRadius: "4px",
              cursor: isSubmitting ? "not-allowed" : "pointer",
              fontWeight: "bold"
            }}
          >
            {isSubmitting ? "Uploading..." : "Upload"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default QuantitySurveyingUpsertTextModal;
