import React, { useState, useEffect } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js"; // Renamed import
import PromptsService from "@common/js/services/promptsService.js";

// --- Style Definitions ---
const formStyle = {
  // Basic form styling if needed
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000", // Black text
  fontSize: "0.8rem", // Further reduced font size
};

const inputBaseStyle = {
  width: "100%",
  padding: "8px",
  marginBottom: "15px", // Replaces mb-3
  border: "1px solid #ccc",
  borderRadius: "4px",
  boxSizing: "border-box", // Important for width calculation
  backgroundColor: "#ffffff", // White background
  color: "#000000", // Black text
  fontSize: "0.8rem", // Further reduced font size
};

const selectStyle = { ...inputBaseStyle };
const textareaStyle = { ...inputBaseStyle, resize: "vertical" };
const fileInputStyle = { ...inputBaseStyle }; // Can be further customized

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
  color: "#000000", // Black text
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc", // Light gray
  color: "#000000", // Black text
  marginRight: "10px",
};

const footerStyle = {
  marginTop: "20px",
  textAlign: "right",
};
// --- End Style Definitions ---

// Actual Risk Assessment Modal Implementation
const RiskAssessmentModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  const chatbot_id = modalProps?.config?.chatbot_id; // Extract chatbot_id
  const chatbot_endpoint = modalProps?.config?.chatbot_endpoint; // Extract endpoint if available
  const onSubmissionSuccess = modalProps?.onSubmissionSuccess; // Extract the success callback
  const onSubmissionStart = modalProps?.onSubmissionStart; // Extract the submission start callback
  const sessionId = modalProps?.sessionId; // Extract sessionId passed from parent

  // State for API interaction
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ message: '', type: '' }); // 'success' or 'error'

  // State for the new prompt field
  const [prompt, setPrompt] = useState("");
  const [defaultPrompt, setDefaultPrompt] = useState("Conduct a comprehensive construction risk assessment for the described scenario");
  const [supabaseClient, setSupabaseClient] = useState(null); // State for the client instance

  // Load dynamic risk assessment prompt using UUID-based retrieval
  useEffect(() => {
    let isMounted = true;
    const loadRiskAssessmentPrompt = async () => {
      try {
        // Standardized UUID for safety risk assessment
        const RISK_ASSESSMENT_PROMPT_ID = '9df8ba44-3b44-4a2c-b8e0-880617b87c59'; // Replace with actual UUID

        console.log('[RiskAssessmentModal] Fetching prompt using UUID:', RISK_ASSESSMENT_PROMPT_ID);

        // First try UUID-based retrieval
        const response = await fetch(`/api/prompts/id/${RISK_ASSESSMENT_PROMPT_ID}`);
        if (response.ok) {
          const result = await response.json();
          if (result.success && result.data) {
            console.log('[RiskAssessmentModal] Retrieved prompt via UUID');
            if (isMounted) setDefaultPrompt(result.data.content);
            return;
          }
        }

        // Fallback to standard PromptsService
        console.warn('[RiskAssessmentModal] UUID retrieval failed, using PromptsService fallback');
        const prompt = await PromptsService.getPromptByKeyAndType(
          'safety_risk_assessment_default',
          'discipline',
          'Conduct a comprehensive construction risk assessment for the described scenario'
        );
        if (isMounted) setDefaultPrompt(prompt);

      } catch (error) {
        console.warn("[RiskAssessmentModal] Failed to load risk assessment prompt, using default:", error.message);
        if (isMounted) {
          setDefaultPrompt('Conduct a comprehensive construction risk assessment for the described scenario');
        }
      }
    };
    loadRiskAssessmentPrompt();
    return () => { isMounted = false; };
  }, []);

  // Initialize Supabase client
  useEffect(() => {
    let isMounted = true; // Flag to prevent state update if component unmounts
    const initializeClient = async () => {
      try {
        console.log("[RiskAssessmentModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[RiskAssessmentModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
           console.log("[RiskAssessmentModal] Setting Supabase client state.");
           setSupabaseClient(client);
        } else if (isMounted) {
           console.error("[RiskAssessmentModal] Failed to get valid Supabase client instance or component unmounted.");
           // Optionally set an error state here to inform the user
        }
      } catch (error) {
         console.error("[RiskAssessmentModal] Error initializing Supabase client:", error);
         // Optionally set an error state here
      }
    };
    initializeClient();
    return () => { isMounted = false; }; // Cleanup function
  }, []); // Run only once on mount

  // Removed useEffect for fetching dropdown options as they are no longer used.

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ message: '', type: '' }); // Clear previous status
    closeModal(); // Close modal immediately on submit

    // Trigger the submission start callback to open the chatbot window
    if (onSubmissionStart && typeof onSubmissionStart === 'function') {
      console.log("[RiskAssessmentModal DEBUG] Calling onSubmissionStart callback.");
      onSubmissionStart();
    }

    if (!chatbot_id) {
        console.error("Error: chatbot_id is missing from modalProps.config");
        setSubmitStatus({ message: 'Configuration error: Chatbot ID is missing.', type: 'error' });
        setIsSubmitting(false);
        // Note: Modal is already closed here, so no need to call closeModal again.
        return;
    }

    // TODO: Determine the correct API endpoint. Use chatbot_endpoint if provided, otherwise construct or use a default.
    // Use the relative path for the API endpoint, letting the webpack proxy handle routing to the backend server

    // Construct the payload expected by the new server endpoint
    const payload = {
      prompt: prompt, // Use the prompt from the state
      sessionId: sessionId // Include sessionId in the payload
    };

    console.log("[RiskAssessmentModal DEBUG] Submitting to backend proxy:", apiUrl);
    console.log("[RiskAssessmentModal DEBUG] Payload:", JSON.stringify(payload, null, 2));

    try {
      console.log("[RiskAssessmentModal DEBUG] Before fetch call.");
      const response = await fetch(apiUrl, { // Use the correct relative apiUrl
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add any necessary Authorization headers if your backend requires them
          // 'Authorization': `Bearer ${your_token}`
        },
        body: JSON.stringify(payload), // Send the corrected payload
      });

      if (!response.ok) {
        // Read error body as text first for better debugging
        const errorBody = await response.text();
        console.error(`API Error Response (${response.status}):`, errorBody);
        // Try to parse as JSON, but fallback to text if parsing fails
        let errorJson = {};
        try {
          errorJson = JSON.parse(errorBody);
        } catch (e) {
          // Ignore parsing error if body wasn't JSON
        }
        // Use error message from JSON if available, otherwise use the text body or statusText
        throw new Error(`API request failed with status ${response.status}: ${errorJson.error || errorBody || response.statusText}`);
      }

      console.log("[RiskAssessmentModal DEBUG] After fetch call, before response.json().");
      const result = await response.json(); // Or response.text() if it's not JSON
      console.log("[RiskAssessmentModal DEBUG] After response.json().");

      console.log("[RiskAssessmentModal DEBUG] Backend API Success Response:", result);
    // TODO: Process the result - display it, update state, etc.
    // Assuming the backend forwards the Flowise response structure
    // setSubmitStatus({ message: `Risk assessment generated: ${result.text || '(No text found)'}`, type: 'success' }); // Keep status internal for now

      // Call the success callback if provided, passing the result
      if (onSubmissionSuccess && typeof onSubmissionSuccess === 'function') {
        console.log("[RiskAssessmentModal DEBUG] Calling onSubmissionSuccess callback.");
        onSubmissionSuccess(result);
        console.log("[RiskAssessmentModal DEBUG] Returned from onSubmissionSuccess callback.");
      }

      // Example: Displaying a text response
      // if (result.text) {
      //   setSubmitStatus({ message: `API Response: ${result.text}`, type: 'success' });
      // }

      // Modal is closed earlier now

    } catch (error) {
      console.error("[RiskAssessmentModal DEBUG] Error submitting:", error);
      setSubmitStatus({ message: `Submission failed: ${error.message}`, type: 'error' }); // Show error status
    } finally {
      console.log("[RiskAssessmentModal DEBUG] handleSubmit finally block.");
      setIsSubmitting(false);
    }
  };

  return (
    <Modal>
      {" "}
      {/* Use the base Modal component */}
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Risk Assessment
      </h2>
      <form id="A-riskAssessmentForm" onSubmit={handleSubmit} style={formStyle}>
        {/* Prompt Textarea */}
        <div>
          <label htmlFor="A-2400-03-03-prompt" style={labelStyle}>
            Prompt
          </label>
          <textarea
            style={textareaStyle}
            id="A-2400-03-03-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={5} // Adjust rows as needed
            required
            placeholder={defaultPrompt}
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
          <button type="submit" style={primaryButtonStyle}>
            {isSubmitting ? 'Generating...' : 'Generate'}
          </button>
        </div>
        {/* Submission Status Message */}
        {submitStatus.message && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            borderRadius: '4px',
            backgroundColor: submitStatus.type === 'success' ? '#d4edda' : '#f8d7da', // Green for success, Red for error
            color: submitStatus.type === 'success' ? '#155724' : '#721c24',       // Dark text colors
            border: `1px solid ${submitStatus.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
          }}>
            {submitStatus.message}
          </div>
        )}
      </form>
    </Modal>
  );
};

export default RiskAssessmentModal;
