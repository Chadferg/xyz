import React, { Component } from "react";
import { validateDocumentUpload } from "@common/js/utils/validate_document_uploads.js";
import { generatePath } from "@services/pathGenerationService.js";
import { v4 as uuidv4 } from 'uuid';

class FileModalBase extends Component {
  constructor(props) {
    super(props);
    
    this.state = {
      // File handling
      selectedFiles: [],
      processingFiles: [],
      
      // Validation and analysis
      validation: {},
      fileAnalysis: {},
      
      // Metadata
      metadata: {},
      documentMetadata: {}, // Per-document metadata
      
      // Processing options
      processingOptions: {
        enableAISearch: true,
        extractMetadata: true,
        ocrEnabled: true,
        chunkSize: 1000,
        chunkOverlap: 200,
        chunkingStrategy: 'recursive_character_text_splitter'
      },
      
      // UI state
      isDragOver: false,
      showAdvanced: false,
      isSubmitting: false,
      
      // Error handling
      errors: {},
      loadingStates: {}
    };
  }

  // Core file validation method
  validateFile = async (file) => {
    const maxSize = 50 * 1024 * 1024; // 50MB
    const supportedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "text/csv",
      "application/json",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/bmp",
      "image/tiff",
    ];

    if (file.size > maxSize) {
      return {
        status: "invalid",
        message: `File size exceeds 50MB limit (${Math.round(file.size / 1024 / 1024)}MB)`,
      };
    }

    if (!supportedTypes.includes(file.type)) {
      return {
        status: "invalid",
        message: `Unsupported file type: ${file.type}`,
      };
    }

    return { status: "valid", message: "File is valid and ready for upload" };
  };

  // File analysis method
  analyzeFile = async (file) => {
    const analysis = {
      type: file.type,
      lastModified: file.lastModified,
    };

    if (file.type === "application/pdf") {
      // For PDF files, we could extract page count, text extractability, etc.
      analysis.pages = Math.floor(Math.random() * 20) + 1; // Simulated
      analysis.textExtractable = Math.random() > 0.2; // Simulated
      analysis.requiresOCR = !analysis.textExtractable; // Simulated
    }

    if (file.type.includes("image")) {
      analysis.dimensions = { width: 1920, height: 1080 }; // Simulated
    }

    return analysis;
  };

  // File selection handler
  handleFileSelection = async (files) => {
    const fileArray = Array.from(files);
    const newFiles = [];
    const newValidation = {};
    const newAnalysis = {};

    for (const file of fileArray) {
      const fileId = `${file.name}-${Date.now()}-${Math.random()}`;
      const validationResult = await this.validateFile(file);
      const analysisResult = await this.analyzeFile(file);

      newFiles.push({
        id: fileId,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        status: validationResult.status === "valid" ? "ready" : "invalid",
      });

      newValidation[fileId] = validationResult;
      newAnalysis[fileId] = analysisResult;
    }

    this.setState(prevState => ({
      selectedFiles: [...prevState.selectedFiles, ...newFiles],
      validation: { ...prevState.validation, ...newValidation },
      fileAnalysis: { ...prevState.fileAnalysis, ...newAnalysis }
    }));
  };

  // Drag and drop handlers
  handleDrop = (e) => {
    e.preventDefault();
    this.setState({ isDragOver: false });
    const files = e.dataTransfer.files;
    this.handleFileSelection(files);
  };

  handleDragOver = (e) => {
    e.preventDefault();
    this.setState({ isDragOver: true });
  };

  handleDragLeave = (e) => {
    e.preventDefault();
    this.setState({ isDragOver: false });
  };

  // File removal
  removeFile = (fileId) => {
    this.setState(prevState => {
      const newValidation = { ...prevState.validation };
      const newAnalysis = { ...prevState.fileAnalysis };
      const newDocumentMetadata = { ...prevState.documentMetadata };
      
      delete newValidation[fileId];
      delete newAnalysis[fileId];
      delete newDocumentMetadata[fileId];

      return {
        selectedFiles: prevState.selectedFiles.filter(f => f.id !== fileId),
        validation: newValidation,
        fileAnalysis: newAnalysis,
        documentMetadata: newDocumentMetadata
      };
    });
  };

  // Metadata handlers
  handleMetadataChange = (newMetadata) => {
    this.setState(prevState => ({
      metadata: { ...prevState.metadata, ...newMetadata }
    }));
  };

  handleDocumentMetadataChange = (fileId, metadata) => {
    this.setState(prevState => ({
      documentMetadata: {
        ...prevState.documentMetadata,
        [fileId]: metadata
      }
    }));
  };

  // Processing options handler
  handleProcessingOptionsChange = (newOptions) => {
    this.setState(prevState => ({
      processingOptions: { ...prevState.processingOptions, ...newOptions }
    }));
  };

  // Storage path generation
  generateStoragePath = async (fileMetadata, organizationOptions, projectOptions) => {
    try {
      // Get organization, project and company names
      const orgName = organizationOptions.find(org => org.id === fileMetadata.organization)?.name || 'unknown-org';
      const projectName = projectOptions.find(proj => proj.id === fileMetadata.project)?.name || 'unknown-project';
      const companyName = fileMetadata.company || this.props.company || 'unknown-company';
      
      // Generate path components
      const pathComponents = [
        { type: 'folder', config: { name: 'documents' } },
        { type: 'separator' },
        { type: 'folder', config: { name: orgName.replace(/[^a-zA-Z0-9-_ ]/g, '') } },
        { type: 'separator' },
        { type: 'folder', config: { name: companyName.replace(/[^a-zA-Z0-9-_ ]/g, '') } },
        { type: 'separator' },
        { type: 'folder', config: { name: projectName.replace(/[^a-zA-Z0-9-_ ]/g, '') } }
      ];

      // Add discipline if available
      if (this.props.disciplineCode) {
        pathComponents.push(
          { type: 'separator' },
          { type: 'folder', config: { name: this.props.disciplineCode } }
        );
      }

      // Add document type if available
      if (fileMetadata.documentType) {
        pathComponents.push(
          { type: 'separator' },
          { type: 'folder', config: { name: fileMetadata.documentType.replace(/[^a-zA-Z0-9-_ ]/g, '') } }
        );
      }

      return generatePath(pathComponents);
    } catch (error) {
      console.error('Error generating storage path:', error);
      return 'documents/unknown';
    }
  };

  // Validation check
  validateSubmission = () => {
    const { selectedFiles, validation, documentMetadata } = this.state;
    const errors = [];

    if (selectedFiles.length === 0) {
      errors.push("Please select at least one file to upload.");
    }

    // Check per-file validation
    selectedFiles.forEach(file => {
      const fileValidation = validation[file.id];
      const fileMetadata = documentMetadata[file.id] || {};
      
      if (fileValidation?.status !== "valid") {
        errors.push(`${file.name}: File validation failed`);
      }
      
      if (!fileMetadata.title) {
        errors.push(`${file.name}: Document title is required`);
      }
      
      if (!fileMetadata.documentType) {
        errors.push(`${file.name}: Document type is required`);
      }
    });

    return errors;
  };

  // Abstract methods to be implemented by subclasses
  handleSubmit = async () => {
    throw new Error("handleSubmit must be implemented by subclass");
  };

  renderSpecificUI = () => {
    throw new Error("renderSpecificUI must be implemented by subclass");
  };

  // Common UI rendering methods
  renderDropZone = () => {
    const { isDragOver } = this.state;
    const { contractsTheme } = this.props;

    const dropZoneStyle = {
      border: `2px dashed ${isDragOver ? contractsTheme?.orange || "#FF8C00" : "#ccc"}`,
      borderRadius: "8px",
      padding: "20px",
      textAlign: "center",
      backgroundColor: isDragOver ? contractsTheme?.lightOrange || "#FFE4B5" : "#f8f9fa",
      cursor: "pointer",
      transition: "all 0.3s ease",
      marginBottom: "20px",
    };

    return (
      <div
        style={dropZoneStyle}
        onDrop={this.handleDrop}
        onDragOver={this.handleDragOver}
        onDragLeave={this.handleDragLeave}
        onClick={() => document.getElementById("fileInput").click()}
      >
        <div style={{ fontSize: "3rem", marginBottom: "16px", color: contractsTheme?.primary || "#000" }}>
          📁
        </div>
        <p style={{ margin: "0 0 10px 0", fontSize: "1rem", fontWeight: "bold" }}>
          {isDragOver ? "Drop files here" : "Drag & drop files or click to browse"}
        </p>
        <p style={{ margin: "0", fontSize: "0.8rem", color: "#6c757d" }}>
          Supported: PDF, DOCX, TXT, CSV, JSON, XLSX, PPTX, Images (Max 50MB)
        </p>
        <input
          id="fileInput"
          type="file"
          multiple
          style={{ display: "none" }}
          onChange={(e) => this.handleFileSelection(e.target.files)}
          accept=".pdf,.doc,.docx,.txt,.csv,.json,.xlsx,.xls,.pptx,.ppt,.jpg,.jpeg,.png,.gif,.bmp,.tiff"
        />
      </div>
    );
  };

  renderValidationSummary = () => {
    const validationErrors = this.validateSubmission();
    
    if (validationErrors.length === 0) return null;

    const { contractsTheme } = this.props;

    return (
      <div style={{
        marginTop: "20px",
        padding: "15px",
        backgroundColor: "#fff3cd",
        border: "1px solid #ffeaa7",
        borderRadius: "8px",
        marginBottom: "15px",
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "10px",
        }}>
          <span style={{ fontSize: "1.2rem" }}>⚠️</span>
          <strong style={{ color: "#856404" }}>
            Please complete the following to enable upload:
          </strong>
        </div>
        <ul style={{
          margin: "0",
          paddingLeft: "20px",
          color: "#856404",
        }}>
          {validationErrors.map((error, index) => (
            <li key={index} style={{ marginBottom: "4px" }}>
              {error}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  renderFooter = () => {
    const { isSubmitting } = this.state;
    const { onClose, contractsTheme } = this.props;
    const validationErrors = this.validateSubmission();
    const isDisabled = validationErrors.length > 0 || isSubmitting;

    const buttonStyle = {
      padding: "10px 20px",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer",
      fontWeight: "bold",
      fontSize: "0.9rem",
      transition: "all 0.2s ease",
    };

    const primaryButtonStyle = {
      ...buttonStyle,
      backgroundColor: contractsTheme?.primary || "#000",
      color: "#ffffff",
      opacity: isDisabled ? 0.6 : 1,
      cursor: isDisabled ? "not-allowed" : "pointer"
    };

    const secondaryButtonStyle = {
      ...buttonStyle,
      backgroundColor: "#6c757d",
      color: "#ffffff",
      marginRight: "10px",
    };

    return (
      <div style={{ marginTop: "30px", textAlign: "right" }}>
        <button
          type="button"
          style={secondaryButtonStyle}
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          style={primaryButtonStyle}
          disabled={isDisabled}
        >
          {isSubmitting ? "Processing..." : "Upload & Process"}
        </button>
      </div>
    );
  };
}

export default FileModalBase;
