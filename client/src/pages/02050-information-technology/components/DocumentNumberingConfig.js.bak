import React, { useState, useEffect } from "react";
import documentNumberingService from "@services/documentNumberingService.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

const DocumentNumberingConfig = ({ organizationId }) => {
  const [disciplines, setDisciplines] = useState([]);
  const [selectedDiscipline, setSelectedDiscipline] = useState("");
  const [documentTypes, setDocumentTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [newDocumentType, setNewDocumentType] = useState({
    discipline_code: "",
    discipline_name: "",
    document_type: "",
    document_type_code: "",
    numbering_pattern: "",
    numbering_explanation: "",
    auto_increment_start: 1,
  });

  useEffect(() => {
    // Load available disciplines
    const loadDisciplines = async () => {
      try {
        const accordionConfig = await settingsManager.getAccordionConfig();
        console.log('Accordion config:', accordionConfig); // Debug log
        
        // Get both main buttons and fixed pages
        const allButtons = [
          ...(accordionConfig.mainButtons || []),
          ...(accordionConfig.fixedPages || [])
        ];
        
        const disciplineOptions = allButtons
          .filter(btn => btn.code && btn.name) // Ensure valid entries
          .map(btn => ({
            code: btn.code.substring(5), // Remove 5-digit prefix
            name: btn.name
          }));
          
        console.log('Discipline options:', disciplineOptions); // Debug log
        setDisciplines(disciplineOptions);
      } catch (err) {
        console.error('Error loading disciplines:', err);
      }
    };

    if (organizationId) {
      loadDisciplines();
      loadDocumentTypes();
    }
  }, [organizationId]);

  // Listen for accordion configuration changes to update dropdowns
  useEffect(() => {
    const handleAccordionConfigChange = (event) => {
      console.log(
        "[DocumentNumberingConfig] Received accordion config change:",
        event.detail
      );

      // Reload document types when sector or organization changes
      if (
        organizationId &&
        (event.detail.type === "sector" || event.detail.type === "organization")
      ) {
        console.log(
          "[DocumentNumberingConfig] Reloading document types due to accordion change"
        );
        loadDocumentTypes();
      }
    };

    const handleDocumentNumberingUpdate = (event) => {
      console.log(
        "[DocumentNumberingConfig] Received document numbering update:",
        event.detail
      );

      // Reload document types when specifically requested
      if (organizationId) {
        console.log(
          "[DocumentNumberingConfig] Reloading document types due to specific update request"
        );
        loadDocumentTypes();
      }
    };

    // Add event listeners
    window.addEventListener(
      "accordionConfigChanged",
      handleAccordionConfigChange
    );
    window.addEventListener(
      "updateDocumentNumberingDropdowns",
      handleDocumentNumberingUpdate
    );

    // Cleanup event listeners
    return () => {
      window.removeEventListener(
        "accordionConfigChanged",
        handleAccordionConfigChange
      );
      window.removeEventListener(
        "updateDocumentNumberingDropdowns",
        handleDocumentNumberingUpdate
      );
    };
  }, [organizationId]);

  const loadDocumentTypes = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await documentNumberingService.getDocumentTypes({
        disciplineCode: selectedDiscipline || "00435",
        organizationId: organizationId,
      });

      setDocumentTypes(response.data || []);
    } catch (err) {
      console.error("Error loading document types:", err);
      setError("Failed to load document types");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateDocumentType = async (e) => {
    e.preventDefault();

    if (
      !newDocumentType.document_type ||
      !newDocumentType.document_type_code ||
      !newDocumentType.numbering_pattern
    ) {
      setError("Please fill in all required fields");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      await documentNumberingService.createDocumentType({
        ...newDocumentType,
        organization_id: organizationId,
        company_id: organizationId, // Use organization ID as company ID for compatibility
      });

      // Reset form
      setNewDocumentType({
        discipline_code: selectedDiscipline || "",
        discipline_name: disciplines.find(d => d.code === selectedDiscipline)?.name || "",
        document_type: "",
        document_type_code: "",
        numbering_pattern: "",
        numbering_explanation: "",
        auto_increment_start: 1,
      });

      // Reload document types
      await loadDocumentTypes();
    } catch (err) {
      console.error("Error creating document type:", err);
      setError("Failed to create document type");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setNewDocumentType((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (!organizationId) {
    return (
      <div style={{ padding: "20px", textAlign: "center", color: "#666" }}>
        Please select an organization to configure document numbering.
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <h3>Document Numbering Configuration</h3>
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
          Discipline
        </label>
        <select
          value={selectedDiscipline}
          onChange={(e) => {
            setSelectedDiscipline(e.target.value);
            setNewDocumentType(prev => ({
              ...prev,
              discipline_code: e.target.value,
              discipline_name: disciplines.find(d => d.code === e.target.value)?.name || ""
            }));
          }}
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #ccc",
            borderRadius: "4px"
          }}
        >
          <option value="">Select a discipline</option>
          {disciplines.map((discipline) => (
            <option key={discipline.code} value={discipline.code}>
              {discipline.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div
          style={{
            padding: "10px",
            backgroundColor: "#ffebee",
            border: "1px solid #f44336",
            borderRadius: "4px",
            color: "#d32f2f",
            marginBottom: "20px",
          }}
        >
          {error}
        </div>
      )}

      {/* Existing Document Types */}
      <div style={{ marginBottom: "30px" }}>
        <h4>Existing Document Types</h4>
        {isLoading ? (
          <p>Loading...</p>
        ) : documentTypes.length > 0 ? (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                border: "1px solid #ddd",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#f5f5f5" }}>
                  <th
                    style={{
                      padding: "10px",
                      border: "1px solid #ddd",
                      textAlign: "left",
                    }}
                  >
                    Document Type
                  </th>
                  <th
                    style={{
                      padding: "10px",
                      border: "1px solid #ddd",
                      textAlign: "left",
                    }}
                  >
                    Code
                  </th>
                  <th
                    style={{
                      padding: "10px",
                      border: "1px solid #ddd",
                      textAlign: "left",
                    }}
                  >
                    Pattern
                  </th>
                  <th
                    style={{
                      padding: "10px",
                      border: "1px solid #ddd",
                      textAlign: "left",
                    }}
                  >
                    Description
                  </th>
                </tr>
              </thead>
              <tbody>
                {documentTypes.map((docType, index) => (
                  <tr key={index}>
                    <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                      {docType.document_type}
                    </td>
                    <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                      {docType.document_type_code}
                    </td>
                    <td
                      style={{
                        padding: "10px",
                        border: "1px solid #ddd",
                        fontFamily: "monospace",
                      }}
                    >
                      {docType.numbering_pattern}
                    </td>
                    <td style={{ padding: "10px", border: "1px solid #ddd" }}>
                      {docType.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ color: "#666" }}>No document types configured yet.</p>
        )}
      </div>

      {/* Add New Document Type Form */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "20px",
          borderRadius: "8px",
          backgroundColor: "#f9f9f9",
        }}
      >
        <h4>Add New Document Type</h4>
        <form onSubmit={handleCreateDocumentType}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "15px",
              marginBottom: "15px",
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "bold",
                }}
              >
                Document Type *
              </label>
              <input
                type="text"
                value={newDocumentType.document_type}
                onChange={(e) =>
                  handleInputChange("document_type", e.target.value)
                }
                placeholder="e.g., Contract"
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                }}
                required
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "bold",
                }}
              >
                Document Type Code *
              </label>
              <input
                type="text"
                value={newDocumentType.document_type_code}
                onChange={(e) =>
                  handleInputChange("document_type_code", e.target.value)
                }
                placeholder="e.g., CON"
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                }}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "5px",
                fontWeight: "bold",
              }}
            >
              Numbering Pattern *
            </label>
            <input
              type="text"
              value={newDocumentType.numbering_pattern}
              onChange={(e) =>
                handleInputChange("numbering_pattern", e.target.value)
              }
              placeholder="e.g., {COMPANY_CODE}-{DISCIPLINE_CODE}-{DOCUMENT_TYPE_CODE}-{AUTO_INCREMENT:4}"
              style={{
                width: "100%",
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "4px",
                fontFamily: "monospace",
              }}
              required
            />
            <small style={{ color: "#666", fontSize: "12px" }}>
              Available variables: {"{COMPANY_CODE}"}, {"{DISCIPLINE_CODE}"},{" "}
              {"{DOCUMENT_TYPE_CODE}"}, {"{AUTO_INCREMENT:4}"}
            </small>
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "5px",
                fontWeight: "bold",
              }}
            >
              Description
            </label>
            <textarea
              value={newDocumentType.numbering_explanation}
              onChange={(e) =>
                handleInputChange("numbering_explanation", e.target.value)
              }
              placeholder="Explain how this numbering pattern works..."
              rows={3}
              style={{
                width: "100%",
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "4px",
                resize: "vertical",
              }}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label
              style={{
                display: "block",
                marginBottom: "5px",
                fontWeight: "bold",
              }}
            >
              Starting Number
            </label>
            <input
              type="number"
              value={newDocumentType.auto_increment_start}
              onChange={(e) =>
                handleInputChange(
                  "auto_increment_start",
                  parseInt(e.target.value) || 1
                )
              }
              min="1"
              style={{
                width: "100px",
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "4px",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              padding: "10px 20px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: isLoading ? "not-allowed" : "pointer",
              opacity: isLoading ? 0.6 : 1,
            }}
          >
            {isLoading ? "Creating..." : "Create Document Type"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DocumentNumberingConfig;
