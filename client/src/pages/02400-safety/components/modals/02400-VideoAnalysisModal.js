import React, { useState, useEffect } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Import prompt service for dynamic prompt management
import PromptsService from "@common/js/services/promptsService.js";

// --- Style Definitions ---
const formStyle = {
  maxWidth: "600px",
  margin: "0 auto",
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

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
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

const footerStyle = {
  marginTop: "20px",
  textAlign: "right",
};

const videoPreviewStyle = {
  width: "100%",
  maxHeight: "300px",
  backgroundColor: "#000",
  marginBottom: "15px",
  borderRadius: "4px",
};

// --- End Style Definitions ---

// Video Analysis Modal Implementation
const VideoAnalysisModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  const onSubmissionSuccess = modalProps?.onSubmissionSuccess;
  const onSubmissionStart = modalProps?.onSubmissionStart;
  const sessionId = modalProps?.sessionId;

  // State for API interaction
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ message: '', type: '' });

  // State for video handling
  const [videoUrl, setVideoUrl] = useState("");
  const [prompt, setPrompt] = useState("");
  const [defaultPrompt, setDefaultPrompt] = useState("Analyze this construction video for safety hazards");
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Load dynamic safety prompt
  useEffect(() => {
    let isMounted = true;
    const loadSafetyPrompt = async () => {
      try {
        const prompt = await PromptsService.getPromptByKey(
          'safety_video_analysis_default',
          'Analyze this construction video for safety hazards'
        );
        if (isMounted) {
          setDefaultPrompt(prompt);
        }
      } catch (error) {
        console.warn("[VideoAnalysisModal] Failed to load safety prompt, using default:", error.message);
      }
    };
    loadSafetyPrompt();
    return () => { isMounted = false; };
  }, []);

  // Initialize Supabase client
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[VideoAnalysisModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[VideoAnalysisModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
           console.log("[VideoAnalysisModal] Setting Supabase client state.");
           setSupabaseClient(client);
        } else if (isMounted) {
           console.error("[VideoAnalysisModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
         console.error("[VideoAnalysisModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ message: '', type: '' });

    if (!videoUrl.trim()) {
      setSubmitStatus({ message: 'Please provide a video URL.', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    // Close modal immediately on submit
    closeModal();

    // Trigger the submission start callback to open the chatbot window
    if (onSubmissionStart && typeof onSubmissionStart === 'function') {
      console.log("[VideoAnalysisModal DEBUG] Calling onSubmissionStart callback.");
      onSubmissionStart();
    }

    try {
      // Create FormData for video URL
      const formData = new FormData();
      formData.append('videoUrl', videoUrl.trim());
      formData.append('prompt', prompt || defaultPrompt);
      formData.append('sessionId', sessionId);
      formData.append('analysisType', 'video_safety_analysis');

      console.log("[VideoAnalysisModal DEBUG] Submitting to backend:", {
        videoUrl: videoUrl.trim(),
        prompt: prompt,
        sessionId: sessionId
      });

      const response = await fetch('/api/agents/video-analysis', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error(`API Error Response (${response.status}):`, errorBody);
        throw new Error(`API request failed with status ${response.status}: ${errorBody || response.statusText}`);
      }

      const result = await response.json();
      console.log("[VideoAnalysisModal DEBUG] Backend API Success Response:", result);

      // Call the success callback if provided, passing the result
      if (onSubmissionSuccess && typeof onSubmissionSuccess === 'function') {
        console.log("[VideoAnalysisModal DEBUG] Calling onSubmissionSuccess callback.");
        onSubmissionSuccess(result);
        console.log("[VideoAnalysisModal DEBUG] Returned from onSubmissionSuccess callback.");
      }

    } catch (error) {
      console.error("[VideoAnalysisModal DEBUG] Error submitting:", error);
      setSubmitStatus({ message: `Submission failed: ${error.message}`, type: 'error' });
    } finally {
      console.log("[VideoAnalysisModal DEBUG] handleSubmit finally block.");
      setIsSubmitting(false);
      // Reset form
      setVideoUrl("");
      setPrompt("");
    }
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Video Safety Analysis
      </h2>
      <form id="A-videoAnalysisForm" onSubmit={handleSubmit} style={formStyle}>
        {/* Video URL Input */}
        <div>
          <label style={labelStyle}>
            Video URL <span style={{ color: "#666", fontWeight: "normal" }}>(YouTube, Vimeo, or direct video link)</span>
          </label>
          <input
            type="url"
            style={inputBaseStyle}
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://example.com/video.mp4 or https://youtube.com/watch?v=..."
          />
        </div>

        {/* Video Preview */}
        {videoUrl && (
          <div>
            <label style={labelStyle}>Video Preview</label>
            <div style={videoPreviewStyle}>
              <video 
                src={videoUrl} 
                controls 
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => {
                  e.target.style.display = "none";
                  const errorDiv = document.createElement('div');
                  errorDiv.style.color = "#666";
                  errorDiv.style.textAlign = "center";
                  errorDiv.style.padding = "20px";
                  errorDiv.textContent = "Video preview not available. Will analyze from URL.";
                  e.target.parentNode.appendChild(errorDiv);
                }}
              />
            </div>
          </div>
        )}

        {/* Prompt Textarea */}
        <div>
          <label htmlFor="A-2400-video-prompt" style={labelStyle}>
            Analysis Prompt (Optional)
          </label>
          <textarea
            style={textareaStyle}
            id="A-2400-video-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder="Enter specific safety concerns or analysis requirements for the video..."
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
            disabled={isSubmitting || !videoUrl.trim()}
          >
            {isSubmitting ? 'Analyzing...' : 'Analyze Video'}
          </button>
        </div>

        {/* Submission Status Message */}
        {submitStatus.message && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            borderRadius: '4px',
            backgroundColor: submitStatus.type === 'success' ? '#d4edda' : 
                           submitStatus.type === 'error' ? '#f8d7da' : '#fff3cd',
            color: submitStatus.type === 'success' ? '#155724' : 
                  submitStatus.type === 'error' ? '#721c24' : '#856404',
            border: `1px solid ${submitStatus.type === 'success' ? '#c3e6cb' : 
                                submitStatus.type === 'error' ? '#f5c6cb' : '#ffeaa7'}`
          }}>
            {submitStatus.message}
          </div>
        )}
      </form>
    </Modal>
  );
};

export default VideoAnalysisModal;
