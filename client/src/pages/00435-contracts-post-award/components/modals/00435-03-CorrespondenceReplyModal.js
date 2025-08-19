import React, { useState, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import GenericCorrespondenceAgent from '../agents/00435-03-generic-correspondence-agent.js';
import CorrespondenceAgent from '../agents/00435-03-correspondence-agent.js';

// --- Style Definitions ---
const formStyle = {
  // Basic form styling if needed
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000",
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

const textareaStyle = { ...inputBaseStyle, resize: "vertical" };
const fileInputStyle = { ...inputBaseStyle };

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.8rem",
};

const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#FFDAB9",
  color: "#000000",
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc",
  color: "#000000",
  marginRight: "10px",
};

const sectionHeaderStyle = {
  backgroundColor: '#f8f9fa',
  padding: '10px 15px',
  margin: '20px -15px 15px -15px',
  borderBottom: '2px solid #3498db',
  fontWeight: '600',
  color: '#2c3e50',
};

// --- End Style Definitions ---

const CorrespondenceReplyModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";

  // --- Simplified State ---
  const category = "Contracts";
  const [correspondenceText, setCorrespondenceText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [basepathText, setBasepathText] = useState('');

  console.log("CorrespondenceReplyModal Props:", modalProps);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  // Handler for processing correspondence with the generic agent
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    console.log("Processing Correspondence with Generic Agent...");

    // Validate required fields
    if (!correspondenceText.trim()) {
      alert("Please enter the correspondence text to process.");
      return;
    }

    // Log all form data
    console.log("Form Data Snapshot:");
    console.log({
      category,
      correspondenceText: correspondenceText.substring(0, 100) + '...',
      selectedFile: selectedFile ? selectedFile.name : null,
      basepathText,
      triggerPage,
    });

    // Close modal immediately and send initial prompt to chatbot
    closeModal();
    
    // Small delay to ensure modal closes before chatbot interaction
    setTimeout(async () => {
      // Target the document chatbot specifically (always available) and ensure it's the correct one
      let chatbotContainer = document.querySelector('.document-chatbot-container-wrapper .document-chatbot-container');
      if (!chatbotContainer) {
        // Fallback to any chatbot container, but prioritize document chatbot
        chatbotContainer = document.querySelector('.document-chatbot-container');
      }
      if (!chatbotContainer) {
        // Additional fallback to ensure we find a chatbot
        chatbotContainer = document.querySelector('[class*="chatbot-container"]');
      }
      
      // Ensure we're targeting the document chatbot specifically to avoid stacking with state chatbots
      if (chatbotContainer && !chatbotContainer.closest('.document-chatbot-container-wrapper')) {
        // If we found a chatbot but it's not the document chatbot, try to find the document one specifically
        const documentChatbot = document.querySelector('.document-chatbot-container-wrapper .document-chatbot-container');
        if (documentChatbot) {
          chatbotContainer = documentChatbot;
        }
      }
      
      if (chatbotContainer) {
        // Send initial prompt message
        const initialPromptMessage = `## Processing Correspondence Request

**User Input:**
${correspondenceText.substring(0, 500)}${correspondenceText.length > 500 ? '...' : ''}

**Processing Status:** Starting generic agent workflow...
**Agents Involved:** 
- Generic Correspondence Analyser
- Identifier Extraction
- Document Retrieval (using metadata filters)
- Specialist Agents (Variation Engineer, Technical Engineer, Contracts Engineer)
- Contracts Manager
- Final Formatting

Please wait while the generic agent processes your request...`;

        const initialEvent = new CustomEvent('chatbotMessage', {
          detail: {
            message: initialPromptMessage,
            type: 'user'
          },
          bubbles: true
        });
        chatbotContainer.dispatchEvent(initialEvent);

        // Open chatbot immediately
        setTimeout(() => {
          const toggleEvent = new CustomEvent('toggleChat', { bubbles: true });
          chatbotContainer.dispatchEvent(toggleEvent);
        }, 50);
      }
      
      try {
        // Create and initialize the generic agent
        const genericAgent = new GenericCorrespondenceAgent({
          pageId: '00435',
          disciplineCode: 'CONTRACTS',
          projectName: 'construction project',
          projectContext: 'ongoing construction activities'
        });
        
        await genericAgent.initialize();
        
        // Process the correspondence using the generic agent
        const result = await genericAgent.processCorrespondence(correspondenceText);
        
        console.log("Generic agent processing completed successfully");
        
        // Send results to chatbot
        if (chatbotContainer) {
          const finalMessage = `## 🎯 Generic Correspondence Processing Complete

**Processed Correspondence:**
${correspondenceText.substring(0, 200)}${correspondenceText.length > 200 ? '...' : ''}

**📋 Generated Response:**
${result}

**✅ Processing Status:** Completed successfully

The response has been generated and is ready for review.`;

          const finalEvent = new CustomEvent('chatbotMessage', {
            detail: {
              message: finalMessage,
              type: 'agent_result'
            },
            bubbles: true
          });
          chatbotContainer.dispatchEvent(finalEvent);
          
          console.log("Results sent to chatbot");
        } else {
          // Fallback to alert if chatbot not available
          alert("Correspondence processed successfully! The response has been generated.");
        }
        
        // Close modal on success
        closeModal();

      } catch (error) {
        console.error("Error processing correspondence with Generic Agent:", error);
        alert(`An error occurred during processing: ${error.message}`);
        
        // Send error message to chatbot if available
        const chatbotContainer = document.querySelector('.document-chatbot-container');
        if (chatbotContainer) {
          const errorMessage = `## ⚠️ Error Processing Request

An error occurred during processing: ${error.message}

Please try again or contact support if the issue persists.`;

          const errorEvent = new CustomEvent('chatbotMessage', {
            detail: {
              message: errorMessage,
              type: 'error'
            },
            bubbles: true
          });
          chatbotContainer.dispatchEvent(errorEvent);
        }
      }
    }, 100); // Close setTimeout function
  }, [closeModal, category, correspondenceText, selectedFile, basepathText, triggerPage]);

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Correspondence Reply - LangChain Agent
      </h2>
      <form id="correspondenceReplyForm" onSubmit={handleSubmit} style={formStyle}>

        {/* Category (Read-only) - Styled */}
        <div>
          <label htmlFor="corresp-category" style={labelStyle}>Category</label>
          <input
            type="text"
            style={{...inputBaseStyle, backgroundColor: "#e9ecef", cursor: "not-allowed"}}
            id="corresp-category"
            value={category}
            readOnly
          />
        </div>

        {/* Correspondence Content Section */}
        <div style={sectionHeaderStyle}>Correspondence Content</div>
        
        {/* Correspondence Textarea */}
        <div>
          <label htmlFor="corresp-text" style={labelStyle}>Correspondence Text</label>
          <textarea
            style={textareaStyle}
            id="corresp-text"
            rows="8"
            placeholder="Paste the incoming correspondence text here..."
            value={correspondenceText}
            onChange={(e) => setCorrespondenceText(e.target.value)}
            required
          ></textarea>
        </div>

        {/* File Input */}
        <div>
          <label htmlFor="corresp-fileInput" style={labelStyle}>Files (Optional)</label>
          <input
            type="file"
            style={fileInputStyle}
            id="corresp-fileInput"
            onChange={handleFileChange}
          />
        </div>

        {/* Basepath Textarea */}
        <div style={{ marginTop: "15px" }}>
          <label htmlFor="corresp-basepath" style={labelStyle}>File download path</label>
          <textarea
            style={textareaStyle}
            id="corresp-basepath"
            rows="1"
            placeholder="Enter file download path"
            value={basepathText}
            onChange={(e) => setBasepathText(e.target.value)}
          ></textarea>
        </div>

        {/* Footer Buttons */}
        <div style={{ marginTop: "20px", textAlign: "right" }}>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={closeModal}
          >
            Close
          </button>
          <button type="submit" style={primaryButtonStyle}>
            Process with Agent
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CorrespondenceReplyModal;
