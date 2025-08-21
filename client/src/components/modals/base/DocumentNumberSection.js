import React, { useState, useEffect } from "react";
import documentNumberingService from "@services/documentNumberingService.js";
import organizationConfig from "@common/js/config/00200-organization-config.js";

const DocumentNumberSection = ({
  documentType,
  company,
  project,
  contractsTheme,
  primaryButtonStyle,
  buttonStyle,
  onDocumentNumberChange,
}) => {
  const [documentNumberPreview, setDocumentNumberPreview] = useState("");
  const [generatedDocumentNumber, setGeneratedDocumentNumber] = useState("");
  const [isGeneratingNumber, setIsGeneratingNumber] = useState(false);
  const [documentNumber, setDocumentNumber] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  // Load document number preview when dependencies change
  useEffect(() => {
    const loadPreview = async () => {
      // Only load preview if we have all required fields
      if (!documentType || !company || !project || documentType === "") {
        setDocumentNumberPreview("");
        return;
      }

      setIsPreviewLoading(true);
      try {
        // Ensure organization config is initialized
        if (!organizationConfig.isInitialized) {
          await organizationConfig.initialize();
        }
        
        const activeOrg = organizationConfig.getActiveOrganization();
        const organizationId = activeOrg && activeOrg.length > 0 
          ? activeOrg[0].organization_id 
          : company; // Fallback to company ID if no organization config

        const previewResult = await documentNumberingService.previewDocumentNumber({
          disciplineCode: "00435",
          documentType: documentType,
          organizationId: organizationId,
          companyId: company,
          context: {
            project_id: project,
          }
        });

        setDocumentNumberPreview(previewResult.document_number || "");
      } catch (error) {
        console.error("Error loading document number preview:", error);
        setDocumentNumberPreview("");
      } finally {
        setIsPreviewLoading(false);
      }
    };

    loadPreview();
  }, [documentType, company, project]);

  const handleGenerateDocumentNumber = async () => {
    if (!company || !project || !documentType || documentType === "") {
      alert("Please select Company, Project, and Document Type first");
      return;
    }

    setIsGeneratingNumber(true);
    try {
      // Ensure organization config is initialized
      if (!organizationConfig.isInitialized) {
        await organizationConfig.initialize();
      }
      
      const activeOrg = organizationConfig.getActiveOrganization();
      const organizationId = activeOrg && activeOrg.length > 0 
        ? activeOrg[0].organization_id 
        : company; // Fallback to company ID if no organization config

      const result = await documentNumberingService.generateDocumentNumber({
        disciplineCode: "00435",
        documentType: documentType,
        organizationId: organizationId,
        companyId: company,
        context: {
          project_id: project,
        },
      });
      const docNumber = result.document_number || result;
      setGeneratedDocumentNumber(docNumber);
    } catch (error) {
      console.error("Error generating document number:", error);
      alert("Failed to generate document number. Please try again.");
    } finally {
      setIsGeneratingNumber(false);
    }
  };

  const handleUseGeneratedNumber = () => {
    setDocumentNumber(generatedDocumentNumber);
    onDocumentNumberChange(generatedDocumentNumber);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setDocumentNumber(value);
    onDocumentNumberChange(value);
  };

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  return (
    <div
      style={{
        marginTop: "20px",
        padding: "15px",
        backgroundColor: "#f8f9fa",
        border: "1px solid #dee2e6",
        borderRadius: "8px",
      }}
    >
      <div
        style={{
          fontSize: "1rem",
          fontWeight: "bold",
          color: contractsTheme.primary,
          marginBottom: "15px",
          borderLeft: `4px solid ${contractsTheme.orange}`,
          paddingLeft: "12px",
        }}
      >
        🔢 Document Number
      </div>

      {(isPreviewLoading || documentNumberPreview) && (
        <div style={{ 
          marginBottom: "15px",
          padding: "10px",
          backgroundColor: "#e9ecef",
          borderRadius: "4px"
        }}>
          <div style={{ fontSize: "0.9rem", color: "#666" }}>
            Next number will be:
          </div>
          <div style={{ 
            fontSize: "1rem",
            fontWeight: "bold",
            color: contractsTheme.primary
          }}>
            {isPreviewLoading ? "Loading..." : documentNumberPreview}
          </div>
        </div>
      )}

      <button
        type="button"
        style={{
          ...primaryButtonStyle,
          marginBottom: "10px",
          opacity: isGeneratingNumber ? 0.6 : 1,
          cursor: isGeneratingNumber ? "not-allowed" : "pointer",
        }}
        onClick={handleGenerateDocumentNumber}
        disabled={isGeneratingNumber}
      >
        {isGeneratingNumber ? "Generating..." : "Generate Document Number"}
      </button>

      {generatedDocumentNumber && (
        <div style={{ marginBottom: "10px" }}>
          <span style={{ fontSize: "0.9rem", color: "#666" }}>
            Generated:{" "}
          </span>
          <strong style={{ fontSize: "0.9rem", color: "#28a745" }}>
            {generatedDocumentNumber}
          </strong>
          <button
            type="button"
            style={{
              ...buttonStyle,
              marginLeft: "10px",
              backgroundColor: "#28a745",
              color: "white",
              fontSize: "0.8rem",
              padding: "5px 10px",
            }}
            onClick={handleUseGeneratedNumber}
          >
            Use This Number
          </button>
        </div>
      )}

      <div>
        <label
          style={{
            display: "block",
            marginBottom: "5px",
            fontWeight: "bold",
            fontSize: "0.8rem",
          }}
        >
          Document Number (Manual Override)
        </label>
        <input
          key="document-number-input"
          type="text"
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            fontSize: "0.9rem",
          }}
          value={documentNumber}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder="Enter document number manually or use generated number"
        />
      </div>
    </div>
  );
};

DocumentNumberSection.displayName = "DocumentNumberSection";
export default DocumentNumberSection;
