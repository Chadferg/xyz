import React, { useState, useEffect } from "react";
import { Modal, Button, Row, Col, Card, Badge, Spinner } from "react-bootstrap";

const EmailAIToolsModal = ({
  show,
  onHide,
  email,
  availableTools,
  onActivateTool,
}) => {
  const [activatingTool, setActivatingTool] = useState(null);
  const [showResultDetails, setShowResultDetails] = useState(null);
  const [selectedReply, setSelectedReply] = useState(null);
  const [selectedTone, setSelectedTone] = useState(null);
  const [showToneSelection, setShowToneSelection] = useState(false);

  // Add logging for modal state changes
  useEffect(() => {
    console.log(
      `[EmailAIToolsModal] MODAL_DEBUG - Modal show prop changed to:`,
      show
    );
    console.log(
      `[EmailAIToolsModal] MODAL_DEBUG - Email prop:`,
      email?.id || "null"
    );
    console.log(
      `[EmailAIToolsModal] MODAL_DEBUG - Available tools count:`,
      availableTools?.length || 0
    );
  }, [show, email, availableTools]);

  // Add logging for email AI results
  useEffect(() => {
    if (email?.aiResults) {
      console.log(
        `[EmailAIToolsModal] AI_RESULTS - Email ${email.id} has AI results:`,
        Object.keys(email.aiResults)
      );
    }
  }, [email?.aiResults]);

  if (!email) {
    console.log(
      `[EmailAIToolsModal] MODAL_DEBUG - Returning null because email is:`,
      email
    );
    return null;
  }

  const handleToolActivation = async (toolId, email) => {
    setActivatingTool(toolId);
    try {
      await onActivateTool(toolId, email);
    } finally {
      setActivatingTool(null);
    }
  };

  const handleViewResults = (toolId) => {
    console.log(
      `[EmailAIToolsModal] VIEW_RESULTS - Viewing results for tool: ${toolId}`
    );
    setShowResultDetails(toolId);
  };

  const handleSmartReplyInsert = (replyContent) => {
    console.log("[SmartReply] Inserting reply:", replyContent);
    try {
      // Dispatch custom event that can be listened to by the email composer
      const event = new CustomEvent("insertSmartReply", {
        detail: {
          content: replyContent,
          emailId: email.id,
          timestamp: Date.now(),
        },
      });
      window.dispatchEvent(event);

      // Also post message as fallback
      window.postMessage(
        {
          type: "INSERT_SMART_REPLY",
          content: replyContent,
          emailId: email.id,
          timestamp: Date.now(),
        },
        "*"
      );

      // Close modal after short delay
      setTimeout(() => {
        console.log("[SmartReply] Closing modal");
        onHide();
      }, 200);
    } catch (error) {
      console.error("[SmartReply] Error:", error);
    }
  };

  const handleDeleteSmartReplyResults = (toolId) => {
    console.log("[SmartReply] Deleting results for tool:", toolId);
    // Reset states
    setSelectedReply(null);
    setSelectedTone(null);
    setShowToneSelection(false);

    // Trigger deletion of AI results for this tool
    // This would need to be implemented in the parent component
    if (onActivateTool) {
      onActivateTool("delete-" + toolId, email);
    }
  };

  const handleToneSelection = (tone) => {
    console.log("[SmartReply] Tone selected:", tone);
    setSelectedTone(tone);
    setShowToneSelection(false);

    // Filter existing results by tone or regenerate with specific tone
    if (email.aiResults?.["smart-reply"]?.content) {
      const filteredResults = email.aiResults["smart-reply"].content.filter(
        (suggestion) => suggestion.tone.toLowerCase() === tone.toLowerCase()
      );

      if (filteredResults.length === 0) {
        // No results for this tone, regenerate
        handleToolActivation("smart-reply-" + tone, email);
      }
    }
  };

  const handleStartOver = () => {
    console.log("[SmartReply] Starting over");
    setSelectedReply(null);
    setSelectedTone(null);
    setShowToneSelection(true);
  };

  const renderResultDetails = () => null; // No longer needed - results shown inline

  return (
    <>
      <Modal
        show={show}
        onHide={onHide}
        size="lg"
        centered
        className="ai-tools-modal"
      >
        <style>{`
          /* AI Tools Modal - Black text and light orange buttons */
          .ai-tools-modal .modal-content {
            color: #000000 !important;
            background-color: #ffffff !important;
            border: none;
            box-shadow: 0 10px 40px rgba(0,0,0,0.15);
            border-radius: 12px;
          }
          
          .ai-tools-modal .modal-header,
          .ai-tools-modal .modal-body,
          .ai-tools-modal .modal-footer {
            color: #000000 !important;
            background-color: #ffffff !important;
          }
          
          .ai-tools-modal .modal-title {
            color: #000000 !important;
          }
          
          /* All buttons get light orange background with black text */
          .ai-tools-modal .btn {
            background: #ffa500 !important; /* Light orange */
            border-color: #ffa500 !important;
            color: #000000 !important; /* Black text */
            font-weight: 600 !important;
          }
          
          .ai-tools-modal .btn:hover {
            background: #ffb733 !important; /* Slightly lighter orange on hover */
            border-color: #ffa500 !important;
            color: #000000 !important;
            box-shadow: 0 4px 8px rgba(255, 165, 0, 0.3) !important;
            transform: translateY(-1px);
          }
          
          .ai-tools-modal .btn:disabled {
            background: #d1d5db !important;
            border-color: #d1d5db !important;
            color: #6b7280 !important;
            opacity: 0.6;
          }
          
          /* Secondary buttons (like close) */
          .ai-tools-modal .btn-secondary {
            background: rgba(255, 255, 255, 0.9) !important;
            border: 1px solid #ffa500 !important;
            color: #000000 !important;
          }
          
          .ai-tools-modal .btn-secondary:hover {
            background: #fff0e6 !important;
            border-color: #ffa500 !important;
            color: #000000 !important;
          }
          
          /* Ensure all text in modal is black */
          .ai-tools-modal * {
            color: #000000 !important;
          }
          
          /* Icon colors - use orange for primary icons */
          .ai-tools-modal .bi-robot {
            color: #ffa500 !important;
          }
          
          /* Form elements */
          .ai-tools-modal .form-control,
          .ai-tools-modal .form-select {
            color: #000000 !important;
            background-color: #ffffff !important;
            border-color: #dee2e6 !important;
          }
          
          .ai-tools-modal .form-control:focus,
          .ai-tools-modal .form-select:focus {
            color: #000000 !important;
            background-color: #ffffff !important;
            border-color: #ffa500 !important;
            box-shadow: 0 0 0 0.2rem rgba(255, 165, 0, 0.25) !important;
          }
          
          /* Text elements */
          .ai-tools-modal .text-muted {
            color: #6b7280 !important;
          }
          
          .ai-tools-modal .fw-medium {
            color: #000000 !important;
          }
          
          /* Cards styling */
          .ai-tools-modal .card,
          .ai-tools-modal .card-header,
          .ai-tools-modal .card-body,
          .ai-tools-modal .card-title,
          .ai-tools-modal .card-text {
            color: #000000 !important;
          }
          
          /* Badges */
          .ai-tools-modal .badge {
            color: #ffffff !important;
          }
          
          /* Alert styling */
          .ai-tools-modal .alert {
            color: #000000 !important;
          }
          
          /* Tool cards */
          .ai-tools-modal .cursor-pointer {
            color: #000000 !important;
          }
          
          /* Modal sections */
          .ai-tools-modal .modal-header {
            background: white;
            border-bottom: 1px solid #e5e7eb;
          }
          
          .ai-tools-modal .modal-body {
            background: white;
          }
          
          .ai-tools-modal .modal-footer {
            background: white;
            border-top: 1px solid #e5e7eb;
          }
          
          .ai-tools-modal .popover-style-modal {
            background: white;
            border-radius: 12px;
            overflow: hidden;
          }
        `}</style>
        <div className="popover-style-modal">
          <Modal.Header closeButton className="border-0 pb-2" style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
            <Modal.Title className="fs-6 d-flex align-items-center" style={{ color: '#000000' }}>
              <i className="bi bi-robot me-2"></i>
              AI Tools & Agents
            </Modal.Title>
          </Modal.Header>

          <Modal.Body className="pt-0 pb-3">
            {/* Email context - compact */}
            <div className="mb-3">
              <div className="fw-medium mb-2" style={{ color: "#000000" }}>
                Selected Email:
              </div>
              <div className="p-2 bg-light rounded-2 border">
                <div className="d-flex align-items-center">
                  <i className="bi bi-envelope me-2 text-muted"></i>
                  <div className="flex-grow-1">
                    <div
                      className="fw-medium text-truncate"
                      style={{ maxWidth: "300px" }}
                    >
                      {email.subject}
                    </div>
                    <small className="text-muted">{email.sender}</small>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Results - expanded display at top */}
            {email.aiResults && Object.keys(email.aiResults).length > 0 && (
              <div className="ai-results-expanded mb-4">
                <div className="d-flex align-items-center mb-3">
                  <i className="bi bi-check-circle-fill text-success me-2"></i>
                  <h6 className="mb-0 text-success">AI Analysis Results</h6>
                </div>

                {Object.entries(email.aiResults).map(([toolId, result]) => {
                  const tool = availableTools.find((t) => t.id === toolId);
                  return (
                    <div key={toolId} className="mb-3">
                      <div className="p-3 bg-white rounded border">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <div className="d-flex align-items-center">
                            <i
                              className={`${tool?.icon || "bi-robot"} me-2 text-success`}
                            ></i>
                            <h6 className="mb-0">
                              {tool?.name || "AI Analysis"}
                            </h6>
                          </div>
                          <div className="text-muted small" title="AI confidence score - higher values indicate more reliable results">
                            Confidence: {result.confidence ? (result.confidence * 100).toFixed(1) : 'N/A'}%
                          </div>
                        </div>
                        <div className="alert alert-info mb-2">
                          <strong>Analysis Complete:</strong>{" "}
                          {result.summary || "Results available for review"}
                        </div>

                        <div className="result-content">
                          {result.type === "actions" &&
                          Array.isArray(result.content) ? (
                            <ul className="list-unstyled mb-0">
                              {result.content.map((action, index) => (
                                <li
                                  key={index}
                                  className="mb-1 d-flex align-items-start"
                                >
                                  <i className="bi bi-check-circle text-success me-2 mt-1"></i>
                                  <span>{action}</span>
                                </li>
                              ))}
                            </ul>
                          ) : result.type === "smart-reply" &&
                            Array.isArray(result.content) ? (
                            <div className="smart-reply-suggestions">
                              {/* Header with controls */}
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="mb-0">Smart Reply Options</h6>
                                <div className="d-flex gap-2">
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => handleDeleteSmartReplyResults(toolId)}
                                    title="Delete all Smart Reply results"
                                  >
                                    <i className="bi bi-trash me-1"></i>
                                    Delete All
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={handleStartOver}
                                    title="Start over with tone selection"
                                  >
                                    <i className="bi bi-arrow-clockwise me-1"></i>
                                    Start Over
                                  </button>
                                </div>
                              </div>

                              {/* Tone Selection */}
                              {(showToneSelection || !selectedTone) && (
                                <div className="mb-3 p-3 bg-info bg-opacity-10 border border-info rounded">
                                  <h6 className="text-info mb-2">
                                    <i className="bi bi-palette me-2"></i>
                                    Choose Your Preferred Tone
                                  </h6>
                                  <div className="d-flex flex-wrap gap-2">
                                    {["Professional", "Friendly", "Formal", "Brief"].map((tone) => (
                                      <button
                                        key={tone}
                                        className={`btn btn-sm ${
                                          selectedTone === tone.toLowerCase()
                                            ? "btn-info"
                                            : "btn-outline-info"
                                        }`}
                                        onClick={() => handleToneSelection(tone.toLowerCase())}
                                      >
                                        {tone}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Selected Reply at Top */}
                              {selectedReply !== null && (
                                <div className="mb-4">
                                  <div className="d-flex justify-content-between align-items-center mb-2">
                                    <h6 className="text-success mb-0">
                                      <i className="bi bi-check-circle-fill me-2"></i>
                                      Selected Reply
                                    </h6>
                                    <button
                                      className="btn btn-sm btn-outline-danger"
                                      onClick={() => setSelectedReply(null)}
                                      title="Remove selection"
                                    >
                                      <i className="bi bi-x-circle me-1"></i>
                                      Remove
                                    </button>
                                  </div>
                                  {result.content[selectedReply] && (
                                    <div className="p-3 bg-success bg-opacity-10 border border-success rounded">
                                      <div className="d-flex justify-content-between align-items-center mb-2">
                                        <div className="d-flex align-items-center">
                                          <span className="badge bg-success me-2">
                                            {result.content[selectedReply].tone}
                                          </span>
                                          <small className="text-muted" title="AI confidence score - higher values indicate more reliable results">
                                            Confidence:{" "}
                                            {result.content[selectedReply].confidence ? (result.content[selectedReply].confidence * 100).toFixed(1) : 'N/A'}%
                                          </small>
                                        </div>
                                        <div className="d-flex gap-2">
                                          <button
                                            className="btn btn-sm btn-outline-secondary"
                                            onClick={() => {
                                              navigator.clipboard.writeText(
                                                result.content[selectedReply].suggestion || result.content[selectedReply].content
                                              );
                                            }}
                                            title="Copy to clipboard"
                                          >
                                            <i className="bi bi-clipboard"></i>
                                          </button>
                                          <button
                                            className="btn btn-sm btn-success"
                                            onClick={() =>
                                              handleSmartReplyInsert(
                                                result.content[selectedReply].suggestion || result.content[selectedReply].content
                                              )
                                            }
                                            title="Insert this reply into the email composer"
                                          >
                                            <i className="bi bi-send me-1"></i>
                                            Use This Reply
                                          </button>
                                        </div>
                                      </div>
                                      <p className="mb-0">
                                        {result.content[selectedReply].suggestion}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* All Reply Options */}
                              {selectedReply === null && (
                                <div>
                                  <h6 className="mb-3">Available Options:</h6>
                                  {result.content
                                    .filter((suggestion) => 
                                      !selectedTone || 
                                      suggestion.tone.toLowerCase() === selectedTone
                                    )
                                    .map((suggestion, index) => (
                                    <div
                                      key={index}
                                      className="mb-3 p-3 border rounded bg-light"
                                    >
                                      <div className="d-flex justify-content-between align-items-center mb-2">
                                        <div className="d-flex align-items-center">
                                          <span className="badge bg-primary me-2">
                                            {suggestion.tone}
                                          </span>
                                          <small className="text-muted" title="AI confidence score - higher values indicate more reliable results">
                                            Confidence:{" "}
                                            {suggestion.confidence ? (suggestion.confidence * 100).toFixed(1) : 'N/A'}%
                                          </small>
                                        </div>
                                        <div className="d-flex gap-2">
                                          <button
                                            className="btn btn-sm btn-outline-secondary"
                                            onClick={() => {
                                              navigator.clipboard.writeText(
                                                suggestion.suggestion || suggestion.content
                                              );
                                            }}
                                            title="Copy to clipboard"
                                          >
                                            <i className="bi bi-clipboard"></i>
                                          </button>
                                          <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() => {
                                              const originalIndex = result.content.findIndex(
                                                (s) => s.suggestion === suggestion.suggestion
                                              );
                                              setSelectedReply(originalIndex);
                                            }}
                                          >
                                            <i className="bi bi-check me-1"></i>
                                            Select
                                          </button>
                                        </div>
                                      </div>
                                      <p className="mb-0">{suggestion.suggestion}</p>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Show All Options Button */}
                              {selectedReply !== null && (
                                <div className="text-center mt-3">
                                  <button
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() => setSelectedReply(null)}
                                  >
                                    <i className="bi bi-arrow-left me-1"></i>
                                    Show All Options
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="mb-2 position-relative">
                              <p className="mb-1">{result.content}</p>
                              <button
                                className="btn btn-sm btn-outline-secondary position-absolute top-0 end-0"
                                onClick={() => {
                                  navigator.clipboard.writeText(result.content);
                                }}
                                title="Copy to clipboard"
                              >
                                <i className="bi bi-clipboard"></i>
                              </button>
                              {result.details?.sentiment && (
                                <small className="text-muted">
                                  Sentiment: {result.details.sentiment}
                                </small>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="text-end mt-2">
                          <small className="text-muted">
                            Generated:{" "}
                            {new Date(result.timestamp).toLocaleString()}
                          </small>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Available Tools - grid layout */}
            <div className="mb-3">
              <div className="fw-medium" style={{ color: "#000000" }}>
                Available AI Tools:
              </div>
            </div>

            <div className="row g-2">
              {availableTools.map((tool) => {
                const hasResult = email.aiResults?.[tool.id];
                return (
                  <div key={tool.id} className="col-6">
                    <div
                      className={`p-3 border rounded-2 text-center position-relative ${
                        hasResult
                          ? "border-light bg-white"
                          : "border-light bg-white"
                      } ${tool.enabled && activatingTool !== tool.id ? "cursor-pointer" : ""}`}
                      style={{
                        cursor:
                          tool.enabled && activatingTool !== tool.id
                            ? "pointer"
                            : "not-allowed",
                        transition: "all 0.2s ease",
                        minHeight: "120px",
                        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                      }}
                      onClick={() => {
                        if (tool.enabled && activatingTool !== tool.id) {
                          handleToolActivation(tool.id, email);
                        }
                      }}
                    >
                      {hasResult && (
                        <div className="position-absolute top-0 end-0 p-1">
                          <i
                            className="bi bi-check-circle-fill"
                            style={{ color: "#10b981" }}
                          ></i>
                        </div>
                      )}

                      <i
                        className={`${tool.icon} fs-3 d-block mb-2`}
                        style={{ color: "#166534" }}
                      ></i>
                      <div
                        className="fw-medium mb-2"
                        style={{ fontSize: "0.9rem" }}
                      >
                        {tool.name}
                      </div>
                      <div
                        className="text-muted mb-2"
                        style={{ fontSize: "0.75rem" }}
                      >
                        {tool.description.length > 50
                          ? tool.description.substring(0, 50) + "..."
                          : tool.description}
                      </div>

                      {/* Status badge */}
                      <div className="mb-2">
                        <span
                          className="badge"
                          style={{
                            backgroundColor: "#6b7280",
                            color: "white",
                            fontSize: "0.7rem",
                            fontWeight: "normal",
                          }}
                        >
                          {hasResult
                            ? "completed"
                            : activatingTool === tool.id
                              ? "processing"
                              : "ready"}
                        </span>
                      </div>

                      {/* Activate button */}
                      <Button
                        size="sm"
                        className="px-3"
                        style={{
                          backgroundColor: "#f59e0b",
                          borderColor: "#f59e0b",
                          color: "black",
                          fontWeight: "500",
                        }}
                        disabled={!tool.enabled || activatingTool === tool.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (tool.enabled && activatingTool !== tool.id) {
                            if (hasResult) {
                              if (tool.id === "smart-reply") {
                                // For smart reply, we need to check if there's a selected reply
                                // or use the first available reply option
                                const smartReplyData = email.aiResults[tool.id];
                                if (smartReplyData && smartReplyData.content && smartReplyData.content.length > 0) {
                                  // If there's a selected reply, use that one
                                  if (selectedReply !== null && smartReplyData.content[selectedReply]) {
                                    handleSmartReplyInsert(smartReplyData.content[selectedReply].suggestion);
                                  } else {
                                    // Otherwise use the first reply option
                                    handleSmartReplyInsert(smartReplyData.content[0].suggestion);
                                  }
                                } else {
                                  console.error(
                                    "[SmartReply] No reply content found"
                                  );
                                }
                              } else {
                                handleViewResults(tool.id);
                              }
                            } else {
                              handleToolActivation(tool.id, email);
                            }
                          }
                        }}
                      >
                        {activatingTool === tool.id ? (
                          <Spinner animation="border" size="sm" />
                        ) : hasResult ? (
                          "View"
                        ) : (
                          "Activate"
                        )}
                      </Button>

                      {!tool.enabled && (
                        <div className="position-absolute top-50 start-50 translate-middle">
                          <small className="text-muted">Coming Soon</small>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Modal.Body>

          <Modal.Footer className="border-0 pt-0">
            <div className="w-100 d-flex justify-content-end">
              <Button
                size="sm"
                onClick={onHide}
                style={{
                  backgroundColor: "#6b7280",
                  borderColor: "#6b7280",
                  color: "white",
                }}
              >
                Close
              </Button>
            </div>
          </Modal.Footer>
        </div>

        <style jsx>{`
          .ai-tools-popover-modal .modal-content {
            border: none;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
            border-radius: 12px;
          }

          .popover-style-modal {
            background: white;
            border-radius: 12px;
            overflow: hidden;
          }

          .cursor-pointer {
            cursor: pointer;
          }

          .ai-tools-popover-modal .modal-header {
            background: white;
            border-bottom: 1px solid #e5e7eb;
          }

          .ai-tools-popover-modal .modal-body {
            background: white;
          }

          .ai-tools-popover-modal .modal-footer {
            background: white;
            border-top: 1px solid #e5e7eb;
          }

          .ai-tools-popover-modal .btn:hover {
            transform: translateY(-1px);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          }
        `}</style>
      </Modal>

      {/* Result Details Overlay removed - results now shown inline */}
    </>
  );
};

export default EmailAIToolsModal;
