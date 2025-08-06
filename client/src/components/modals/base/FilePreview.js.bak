import React from "react";

const FilePreview = ({
  file,
  validation,
  analysis,
  onRemove,
  contractsTheme,
  showDetails = true
}) => {
  const getFileIcon = (fileType) => {
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('word') || fileType?.includes('docx')) return '📝';
    if (fileType?.includes('excel') || fileType?.includes('spreadsheet')) return '📊';
    if (fileType?.includes('powerpoint') || fileType?.includes('presentation')) return '📋';
    if (fileType?.includes('image')) return '🖼️';
    if (fileType?.includes('text')) return '📃';
    if (fileType?.includes('csv')) return '📈';
    if (fileType?.includes('json')) return '🔧';
    return '📁';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'valid':
      case 'ready':
        return '#28a745';
      case 'invalid':
      case 'failed':
        return '#dc3545';
      case 'processing':
        return '#007bff';
      case 'completed':
        return '#28a745';
      default:
        return '#6c757d';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'valid':
      case 'ready':
        return '✅';
      case 'invalid':
      case 'failed':
        return '❌';
      case 'processing':
        return '⏳';
      case 'completed':
        return '✅';
      default:
        return '⏸️';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filePreviewStyle = {
    border: `1px solid ${validation?.status === 'valid' ? '#28a745' : validation?.status === 'invalid' ? '#dc3545' : '#dee2e6'}`,
    borderRadius: "8px",
    padding: "15px",
    marginBottom: "15px",
    backgroundColor: "#fff",
    position: "relative"
  };

  const headerStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: showDetails ? "10px" : "0"
  };

  const fileInfoStyle = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flex: 1
  };

  const statusStyle = {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "0.9rem",
    color: getStatusColor(file.status || validation?.status)
  };

  return (
    <div style={filePreviewStyle}>
      <div style={headerStyle}>
        <div style={fileInfoStyle}>
          <span style={{ fontSize: "1.5rem" }}>
            {getFileIcon(file.type || file.file?.type)}
          </span>
          <div>
            <div style={{ 
              fontWeight: "bold", 
              fontSize: "1rem",
              marginBottom: "2px"
            }}>
              {file.name || file.file?.name}
            </div>
            <div style={{ 
              fontSize: "0.8rem", 
              color: "#6c757d" 
            }}>
              {formatFileSize(file.size || file.file?.size)} • {file.type || file.file?.type}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={statusStyle}>
            <span>{getStatusIcon(file.status || validation?.status)}</span>
            <span style={{ textTransform: "capitalize" }}>
              {file.status || validation?.status || 'Unknown'}
            </span>
          </div>
          
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(file.id)}
              style={{
                background: "none",
                border: "1px solid #dc3545",
                color: "#dc3545",
                borderRadius: "4px",
                padding: "4px 8px",
                cursor: "pointer",
                fontSize: "0.8rem"
              }}
              title="Remove file"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Validation Message */}
      {validation?.message && (
        <div style={{
          padding: "8px 12px",
          borderRadius: "4px",
          fontSize: "0.85rem",
          marginBottom: showDetails ? "10px" : "0",
          backgroundColor: validation.status === 'valid' ? '#d4edda' : '#f8d7da',
          color: validation.status === 'valid' ? '#155724' : '#721c24',
          border: `1px solid ${validation.status === 'valid' ? '#c3e6cb' : '#f5c6cb'}`
        }}>
          {validation.message}
        </div>
      )}

      {/* File Analysis Details */}
      {showDetails && analysis && (
        <div style={{
          padding: "10px",
          backgroundColor: "#f8f9fa",
          borderRadius: "4px",
          fontSize: "0.8rem",
          color: "#6c757d"
        }}>
          <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
            File Analysis:
          </div>
          
          {analysis.pages && (
            <div>📄 Pages: {analysis.pages}</div>
          )}
          
          {analysis.textExtractable !== undefined && (
            <div>
              📝 Text Extractable: {analysis.textExtractable ? 'Yes' : 'No'}
            </div>
          )}
          
          {analysis.requiresOCR && (
            <div>🔍 Requires OCR: Yes</div>
          )}
          
          {analysis.dimensions && (
            <div>
              📐 Dimensions: {analysis.dimensions.width} × {analysis.dimensions.height}
            </div>
          )}
          
          {analysis.lastModified && (
            <div>
              📅 Last Modified: {new Date(analysis.lastModified).toLocaleDateString()}
            </div>
          )}
        </div>
      )}

      {/* Processing Progress (if applicable) */}
      {file.progress !== undefined && file.progress < 100 && (
        <div style={{ marginTop: "10px" }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "5px"
          }}>
            <span style={{ fontSize: "0.8rem", color: "#6c757d" }}>
              Processing...
            </span>
            <span style={{ fontSize: "0.8rem", color: "#6c757d" }}>
              {file.progress}%
            </span>
          </div>
          <div style={{
            width: "100%",
            height: "6px",
            backgroundColor: "#e9ecef",
            borderRadius: "3px",
            overflow: "hidden"
          }}>
            <div style={{
              width: `${file.progress}%`,
              height: "100%",
              backgroundColor: contractsTheme?.primary || "#007bff",
              transition: "width 0.3s ease"
            }} />
          </div>
        </div>
      )}

      {/* Error Message (if applicable) */}
      {file.error && (
        <div style={{
          marginTop: "10px",
          padding: "8px 12px",
          backgroundColor: "#f8d7da",
          color: "#721c24",
          border: "1px solid #f5c6cb",
          borderRadius: "4px",
          fontSize: "0.85rem"
        }}>
          <strong>Error:</strong> {file.error}
        </div>
      )}
    </div>
  );
};

FilePreview.displayName = "FilePreview";
export default FilePreview;
