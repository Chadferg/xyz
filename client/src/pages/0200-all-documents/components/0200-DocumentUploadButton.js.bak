import React from 'react';
import { useModal } from '@components/modal/hooks/00170-useModal';

// Button styles matching the existing design patterns
const buttonStyle = {
  padding: "10px 15px",
  backgroundColor: "#FFDAB9", // Light Orange (PeachPuff)
  color: "#000000", // Black text
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.9rem",
  transition: "background-color 0.3s ease",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px"
};

const buttonHoverStyle = {
  ...buttonStyle,
  backgroundColor: "#FFD4A3" // Slightly darker orange on hover
};

/**
 * Reusable Document Upload Button Component
 * Can be used on any page to trigger the document upload modal
 */
const DocumentUploadButton = ({ 
  triggerPage = "All Documents",
  buttonText = "Upload Document",
  className = "",
  style = {},
  showIcon = true,
  disabled = false,
  onClick = null // Optional custom onClick handler
}) => {
  const { openModal } = useModal();
  const [isHovered, setIsHovered] = React.useState(false);

  const handleClick = () => {
    if (disabled) return;
    
    // If custom onClick is provided, call it first
    if (onClick && typeof onClick === 'function') {
      onClick();
    }
    
    // Open the document upload modal
    openModal('A-0900-upload-doc-01-standard', {
      triggerPage: triggerPage
    });
  };

  const finalStyle = {
    ...(isHovered ? buttonHoverStyle : buttonStyle),
    ...style,
    ...(disabled && {
      backgroundColor: "#cccccc",
      color: "#666666",
      cursor: "not-allowed"
    })
  };

  return (
    <button
      className={className}
      style={finalStyle}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      disabled={disabled}
      title={disabled ? "Document upload is currently unavailable" : "Upload a new document"}
    >
      {showIcon && (
        <span style={{ fontSize: "1.1rem" }}>📄</span>
      )}
      {buttonText}
    </button>
  );
};

export default DocumentUploadButton;
