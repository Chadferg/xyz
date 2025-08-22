import React, { useState, useEffect, useCallback } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import documentNumberingService from "@services/documentNumberingService.js";
import DocumentNumberSection from "@components/modals/base/DocumentNumberSection.js";
import { validateDocumentUpload } from "@common/js/utils/validate_document_uploads.js";
import organizationConfig from "@common/js/config/00200-organization-config.js";
import {
  generatePath,
  loadPathConfiguration,
  listPathConfigurations,
} from "@services/pathGenerationService.js";
import { v4 as uuidv4 } from "uuid";
import activeEntitiesService from "@services/activeEntitiesService.js";

// Import shared components
import ValidationIndicator from "./shared/ValidationIndicator.js";
import FilePreview from "./shared/FilePreview.js";
import ProcessingStatus from "./shared/ProcessingStatus.js";
import MetadataCapture from "./shared/MetadataCapture.js";
import DocumentProcessingCard from "./shared/DocumentProcessingCard.js";
import UserAccessSelector from "@components/user-access/UserAccessSelector.js";
import langchainSettingsService from "@services/langchainSettingsService.js";

// Enhanced OCR Toggle Component
const OCRToggleSection = React.memo(
  ({ hasPDFFiles, ocrEnabled, onOCRToggle, contractsTheme }) => {
    if (!hasPDFFiles) return null;

    return (
      <div
        style={{
          marginBottom: "20px",
          padding: "15px",
          backgroundColor: "#fff3cd",
          border: "1px solid #ffeaa7",
          borderRadius: "8px",
          borderLeft: `4px solid ${contractsTheme.orange}`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "10px",
          }}
        >
          <span style={{ fontSize: "1.5rem" }}>🔍</span>
          <div>
            <h4
              style={{
                margin: "0 0 5px 0",
                color: contractsTheme.primary,
                fontSize: "1rem",
              }}
            >
              PDF Text Extraction & OCR
            </h4>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                fontSize: "0.9rem",
              }}
            >
              <input
                type="checkbox"
                checked={ocrEnabled}
                onChange={(e) => onOCRToggle(e.target.checked)}
                style={{ transform: "scale(1.2)" }}
              />
              <span>Enable OCR for scanned PDF documents</span>
            </label>
          </div>
        </div>
        <div
          style={{
            fontSize: "0.8rem",
            color: "#856404",
            lineHeight: "1.4",
          }}
        >
          {ocrEnabled ? (
            <>
              ✅ <strong>OCR Enabled:</strong> Text will be extracted from
              searchable PDFs first. If no text is found, OCR will be used to
              extract text from scanned pages. This may take additional
              processing time.
            </>
          ) : (
            <>
              ⚠️ <strong>OCR Disabled:</strong> Only text from searchable PDFs
              will be extracted. Scanned documents may not have their text
              content indexed for search.
            </>
          )}
        </div>
      </div>
    );
  }
);

OCRToggleSection.displayName = "OCRToggleSection";

// Data Source Validation Component
const DataSourceSync = React.memo(
  ({ organizationConfig, supabaseData, activeEntities, contractsTheme }) => {
    const [lastSync, setLastSync] = useState(new Date());
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncError, setSyncError] = useState(null);

    const activeOrg = organizationConfig.getActiveOrganization()?.[0];
    const activeOrgId = activeOrg?.organization_id;

    // Check data source consistency
    const checkConsistency = useCallback(() => {
      const issues = [];

      // Check organization consistency
      if (activeOrgId && supabaseData.organisations) {
        const orgMatch = supabaseData.organisations.some(
          (org) => org.id === activeOrgId
        );
        if (!orgMatch) {
          issues.push(
            `Organization config ID (${activeOrgId}) not found in Supabase organisations`
          );
        }
      }

      // Check active entities consistency
      if (
        activeEntities?.organisation_id &&
        activeOrgId !== activeEntities.organisation_id
      ) {
        issues.push(
          `Active entities org ID (${activeEntities.organisation_id}) ≠ config org ID (${activeOrgId})`
        );
      }

      // Check if active entities org exists in Supabase
      if (activeEntities?.organisation_id && supabaseData.organisations) {
        const activeEntityOrgMatch = supabaseData.organisations.some(
          (org) => org.id === activeEntities.organisation_id
        );
        if (!activeEntityOrgMatch) {
          issues.push(
            `Active entities org ID (${activeEntities.organisation_id}) not found in Supabase organisations`
          );
        }
      }

      return issues;
    }, [activeOrgId, supabaseData, activeEntities]);

    const consistencyIssues = checkConsistency();

    const handleRefresh = useCallback(async () => {
      try {
        setIsSyncing(true);
        setSyncError(null);
        // Simulate refresh - in real implementation would refetch data
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setLastSync(new Date());
      } catch (error) {
        setSyncError(error.message);
      } finally {
        setIsSyncing(false);
      }
    }, []);

    return (
      <div style={{ marginBottom: "15px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <div style={{ fontWeight: "bold" }}>Data Source Sync</div>
          <button
            onClick={handleRefresh}
            disabled={isSyncing}
            style={{
              padding: "3px 8px",
              fontSize: "0.7rem",
              backgroundColor: contractsTheme.primary,
              color: "white",
              border: "none",
              borderRadius: "3px",
              cursor: "pointer",
            }}
          >
            {isSyncing ? "Syncing..." : "Refresh Data"}
          </button>
        </div>

        {consistencyIssues.length > 0 && (
          <div
            style={{
              padding: "10px",
              backgroundColor: "#fff3cd",
              borderLeft: `4px solid ${contractsTheme.orange}`,
              marginBottom: "10px",
            }}
          >
            <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
              ⚠️ Data Inconsistencies Detected
            </div>
            <ul style={{ margin: 0, paddingLeft: "15px" }}>
              {consistencyIssues.map((issue, i) => (
                <li key={i} style={{ fontSize: "0.8rem" }}>
                  {issue}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div style={{ fontSize: "0.8rem", color: "#6c757d" }}>
          Last sync: {lastSync.toLocaleTimeString()}
          {syncError && (
            <div style={{ color: "#dc3545", marginTop: "5px" }}>
              Sync error: {syncError}
            </div>
          )}
        </div>
      </div>
    );
  }
);

// Enhanced Dropdown Debug Component
const DropdownDebugPanel = React.memo(
  ({
    organisationOptions,
    projectOptions,
    projectPhaseOptions,
    documentTypes,
    loadingStates,
    errors,
    contractsTheme,
    activeEntities,
  }) => {
    const [showDebug, setShowDebug] = useState(false);

    if (process.env.NODE_ENV === "production") return null;

    const activeOrg = organizationConfig.getActiveOrganization()?.[0];
    const activeOrgId = activeOrg?.organization_id;
    const activeOrgName = activeOrg?.organization_name;

    return (
      <div
        style={{
          marginBottom: "20px",
          padding: "15px",
          backgroundColor: "#f8f9fa",
          border: "1px solid #dee2e6",
          borderRadius: "8px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <button
            type="button"
            onClick={() => setShowDebug(!showDebug)}
            style={{
              background: "none",
              border: "1px solid #6c757d",
              color: "#6c757d",
              padding: "5px 10px",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "0.8rem",
            }}
          >
            {showDebug ? "▼" : "▶"} Debug: Data Sources
          </button>
          <div style={{ fontSize: "0.7rem", color: "#6c757d" }}>
            {showDebug ? "Debug mode active" : ""}
          </div>
        </div>

        {showDebug && (
          <div style={{ marginTop: "15px", fontSize: "0.8rem" }}>
            <DataSourceSync
              organizationConfig={organizationConfig}
              supabaseData={{
                organisations: organisationOptions,
                projects: projectOptions,
                projectPhases: projectPhaseOptions,
              }}
              activeEntities={activeEntities}
              contractsTheme={contractsTheme}
            />

            <div
              style={{
                marginBottom: "15px",
                padding: "10px",
                backgroundColor: "#e3f2fd",
                borderRadius: "4px",
              }}
            >
              <strong>Primary Data Source (organizationConfig):</strong>
              <div>
                Initialized: {organizationConfig.isInitialized ? "✅" : "❌"}
              </div>
              <div>Active Org: {activeOrgName || "None"}</div>
              <div>Active Org ID: {activeOrgId || "None"}</div>
              <div
                style={{
                  fontSize: "0.7rem",
                  color: "#6c757d",
                  marginTop: "5px",
                }}
              >
                Last accessed: {new Date().toLocaleTimeString()}
              </div>
            </div>

            <div
              style={{
                marginBottom: "15px",
                padding: "10px",
                backgroundColor: "#fff3cd",
                borderRadius: "4px",
              }}
            >
              <strong>Supabase Query Data (for reference only):</strong>
              <div
                style={{
                  fontSize: "0.7rem",
                  color: "#6c757d",
                  marginBottom: "5px",
                }}
              >
                Last fetched: {new Date().toLocaleTimeString()}
              </div>
              <div style={{ marginTop: "5px" }}>
                <strong>Organisations:</strong> {organisationOptions.length}{" "}
                items
                {loadingStates.organisations && " (Loading...)"}
                {errors.organisations && (
                  <div style={{ color: "#dc3545", marginTop: "5px" }}>
                    Error: {errors.organisations}
                  </div>
                )}
              </div>
              <div style={{ marginTop: "5px" }}>
                <strong>Projects:</strong> {projectOptions.length} items
                {loadingStates.projects && " (Loading...)"}
                {errors.projects && (
                  <div style={{ color: "#dc3545", marginTop: "5px" }}>
                    Error: {errors.projects}
                  </div>
                )}
              </div>
            </div>

            {activeEntities && (
              <div
                style={{
                  marginTop: "15px",
                  padding: "10px",
                  backgroundColor: "#e9ecef",
                  borderRadius: "4px",
                }}
              >
                <strong>Data Source Comparison:</strong>
                <div
                  style={{
                    fontSize: "0.8rem",
                    color: "#6c757d",
                    marginBottom: "10px",
                  }}
                >
                  This shows what organization is saved in your Active Entities
                  vs what the system config expects
                </div>

                {(() => {
                  const activeEntityOrg = organisationOptions.find(
                    (org) => org.id === activeEntities.organisation_id
                  );
                  const configOrg = organisationOptions.find(
                    (org) => org.id === activeOrgId
                  );
                  const isMatch =
                    activeEntities.organisation_id === activeOrgId;

                  return (
                    <div style={{ marginBottom: "15px" }}>
                      <div
                        style={{
                          padding: "8px",
                          backgroundColor: isMatch ? "#d4edda" : "#f8d7da",
                          borderRadius: "4px",
                          marginBottom: "8px",
                        }}
                      >
                        <div
                          style={{ fontWeight: "bold", marginBottom: "5px" }}
                        >
                          {isMatch
                            ? "✅ Organizations Match"
                            : "❌ Organization Mismatch Detected"}
                        </div>

                        <div style={{ fontSize: "0.9rem" }}>
                          <div>
                            📋 <strong>Saved in Active Entities:</strong>{" "}
                            <span style={{ color: "#007bff" }}>
                              {activeEntityOrg?.name || "Unknown Organization"}
                            </span>
                          </div>
                          <div>
                            ⚙️ <strong>System Config Expects:</strong>{" "}
                            <span style={{ color: "#28a745" }}>
                              {configOrg?.name || "No organization set"}
                            </span>
                          </div>
                        </div>

                        {!isMatch && (
                          <div
                            style={{
                              marginTop: "8px",
                              padding: "8px",
                              backgroundColor: "#fff3cd",
                              borderRadius: "3px",
                              fontSize: "0.8rem",
                            }}
                          >
                            <div style={{ marginBottom: "8px" }}>
                              <strong>What this means:</strong> Your saved
                              preferences point to "
                              {activeEntityOrg?.name || "Unknown"}" but the
                              system configuration is{" "}
                              {activeOrgId
                                ? `set to "${configOrg?.name}"`
                                : "not set to any organization"}
                              . This may cause issues with document uploads and
                              permissions.
                            </div>

                            <div
                              style={{
                                padding: "6px",
                                backgroundColor: "#e3f2fd",
                                borderRadius: "3px",
                                marginTop: "6px",
                              }}
                            >
                              <strong>Where this is managed:</strong>
                              <div style={{ marginTop: "4px" }}>
                                • <strong>System Config:</strong> Stored in
                                browser localStorage + fetched from
                                /api/organisations/active
                                <br />• <strong>Active Entities:</strong> Saved
                                in Supabase 'active_entities' table
                                <br />• <strong>To fix:</strong>{" "}
                                {activeOrgId
                                  ? "Update your Active Entities to match the system config, or change the system organization setting"
                                  : "Set an active organization in the system, or update your Active Entities preferences"}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                <div style={{ fontSize: "0.8rem", color: "#6c757d" }}>
                  <div>
                    <strong>Other Active Entities:</strong>
                  </div>
                  <div>
                    • Project:{" "}
                    {projectOptions.find(
                      (proj) => proj.id === activeEntities.project_id
                    )?.name || "Unknown"}
                  </div>
                  <div>
                    • Phase:{" "}
                    {projectPhaseOptions.find(
                      (phase) => phase.id === activeEntities.project_phase_id
                    )?.name || "Unknown"}
                  </div>
                  <div>
                    • Last Updated:{" "}
                    {new Date(activeEntities.updated_at).toLocaleString()}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

DropdownDebugPanel.displayName = "DropdownDebugPanel";

const UpsertFileModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";

  // File handling state
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [processingFiles, setProcessingFiles] = useState([]);
  const [validation, setValidation] = useState({});
  const [fileAnalysis, setFileAnalysis] = useState({});

  // Per-document metadata state
  const [documentMetadata, setDocumentMetadata] = useState({});

  // Global metadata state (for backward compatibility)
  const [metadata, setMetadata] = useState({});
  const [processingOptions, setProcessingOptions] = useState({
    enableAISearch: true,
    extractMetadata: true,
  });
  const [projectPhase, setProjectPhase] = useState("");
  const [projectPhaseOptions, setProjectPhaseOptions] = useState([]);

  // Enhanced OCR state
  const [ocrEnabled, setOCREnabled] = useState(true);
  const [hasPDFFiles, setHasPDFFiles] = useState(false);

  // Supabase state with enhanced error tracking
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [organisation, setOrganisation] = useState("");
  const [project, setProject] = useState("");
  const [organisationOptions, setOrganisationOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);

  // Enhanced loading and error states
  const [loadingStates, setLoadingStates] = useState({
    organisations: false,
    projects: false,
    projectPhases: false,
    documentTypes: false,
    activeEntities: false,
  });
  const [errors, setErrors] = useState({
    organisations: null,
    projects: null,
    projectPhases: null,
    documentTypes: null,
    activeEntities: null,
  });

  // Active entities state
  const [activeEntities, setActiveEntities] = useState(null);
  const [activeEntitiesLoaded, setActiveEntitiesLoaded] = useState(false);

  // UI state
  const [showAdvanced, setShowAdvanced] = useState(false);

  // User Access Control state
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [showUserAccess, setShowUserAccess] = useState(false);

  // Document Numbering state
  const [generatedDocumentNumber, setGeneratedDocumentNumber] = useState("");
  const [isGeneratingNumber, setIsGeneratingNumber] = useState(false);
  const [showDocumentNumberSection, setShowDocumentNumberSection] =
    useState(false);
  const [documentType, setDocumentType] = useState(""); // Initialize as empty string

  // Path configuration state
  const [pathConfiguration, setPathConfiguration] = useState(null);
  const [loadingPathConfig, setLoadingPathConfig] = useState(false);

  // Styles following the design plan
  const contractsTheme = {
    primary: "#000000", // Changed from blue to black
    secondary: "#F0F8FF",
    success: "#155724",
    danger: "#721c24",
    warning: "#856404",
    orange: "#FF8C00", // Orange color
    lightOrange: "#FFE4B5", // Light orange color
  };

  const dropZoneStyle = {
    border: `2px dashed ${isDragOver ? contractsTheme.orange : "#ccc"}`,
    borderRadius: "8px",
    padding: "20px 20px" /* Reduced padding */,
    textAlign: "center",
    backgroundColor: isDragOver ? contractsTheme.lightOrange : "#f8f9fa",
    cursor: "pointer",
    transition: "all 0.3s ease",
    marginBottom: "20px",
  };

  const dropZoneIconStyle = {
    fontSize: "3rem",
    marginBottom: "16px",
    color: contractsTheme.primary,
  };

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
    backgroundColor: contractsTheme.primary,
    color: "#ffffff",
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#6c757d",
    color: "#ffffff",
    marginRight: "10px",
  };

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
    color: contractsTheme.primary,
    marginBottom: "15px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderLeft: `4px solid ${contractsTheme.orange}`,
    paddingLeft: "12px",
  };

  // Initialize Supabase
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function" && isMounted) {
          setSupabaseClient(client);
        }
      } catch (error) {
        console.error(
          "[UpsertFileModal] Error initializing Supabase client:",
          error
        );
      }
    };
    initializeClient();
    return () => {
      isMounted = false;
    };
  }, []);

  // Load active entities when modal opens
  useEffect(() => {
    const loadActiveEntities = async () => {
      if (activeEntitiesLoaded) return; // Prevent multiple loads

      try {
        console.log("[UpsertFileModal] Loading active entities...");
        setLoadingStates((prev) => ({ ...prev, activeEntities: true }));
        setErrors((prev) => ({ ...prev, activeEntities: null }));

        // Ensure organization config is initialized first
        if (!organizationConfig.isInitialized) {
          await organizationConfig.initialize();
        }

        const entities = await activeEntitiesService.loadActiveEntities();

        if (entities) {
          console.log("[UpsertFileModal] Active entities loaded:", entities);
          setActiveEntities(entities);

          // Note: We don't sync organizationConfig here because it expects organization names, not UUIDs
          // The organizationConfig and activeEntities serve different purposes and use different data formats
          console.log(
            "[UpsertFileModal] Active entities loaded successfully, skipping organizationConfig sync"
          );
        } else {
          console.log("[UpsertFileModal] No active entities found");
        }

        setActiveEntitiesLoaded(true);
      } catch (error) {
        console.error(
          "[UpsertFileModal] Error loading active entities:",
          error
        );
        setErrors((prev) => ({ ...prev, activeEntities: error.message }));
      } finally {
        setLoadingStates((prev) => ({ ...prev, activeEntities: false }));
      }
    };

    loadActiveEntities();
  }, []); // Run once when modal opens

  // Pre-fill dropdowns when active entities are loaded AND dropdown options are available
  useEffect(() => {
    console.log("[PHASE_SYNC] UpsertFileModal pre-fill check:", {
      activeEntitiesLoaded,
      hasActiveEntities: !!activeEntities,
      activeEntities,
      dropdownOptionsLoaded: {
        organisations: organisationOptions.length,
        projects: projectOptions.length,
        projectPhases: projectPhaseOptions.length,
      },
      currentState: {
        organisation,
        project,
        projectPhase,
      },
      timestamp: new Date().toISOString(),
    });

    if (!activeEntities || !activeEntitiesLoaded) {
      console.log(
        "[PHASE_SYNC] Skipping pre-fill - active entities not ready:",
        {
          activeEntitiesLoaded,
          hasActiveEntities: !!activeEntities,
        }
      );
      return;
    }

    console.log("[PHASE_SYNC] Pre-filling dropdowns with active entities:", {
      activeEntities,
      willAttemptPrefill: {
        organisation: !!(
          activeEntities.organisation_id &&
          !organisation &&
          organisationOptions.length > 0
        ),
        project: !!(
          activeEntities.project_id &&
          !project &&
          projectOptions.length > 0
        ),
        projectPhase: !!(
          activeEntities.project_phase_id &&
          !projectPhase &&
          projectPhaseOptions.length > 0
        ),
      },
    });

    // Pre-fill organisation if available and not already set
    if (
      activeEntities.organisation_id &&
      !organisation &&
      organisationOptions.length > 0
    ) {
      // Verify the organisation exists in the options
      const orgExists = organisationOptions.find(
        (opt) => opt.id === activeEntities.organisation_id
      );
      if (orgExists) {
        console.log("[PHASE_SYNC] Pre-filling organisation:", {
          fromActiveEntities: activeEntities.organisation_id,
          toOrganisation: orgExists.name,
          willSetState: true,
        });
        setOrganisation(activeEntities.organisation_id);
      } else {
        console.warn("[PHASE_SYNC] Active organisation not found in options:", {
          activeOrgId: activeEntities.organisation_id,
          availableOrgIds: organisationOptions.map((o) => o.id),
          availableOrgNames: organisationOptions.map((o) => o.name),
        });
      }
    }

    // Pre-fill project if available and not already set
    if (activeEntities.project_id && !project && projectOptions.length > 0) {
      // Verify the project exists in the options
      const projectExists = projectOptions.find(
        (opt) => opt.id === activeEntities.project_id
      );
      if (projectExists) {
        console.log("[PHASE_SYNC] Pre-filling project:", {
          fromActiveEntities: activeEntities.project_id,
          toProject: projectExists.name,
          willSetState: true,
        });
        setProject(activeEntities.project_id);
      } else {
        console.warn("[PHASE_SYNC] Active project not found in options:", {
          activeProjectId: activeEntities.project_id,
          availableProjectIds: projectOptions.map((p) => p.id),
          availableProjectNames: projectOptions.map((p) => p.name),
        });
      }
    }

    // Pre-fill project phase if available and not already set
    if (
      activeEntities.project_phase_id &&
      !projectPhase &&
      projectPhaseOptions.length > 0
    ) {
      console.log(
        "[PHASE_SYNC] Attempting to pre-fill project phase from active entities:",
        {
          activePhaseId: activeEntities.project_phase_id,
          currentProjectPhase: projectPhase,
          availablePhases: projectPhaseOptions.map((p) => ({
            id: p.id,
            name: p.name,
          })),
          phaseOptionsCount: projectPhaseOptions.length,
        }
      );

      // Verify the project phase exists in the options
      const phaseExists = projectPhaseOptions.find(
        (opt) => opt.id === activeEntities.project_phase_id
      );
      if (phaseExists) {
        console.log("[PHASE_SYNC] Pre-filling project phase - SUCCESS:", {
          phaseId: activeEntities.project_phase_id,
          phaseName: phaseExists.name,
          source: "active_entities",
          willSetProjectPhaseState: true,
          willUpdateGlobalMetadata: true,
        });

        setProjectPhase(activeEntities.project_phase_id);

        // Also update the global metadata to ensure consistency
        setMetadata((prev) => {
          const updatedMetadata = {
            ...prev,
            projectPhase: activeEntities.project_phase_id,
            projectPhaseName: phaseExists.name,
          };
          console.log("[PHASE_SYNC] Updated global metadata with phase:", {
            previousMetadata: prev,
            updatedMetadata,
            phaseUpdate: {
              id: activeEntities.project_phase_id,
              name: phaseExists.name,
            },
          });
          return updatedMetadata;
        });
      } else {
        console.warn(
          "[PHASE_SYNC] Active project phase not found in options - FAILED:",
          {
            activePhaseId: activeEntities.project_phase_id,
            availablePhaseIds: projectPhaseOptions.map((p) => p.id),
            availablePhaseNames: projectPhaseOptions.map((p) => p.name),
            phaseOptionsCount: projectPhaseOptions.length,
            possibleIssues: [
              "Phase ID mismatch",
              "Phase not loaded yet",
              "Phase inactive or deleted",
              "Data type mismatch",
            ],
          }
        );
      }
    } else {
      console.log("[PHASE_SYNC] Project phase pre-fill conditions not met:", {
        hasActivePhaseId: !!activeEntities.project_phase_id,
        currentProjectPhaseEmpty: !projectPhase,
        hasPhaseOptions: projectPhaseOptions.length > 0,
        activePhaseId: activeEntities.project_phase_id,
        currentProjectPhase: projectPhase,
        phaseOptionsCount: projectPhaseOptions.length,
      });
    }
  }, [
    activeEntities,
    activeEntitiesLoaded,
    organisationOptions,
    projectOptions,
    projectPhaseOptions,
    organisation,
    project,
    projectPhase,
  ]);

  // Enhanced dropdown options fetching with better error handling
  useEffect(() => {
    if (!supabaseClient) return;

    const fetchDropdownOptions = async () => {
      try {
        console.log("[UpsertFileModal] Fetching dropdown options...");

        // Set loading states
        setLoadingStates((prev) => ({
          ...prev,
          organisations: true,
          projects: true,
          projectPhases: true,
          documentTypes: false,
        }));

        // Clear previous errors
        setErrors((prev) => ({
          ...prev,
          organisations: null,
          projects: null,
          projectPhases: null,
          documentTypes: null,
        }));

        const [organisationsRes, projectsRes, projectStagesRes] =
          await Promise.allSettled([
            supabaseClient.from("organisations").select("id, name"),
            supabaseClient.from("projects").select("id, name"),
            supabaseClient
              .from("project_phases")
              .select("id, name")
              .eq("is_active", true),
          ]);

        // Convert Promise.allSettled results to the expected format
        const organisationsResult =
          organisationsRes.status === "fulfilled"
            ? organisationsRes.value
            : { error: organisationsRes.reason };
        const projectsResult =
          projectsRes.status === "fulfilled"
            ? projectsRes.value
            : { error: projectsRes.reason };
        const projectStagesResult =
          projectStagesRes.status === "fulfilled"
            ? projectStagesRes.value
            : { error: projectStagesRes.reason };

        console.log("[UpsertFileModal] API Responses:", {
          organisations: organisationsRes,
          projects: projectsRes,
          projectStages: projectStagesRes,
        });

        // Handle organisations
        if (organisationsResult.error) {
          console.error(
            "[UpsertFileModal] Organisations error:",
            organisationsResult.error
          );
          setErrors((prev) => ({
            ...prev,
            organisations:
              organisationsResult.error.message ||
              organisationsResult.error.toString(),
          }));
        } else if (organisationsResult.data) {
          const mappedOrgs = organisationsResult.data.map((item) => ({
            id: item.id,
            name: item.name,
          }));
          console.log("[UpsertFileModal] Mapped organisations:", mappedOrgs);
          setOrganisationOptions(mappedOrgs);
        }

        // Handle projects
        if (projectsResult.error) {
          console.error(
            "[UpsertFileModal] Projects error:",
            projectsResult.error
          );
          setErrors((prev) => ({
            ...prev,
            projects:
              projectsResult.error.message || projectsResult.error.toString(),
          }));
        } else if (projectsResult.data) {
          const mappedProjects = projectsResult.data.map((item) => ({
            id: item.id,
            name: item.name,
          }));
          console.log("[UpsertFileModal] Mapped projects:", mappedProjects);
          setProjectOptions(mappedProjects);
        }

        // Handle project stages
        if (projectStagesResult.error) {
          console.error(
            "[UpsertFileModal] Project stages error:",
            projectStagesResult.error
          );
          setErrors((prev) => ({
            ...prev,
            projectPhases:
              projectStagesResult.error.message ||
              projectStagesResult.error.toString(),
          }));
        } else if (projectStagesResult.data) {
          const mappedStages = projectStagesResult.data.map((item) => ({
            id: item.id,
            name: item.name,
          }));
          console.log("[UpsertFileModal] Project phases loaded:", mappedStages);
          console.log("[UpsertFileModal] Mapped project stages:", mappedStages);
          setProjectPhaseOptions(mappedStages);
        }
      } catch (error) {
        console.error(
          "[UpsertFileModal] Error fetching dropdown options:",
          error
        );
        setErrors((prev) => ({
          ...prev,
          organisations: "Failed to load organisations",
          projects: "Failed to load projects",
          projectPhases: "Failed to load project phases",
          documentTypes: null,
        }));
      } finally {
        setLoadingStates((prev) => ({
          ...prev,
          organisations: false,
          projects: false,
          projectPhases: false,
          documentTypes: false,
        }));
      }
    };

    fetchDropdownOptions();
  }, [supabaseClient]);

  // Check for PDF files when selectedFiles changes
  useEffect(() => {
    const pdfCount = selectedFiles.filter(
      (file) => file.type === "application/pdf"
    ).length;
    setHasPDFFiles(pdfCount > 0);
  }, [selectedFiles]);

  // Show/hide document number section based on document type selection
  useEffect(() => {
    if (documentType && documentType !== "") {
      setShowDocumentNumberSection(true);
    } else {
      setShowDocumentNumberSection(false);
    }
  }, [documentType]);

  // Document numbering handlers
  const handleGenerateDocumentNumber = async () => {
    if (!organisation || !project || !documentType || documentType === "") {
      alert("Please select Organisation, Project, and Document Type first");
      return;
    }

    setIsGeneratingNumber(true);
    try {
      const result = await documentNumberingService.generateDocumentNumber({
        disciplineCode: "00435",
        documentType: documentType,
        organizationId: organisation,
        companyId: organisation, // Use organisation ID for compatibility
        context: {
          project_id: project,
        },
      });
      const docNumber = result.document_number || result;
      setGeneratedDocumentNumber(docNumber);
      // Update metadata with the generated document number
      setMetadata((prev) => ({ ...prev, documentNumber: docNumber }));
    } catch (error) {
      console.error("Error generating document number:", error);
      alert("Failed to generate document number. Please try again.");
    } finally {
      setIsGeneratingNumber(false);
    }
  };

  const handleUseGeneratedNumber = () => {
    setMetadata((prev) => ({
      ...prev,
      documentNumber: generatedDocumentNumber,
    }));
  };

  // File validation and analysis
  const validateFile = async (file) => {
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

  const analyzeFile = async (file) => {
    // Simulate file analysis - in real implementation, this would call an API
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

  // File handling
  const handleFileSelection = async (files) => {
    const fileArray = Array.from(files);
    const newFiles = [];
    const newValidation = {};
    const newAnalysis = {};

    for (const file of fileArray) {
      const fileId = `${file.name}-${Date.now()}-${Math.random()}`;
      const validationResult = await validateFile(file);
      const analysisResult = await analyzeFile(file);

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

    setSelectedFiles((prev) => [...prev, ...newFiles]);
    setValidation((prev) => ({ ...prev, ...newValidation }));
    setFileAnalysis((prev) => ({ ...prev, ...newAnalysis }));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    handleFileSelection(files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleFileInputChange = (e) => {
    handleFileSelection(e.target.files);
  };

  const removeFile = (fileId) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== fileId));
    setValidation((prev) => {
      const newValidation = { ...prev };
      delete newValidation[fileId];
      return newValidation;
    });
    setFileAnalysis((prev) => {
      const newAnalysis = { ...prev };
      delete newAnalysis[fileId];
      return newAnalysis;
    });
    setDocumentMetadata((prev) => {
      const newMetadata = { ...prev };
      delete newMetadata[fileId];
      return newMetadata;
    });
  };

  // Handle per-document metadata changes
  const handleDocumentMetadataChange = (fileId, metadata) => {
    console.log("[LLM_DEBUG] Metadata changed for file:", fileId, {
      newMetadata: metadata,
      previousMetadata: documentMetadata[fileId],
    });

    setDocumentMetadata((prev) => ({
      ...prev,
      [fileId]: metadata,
    }));
  };

  // Processing handlers
  const handleRetry = (fileId) => {
    setProcessingFiles((prev) =>
      prev.map((f) =>
        f.id === fileId ? { ...f, status: "queued", progress: 0 } : f
      )
    );
  };

  const handleCancel = (fileId) => {
    setProcessingFiles((prev) =>
      prev.map((f) => (f.id === file.id ? { ...f, status: "paused" } : f))
    );
  };

  const handleRemoveFromQueue = (fileId) => {
    setProcessingFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  // Enhanced submit handler with OCR support
  const handleSubmit = useCallback(async () => {
    if (selectedFiles.length === 0) {
      alert("Please select at least one file to upload.");
      return;
    }

    if (!organisation || !project) {
      alert("Please select organisation and project.");
      return;
    }

    // Validate each document individually
    const validationErrors = [];
    for (const file of selectedFiles) {
      const fileMetadata = documentMetadata[file.id] || {};

      if (!fileMetadata.title) {
        validationErrors.push(`${file.name}: Document title is required`);
      }
      if (!fileMetadata.documentType) {
        validationErrors.push(`${file.name}: Document type is required`);
      }
      if (validation[file.id]?.status !== "valid") {
        validationErrors.push(`${file.name}: File validation failed`);
      }
    }

    if (validationErrors.length > 0) {
      alert(`Validation failed:\n${validationErrors.join("\n")}`);
      return;
    }

    // Filter files based on their individual validation status
    const validFiles = selectedFiles.filter(
      (f) => validation[f.id]?.status === "valid" && documentMetadata[f.id]
    );

    if (validFiles.length === 0) {
      alert("No valid files to process.");
      return;
    }

    // Initialize processing queue
    const processingQueue = validFiles.map((f) => ({
      ...f,
      status: "queued",
      progress: 0,
    }));
    setProcessingFiles(processingQueue);

    // Process files sequentially with individual metadata and OCR support
    for (let i = 0; i < processingQueue.length; i++) {
      const file = processingQueue[i];
      const fileMetadata = documentMetadata[file.id] || {};

      try {
        // Step 1: Upload file to bucket (always)
        setProcessingFiles((prev) =>
          prev.map((f) =>
            f.id === file.id ? { ...f, status: "uploading", progress: 0 } : f
          )
        );

        // Simulate progress updates for bucket upload
        for (let progress = 0; progress <= 50; progress += 10) {
          await new Promise((resolve) => setTimeout(resolve, 100));
          setProcessingFiles((prev) =>
            prev.map((f) => (f.id === file.id ? { ...f, progress } : f))
          );
        }

        // Generate trace ID for LangSmith
        const traceId = uuidv4();
        const uploadSessionId = uuidv4();

        // Get organization ID for proper filtering
        let organizationId = null;
        try {
          if (!organizationConfig.isInitialized) {
            await organizationConfig.initialize();
          }
          const activeOrg = organizationConfig.getActiveOrganization();
          if (activeOrg && activeOrg.length > 0) {
            organizationId = activeOrg[0].organization_id;
          }

          // Fallback to the selected organisation from the modal if organizationConfig fails
          if (!organizationId && organisation) {
            organizationId = organisation;
            console.log(
              "[UpsertFileModal] Using modal organisation as fallback:",
              organizationId
            );
          }
        } catch (error) {
          console.warn(
            "[UpsertFileModal] Could not get organization ID from config:",
            error.message
          );

          // Fallback to the selected organisation from the modal
          if (organisation) {
            organizationId = organisation;
            console.log(
              "[UpsertFileModal] Using modal organisation as fallback after error:",
              organizationId
            );
          }
        }

        if (!organizationId) {
          throw new Error(
            "No organization selected. Please select an organization before uploading. Current state: " +
              JSON.stringify({
                organisation,
                organizationConfigActive:
                  organizationConfig.getActiveOrganization(),
                organizationConfigInitialized: organizationConfig.isInitialized,
              })
          );
        }

        console.log("[UpsertFileModal] Using organization ID:", organizationId);

        // Use per-document metadata
        const fileTitle = fileMetadata.title || file.name;
        const fileOrganization = fileMetadata.organization || organisation;
        const fileProject = fileMetadata.project || project;

        // Get BOTH company name AND organization name for path construction
        let companyName = "unknown-company";
        let organizationName = "unknown-organization";
        let projectName = "unknown-project";

        // Get organization name from the selected organization
        const orgOption = organisationOptions.find(
          (org) => org.id === fileOrganization
        );
        if (orgOption) {
          organizationName = orgOption.name;
        }

        try {
          // Fetch company name from companies table
          const { data: companyData, error: companyError } =
            await supabaseClient
              .from("companies")
              .select("name")
              .eq("id", fileOrganization)
              .single();

          if (!companyError && companyData) {
            companyName = companyData.name;
          } else {
            console.warn(
              "Company not found, using organization as fallback for company name"
            );
            // Fallback to organization name if company not found
            if (organizationName !== "unknown-organization") {
              companyName = organizationName;
            }
          }
        } catch (error) {
          console.error("Error fetching company name:", error);
          // Fallback to organization name
          if (organizationName !== "unknown-organization") {
            companyName = organizationName;
          }
        }

        // Get project name
        const projectOption = projectOptions.find(
          (proj) => proj.id === fileProject
        );
        if (projectOption) {
          projectName = projectOption.name;
        }

        // Fetch the discipline name for this organization (without 5-digit prefix)
        let disciplineName = "contracts"; // Default fallback based on current page
        try {
          const { data: disciplineData, error: disciplineError } =
            await supabaseClient
              .from("disciplines")
              .select("name")
              .eq("organization_id", fileOrganization)
              .single();

          if (!disciplineError && disciplineData) {
            // Remove 5-digit prefix if present (e.g., "00435-contracts" -> "contracts")
            disciplineName = disciplineData.name
              .replace(/^\d{5}-?/, "")
              .toLowerCase();
          } else {
            // Fallback to pages table if not found in disciplines
            const { data: pageData, error: pageError } = await supabaseClient
              .from("pages")
              .select("discipline_name")
              .eq("organization_id", fileOrganization)
              .single();

            if (!pageError && pageData && pageData.discipline_name) {
              // Remove 5-digit prefix if present
              disciplineName = pageData.discipline_name
                .replace(/^\d{5}-?/, "")
                .toLowerCase();
            }
          }
        } catch (error) {
          console.error("Error fetching discipline name:", error);
        }

        // Get project phase name (clean, without prefixes)
        let phaseName = "general";
        if (fileMetadata.projectPhase) {
          const phaseOption = projectPhaseOptions.find(
            (p) => p.id === fileMetadata.projectPhase
          );
          if (phaseOption) {
            phaseName = phaseOption.name.toLowerCase();
          }
        }

        // Get document type (clean, without prefixes)
        let docTypeName = "general";
        if (fileMetadata.documentType) {
          docTypeName = fileMetadata.documentType.toLowerCase();
        }

        // Load path configuration from path builder (dynamic, not hardcoded)
        let pathComponents = [];
        let basePath = "documents"; // Fallback

        try {
          // Try to load the current path configuration
          const pathConfigs = await listPathConfigurations();
          let activeConfig = null;

          if (pathConfigs && pathConfigs.length > 0) {
            // Use the first/default configuration
            activeConfig = pathConfigs[0];
          }

          if (activeConfig && activeConfig.components) {
            // Map the configured components to actual values
            pathComponents = activeConfig.components.map((component) => {
              const mappedComponent = { ...component };

              // Map component types to actual values
              switch (component.type) {
                case "company-name":
                  mappedComponent.type = "folder";
                  mappedComponent.config = {
                    name: companyName.replace(/[^a-zA-Z0-9-_]/g, ""),
                  };
                  break;
                case "organization-name":
                  mappedComponent.type = "folder";
                  mappedComponent.config = {
                    name: organizationName.replace(/[^a-zA-Z0-9-_]/g, ""),
                  };
                  break;
                case "project-name":
                  mappedComponent.type = "folder";
                  mappedComponent.config = {
                    name: projectName.replace(/[^a-zA-Z0-9-_]/g, ""),
                  };
                  break;
                case "project-stage":
                  mappedComponent.type = "folder";
                  mappedComponent.config = {
                    name: phaseName.replace(/[^a-zA-Z0-9-_]/g, ""),
                  };
                  break;
                case "discipline-name":
                  mappedComponent.type = "folder";
                  mappedComponent.config = {
                    name: disciplineName.replace(/[^a-zA-Z0-9-_]/g, ""),
                  };
                  break;
                case "document-type":
                  mappedComponent.type = "folder";
                  mappedComponent.config = {
                    name: docTypeName.replace(/[^a-zA-Z0-9-_]/g, ""),
                  };
                  break;
                case "separator":
                  // Keep separator as-is
                  break;
                default:
                  // For other component types, keep the original config
                  break;
              }

              return mappedComponent;
            });

            // Generate the base path using the configured components
            basePath = generatePath(pathComponents);

            console.log("[PATH_GENERATION] Using dynamic path configuration:", {
              configName: activeConfig.name,
              originalComponents: activeConfig.components,
              mappedComponents: pathComponents,
              generatedPath: basePath,
            });
          } else {
            console.warn(
              "[PATH_GENERATION] No path configuration found, using fallback"
            );
            // Fallback to a simple structure if no configuration is available
            pathComponents = [
              { type: "folder", config: { name: "documents" } },
              { type: "separator" },
              {
                type: "folder",
                config: { name: companyName.replace(/[^a-zA-Z0-9-_]/g, "") },
              },
              { type: "separator" },
              {
                type: "folder",
                config: {
                  name: organizationName.replace(/[^a-zA-Z0-9-_]/g, ""),
                },
              },
              { type: "separator" },
              {
                type: "folder",
                config: { name: projectName.replace(/[^a-zA-Z0-9-_]/g, "") },
              },
              { type: "separator" },
              {
                type: "folder",
                config: { name: disciplineName.replace(/[^a-zA-Z0-9-_]/g, "") },
              },
            ];
            basePath = generatePath(pathComponents);
          }
        } catch (error) {
          console.error(
            "[PATH_GENERATION] Error loading path configuration:",
            error
          );
          // Fallback to basic structure
          pathComponents = [
            { type: "folder", config: { name: "documents" } },
            { type: "separator" },
            {
              type: "folder",
              config: { name: companyName.replace(/[^a-zA-Z0-9-_]/g, "") },
            },
            { type: "separator" },
            {
              type: "folder",
              config: { name: projectName.replace(/[^a-zA-Z0-9-_]/g, "") },
            },
          ];
          basePath = generatePath(pathComponents);
        }

        // Create filename with document number if available (no timestamp prefix)
        const sanitizedFilename = file.file.name.replace(
          /[^a-zA-Z0-9-_.]/g,
          ""
        );
        const documentNumber = fileMetadata.documentNumber;

        let finalFilename;
        if (documentNumber) {
          // Include document number in filename: [DOC_NUMBER]_[ORIGINAL_NAME]
          finalFilename = `${documentNumber}_${sanitizedFilename}`;
        } else {
          // Use original filename without timestamp prefix
          finalFilename = sanitizedFilename;
        }

        const fullStoragePath = `${basePath}/${finalFilename}`;

        console.log("=== PER-DOCUMENT PATH GENERATION DEBUG ===");
        console.log("File:", file.name);
        console.log("File Metadata:", fileMetadata);
        console.log("Company:", companyName);
        console.log("Project:", projectName);
        console.log("Discipline:", disciplineName);
        console.log("Phase:", phaseName);
        console.log("Document Type:", docTypeName);
        console.log("Document Number:", documentNumber);
        console.log("Generated path components:", pathComponents);
        console.log("Base path:", basePath);
        console.log("Final storage path:", fullStoragePath);

        // Enhanced processing options with OCR support
        const enhancedProcessingOptions = {
          ...processingOptions,
          ocrEnabled: ocrEnabled && file.file.type === "application/pdf",
          extractText: true,
          extractMetadata: true,
        };

        // Prepare unified metadata schema for LangChain processing
        const unifiedMetadata = {
          // Base metadata
          id: uuidv4(),
          source: "ui",
          timestamp: new Date().toISOString(),
          content_type: file.file.type,
          original_filename: file.file.name,
          size_bytes: file.file.size,

          // Storage path information
          storage_path: fullStoragePath,
          path_components: pathComponents,

          // Processing context with OCR support
          processing_options: enhancedProcessingOptions,

          // LangChain integration
          langchain: {
            loader_type:
              file.file.type === "application/pdf"
                ? "PyPDFLoader"
                : file.file.type?.includes("docx")
                  ? "Docx2txtLoader"
                  : file.file.type === "text/csv"
                    ? "CSVLoader"
                    : file.file.type === "text/plain"
                      ? "TextLoader"
                      : file.file.type === "application/json"
                        ? "JSONLoader"
                        : file.file.type === "text/html"
                          ? "UnstructuredHTMLLoader"
                          : "UnstructuredFileLoader",
            chunking_strategy: "recursive_character_text_splitter",
            embedding_model: "text-embedding-3-small",
            ocr_enabled: enhancedProcessingOptions.ocrEnabled,
          },

          // System tracking
          trace_id: traceId,
          status: "pending",

          // UI-specific metadata (per-document)
          ui: {
            upload_session_id: uploadSessionId,
            user_id: "current_user", // TODO: Get from auth context
            department: "Contracts",
            discipline_code: "00435",
            title: fileTitle,
            documentType: fileMetadata.documentType,
            projectPhase: fileMetadata.projectPhase,
            description: fileMetadata.description,
            documentNumber: documentNumber,
            organization_name: companyName,
            project_name: projectName,
            ocr_enabled: enhancedProcessingOptions.ocrEnabled,
            ...fileMetadata, // Include all per-document metadata
          },
        };

        // Add media-specific metadata for video/audio files
        if (
          file.file.type.startsWith("video/") ||
          file.file.type.startsWith("audio/")
        ) {
          unifiedMetadata.media = {
            duration_seconds: null, // Will be populated during processing
            frame_rate: file.file.type.startsWith("video/") ? null : undefined,
            audio_transcribed: processingOptions.transcribe_audio || false,
            keyframes_extracted: processingOptions.extract_frames || false,
            transcription_confidence: null,
          };
        }

        const uploadFormData = new FormData();
        uploadFormData.append("file", file.file);
        uploadFormData.append("companyId", fileOrganization);
        uploadFormData.append("organizationId", organizationId);
        uploadFormData.append("projectId", fileProject);
        uploadFormData.append(
          "projectName",
          projectOptions.find((p) => p.id === fileProject)?.name ||
            "Unknown Project"
        );
        uploadFormData.append("discipline", "00435");
        uploadFormData.append("department", "Contracts");
        uploadFormData.append("metadata", JSON.stringify(unifiedMetadata));

        if (showUserAccess && selectedUsers.length > 0) {
          uploadFormData.append(
            "userAccess",
            JSON.stringify({
              selectedUsers,
              accessLevel: "read",
              grantedBy: "current_user",
            })
          );
        }

        console.log("=== PER-DOCUMENT LANGCHAIN UPLOAD DEBUG ===");
        console.log("File:", file.name);
        console.log("Using unified processing endpoint: /api/process");
        console.log(
          "LangChain loader type:",
          unifiedMetadata.langchain.loader_type
        );
        console.log("Processing options:", enhancedProcessingOptions);
        console.log("OCR enabled:", enhancedProcessingOptions.ocrEnabled);
        console.log("Trace ID:", traceId);
        console.log("Per-document metadata:", fileMetadata);

        console.log(
          "[LLM_DEBUG] Starting document processing for file:",
          file.name
        );
        console.log(
          "[LLM_DEBUG] Processing options:",
          enhancedProcessingOptions
        );
        console.log("[LLM_DEBUG] Unified metadata:", unifiedMetadata);

        const uploadResponse = await fetch("/api/process", {
          method: "POST",
          body: uploadFormData,
        });

        console.log("[LLM_DEBUG] Received response from /api/process:", {
          status: uploadResponse.status,
          statusText: uploadResponse.statusText,
        });

        if (!uploadResponse.ok) {
          const errorText = await uploadResponse.text();
          let errorMessage = `File upload failed for ${file.name}: ${uploadResponse.status} ${uploadResponse.statusText}`;

          // Add more specific error message for organization-related errors
          if (
            errorText.includes("violates foreign key constraint") &&
            errorText.includes("store_id")
          ) {
            errorMessage +=
              "\n\nError: The selected organization is not properly configured for document storage.";
            errorMessage +=
              "\nPlease contact your administrator or try a different organization.";
          } else {
            errorMessage += ` - ${errorText}`;
          }

          throw new Error(errorMessage);
        }
        console.log(`File ${file.name} uploaded to bucket successfully.`);

        // Get the full processing result including LLM-generated metadata
        const result = await uploadResponse.json();
        console.log("[LLM_DEBUG] Full processing result:", result);

        // Update metadata with LLM-generated title/description if available
        if (result.metadata?.ai_generated) {
          console.log(
            "[LLM_DEBUG] Updating metadata with AI-generated content:",
            {
              title: result.metadata.title,
              description: result.metadata.description,
            }
          );

          setDocumentMetadata((prev) => ({
            ...prev,
            [file.id]: {
              ...prev[file.id],
              title: result.metadata.title || prev[file.id]?.title || file.name,
              description:
                result.metadata.description || prev[file.id]?.description || "",
            },
          }));
        }

        // Mark as completed after bucket upload
        setProcessingFiles((prev) =>
          prev.map((f) =>
            f.id === file.id ? { ...f, status: "completed", progress: 100 } : f
          )
        );
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        setProcessingFiles((prev) =>
          prev.map((f) =>
            f.id === file.id
              ? { ...f, status: "failed", error: error.message }
              : f
          )
        );
      }
    }

    // Show completion message
    const completedCount = processingQueue.filter(
      (f) => f.status === "completed"
    ).length;
    alert(
      `Processing complete! ${completedCount}/${processingQueue.length} files uploaded successfully.`
    );
  }, [
    selectedFiles,
    validation,
    organisation,
    project,
    documentMetadata,
    processingOptions,
    fileAnalysis,
    showUserAccess,
    selectedUsers,
    organisationOptions,
    projectOptions,
    ocrEnabled,
  ]);

  return (
    <Modal>
      <h2
        style={{
          color: contractsTheme.primary,
          marginBottom: "20px",
          fontSize: "1.5rem",
        }}
      >
        📄 Upload Local Files - Contracts
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        {/* OCR Toggle Section */}
        <OCRToggleSection
          hasPDFFiles={hasPDFFiles}
          ocrEnabled={ocrEnabled}
          onOCRToggle={setOCREnabled}
          contractsTheme={contractsTheme}
        />

        {/* Debug Panel (Development Only) */}
        {process.env.NODE_ENV !== "production" && (
          <DropdownDebugPanel
            organisationOptions={organisationOptions}
            projectOptions={projectOptions}
            projectPhaseOptions={projectPhaseOptions}
            documentTypes={documentTypes}
            loadingStates={loadingStates}
            errors={errors}
            contractsTheme={contractsTheme}
            activeEntities={activeEntities}
          />
        )}

        {/* File Selection and Preview */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>📁 File Selection & Preview</div>

          {/* Drag and Drop Zone */}
          <div
            style={dropZoneStyle}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => document.getElementById("fileInput").click()}
          >
            <div style={dropZoneIconStyle}>📁</div>
            <p
              style={{
                margin: "0 0 10px 0",
                fontSize: "1rem",
                fontWeight: "bold",
              }}
            >
              {isDragOver
                ? "Drop files here"
                : "Drag & drop files or click to browse"}
            </p>
            <p style={{ margin: "0", fontSize: "0.8rem", color: "#6c757d" }}>
              Supported: PDF, DOCX, TXT, CSV, JSON, XLSX, PPTX, Images (Max
              50MB)
            </p>
          </div>

          <input
            id="fileInput"
            type="file"
            multiple
            style={{ display: "none" }}
            onChange={handleFileInputChange}
            accept=".pdf,.doc,.docx,.txt,.csv,.json,.xlsx,.xls,.pptx,.ppt,.jpg,.jpeg,.png,.gif,.bmp,.tiff"
          />

          {selectedFiles.length > 0 && (
            <div>
              <div style={sectionHeaderStyle}>
                🤖 AI-Enhanced Document Processing ({selectedFiles.length}{" "}
                files)
              </div>
              {selectedFiles.map((file) => (
                <DocumentProcessingCard
                  key={file.id}
                  file={file}
                  validation={validation[file.id]}
                  onMetadataChange={(fileId, metadata) => {
                    // Update per-document metadata
                    handleDocumentMetadataChange(fileId, metadata);

                    // Sync global organization and project if they change
                    if (
                      metadata.organization &&
                      metadata.organization !== organisation
                    ) {
                      setOrganisation(metadata.organization);
                    }
                    if (metadata.project && metadata.project !== project) {
                      setProject(metadata.project);
                    }
                    if (
                      metadata.projectPhase &&
                      metadata.projectPhase !== projectPhase
                    ) {
                      setProjectPhase(metadata.projectPhase);
                    }
                  }}
                  onRemove={removeFile}
                  organizationOptions={organisationOptions}
                  projectOptions={projectOptions}
                  projectPhaseOptions={projectPhaseOptions}
                  contractsTheme={contractsTheme}
                  activeEntities={activeEntities}
                  prefilledOrganization={organisation}
                  prefilledProject={project}
                  prefilledProjectPhase={projectPhase}
                />
              ))}
            </div>
          )}
        </div>

        {/* Document Details */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>📝 Document Details</div>

          <div style={{ marginBottom: "15px" }}>
            <p style={{ fontSize: "0.9rem", color: "#6c757d" }}>
              Please provide document details for proper classification and
              retrieval. Metadata is required for all documents.
            </p>
          </div>

          {/* Document Number Generation Section */}
          {showDocumentNumberSection && (
            <DocumentNumberSection
              documentType={documentType}
              company={organisation}
              project={project}
              contractsTheme={contractsTheme}
              primaryButtonStyle={primaryButtonStyle}
              buttonStyle={buttonStyle}
              onDocumentNumberChange={(value) => {
                setMetadata((prev) => ({ ...prev, documentNumber: value }));
              }}
            />
          )}

          {/* Document Storage Path Generation Section */}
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
              📁 Document Storage Path
            </div>

            {/* Generate Path Button */}
            <button
              type="button"
              style={{
                ...primaryButtonStyle,
                marginBottom: "15px",
                opacity: !organisation || !project ? 0.6 : 1,
                cursor: !organisation || !project ? "not-allowed" : "pointer",
              }}
              onClick={async () => {
                if (!organisation || !project) {
                  alert("Please select Organisation and Project first");
                  return;
                }

                try {
                  // Get organization and project names for path construction
                  const orgName =
                    organisationOptions.find((org) => org.id === organisation)
                      ?.name || "unknown-org";
                  const projectName =
                    projectOptions.find((proj) => proj.id === project)?.name ||
                    "unknown-project";

                  // Get actual phase and document type from the modal state
                  // Check if we have files with metadata, use the first file's metadata as example
                  let actualPhase = "[phase]";
                  let actualDocumentType = "[document-type]";

                  if (selectedFiles.length > 0) {
                    const firstFileMetadata =
                      documentMetadata[selectedFiles[0].id];
                    if (firstFileMetadata) {
                      // Get phase name from project phase options
                      if (firstFileMetadata.projectPhase) {
                        const phaseOption = projectPhaseOptions.find(
                          (p) => p.id === firstFileMetadata.projectPhase
                        );
                        actualPhase = phaseOption
                          ? phaseOption.name.replace(/[^a-zA-Z0-9-_]/g, "")
                          : "[phase]";
                      } else if (projectPhase) {
                        // Fallback to global project phase
                        const phaseOption = projectPhaseOptions.find(
                          (p) => p.id === projectPhase
                        );
                        actualPhase = phaseOption
                          ? phaseOption.name.replace(/[^a-zA-Z0-9-_]/g, "")
                          : "[phase]";
                      }

                      // Get document type
                      if (firstFileMetadata.documentType) {
                        actualDocumentType =
                          firstFileMetadata.documentType.replace(
                            /[^a-zA-Z0-9-_]/g,
                            ""
                          );
                      }
                    }
                  }

                  // If no file metadata available, check global metadata
                  if (actualPhase === "[phase]" && projectPhase) {
                    const phaseOption = projectPhaseOptions.find(
                      (p) => p.id === projectPhase
                    );
                    actualPhase = phaseOption
                      ? phaseOption.name.replace(/[^a-zA-Z0-9-_]/g, "")
                      : "[phase]";
                  }

                  if (
                    actualDocumentType === "[document-type]" &&
                    metadata.documentType
                  ) {
                    actualDocumentType = metadata.documentType.replace(
                      /[^a-zA-Z0-9-_]/g,
                      ""
                    );
                  }

                  // Determine discipline fallback based on page context
                  let disciplineFallback = "unknown";

                  // Try to determine discipline from current page context
                  if (triggerPage && triggerPage.includes("contracts")) {
                    disciplineFallback = "contracts";
                  } else if (
                    triggerPage &&
                    triggerPage.includes("information-technology")
                  ) {
                    disciplineFallback = "information-technology";
                  } else if (window.location.pathname.includes("00435")) {
                    disciplineFallback = "contracts";
                  } else if (window.location.pathname.includes("02050")) {
                    disciplineFallback = "information-technology";
                  }

                  let disciplineName = disciplineFallback; // Use context-based fallback

                  try {
                    console.log(
                      "Fetching discipline for organization:",
                      organisation
                    );

                    // Try disciplines table first
                    const { data: disciplineData, error: disciplineError } =
                      await supabaseClient
                        .from("disciplines")
                        .select("name")
                        .eq("organization_id", organisation)
                        .single();

                    console.log("Disciplines query result:", {
                      disciplineData,
                      disciplineError,
                    });

                    if (!disciplineError && disciplineData) {
                      disciplineName = disciplineData.name
                        .toLowerCase()
                        .replace(/[^a-zA-Z0-9-_]/g, "");
                      console.log(
                        "Found discipline in disciplines table:",
                        disciplineName
                      );
                    } else {
                      // Fallback to pages table
                      const { data: pageData, error: pageError } =
                        await supabaseClient
                          .from("pages")
                          .select("discipline_name, page_name")
                          .eq("organization_id", organisation)
                          .like("page_name", "%contracts%")
                          .single();

                      console.log("Pages query result:", {
                        pageData,
                        pageError,
                      });

                      if (!pageError && pageData && pageData.discipline_name) {
                        disciplineName = pageData.discipline_name
                          .toLowerCase()
                          .replace(/[^a-zA-Z0-9-_]/g, "");
                        console.log(
                          "Found discipline in pages table:",
                          disciplineName
                        );
                      } else {
                        console.log(
                          'No discipline found in database, using default "contracts"'
                        );
                      }
                    }
                  } catch (error) {
                    console.error("Error fetching discipline name:", error);
                    console.log("Using default discipline name: contracts");
                  }

                  // Generate path components with actual values
                  const pathComponents = [
                    { type: "folder", config: { name: "documents" } },
                    { type: "separator" },
                    {
                      type: "folder",
                      config: { name: orgName.replace(/[^a-zA-Z0-9-_]/g, "") },
                    },
                    { type: "separator" },
                    {
                      type: "folder",
                      config: {
                        name: projectName.replace(/[^a-zA-Z0-9-_]/g, ""),
                      },
                    },
                    { type: "separator" },
                    {
                      type: "folder",
                      config: {
                        name: disciplineName.replace(/[^a-zA-Z0-9-_]/g, ""),
                      },
                    },
                    { type: "separator" },
                    { type: "folder", config: { name: actualPhase } },
                    { type: "separator" },
                    { type: "folder", config: { name: actualDocumentType } },
                  ];

                  // Generate the path
                  const generatedPath = generatePath(pathComponents);

                  console.log("=== PATH GENERATION DEBUG ===");
                  console.log("Organization:", orgName);
                  console.log("Project:", projectName);
                  console.log("Discipline:", disciplineName);
                  console.log("Phase:", actualPhase);
                  console.log("Document Type:", actualDocumentType);
                  console.log("Generated Path:", generatedPath);

                  // Store the generated path in state
                  setMetadata((prev) => ({
                    ...prev,
                    generatedStoragePath: generatedPath,
                  }));
                } catch (error) {
                  console.error("Error generating storage path:", error);
                  alert("Failed to generate storage path. Please try again.");
                }
              }}
              disabled={!organisation || !project}
            >
              Generate Storage Path
            </button>

            {/* Generated Path Display */}
            {metadata.generatedStoragePath && (
              <div style={{ marginBottom: "15px" }}>
                <div
                  style={{
                    fontSize: "0.9rem",
                    color: "#666",
                    marginBottom: "5px",
                  }}
                >
                  Generated storage path:
                </div>
                <div
                  style={{
                    fontSize: "1rem",
                    fontWeight: "bold",
                    color: contractsTheme.primary,
                    backgroundColor: "#e9ecef",
                    padding: "10px",
                    borderRadius: "4px",
                    fontFamily: "monospace",
                  }}
                >
                  📁 {metadata.generatedStoragePath}
                </div>
              </div>
            )}

            {/* Information about path components */}
            <div
              style={{
                fontSize: "0.8rem",
                color: "#6c757d",
                backgroundColor: "#f8f9fa",
                padding: "10px",
                borderRadius: "4px",
                border: "1px solid #e9ecef",
              }}
            >
              <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
                Path Structure:
              </div>
              <div>
                • <strong>Organization:</strong>{" "}
                {organisation
                  ? organisationOptions.find((o) => o.id === organisation)?.name
                  : "Not selected"}
              </div>
              <div>
                • <strong>Project:</strong>{" "}
                {project
                  ? projectOptions.find((p) => p.id === project)?.name
                  : "Not selected"}
              </div>
              <div>
                • <strong>Discipline:</strong> Fetched from database based on
                organization
              </div>
              <div>
                • <strong>Phase & Document Type:</strong> Will be determined per
                individual file
              </div>
            </div>
          </div>
        </div>

        {/* User Access Control */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>👥 Document Access Control</div>

          <div style={{ marginBottom: "15px" }}>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "10px",
              }}
            >
              <input
                type="checkbox"
                checked={showUserAccess}
                onChange={(e) => setShowUserAccess(e.target.checked)}
              />
              <span style={{ fontWeight: "bold" }}>
                Configure user access permissions
              </span>
            </label>

            {!showUserAccess && (
              <p style={{ fontSize: "0.9rem", color: "#6c757d", margin: "0" }}>
                By default, all users in your department will have access to
                this document. Check the box above to customize access
                permissions.
              </p>
            )}
          </div>

          {showUserAccess && (
            <div
              style={{
                border: "1px solid #e9ecef",
                borderRadius: "8px",
                padding: "15px",
              }}
            >
              <UserAccessSelector
                selectedUsers={selectedUsers}
                onSelectionChange={setSelectedUsers}
                title="Select Users Who Can Access This Document"
                maxHeight={300}
              />

              <div
                style={{
                  marginTop: "15px",
                  padding: "10px",
                  backgroundColor: "#f8f9fa",
                  borderRadius: "4px",
                  fontSize: "0.85rem",
                  color: "#6c757d",
                }}
              >
                <strong>Note:</strong> Users selected here will have read access
                to the uploaded documents. You can modify these permissions
                later from the document management interface.
              </div>
            </div>
          )}
        </div>

        {/* Processing Status */}
        {processingFiles.length > 0 && (
          <ProcessingStatus
            files={processingFiles}
            onRetry={handleRetry}
            onCancel={handleCancel}
            onRemove={handleRemoveFromQueue}
          />
        )}

        {/* Validation Messages */}
        {(() => {
          const missingItems = [];
          if (selectedFiles.length === 0) {
            missingItems.push("Select at least one file");
          } else {
            // Check per-file metadata requirements
            selectedFiles.forEach((file) => {
              const fileMetadata = documentMetadata[file.id] || {};
              if (!fileMetadata.title)
                missingItems.push(`${file.name}: Document title is required`);
              if (!fileMetadata.documentType)
                missingItems.push(`${file.name}: Document type is required`);
            });
          }

          // Only show global requirements if files are selected
          if (selectedFiles.length > 0) {
            if (!organisation) missingItems.push("Select an organisation");
            if (!project) missingItems.push("Select a project");
          }

          const isDisabled = missingItems.length > 0;

          return isDisabled ? (
            <div
              style={{
                marginTop: "20px",
                padding: "15px",
                backgroundColor: "#fff3cd",
                border: "1px solid #ffeaa7",
                borderRadius: "8px",
                marginBottom: "15px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "10px",
                }}
              >
                <span style={{ fontSize: "1.2rem" }}>⚠️</span>
                <strong style={{ color: "#856404" }}>
                  Please complete the following to enable upload:
                </strong>
              </div>
              <ul
                style={{
                  margin: "0",
                  paddingLeft: "20px",
                  color: "#856404",
                }}
              >
                {missingItems.map((item, index) => (
                  <li key={index} style={{ marginBottom: "4px" }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null;
        })()}

        {/* Footer */}
        <div style={{ marginTop: "30px", textAlign: "right" }}>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={closeModal}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={primaryButtonStyle}
            disabled={(() => {
              // Check basic requirements
              if (selectedFiles.length === 0 || !organisation || !project) {
                return true;
              }

              // Check per-file metadata requirements
              for (const file of selectedFiles) {
                const fileMetadata = documentMetadata[file.id] || {};
                if (!fileMetadata.title || !fileMetadata.documentType) {
                  return true;
                }
                if (validation[file.id]?.status !== "valid") {
                  return true;
                }
              }

              return false;
            })()}
          >
            Upload & Process
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UpsertFileModal;
