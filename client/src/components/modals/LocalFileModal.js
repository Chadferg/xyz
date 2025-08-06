import React from "react";
import Modal from "@components/modal/components/00170-Modal";
import FileModalBase from "./base/FileModalBase.js";
import DocumentNumberSection from "./base/DocumentNumberSection.js";
import MetadataCapture from "./base/MetadataCapture.js";
import FilePreview from "./base/FilePreview.js";
import ProcessingOptions from "./base/ProcessingOptions.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import organizationConfig from "@common/js/config/00200-organization-config.js";
import activeEntitiesService from "@services/activeEntitiesService.js";
import { v4 as uuidv4 } from 'uuid';

class LocalFileModal extends FileModalBase {
  constructor(props) {
    super(props);
    
    // Add local-specific state
    this.state = {
      ...this.state,
      
      // Supabase state
      supabaseClient: null,
      organisation: "",
      project: "",
      organisationOptions: [],
      projectOptions: [],
      projectPhaseOptions: [],
      
      // Active entities
      activeEntities: null,
      activeEntitiesLoaded: false,
      
      // OCR specific
      ocrEnabled: true,
      hasPDFFiles: false,
      
      // Document numbering
      showDocumentNumberSection: false,
      documentType: ""
    };
  }

  async componentDidMount() {
    await this.initializeSupabase();
    await this.loadActiveEntities();
    await this.fetchDropdownOptions();
  }

  componentDidUpdate(prevProps, prevState) {
    // Check for PDF files when selectedFiles changes
    if (prevState.selectedFiles !== this.state.selectedFiles) {
      const pdfCount = this.state.selectedFiles.filter(file => 
        file.type === 'application/pdf'
      ).length;
      this.setState({ hasPDFFiles: pdfCount > 0 });
    }

    // Show/hide document number section based on document type
    if (prevState.documentType !== this.state.documentType) {
      this.setState({
        showDocumentNumberSection: this.state.documentType && this.state.documentType !== ""
      });
    }
  }

  initializeSupabase = async () => {
    try {
      const client = await supabaseClientModule.getSupabase();
      if (client && typeof client.from === "function") {
        this.setState({ supabaseClient: client });
      }
    } catch (error) {
      console.error("[LocalFileModal] Error initializing Supabase client:", error);
    }
  };

  loadActiveEntities = async () => {
    if (this.state.activeEntitiesLoaded) return;
    
    try {
      this.setState(prevState => ({
        loadingStates: { ...prevState.loadingStates, activeEntities: true },
        errors: { ...prevState.errors, activeEntities: null }
      }));

      if (!organizationConfig.isInitialized) {
        await organizationConfig.initialize();
      }

      const entities = await activeEntitiesService.loadActiveEntities();
      
      if (entities) {
        this.setState({ 
          activeEntities: entities,
          activeEntitiesLoaded: true 
        });
      }
      
    } catch (error) {
      console.error("[LocalFileModal] Error loading active entities:", error);
      this.setState(prevState => ({
        errors: { ...prevState.errors, activeEntities: error.message }
      }));
    } finally {
      this.setState(prevState => ({
        loadingStates: { ...prevState.loadingStates, activeEntities: false }
      }));
    }
  };

  fetchDropdownOptions = async () => {
    if (!this.state.supabaseClient) return;

    try {
      this.setState(prevState => ({
        loadingStates: {
          ...prevState.loadingStates,
          organizations: true,
          projects: true,
          projectPhases: true
        }
      }));

      // Get user's accessible projects from our new API endpoint
      const projectsResponse = await fetch('/api/projects');
      if (!projectsResponse.ok) {
        throw new Error('Failed to fetch accessible projects');
      }
      const projects = await projectsResponse.json();

      // Get organizations from Supabase (still needed for other functionality)
      const [organizationsRes, projectStagesRes] = await Promise.allSettled([
        this.state.supabaseClient.from("organizations").select("id, name"),
        this.state.supabaseClient.from("project_phases").select("id, name").eq('is_active', true)
      ]);

      // Handle organizations
      if (organizationsRes.status === 'fulfilled' && organizationsRes.value.data) {
        const mappedOrgs = organizationsRes.value.data.map((item) => ({
          id: item.id,
          name: item.name,
        }));
        this.setState({ organisationOptions: mappedOrgs });
      }

      // Handle projects from our API
      const mappedProjects = projects.map((item) => ({
        id: item.id,
        name: item.name,
        company_id: item.company_id // Keep company_id for validation
      }));
      this.setState({ projectOptions: mappedProjects });

      // Handle project phases
      if (projectStagesRes.status === 'fulfilled' && projectStagesRes.value.data) {
        const mappedStages = projectStagesRes.value.data.map((item) => ({
          id: item.id,
          name: item.name,
        }));
        this.setState({ projectPhaseOptions: mappedStages });
      }

    } catch (error) {
      console.error("[LocalFileModal] Error fetching dropdown options:", error);
    } finally {
      this.setState(prevState => ({
        loadingStates: {
          ...prevState.loadingStates,
          organizations: false,
          projects: false,
          projectPhases: false
        }
      }));
    }
  };

  // Override the base class handleSubmit method
  handleSubmit = async () => {
    const validationErrors = this.validateSubmission();
    if (validationErrors.length > 0) {
      alert(`Validation failed:\n${validationErrors.join('\n')}`);
      return;
    }

    this.setState({ isSubmitting: true });

    try {
      const { selectedFiles, validation, documentMetadata, processingOptions, ocrEnabled } = this.state;
      
      // Filter valid files
      const validFiles = selectedFiles.filter(
        (f) => validation[f.id]?.status === "valid" && documentMetadata[f.id]
      );

      // Process files sequentially
      for (const file of validFiles) {
        const fileMetadata = documentMetadata[file.id] || {};
        
        // Generate trace ID for LangSmith
        const traceId = uuidv4();
        const uploadSessionId = uuidv4();

        // Get organization ID
        let organizationId = null;
        try {
          if (!organizationConfig.isInitialized) {
            await organizationConfig.initialize();
          }
          const activeOrg = organizationConfig.getActiveOrganization();
          if (activeOrg && activeOrg.length > 0) {
            organizationId = activeOrg[0].organization_id;
          }
          
          if (!organizationId && this.state.organisation) {
            organizationId = this.state.organisation;
          }
        } catch (error) {
          console.warn("[LocalFileModal] Could not get organization ID:", error.message);
          if (this.state.organisation) {
            organizationId = this.state.organisation;
          }
        }

        if (!organizationId) {
          throw new Error("No organization selected. Please select an organization before uploading.");
        }

        // Generate storage path
        const storagePath = await this.generateStoragePath(
          fileMetadata, 
          this.state.organisationOptions, 
          this.state.projectOptions
        );

        // Enhanced processing options with OCR support
        const enhancedProcessingOptions = {
          ...processingOptions,
          ocrEnabled: ocrEnabled && file.file.type === 'application/pdf',
          extractText: true,
          extractMetadata: true
        };

        // Prepare unified metadata schema
        const unifiedMetadata = {
          id: uuidv4(),
          source: 'ui',
          timestamp: new Date().toISOString(),
          content_type: file.file.type,
          original_filename: file.file.name,
          size_bytes: file.file.size,
          storage_path: storagePath,
          processing_options: enhancedProcessingOptions,
          langchain: {
            loader_type: file.file.type === 'application/pdf' ? 'PyPDFLoader' :
                        file.file.type?.includes('docx') ? 'Docx2txtLoader' :
                        file.file.type === 'text/csv' ? 'CSVLoader' :
                        file.file.type === 'text/plain' ? 'TextLoader' :
                        file.file.type === 'application/json' ? 'JSONLoader' :
                        'UnstructuredFileLoader',
            chunking_strategy: enhancedProcessingOptions.chunkingStrategy || 'recursive_character_text_splitter',
            embedding_model: 'text-embedding-3-small',
            ocr_enabled: enhancedProcessingOptions.ocrEnabled
          },
          trace_id: traceId,
          status: 'pending',
          ui: {
            upload_session_id: uploadSessionId,
            user_id: 'current_user',
            department: this.props.department || 'Contracts',
            discipline_code: this.props.disciplineCode || '00435',
            title: fileMetadata.title,
            documentType: fileMetadata.documentType,
            projectPhase: fileMetadata.projectPhase,
            description: fileMetadata.description,
            documentNumber: fileMetadata.documentNumber,
            ocr_enabled: enhancedProcessingOptions.ocrEnabled,
            ...fileMetadata
          }
        };

        // Prepare form data
        const uploadFormData = new FormData();
        uploadFormData.append("file", file.file);
        uploadFormData.append("companyId", fileMetadata.organization || this.state.organisation);
        uploadFormData.append("organizationId", organizationId);
        uploadFormData.append("projectId", fileMetadata.project || this.state.project);
        uploadFormData.append("projectName", this.state.projectOptions.find(p => p.id === (fileMetadata.project || this.state.project))?.name || 'Unknown Project');
        uploadFormData.append("discipline", this.props.disciplineCode || "00435");
        uploadFormData.append("department", this.props.department || "Contracts");
        uploadFormData.append("metadata", JSON.stringify(unifiedMetadata));

        // First validate project access
        const projectAccessCheck = await fetch(`/api/projects/${fileMetadata.project || this.state.project}`);
        if (!projectAccessCheck.ok) {
          throw new Error(`You don't have permission to upload to this project. Please contact Document Control for assistance.`);
        }

        // Submit to processing endpoint
        const uploadResponse = await fetch("/api/process", {
          method: "POST",
          body: uploadFormData,
        });

        if (!uploadResponse.ok) {
          const errorText = await uploadResponse.text();
          throw new Error(`File upload failed for ${file.name}: ${uploadResponse.status} ${uploadResponse.statusText} - ${errorText}`);
        }

        const result = await uploadResponse.json();
        console.log(`File ${file.name} processed successfully:`, result);
      }

      alert(`Processing complete! ${validFiles.length} files uploaded successfully.`);
      
      // Close modal on success
      if (this.props.onClose) {
        this.props.onClose();
      } else if (this.props.closeModal) {
        this.props.closeModal();
      }

    } catch (error) {
      console.error("Error during file processing:", error);
      alert(`Upload failed: ${error.message}`);
    } finally {
      this.setState({ isSubmitting: false });
    }
  };

  // Override validation to include local-specific requirements
  validateSubmission = () => {
    const baseErrors = super.validateSubmission();
    const { organisation, project, projectOptions } = this.state;
    
    if (!organisation) {
      baseErrors.push("Please select an organisation");
    }
    
    if (!project) {
      baseErrors.push("Please select a project");
    } else {
      // Validate user has access to selected project
      const selectedProject = projectOptions.find(p => p.id === project);
      if (!selectedProject) {
        baseErrors.push("You don't have access to the selected project. Please contact Document Control for assistance.");
      }
    }

    return baseErrors;
  };

  // Render local-specific UI
  renderSpecificUI = () => {
    const {
      selectedFiles,
      validation,
      fileAnalysis,
      documentMetadata,
      processingOptions,
      organisationOptions,
      projectOptions,
      projectPhaseOptions,
      activeEntities,
      organisation,
      project,
      ocrEnabled,
      hasPDFFiles,
      showDocumentNumberSection,
      documentType
    } = this.state;

    const { contractsTheme } = this.props;

    const sectionStyle = {
      marginBottom: "25px",
      padding: "20px",
      border: "1px solid #e9ecef",
      borderRadius: "8px",
      backgroundColor: "#ffffff",
    };

    const sectionHeaderStyle = {
      fontSize: "1rem",
      fontWeight: "bold",
      color: contractsTheme?.primary || "#000",
      marginBottom: "15px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      borderLeft: `4px solid ${contractsTheme?.orange || "#FF8C00"}`,
      paddingLeft: "12px",
    };

    return (
      <>
        {/* OCR Toggle Section */}
        {hasPDFFiles && (
          <div style={{
            marginBottom: "20px",
            padding: "15px",
            backgroundColor: "#fff3cd",
            border: "1px solid #ffeaa7",
            borderRadius: "8px",
            borderLeft: `4px solid ${contractsTheme?.orange || "#FF8C00"}`
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "10px"
            }}>
              <span style={{ fontSize: "1.5rem" }}>🔍</span>
              <div>
                <h4 style={{ 
                  margin: "0 0 5px 0", 
                  color: contractsTheme?.primary || "#000",
                  fontSize: "1rem"
                }}>
                  PDF Text Extraction & OCR
                </h4>
                <label style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                  fontSize: "0.9rem"
                }}>
                  <input
                    type="checkbox"
                    checked={ocrEnabled}
                    onChange={(e) => this.setState({ ocrEnabled: e.target.checked })}
                    style={{ transform: "scale(1.2)" }}
                  />
                  <span>Enable OCR for scanned PDF documents</span>
                </label>
              </div>
            </div>
            <div style={{ 
              fontSize: "0.8rem", 
              color: "#856404",
              lineHeight: "1.4"
            }}>
              {ocrEnabled ? (
                <>
                  ✅ <strong>OCR Enabled:</strong> Text will be extracted from searchable PDFs first. 
                  If no text is found, OCR will be used to extract text from scanned pages.
                </>
              ) : (
                <>
                  ⚠️ <strong>OCR Disabled:</strong> Only text from searchable PDFs will be extracted. 
                  Scanned documents may not have their text content indexed for search.
                </>
              )}
            </div>
          </div>
        )}

        {/* File Selection and Preview */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>📁 File Selection & Preview</div>
          
          {this.renderDropZone()}

          {selectedFiles.length > 0 && (
            <div>
              <div style={sectionHeaderStyle}>
                🤖 AI-Enhanced Document Processing ({selectedFiles.length} files)
              </div>
              {selectedFiles.map((file) => (
                <div key={file.id} style={{ marginBottom: "20px" }}>
                  <FilePreview
                    file={file}
                    validation={validation[file.id]}
                    analysis={fileAnalysis[file.id]}
                    onRemove={this.removeFile}
                    contractsTheme={contractsTheme}
                  />
                  
                  <MetadataCapture
                    metadata={documentMetadata[file.id] || {}}
                    onMetadataChange={(metadata) => this.handleDocumentMetadataChange(file.id, metadata)}
                    organizationOptions={organisationOptions}
                    projectOptions={projectOptions}
                    projectPhaseOptions={projectPhaseOptions}
                    contractsTheme={contractsTheme}
                    activeEntities={activeEntities}
                    prefilledOrganization={organisation}
                    prefilledProject={project}
                    showAdvanced={false}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Document Numbering Section */}
        {showDocumentNumberSection && (
          <div style={sectionStyle}>
            <DocumentNumberSection
              documentType={documentType}
              company={organisation}
              project={project}
              contractsTheme={contractsTheme}
              primaryButtonStyle={{
                padding: "10px 20px",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "0.9rem",
                backgroundColor: contractsTheme?.primary || "#000",
                color: "#ffffff",
              }}
              buttonStyle={{
                padding: "10px 20px",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "0.9rem",
              }}
              onDocumentNumberChange={(value) => {
                this.handleMetadataChange({ documentNumber: value });
              }}
            />
          </div>
        )}

        {/* Processing Options */}
        {selectedFiles.length > 0 && (
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>🔗 LangChain Processing Options</div>
            
            <ProcessingOptions
              options={processingOptions}
              onOptionsChange={this.handleProcessingOptionsChange}
              fileType={selectedFiles[0]?.type}
              fileName={selectedFiles[0]?.name}
              contractsTheme={contractsTheme}
              disciplineOptions={{
                legal_analysis: true,
                compliance_check: true,
                contract_clause_extraction: true
              }}
            />
          </div>
        )}
      </>
    );
  };

  render() {
    const { contractsTheme } = this.props;

    return (
      <Modal>
        <h2 style={{
          color: contractsTheme?.primary || "#000",
          marginBottom: "20px",
          fontSize: "1.5rem",
        }}>
          📄 Upload Local Files - {this.props.department || 'Contracts'}
        </h2>

        <form onSubmit={(e) => {
          e.preventDefault();
          this.handleSubmit();
        }}>
          {this.renderSpecificUI()}
          {this.renderValidationSummary()}
          {this.renderFooter()}
        </form>
      </Modal>
    );
  }
}

export default LocalFileModal;
