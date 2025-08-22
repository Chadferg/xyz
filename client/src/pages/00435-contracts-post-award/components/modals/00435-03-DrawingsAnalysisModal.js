/**
 * Drawings Analysis Modal for 00435 Contracts Post-Award
 * Allows users to upload two drawings for comparison analysis
 * Integrates with DrawingsAnalysisAgent and chatbot system
 */

import React, { useState, useRef, useEffect } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal.js";
import DrawingsAnalysisAgent from "../agents/00435-03-drawings-analysis-agent.js";

// --- Style Definitions ---
const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000",
  fontSize: "0.9rem",
};

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.9rem",
  margin: "5px",
};

const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#FFDAB9",
  color: "#000000",
  border: "2px solid #ff8c00",
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc",
  color: "#000000",
};

const alertStyle = {
  padding: "12px",
  borderRadius: "4px",
  marginBottom: "15px",
  color: "#000000",
};

const infoAlertStyle = {
  ...alertStyle,
  backgroundColor: "#d1ecf1",
  border: "1px solid #bee5eb",
};

const dangerAlertStyle = {
  ...alertStyle,
  backgroundColor: "#f8d7da",
  border: "1px solid #f5c6cb",
};

const uploadAreaStyle = {
  border: "2px dashed #ccc",
  borderRadius: "8px",
  padding: "20px",
  textAlign: "center",
  minHeight: "200px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  cursor: "pointer",
  marginBottom: "15px",
  backgroundColor: "#ffffff",
};

const uploadAreaActiveStyle = {
  ...uploadAreaStyle,
  borderColor: "#007bff",
  backgroundColor: "#f8f9fa",
};

const fileInfoStyle = {
  textAlign: "center",
  color: "#000000",
};

const sectionHeaderStyle = {
  backgroundColor: "#f8f9fa",
  padding: "10px 15px",
  margin: "20px -15px 15px -15px",
  borderBottom: "2px solid #ff8c00",
  fontWeight: "600",
  color: "#000000",
};

// --- End Style Definitions ---

const DrawingsAnalysisModal = ({
  modalTitle = "Drawing Comparison Analysis",
  triggerPage = "0435-contracts-post-award",
}) => {
  const { closeModal } = useModal();
  const [files, setFiles] = useState([null, null]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [dragStates, setDragStates] = useState([false, false]);

  const fileInputRefs = [useRef(null), useRef(null)];
  const drawingsAgent = useRef(
    new DrawingsAnalysisAgent({
      pageId: "00435",
      disciplineCode: "CONTRACTS",
      projectName: "Construction Project",
    })
  );

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      // Revoke all object URLs to prevent memory leaks
      files.forEach((file) => {
        if (file && isFilePreviewable(file)) {
          URL.revokeObjectURL(getFilePreviewUrl(file));
        }
      });
    };
  }, [files]);

  // Handle file selection
  const handleFileSelect = (index, selectedFile) => {
    const allowedTypes = [
      "application/pdf",
      "application/acad",
      "application/dwg",
      "image/vnd.dwg",
    ];
    const allowedExtensions = [".pdf", ".dwg"];
    const fileName = selectedFile?.name?.toLowerCase() || "";
    const hasValidExtension = allowedExtensions.some((ext) =>
      fileName.endsWith(ext)
    );

    if (
      selectedFile &&
      (allowedTypes.includes(selectedFile.type) || hasValidExtension)
    ) {
      const newFiles = [...files];
      newFiles[index] = selectedFile;
      setFiles(newFiles);
      setErrorMessage("");
    } else {
      setErrorMessage("Please select a PDF or DWG file");
    }
  };

  // Check if file is previewable
  const isFilePreviewable = (file) => {
    if (!file) return false;
    const previewableTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/svg+xml"
    ];
    return previewableTypes.includes(file.type);
  };

  // Generate preview URL for files
  const getFilePreviewUrl = (file) => {
    if (!file || !isFilePreviewable(file)) return null;
    return URL.createObjectURL(file);
  };

  // Handle drag and drop
  const handleDragOver = (e, index) => {
    e.preventDefault();
    const newDragStates = [...dragStates];
    newDragStates[index] = true;
    setDragStates(newDragStates);
  };

  const handleDragLeave = (e, index) => {
    e.preventDefault();
    const newDragStates = [...dragStates];
    newDragStates[index] = false;
    setDragStates(newDragStates);
  };

  const handleDrop = (e, index) => {
    e.preventDefault();
    const newDragStates = [...dragStates];
    newDragStates[index] = false;
    setDragStates(newDragStates);

    const droppedFile = e.dataTransfer.files[0];
    handleFileSelect(index, droppedFile);
  };

  // Handle file input change
  const handleFileInputChange = (e, index) => {
    const selectedFile = e.target.files[0];
    handleFileSelect(index, selectedFile);
  };

  // Remove file
  const removeFile = (index) => {
    const newFiles = [...files];
    // Revoke object URL to prevent memory leaks
    if (newFiles[index] && isFilePreviewable(newFiles[index])) {
      URL.revokeObjectURL(getFilePreviewUrl(newFiles[index]));
    }
    newFiles[index] = null;
    setFiles(newFiles);

    // Reset file input
    if (fileInputRefs[index].current) {
      fileInputRefs[index].current.value = "";
    }
  };

  // Start analysis
  const startAnalysis = async () => {
    if (!files[0] || !files[1]) {
      setErrorMessage("Please select two PDF or DWG drawings for comparison");
      return;
    }

    setIsProcessing(true);
    setErrorMessage("");

    try {
      console.log("🏗️ [DrawingsAnalysisModal] Starting drawing analysis...");

      // Find the document chatbot container
      const chatbotContainer = document.querySelector(
        ".document-chatbot-container"
      );

      // Send initial processing message to chatbot before starting agent processing
      if (chatbotContainer) {
        const initialPromptMessage =
          `## 🏗️ Processing Drawing Comparison Request\n\n` +
          `**Files Uploaded:**\n` +
          `• Drawing 1 (Original): ${files[0].name} (${(files[0].size / 1024 / 1024).toFixed(2)} MB)\n` +
          `• Drawing 2 (Revised): ${files[1].name} (${(files[1].size / 1024 / 1024).toFixed(2)} MB)\n\n` +
          `**Status:** Initializing drawing analysis workflow...\n` +
          `**Workflow Steps:**\n` +
          `1. File Processing & Content Extraction\n` +
          `2. Drawing Element Detection\n` +
          `3. Comparison Analysis\n` +
          `4. Change Identification\n` +
          `5. Results Summary\n\n` +
          `Please wait while the agent processes your drawings...`;

        const initialEvent = new CustomEvent("chatbotMessage", {
          detail: {
            message: initialPromptMessage,
            type: "user",
            source: "DrawingsAnalysisModal",
          },
        });
        document.dispatchEvent(initialEvent);
        console.log("Initial processing message sent to chatbot");

        // The chatbot should auto-open when it receives the message
        setTimeout(() => {
          const toggleEvent = new CustomEvent("toggleChat", { bubbles: true });
          chatbotContainer.dispatchEvent(toggleEvent);
          console.log("Chatbot toggle event dispatched");
        }, 50);
      }

      // Wait for ChatbotBase to setup its event listeners before closing modal
      await new Promise((resolve) => setTimeout(resolve, 300));

      console.log(
        "🔄 [DrawingsAnalysisModal] Closing modal after ChatbotBase setup delay"
      );
      closeModal();

      // Additional delay to ensure UI updates are complete
      await new Promise((resolve) => setTimeout(resolve, 200));

      // Initialize the agent
      await drawingsAgent.current.initialize();

      // Start the analysis with progress callback
      await drawingsAgent.current.analyzeDrawings(files, {
        onProgress: (step, message, options) => {
          console.log(
            `📊 [DrawingsAnalysisModal] Progress: Step ${step}: ${message}`
          );
          // Progress is handled through CustomEvents to the chatbot
        },
      });

      console.log(
        "✅ [DrawingsAnalysisModal] Drawing analysis completed successfully"
      );
    } catch (error) {
      console.error("❌ [DrawingsAnalysisModal] Error during analysis:", error);

      // Send error message to chatbot if available
      const chatbotContainer = document.querySelector(
        ".document-chatbot-container"
      );
      if (chatbotContainer) {
        const errorMessage =
          `## ⚠️ Error Processing Drawing Analysis\n\n` +
          `**Error:** ${error.message}\n\n` +
          `**Status:** Analysis failed\n\n` +
          `Please try again or contact support if the issue persists.`;

        const errorEvent = new CustomEvent("chatbotMessage", {
          detail: {
            message: errorMessage,
            type: "error",
          },
        });
        chatbotContainer.dispatchEvent(errorEvent);
      }

      setErrorMessage(`Analysis failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        <i
          className="fas fa-drafting-compass"
          style={{ marginRight: "8px" }}
        ></i>
        {modalTitle}
      </h2>

      {/* Info Section */}
      <div style={infoAlertStyle}>
        <i className="fas fa-info-circle" style={{ marginRight: "8px" }}></i>
        <strong>Drawing Comparison Analysis:</strong> Upload two PDF or DWG
        drawings to perform detailed comparison analysis including room layouts,
        doors, windows, and structural changes.
      </div>

      <div style={sectionHeaderStyle}>Upload Drawings for Comparison</div>

      {/* Upload Areas */}
      <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
        {[0, 1].map((index) => (
          <div key={index} style={{ flex: 1 }}>
            <label style={labelStyle}>
              <i className="fas fa-file-pdf" style={{ marginRight: "5px" }}></i>
              Drawing {index + 1} {index === 0 ? "(Original)" : "(Revised)"} (PDF/DWG)
            </label>

            <div
              style={{
                ...(!dragStates[index]
                  ? uploadAreaStyle
                  : uploadAreaActiveStyle),
                position: "relative",
              }}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragLeave={(e) => handleDragLeave(e, index)}
              onDrop={(e) => handleDrop(e, index)}
            >
              {files[index] ? (
                <div style={fileInfoStyle}>
                  {isFilePreviewable(files[index]) ? (
                    <div style={{ marginBottom: "10px" }}>
                      <iframe
                        src={getFilePreviewUrl(files[index])}
                        style={{
                          width: "100%",
                          height: "150px",
                          border: "1px solid #ddd",
                          borderRadius: "4px",
                          marginBottom: "10px",
                        }}
                        title={`Preview of ${files[index].name}`}
                      />
                    </div>
                  ) : (
                    <i
                      className="fas fa-file-pdf"
                      style={{
                        fontSize: "3rem",
                        color: "#000000",
                        marginBottom: "10px",
                      }}
                    ></i>
                  )}
                  <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
                    {files[index].name}
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "#666",
                      marginBottom: "10px",
                    }}
                  >
                    {formatFileSize(files[index].size)}
                  </div>
                  <button
                    type="button"
                    style={{
                      ...secondaryButtonStyle,
                      backgroundColor: "#ffa07a",
                      color: "#000000",
                      fontSize: "0.8rem",
                      padding: "5px 10px",
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeFile(index);
                    }}
                    disabled={isProcessing}
                  >
                    <i
                      className="fas fa-times"
                      style={{ marginRight: "5px" }}
                    ></i>
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <div
                    style={fileInfoStyle}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (!files[index] && !isProcessing) {
                        console.log(`Opening file dialog for index ${index}`);
                        fileInputRefs[index].current?.click();
                      }
                    }}
                  >
                    <i
                      className="fas fa-cloud-upload-alt"
                      style={{ fontSize: "3rem", marginBottom: "10px" }}
                    ></i>
                    <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
                      Drop PDF or DWG drawing here
                    </div>
                    <div style={{ marginBottom: "5px" }}>
                      or click to browse
                    </div>
                    <small>PDF or DWG files</small>
                  </div>

                  <input
                    ref={fileInputRefs[index]}
                    type="file"
                    accept=".pdf,.dwg"
                    style={{
                      display: "none",
                    }}
                    onChange={(e) => {
                      console.log(
                        `File selected for index ${index}:`,
                        e.target.files[0]
                      );
                      handleFileInputChange(e, index);
                    }}
                    disabled={isProcessing}
                  />
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div style={dangerAlertStyle}>
          <i
            className="fas fa-exclamation-triangle"
            style={{ marginRight: "8px" }}
          ></i>
          {errorMessage}
        </div>
      )}

      {/* Processing Message */}
      {isProcessing && (
        <div style={infoAlertStyle}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ marginRight: "10px" }}>
              <i className="fas fa-spinner fa-spin"></i>
            </div>
            <div>
              <strong>Analyzing drawings...</strong>
              <div>
                Please wait while we compare your drawings. The analysis will
                appear in the chatbot.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Buttons */}
      <div style={{ marginTop: "30px", textAlign: "right" }}>
        <button
          type="button"
          style={secondaryButtonStyle}
          onClick={closeModal}
          disabled={isProcessing}
        >
          <i className="fas fa-times" style={{ marginRight: "5px" }}></i>
          Cancel
        </button>
        <button
          type="button"
          style={primaryButtonStyle}
          onClick={startAnalysis}
          disabled={!files[0] || !files[1] || isProcessing}
        >
          {isProcessing ? (
            <>
              <i
                className="fas fa-spinner fa-spin"
                style={{ marginRight: "5px" }}
              ></i>
              Analyzing...
            </>
          ) : (
            <>
              <i
                className="fas fa-search-plus"
                style={{ marginRight: "5px" }}
              ></i>
              Start Analysis
            </>
          )}
        </button>
      </div>
    </Modal>
  );
};

export default DrawingsAnalysisModal;
