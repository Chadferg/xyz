import React, { useState, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import GenericCorrespondenceAgent from '../agents/00435-03-generic-correspondence-agent.js';
import CorrespondenceAgent from '../agents/00435-03-correspondence-agent.js';
import websocketService from '../../../../lib/streaming/websocketService.js';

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
  color: "#000000", // Black text
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc",
  color: "#000000", // Black text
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

    // Find the document chatbot container
    const chatbotContainer = document.querySelector('.document-chatbot-container');
    
    try {
      // Send initial processing message to chatbot before starting agent processing
      if (chatbotContainer) {
        const initialPromptMessage = `## 🔄 Processing Correspondence Request\n\n` +
          `**User Input:**\n` +
          `${correspondenceText.substring(0, 300)}${correspondenceText.length > 300 ? '...' : ''}\n\n` +
          `**Status:** Initializing generic agent workflow...\n` +
          `**Workflow Steps:**\n` +
          `1. Correspondence Analysis\n` +
          `2. Document Identifier Extraction\n` +
          `3. Document Retrieval\n` +
          `4. Specialist Agent Processing\n` +
          `5. Contracts Manager Review\n` +
          `6. Final Response Formatting\n\n` +
          `Please wait while the agent processes your request...`;

        const initialEvent = new CustomEvent('chatbotMessage', {
          detail: {
            message: initialPromptMessage,
            type: 'user',
            source: 'CorrespondenceReplyModal'
          }
        });
        console.log('Dispatching initial chatbotMessage event:', initialEvent);
        
        // Dispatch event and ensure it bubbles properly
        document.dispatchEvent(initialEvent);
        console.log("Initial processing message sent to chatbot");
        
        // The chatbot should auto-open when it receives the message, but let's ensure it opens
        setTimeout(() => {
          const toggleEvent = new CustomEvent('toggleChat', { bubbles: true });
          chatbotContainer.dispatchEvent(toggleEvent);
          console.log("Chatbot toggle event dispatched");
        }, 50);
      }
      
      // ✅ FIX: Delay modal closure to ensure ChatbotBase event listeners are ready
      // Wait for ChatbotBase to setup its event listeners before closing modal
      await new Promise(resolve => setTimeout(resolve, 300)); // Increased delay for React lifecycle
      
      console.log("🔄 [CorrespondenceReplyModal] Closing modal after ChatbotBase setup delay");
      closeModal();
      
      // Additional delay to ensure UI updates are complete
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Create and initialize the generic agent
      console.log("Creating and initializing generic agent...");
      const genericAgent = new GenericCorrespondenceAgent({
        pageId: '00435',
        disciplineCode: 'CONTRACTS',
        projectName: 'construction project',
        projectContext: 'ongoing construction activities'
      });
      
      const initResult = await genericAgent.initialize();
      console.log("🔧 [CorrespondenceReplyModal] Generic agent initialized:", initResult);
      
      // Send progress update
      console.log("📤 [CorrespondenceReplyModal] Sending progress update message...");
      if (chatbotContainer) {
        const progressMessage = `## 🔄 Agent Status Update\n\n` +
          `**Status:** Agent initialized successfully\n` +
          `**Next Step:** Processing correspondence content...\n\n` +
          `Processing will continue in the background. You can monitor progress in the chat.`;

        const progressEvent = new CustomEvent('chatbotMessage', {
          detail: {
            message: progressMessage,
            type: 'assistant'
          }
        });
        chatbotContainer.dispatchEvent(progressEvent);
        console.log("📤 [CorrespondenceReplyModal] Progress update sent to chatbot");
      }
      
      // Create streaming session
      const sessionId = 'stream-' + Date.now();
      console.log("🔗 [CorrespondenceReplyModal] Created streaming session ID:", sessionId);
      
      // Connect to WebSocket for streaming
      console.log("🌐 [CorrespondenceReplyModal] Attempting WebSocket connection...");
      try {
        await websocketService.connect(sessionId);
        console.log("✅ [CorrespondenceReplyModal] WebSocket connected for streaming");
      } catch (wsError) {
        console.warn("⚠️ [CorrespondenceReplyModal] WebSocket connection failed, falling back to CustomEvents:", wsError);
      }
      
      // Notify ChatbotBase to connect to the same session
      console.log("📡 [CorrespondenceReplyModal] Notifying ChatbotBase to connect to session...");
      const sessionEvent = new CustomEvent('connectToStreamingSession', {
        detail: {
          sessionId: sessionId
        }
      });
      document.dispatchEvent(sessionEvent);
      console.log("📡 [CorrespondenceReplyModal] Notified ChatbotBase to connect to session:", sessionId);
      
      // Create a progress callback that sends updates via BOTH WebSocket AND CustomEvents
      // This ensures immediate UI feedback while maintaining WebSocket for future multi-user features
      const progressCallback = (step, stepName, data = {}) => {
        console.log('🔄 [CorrespondenceReplyModal] ========== PROGRESS CALLBACK START ==========');
        console.log('🔄 [CorrespondenceReplyModal] progressCallback invoked with args:');
        console.log('  - step:', step, '(type:', typeof step, ')');
        console.log('  - stepName:', stepName, '(type:', typeof stepName, ')');
        console.log('  - data:', data, '(type:', typeof data, ')');
        
        try {
          // ✅ FIX: Handle undefined/null stepName properly and detect full results
          const cleanStepName = stepName || `Step ${step}`;
          const cleanData = data || {};
          
          // ✅ NEW: Check if this is a full result from agent processing
          const isFullResult = cleanData.fullResult === true;
          
          let progressMessage;
          if (isFullResult) {
            // This is a full result with complete step output - use stepName as the full message
            progressMessage = cleanStepName;
            console.log('🎯 [CorrespondenceReplyModal] Full result received for step', step);
            console.log('📝 [CorrespondenceReplyModal] Full result content length:', progressMessage.length);
          } else {
            // This is a progress notification - create standard progress message
            progressMessage = `## 🔄 Processing Step ${step}: ${cleanStepName}\n\n` +
              `**Status:** ${cleanData.completed ? 'Completed' : cleanData.started ? 'Started' : 'In Progress'}\n\n` +
              `Workflow progress: ${step}/6 steps completed`;
            console.log('📝 [CorrespondenceReplyModal] Progress notification for step', step);
          }
          
          console.log('📝 [CorrespondenceReplyModal] Generated message length:', progressMessage.length);
          console.log('📝 [CorrespondenceReplyModal] Message preview:', progressMessage.substring(0, 150) + '...');
          
          // ✅ FIX: HYBRID APPROACH - Always send CustomEvent for immediate local UI update
          console.log('🚀 [CorrespondenceReplyModal] ✅ HYBRID: Sending CustomEvent for immediate UI update');
          if (chatbotContainer) {
            const progressEvent = new CustomEvent('chatbotMessage', {
              detail: {
                message: progressMessage,
                type: 'streaming_update',
                source: 'streaming',
                timestamp: new Date().toISOString(),
                step: step,
                stepName: cleanStepName,
                isFullResult: isFullResult
              },
              bubbles: true,
              cancelable: true
            });
            
            try {
              // ✅ FIX: Dispatch on document level where ChatbotBase is listening
              document.dispatchEvent(progressEvent);
              console.log('📢 [CorrespondenceReplyModal] ✅ CustomEvent dispatched to document for ChatbotBase');
            } catch (dispatchError) {
              console.error('📢 [CorrespondenceReplyModal] ❌ CustomEvent dispatch failed:', dispatchError);
            }
          }
          
          // ✅ ALSO send via WebSocket for future multi-user features
          const wsStatus = websocketService.getStatus();
          if (wsStatus.isConnected) {
            console.log('📡 [CorrespondenceReplyModal] ✅ HYBRID: Also sending via WebSocket for multi-user capability');
            const wsMessage = {
              type: 'streaming_update',
              content: progressMessage,
              step: step,
              stepName: cleanStepName,
              sessionId: sessionId,
              timestamp: new Date().toISOString()
            };
            
            try {
              websocketService.send(wsMessage);
              console.log('📡 [CorrespondenceReplyModal] ✅ WebSocket message sent for multi-user streaming');
            } catch (sendError) {
              console.error('📡 [CorrespondenceReplyModal] ❌ WebSocket send failed (but CustomEvent already sent):', sendError);
            }
          } else {
            console.log('🔌 [CorrespondenceReplyModal] WebSocket not connected, CustomEvent already handled UI update');
          }
          
        } catch (callbackError) {
          console.error('💥 [CorrespondenceReplyModal] ❌ Progress callback error:', callbackError);
          console.error('💥 [CorrespondenceReplyModal] Callback error stack:', callbackError.stack);
        }
        
        console.log('🔄 [CorrespondenceReplyModal] ========== PROGRESS CALLBACK END ==========');
      };
      
      // Process the correspondence using the generic agent with streaming updates
      console.log("🚀 [CorrespondenceReplyModal] Starting correspondence processing with streaming updates...");
      console.log("📝 [CorrespondenceReplyModal] Correspondence to process:", correspondenceText.substring(0, 100) + '...');
      console.log("⚙️ [CorrespondenceReplyModal] Processing options:", { onProgress: !!progressCallback });
      
      console.log("🎯 [CorrespondenceReplyModal] About to call genericAgent.processCorrespondence...");
      const result = await genericAgent.processCorrespondence(correspondenceText, {
        onProgress: progressCallback
      });
      console.log("🎯 [CorrespondenceReplyModal] processCorrespondence completed with result:", result);
      
      // Send completion message
      console.log("🏁 [CorrespondenceReplyModal] Sending completion message...");
      if (websocketService.getStatus().isConnected) {
        websocketService.send({
          type: 'streaming_complete',
          content: '## 🎯 Processing Complete\n\nProcessing has finished successfully.',
          sessionId: sessionId
        });
        console.log("🏁 [CorrespondenceReplyModal] Completion message sent via WebSocket");
      } else {
        console.log("🏁 [CorrespondenceReplyModal] WebSocket not connected, skipping completion message");
      }
      
      console.log("✅ [CorrespondenceReplyModal] Generic agent processing completed successfully");
      
      // Send final results to chatbot
      console.log("📤 [CorrespondenceReplyModal] Sending final results to chatbot...");
      if (chatbotContainer) {
        const finalMessage = `## 🎯 Generic Correspondence Processing Complete\n\n` +
          `**Processed Correspondence:**\n` +
          `${correspondenceText.substring(0, 200)}${correspondenceText.length > 200 ? '...' : ''}\n\n` +
          `**📋 Generated Response:**\n` +
          `${result}\n\n` +
          `**✅ Status:** Processing completed successfully\n\n` +
          `The response has been generated and is ready for review. You can copy the response or continue with your workflow.`;

        const finalEvent = new CustomEvent('chatbotMessage', {
          detail: {
            message: finalMessage,
            type: 'agent_result'
          }
        });
        chatbotContainer.dispatchEvent(finalEvent);
        
        console.log("📤 [CorrespondenceReplyModal] Results sent to chatbot successfully");
      } else {
        // Fallback to alert if chatbot not available
        console.log("📤 [CorrespondenceReplyModal] Chatbot container not found, using alert fallback");
        alert("Correspondence processed successfully! The response has been generated.");
      }

    } catch (error) {
      console.error("💥 [CorrespondenceReplyModal] Error processing correspondence with Generic Agent:", error);
      console.error("💥 [CorrespondenceReplyModal] Error stack:", error.stack);
      
      // Send error message to chatbot if available
      console.log("🚨 [CorrespondenceReplyModal] Sending error message to chatbot...");
      const chatbotContainer = document.querySelector('.document-chatbot-container');
      if (chatbotContainer) {
        const errorMessage = `## ⚠️ Error Processing Request\n\n` +
          `**Error:** ${error.message}\n\n` +
          `**Status:** Processing failed\n\n` +
          `Please try again or contact support if the issue persists. The modal has been closed to prevent UI blocking.`;

        const errorEvent = new CustomEvent('chatbotMessage', {
          detail: {
            message: errorMessage,
            type: 'error'
          }
        });
        chatbotContainer.dispatchEvent(errorEvent);
        console.log("🚨 [CorrespondenceReplyModal] Error message sent to chatbot");
      } else {
        console.log("🚨 [CorrespondenceReplyModal] Chatbot container not found, using alert fallback");
        alert(`An error occurred during processing: ${error.message}`);
      }
    }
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
