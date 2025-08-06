import React from "react";

const PatternPreview = ({
  previewData,
  selectedDocumentType,
  patternComponents,
}) => {
  const generateMockPreview = () => {
    if (!selectedDocumentType || patternComponents.length === 0) {
      return null;
    }

    let preview = "";
    patternComponents.forEach((comp) => {
      switch (comp.type) {
        case "document-type":
          preview += selectedDocumentType.name || "Contract";
          break;
        case "document-type-code":
          preview += selectedDocumentType.code || "CON";
          break;
        case "discipline-code":
          preview += "00435";
          break;
        case "discipline-name":
          preview += "Contracts";
          break;
        case "organization-id":
          if (comp.config.format === "uuid") {
            preview += "abc123-def456-789";
          } else if (comp.config.format === "short") {
            preview += "EPCM";
          } else {
            preview += "001";
          }
          break;
        case "organization-name":
          preview += "EPCM Organization";
          break;
        case "organization-code":
          preview += "EPCM";
          break;
        case "project-number":
          preview += "PRJ-2025-001";
          break;
        case "project-name":
          preview += "Simandou Project";
          break;
        case "project-stage":
          preview += "Construction";
          break;
        case "auto-increment":
          const padding = comp.config.padding || 4;
          const prefix = comp.config.prefix || "";
          const suffix = comp.config.suffix || "";
          const number = "1".padStart(padding, "0");
          preview += `${prefix}${number}${suffix}`;
          break;
        case "year":
          const yearFormat = comp.config.format || "YYYY";
          preview += yearFormat === "YY" ? "25" : "2025";
          break;
        case "month":
          const monthFormat = comp.config.format || "MM";
          if (monthFormat === "MM") preview += "07";
          else if (monthFormat === "MMM") preview += "Jul";
          else preview += "July";
          break;
        case "package-number":
          preview += "PKG-001";
          break;
        case "contract-number":
          preview += "CNT-2025-001";
          break;
        case "unique-document-id":
          const idFormat = comp.config.format || "uuid";
          if (idFormat === "uuid") preview += "doc-abc123-def456";
          else if (idFormat === "timestamp") preview += "1640995200";
          else preview += comp.config.customPattern || "CUSTOM-ID";
          break;
        case "revision-number":
          const revFormat = comp.config.format || "numeric";
          if (revFormat === "numeric") preview += "1";
          else if (revFormat === "alphabetic") preview += "A";
          else preview += "I";
          break;
        case "separator":
          const sepType = comp.config.type || "hyphen";
          const separators = {
            hyphen: "-",
            underscore: "_",
            slash: "/",
            dot: ".",
            space: " ",
            custom: comp.config.customChar || "|",
          };
          preview += separators[sepType];
          break;
        default:
          preview += `[${comp.label}]`;
      }
    });

    return preview;
  };

  const mockPreview = generateMockPreview();

  return (
    <div className="pattern-preview">
      <div className="preview-header">
        <h3 style={{ color: "black" }}>Live Preview</h3>
        <p>See how your document numbers will look</p>
      </div>

      <div className="preview-content">
        {!selectedDocumentType ? (
          <div className="preview-placeholder">
            <div className="placeholder-icon">📄</div>
            <p>Select a document type to see preview</p>
          </div>
        ) : patternComponents.length === 0 ? (
          <div className="preview-placeholder">
            <div className="placeholder-icon">🔧</div>
            <p>Add components to see preview</p>
          </div>
        ) : (
          <div className="preview-examples">
            <div className="preview-section">
              <h4>Current Pattern:</h4>
              <div className="preview-result">
                <code className="preview-code">{mockPreview}</code>
              </div>
            </div>

            {previewData && (
              <div className="preview-section">
                <h4>Server Preview:</h4>
                <div className="preview-result">
                  <code className="preview-code">{previewData.preview}</code>
                </div>
                {previewData.metadata && (
                  <div className="preview-metadata">
                    <small>
                      Generated:{" "}
                      {new Date(
                        previewData.metadata.timestamp
                      ).toLocaleString()}
                    </small>
                  </div>
                )}
              </div>
            )}

            <div className="preview-section">
              <h4>Example Variations:</h4>
              <div className="preview-variations">
                <div className="variation-item">
                  <span className="variation-label">Next number:</span>
                  <code className="variation-code">
                    {mockPreview.replace(/(\d+)(?!.*\d)/, (match) =>
                      String(parseInt(match) + 1).padStart(match.length, "0")
                    )}
                  </code>
                </div>
                <div className="variation-item">
                  <span className="variation-label">Different month:</span>
                  <code className="variation-code">
                    {mockPreview.replace(/07|Jul|July/, (match) => {
                      if (match === "07") return "12";
                      if (match === "Jul") return "Dec";
                      return "December";
                    })}
                  </code>
                </div>
                <div className="variation-item">
                  <span className="variation-label">Next year:</span>
                  <code className="variation-code">
                    {mockPreview.replace(/2025|25/, (match) =>
                      match === "2025" ? "2026" : "26"
                    )}
                  </code>
                </div>
              </div>
            </div>

            <div className="preview-section">
              <h4>Pattern Analysis:</h4>
              <div className="pattern-analysis">
                <div className="analysis-item">
                  <span className="analysis-label">Components:</span>
                  <span className="analysis-value">
                    {patternComponents.length}
                  </span>
                </div>
                <div className="analysis-item">
                  <span className="analysis-label">Estimated length:</span>
                  <span className="analysis-value">
                    {mockPreview.length} characters
                  </span>
                </div>
                <div className="analysis-item">
                  <span className="analysis-label">Dynamic components:</span>
                  <span className="analysis-value">
                    {
                      patternComponents.filter((comp) =>
                        [
                          "auto-increment",
                          "year",
                          "month",
                          "unique-document-id",
                          "revision-number",
                        ].includes(comp.type)
                      ).length
                    }
                  </span>
                </div>
                <div className="analysis-item">
                  <span className="analysis-label">Static components:</span>
                  <span className="analysis-value">
                    {
                      patternComponents.filter(
                        (comp) =>
                          ![
                            "auto-increment",
                            "year",
                            "month",
                            "unique-document-id",
                            "revision-number",
                            "separator",
                          ].includes(comp.type)
                      ).length
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {selectedDocumentType && patternComponents.length > 0 && (
        <div className="preview-footer">
          <div className="preview-tips">
            <h5>💡 Tips:</h5>
            <ul>
              <li>Use separators to make numbers more readable</li>
              <li>Auto-increment components ensure uniqueness</li>
              <li>Date components help with chronological organization</li>
              <li>Keep patterns consistent across document types</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatternPreview;
