import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const QuantitySurveyingUpsertDocxModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const { triggerPage, modalConfig, onFlowSuccess } = modalProps || {};

  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleSubmit = useCallback(async () => {
    if (!selectedFile) {
      alert("Please select a DOCX file to upload.");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("metadata", JSON.stringify({
        fileName: selectedFile.name,
        fileType: "docx",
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
      console.log("Upload successful:", data);
      alert("DOCX file uploaded successfully!");

      if (typeof onFlowSuccess === 'function') {
        onFlowSuccess(modalConfig.target_state);
      }

    } catch (error) {
      console.error("Error uploading file:", error);
      alert(`Upload failed: ${error.message}`);
    } finally {
      setIsSubmitting(false);
      closeModal();
    }
  }, [selectedFile, modalConfig, onFlowSuccess, closeModal]);

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Upload DOCX File (Quantity Surveying)
      </h2>
      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Select DOCX File:
          </label>
          <input
            type="file"
            accept=".docx"
            onChange={handleFileChange}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "4px"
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

export default QuantitySurveyingUpsertDocxModal;
