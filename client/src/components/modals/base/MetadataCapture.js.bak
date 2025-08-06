import React from "react";

const MetadataCapture = ({
  metadata,
  onMetadataChange,
  organizationOptions,
  projectOptions,
  projectPhaseOptions,
  documentTypes,
  contractsTheme,
  activeEntities,
  prefilledOrganization,
  prefilledProject,
  prefilledProjectPhase,
  showAdvanced = false,
  onToggleAdvanced
}) => {
  const handleInputChange = (field, value) => {
    onMetadataChange({
      ...metadata,
      [field]: value
    });
  };

  const inputStyle = {
    width: "100%",
    padding: "8px",
    border: "1px solid #ccc",
    borderRadius: "4px",
    fontSize: "0.9rem",
  };

  const selectStyle = {
    ...inputStyle,
    backgroundColor: "#fff",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "5px",
    fontWeight: "bold",
    fontSize: "0.9rem",
  };

  return (
    <div>
      {/* Basic Metadata */}
      <div style={{ marginBottom: "15px" }}>
        <label style={labelStyle}>
          Document Title *
        </label>
        <input
          type="text"
          style={inputStyle}
          value={metadata.title || ""}
          onChange={(e) => handleInputChange("title", e.target.value)}
          placeholder="Enter document title"
          required
        />
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label style={labelStyle}>
          Description
        </label>
        <textarea
          style={{
            ...inputStyle,
            minHeight: "80px",
            resize: "vertical"
          }}
          value={metadata.description || ""}
          onChange={(e) => handleInputChange("description", e.target.value)}
          placeholder="Enter document description (optional)"
        />
      </div>

      {/* Organization Selection */}
      <div style={{ marginBottom: "15px" }}>
        <label style={labelStyle}>
          Organization *
        </label>
        <select
          style={selectStyle}
          value={metadata.organization || prefilledOrganization || ""}
          onChange={(e) => handleInputChange("organization", e.target.value)}
          required
        >
          <option value="">Select Organization</option>
          {organizationOptions.map((org) => (
            <option key={org.id} value={org.id}>
              {org.name}
            </option>
          ))}
        </select>
      </div>

      {/* Project Selection */}
      <div style={{ marginBottom: "15px" }}>
        <label style={labelStyle}>
          Project *
        </label>
        <select
          style={selectStyle}
          value={metadata.project || prefilledProject || ""}
          onChange={(e) => handleInputChange("project", e.target.value)}
          required
        >
          <option value="">Select Project</option>
          {projectOptions.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {/* Project Phase Selection */}
      <div style={{ marginBottom: "15px" }}>
        <label style={labelStyle}>
          Project Phase
        </label>
        <select
          style={selectStyle}
          value={metadata.projectPhase || prefilledProjectPhase || ""}
          onChange={(e) => handleInputChange("projectPhase", e.target.value)}
        >
          <option value="">Select Project Phase</option>
          {projectPhaseOptions.map((phase) => (
            <option key={phase.id} value={phase.id}>
              {phase.name}
            </option>
          ))}
        </select>
      </div>

      {/* Document Type Selection */}
      <div style={{ marginBottom: "15px" }}>
        <label style={labelStyle}>
          Document Type *
        </label>
        <select
          style={selectStyle}
          value={metadata.documentType || ""}
          onChange={(e) => handleInputChange("documentType", e.target.value)}
          required
        >
          <option value="">Select Document Type</option>
          <option value="contract">Contract</option>
          <option value="amendment">Amendment</option>
          <option value="specification">Specification</option>
          <option value="report">Report</option>
          <option value="correspondence">Correspondence</option>
          <option value="invoice">Invoice</option>
          <option value="purchase-order">Purchase Order</option>
          <option value="other">Other</option>
        </select>
      </div>

      {/* Advanced Options Toggle */}
      {onToggleAdvanced && (
        <div style={{ marginBottom: "15px" }}>
          <button
            type="button"
            onClick={onToggleAdvanced}
            style={{
              background: "none",
              border: "1px solid #6c757d",
              color: "#6c757d",
              padding: "8px 12px",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "0.9rem",
            }}
          >
            {showAdvanced ? "▼ Hide Advanced Options" : "▶ Show Advanced Options"}
          </button>
        </div>
      )}

      {/* Advanced Metadata Fields */}
      {showAdvanced && (
        <div style={{
          padding: "15px",
          backgroundColor: "#f8f9fa",
          border: "1px solid #dee2e6",
          borderRadius: "8px",
          marginTop: "15px"
        }}>
          <div style={{
            fontSize: "1rem",
            fontWeight: "bold",
            color: contractsTheme?.primary || "#000",
            marginBottom: "15px",
            borderLeft: `4px solid ${contractsTheme?.orange || "#FF8C00"}`,
            paddingLeft: "12px",
          }}>
            Advanced Metadata
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label style={labelStyle}>
              Document Number
            </label>
            <input
              type="text"
              style={inputStyle}
              value={metadata.documentNumber || ""}
              onChange={(e) => handleInputChange("documentNumber", e.target.value)}
              placeholder="Auto-generated or manual entry"
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label style={labelStyle}>
              Version
            </label>
            <input
              type="text"
              style={inputStyle}
              value={metadata.version || ""}
              onChange={(e) => handleInputChange("version", e.target.value)}
              placeholder="e.g., 1.0, Rev A"
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label style={labelStyle}>
              Tags (comma-separated)
            </label>
            <input
              type="text"
              style={inputStyle}
              value={metadata.tags || ""}
              onChange={(e) => handleInputChange("tags", e.target.value)}
              placeholder="e.g., urgent, confidential, draft"
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label style={labelStyle}>
              Author
            </label>
            <input
              type="text"
              style={inputStyle}
              value={metadata.author || ""}
              onChange={(e) => handleInputChange("author", e.target.value)}
              placeholder="Document author"
            />
          </div>
        </div>
      )}

      {/* Validation Messages */}
      {(!metadata.title || !metadata.organization || !metadata.project || !metadata.documentType) && (
        <div style={{
          marginTop: "15px",
          padding: "10px",
          backgroundColor: "#fff3cd",
          border: "1px solid #ffeaa7",
          borderRadius: "4px",
          fontSize: "0.9rem",
          color: "#856404"
        }}>
          <strong>Required fields:</strong> Document Title, Organization, Project, and Document Type must be filled.
        </div>
      )}
    </div>
  );
};

MetadataCapture.displayName = "MetadataCapture";
export default MetadataCapture;
