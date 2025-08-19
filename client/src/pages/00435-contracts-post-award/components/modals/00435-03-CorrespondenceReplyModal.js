import React, { useState, useCallback } from 'react';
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

  // Handler for processing correspondence with streaming agent activities
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    console.log("Processing Correspondence with LangChain Agent...");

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

**Processing Status:** Starting agent workflow...
**Agents Involved:** 
- Correspondence Analyser
- Identifier Extraction
- Document Retrieval
- Specialist Agents (Variation Engineer, Technical Engineer, Contracts Engineer)
- Contracts Manager
- Final Formatting

Please wait while the agents process your request...`;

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
      
      // Continue with agent processing...
      // Simulate streaming agent activities with detailed responses
      try {
        // Simulate streaming agent activities with detailed responses
      const agentActivities = [
        { 
          agent: "Correspondence Analyser", 
          message: "Analyzing correspondence structure and identifying key issues...",
          detailedResponse: `## Correspondence Analysis Complete

**Sender:** Contractor XYZ Ltd
**Recipient:** Project Management Team
**Date:** ${new Date().toISOString().split('T')[0]}
**Subject:** Request for Extension of Time - Weather Delays

**Key Issues Identified:**
• Weather-related delays impacting foundation work
• Request for 14-day extension to contract timeline
• Need for updated program showing revised critical path
• Requirement for mitigation measures documentation

**Document References Found:**
• Contract Agreement Ref: CA-2025-00435
• Previous Correspondence: PC-2025-001, PC-2025-002
• Scope of Work: SoW Section 3.2.1 - Foundation Works
• Weather Reports: WR-2025-015, WR-2025-016

**Analysis Summary:**
The correspondence presents a legitimate claim for extension of time due to documented adverse weather conditions that impacted the critical path activities. All required documentation appears to be included with the submission.`
        },
        { 
          agent: "Identifier Extraction", 
          message: "Extracting document references and identifiers...",
          detailedResponse: `## Document Identifiers Extracted

**Contract References:**
• Contract Agreement: CA-2025-00435
• Scope of Work: SoW-2025-00435 Section 3.2.1

**Previous Correspondence:**
• PC-2025-001 - Initial Weather Delay Notification
• PC-2025-002 - Follow-up on Delay Impact Assessment

**Technical Documents:**
• Foundation Plans: FP-DRAW-00435 Rev C
• Weather Reports: WR-2025-015, WR-2025-016
• Material Test Reports: MTR-00435-01, MTR-00435-02

**Clause References:**
• Force Majeure Clause 15.2
• Extension of Time Clause 8.3
• Critical Path Method Clause 7.1`
        },
        { 
          agent: "Document Retrieval", 
          message: "Retrieving relevant documents from knowledge base...",
          detailedResponse: `## Document Retrieval Results

**Retrieved Documents:**
1. **Contract Agreement CA-2025-00435** - Full contract terms and conditions
2. **Scope of Work SoW-2025-00435** - Detailed work specifications
3. **Weather Reports WR-2025-015 & WR-2025-016** - Official weather documentation
4. **Foundation Plans FP-DRAW-00435** - Current engineering drawings
5. **Previous Correspondence PC-2025-001 & PC-2025-002** - Historical communication

**Document Status:**
• All documents verified and accessible
• Weather reports confirm adverse conditions during critical period
• Previous correspondence supports current claim
• Contract terms validate extension request`
        },
        { 
          agent: "Variation Engineer", 
          message: "Analyzing variation documents and scope changes...",
          detailedResponse: `## Variation Engineer Analysis

**Scope Impact Assessment:**
• Foundation work delayed by 12 working days due to weather
• Critical path activities affected: Excavation and Concrete Pour
• No scope changes required - same work to be completed
• Mitigation measures needed for remaining works

**Technical Recommendations:**
1. Implement revised pouring schedule with weather monitoring
2. Increase curing time for concrete elements
3. Deploy additional protection measures for exposed works
4. Update project program to reflect revised timeline

**Resource Implications:**
• Additional 3 days required for quality assurance
• Weather protection materials to be procured
• Extended site supervision during critical period`
        },
        { 
          agent: "Technical Engineer", 
          message: "Reviewing technical specifications and compliance...",
          detailedResponse: `## Technical Compliance Review

**Specification Compliance:**
• All foundation work meets current engineering standards
• Material specifications adhered to in all aspects
• Quality control procedures followed as per contract
• Safety protocols maintained throughout delay period

**Quality Assurance:**
• Concrete cube tests show compliance with strength requirements
• Excavation profiles within specified tolerances
• Reinforcement placement meets design criteria
• No compromise to structural integrity identified

**Technical Recommendations:**
1. Continue with proposed mitigation measures
2. Implement enhanced weather monitoring system
3. Maintain quality control documentation
4. Schedule regular progress reviews`
        },
        { 
          agent: "Contracts Engineer", 
          message: "Examining contractual clauses and previous correspondence...",
          detailedResponse: `## Contracts Engineer Review

**Clause Analysis:**
• **Force Majeure Clause 15.2** - Weather conditions qualify as force majeure event
• **Extension of Time Clause 8.3** - Provisions for weather-related delays applicable
• **Notice Requirements Clause 12.1** - Proper notice given within required timeframe
• **Program Update Clause 7.4** - Updated program submission required

**Contractual Position:**
• Strong case for extension based on contract terms
• All procedural requirements satisfied
• Supporting documentation comprehensive
• Previous approvals support current request

**Risk Assessment:**
• Low risk of dispute based on contract terms
• Adequate documentation for audit trail
• Consistent with previous approvals
• No financial implications beyond time extension`
        },
        { 
          agent: "Contracts Manager", 
          message: "Compiling comprehensive response and final review...",
          detailedResponse: `## Contracts Manager Final Review

**Decision Summary:**
Based on comprehensive analysis by all specialist agents, the extension of time request is approved subject to specified conditions.

**Approved Conditions:**
1. Updated program showing revised critical path to be submitted within 3 days
2. Mitigation measures for remaining works to be documented and implemented
3. Regular progress reporting as per contract requirements
4. Quality assurance procedures to be maintained throughout extension period

**Commercial Position:**
• No additional cost implications
• Time extension of 14 days approved
• All contractual obligations to be met
• Progress payments to continue as scheduled

**Next Steps:**
1. Issue formal approval letter
2. Update project schedule accordingly
3. Monitor implementation of mitigation measures
4. Schedule follow-up review meeting`
        },
        { 
          agent: "Final Formatting", 
          message: "Formatting final response for formal issuance...",
          detailedResponse: `## Final Response Draft

**Formal Response:**

Dear Contractor XYZ Ltd,

Thank you for your correspondence dated ${new Date().toISOString().split('T')[0]} regarding the extension of time request.

After comprehensive review of your submission and supporting documentation, we acknowledge the weather-related delays that have impacted the foundation work activities.

We approve a 14-day extension to the contract timeline, subject to the following conditions:
1. Updated program showing revised critical path to be submitted within 3 days
2. Mitigation measures for remaining works to be documented and implemented
3. Regular progress reporting as per contract requirements

Please submit the required documentation within 7 days of this approval.

Best regards,
Project Manager

**Attachments:**
• Approved Extension of Time Certificate
• Revised Project Schedule Template
• Mitigation Measures Checklist`
        }
      ];

      // Stream each agent activity to chatbot with detailed responses
      for (let i = 0; i < agentActivities.length; i++) {
        const activity = agentActivities[i];
        
        // Add small delay between activities for realistic streaming
        await new Promise(resolve => setTimeout(resolve, 800));
        
        if (chatbotContainer) {
          const activityMessage = `**${activity.agent} Agent:** ${activity.message}

\`\`\`
${activity.detailedResponse}
\`\`\``;
          
          const activityEvent = new CustomEvent('chatbotMessage', {
            detail: {
              message: activityMessage,
              type: 'agent_activity'
            },
            bubbles: true
          });
          chatbotContainer.dispatchEvent(activityEvent);
        }
      }

      // Simulate API call delay for final processing
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simulate successful response
      const mockResponse = `Dear Contractor,

Thank you for your correspondence dated ${new Date().toISOString().split('T')[0]}.

After reviewing your submission regarding the extension of time request, we acknowledge the weather-related delays that have impacted the foundation work.

We approve a 14-day extension to the contract timeline, subject to the following conditions:
1. Updated program showing revised critical path
2. Mitigation measures for remaining works
3. Regular progress reporting as per contract requirements

Please submit the required documentation within 7 days of this approval.

Best regards,
Project Manager`;

      console.log("LangChain agent processing completed successfully");
      
      // Send final results to chatbot
      if (chatbotContainer) {
        const finalMessage = `## 🎯 Correspondence Processing Complete

**Processed Correspondence:**
${correspondenceText.substring(0, 200)}${correspondenceText.length > 200 ? '...' : ''}

**📋 Generated Response:**
${mockResponse}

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
      console.error("Error processing correspondence with LangChain agent:", error);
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
