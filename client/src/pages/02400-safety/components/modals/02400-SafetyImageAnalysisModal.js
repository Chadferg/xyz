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

const fileInputStyle = { ...inputBaseStyle };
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

const fileListStyle = {
  marginTop: "10px",
  padding: "10px",
  backgroundColor: "#f5f5f5",
  borderRadius: "4px",
  maxHeight: "200px",
  overflowY: "auto",
};

const fileItemStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "5px 0",
  borderBottom: "1px solid #ddd",
};

const removeButtonStyle = {
  background: "none",
  border: "none",
  color: "#ff4444",
  cursor: "pointer",
  fontSize: "12px",
};

const dropZoneStyle = {
  border: "2px dashed #ccc",
  borderRadius: "4px",
  padding: "20px",
  textAlign: "center",
  marginBottom: "15px",
  backgroundColor: "#fafafa",
  cursor: "pointer",
};

const dropZoneActiveStyle = {
  ...dropZoneStyle,
  border: "2px dashed #007bff",
  backgroundColor: "#e3f2fd",
};
// --- End Style Definitions ---

// Safety Image Analysis Modal Implementation
const SafetyImageAnalysisModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  const onSubmissionSuccess = modalProps?.onSubmissionSuccess;
  const onSubmissionStart = modalProps?.onSubmissionStart;
  const sessionId = modalProps?.sessionId;

  // State for API interaction
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ message: '', type: '' });

  // State for file handling
  const [files, setFiles] = useState([]);
  const [isDragActive, setIsDragActive] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [defaultPrompt, setDefaultPrompt] = useState("Analyze these construction images for safety hazards");
  const [urlInput, setUrlInput] = useState("");
  const [urlType, setUrlType] = useState("image"); // 'image' or 'video'
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Load dynamic safety prompt
  useEffect(() => {
    let isMounted = true;
    const loadSafetyPrompt = async () => {
      try {
        const prompt = await PromptsService.getPromptByKey(
          'safety_image_analysis_default',
          'Analyze these construction images for safety hazards'
        );
        if (isMounted) {
          setDefaultPrompt(prompt);
        }
      } catch (error) {
        console.warn("[SafetyImageAnalysisModal] Failed to load safety prompt, using default:", error.message);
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
        console.log("[SafetyImageAnalysisModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[SafetyImageAnalysisModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
           console.log("[SafetyImageAnalysisModal] Setting Supabase client state.");
           setSupabaseClient(client);
        } else if (isMounted) {
           console.error("[SafetyImageAnalysisModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
         console.error("[SafetyImageAnalysisModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  // Handle drag and drop events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const newFiles = Array.from(e.dataTransfer.files);
      handleFiles(newFiles);
    }
  };

  // Handle file input change
  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      handleFiles(newFiles);
    }
  };

  // Process selected files
  const handleFiles = (newFiles) => {
    // Filter for supported file types (images and PDFs)
    const supportedFiles = newFiles.filter(file => {
      const fileType = file.type;
      const fileExtension = file.name.split('.').pop().toLowerCase();
      return fileType.startsWith('image/') || fileType === 'application/pdf' || 
             ['jpg', 'jpeg', 'png', 'pdf'].includes(fileExtension);
    });

    if (supportedFiles.length !== newFiles.length) {
      setSubmitStatus({ 
        message: `${newFiles.length - supportedFiles.length} unsupported files were ignored. Only images and PDFs are supported.`, 
        type: 'warning' 
      });
    }

    setFiles(prevFiles => [...prevFiles, ...supportedFiles]);
  };

  // Remove file from list
  const removeFile = (index) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ message: '', type: '' });

    if (files.length === 0 && !urlInput.trim()) {
      setSubmitStatus({ message: 'Please select at least one image/PDF file or provide a URL.', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    // Close modal immediately on submit
    closeModal();

    // Trigger the submission start callback to open the chatbot window
    if (onSubmissionStart && typeof onSubmissionStart === 'function') {
      console.log("[SafetyImageAnalysisModal DEBUG] Calling onSubmissionStart callback.");
      onSubmissionStart();
    }

    try {
      // Create FormData for file upload
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append(`file${index}`, file);
      });
      
      // Add URL if provided
      if (urlInput.trim()) {
        formData.append('url', urlInput.trim());
        formData.append('urlType', urlType);
      }
      
      formData.append('prompt', prompt || defaultPrompt);
      formData.append('sessionId', sessionId);
      formData.append('analysisType', 'safety_image_analysis');

      console.log("[SafetyImageAnalysisModal DEBUG] Submitting to backend:", {
        fileCount: files.length,
        urlProvided: !!urlInput.trim(),
        urlType: urlType,
        prompt: prompt,
        sessionId: sessionId
      });

      const response = await fetch('/api/agents/safety-analysis', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error(`API Error Response (${response.status}):`, errorBody);
        throw new Error(`API request failed with status ${response.status}: ${errorBody || response.statusText}`);
      }

      const result = await response.json();
      console.log("[SafetyImageAnalysisModal DEBUG] Backend API Success Response:", result);

      // Call the success callback if provided, passing the result
      if (onSubmissionSuccess && typeof onSubmissionSuccess === 'function') {
        console.log("[SafetyImageAnalysisModal DEBUG] Calling onSubmissionSuccess callback.");
        onSubmissionSuccess(result);
        console.log("[SafetyImageAnalysisModal DEBUG] Returned from onSubmissionSuccess callback.");
      }

    } catch (error) {
      console.error("[SafetyImageAnalysisModal DEBUG] Error submitting:", error);
      setSubmitStatus({ message: `Submission failed: ${error.message}`, type: 'error' });
    } finally {
      console.log("[SafetyImageAnalysisModal DEBUG] handleSubmit finally block.");
      setIsSubmitting(false);
      // Reset form
      setFiles([]);
      setUrlInput("");
      setPrompt("");
    }
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Safety Image Analysis
      </h2>
      <form id="A-safetyImageAnalysisForm" onSubmit={handleSubmit} style={formStyle}>
        {/* File Upload Area */}
        <div>
          <label style={labelStyle}>
            Upload Images/PDFs <span style={{ color: "#666", fontWeight: "normal" }}>(Multiple files supported)</span>
          </label>
          
          {/* Drag and Drop Zone */}
          <div
            style={isDragActive ? dropZoneActiveStyle : dropZoneStyle}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-input').click()}
          >
            <p>Drag and drop files here, or click to select files</p>
            <p style={{ fontSize: "0.7rem", color: "#666" }}>
              Supported formats: JPG, PNG, PDF
            </p>
          </div>

          {/* Hidden File Input */}
          <input
            type="file"
            id="file-input"
            style={{ display: "none" }}
            onChange={handleFileInputChange}
            multiple
            accept="image/*,.pdf"
          />

          {/* Selected Files List */}
          {files.length > 0 && (
            <div style={fileListStyle}>
              <h4>Selected Files ({files.length}):</h4>
              {files.map((file, index) => (
                <div key={index} style={fileItemStyle}>
                  <span style={{ fontSize: "0.8rem" }}>
                    {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                  <button
                    type="button"
                    style={removeButtonStyle}
                    onClick={() => removeFile(index)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* URL Input Section */}
        <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#f8f9fa", borderRadius: "4px" }}>
          <label style={labelStyle}>
            Or Provide URL <span style={{ color: "#666", fontWeight: "normal" }}>(Image or Video)</span>
          </label>
          <input
            type="url"
            style={inputBaseStyle}
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/image.jpg or https://example.com/video.mp4"
          />
          <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
            <label style={{ display: "flex", alignItems: "center", fontSize: "0.8rem" }}>
              <input
                type="radio"
                name="urlType"
                value="image"
                checked={urlType === "image"}
                onChange={(e) => setUrlType(e.target.value)}
                style={{ marginRight: "5px" }}
              />
              Image URL
            </label>
            <label style={{ display: "flex", alignItems: "center", fontSize: "0.8rem" }}>
              <input
                type="radio"
                name="urlType"
                value="video"
                checked={urlType === "video"}
                onChange={(e) => setUrlType(e.target.value)}
                style={{ marginRight: "5px" }}
              />
              Video URL
            </label>
          </div>
        </div>

        {/* Prompt Textarea */}
        <div>
          <label htmlFor="A-2400-safety-prompt" style={labelStyle}>
            Analysis Prompt (Optional)
          </label>
          <textarea
            style={textareaStyle}
            id="A-2400-safety-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder="Enter specific safety concerns or analysis requirements..."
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
            disabled={isSubmitting || (files.length === 0 && !urlInput.trim())}
          >
            {isSubmitting ? 'Analyzing...' : 'Analyze Safety'}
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

export default SafetyImageAnalysisModal;
