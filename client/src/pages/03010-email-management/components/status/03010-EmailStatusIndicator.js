import React from "react";
import { ProgressBar, Badge } from "react-bootstrap";
import "./03010-EmailStatusIndicator.css";

const EmailStatusIndicator = ({ 
  status = "received", 
  progress = 0, 
  showProgress = false,
  size = "normal",
  className = ""
}) => {
  // Simplified to just 2 meaningful states: AI processed or not
  const isAIProcessed = status === "ready" || status === "ai_completed";
  const isProcessing = showProgress && (status === "parsing" || status === "ai_processing");
  const isCompact = size === "compact";

  // If currently processing, show progress
  if (isProcessing) {
    return (
      <div className={`email-status-indicator processing ${isCompact ? 'compact' : ''} ${className}`}>
        <div className="d-flex align-items-center gap-2">
          <div className="spinner-border spinner-border-sm text-primary" role="status">
            <span className="visually-hidden">Processing...</span>
          </div>
          {!isCompact && (
            <small className="text-muted">AI Processing...</small>
          )}
          {!isCompact && (
            <small className="text-muted">{progress}%</small>
          )}
        </div>
        {!isCompact && (
          <ProgressBar 
            now={progress} 
            variant="info"
            size="sm"
            animated={progress < 100}
            className="mt-1"
          />
        )}
      </div>
    );
  }

  // Show simple AI status indicator
  return (
    <div className={`email-status-indicator ${isCompact ? 'compact' : ''} ${className}`}>
      <Badge 
        bg={isAIProcessed ? "success" : "secondary"}
        className="d-flex align-items-center gap-1"
        title={isAIProcessed ? "AI insights available" : "No AI processing yet"}
      >
        <i className={isAIProcessed ? "bi-robot" : "bi-envelope"}></i>
        {!isCompact && (
          <span>{isAIProcessed ? "AI Enhanced" : "Standard"}</span>
        )}
      </Badge>
    </div>
  );
};

export default EmailStatusIndicator;
