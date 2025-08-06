import React, { useState, useEffect, useCallback, lazy, Suspense, useContext } from "react";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import sectorConfig from "@common/js/config/00200-sector-config.js";
import organizationConfig from "@common/js/config/00200-organization-config.js";
import { ModalProvider as AppModalProvider } from "@components/modal/context/00170-ModalProvider.js";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { NavigateContext } from "@components/Layout";
import { signOut } from "@common/js/auth/00100-auth-core.js";
import {
  Button,
  Alert,
  Card,
  Row,
  Col,
  Badge,
  Collapse,
  Form,
  Modal,
} from "react-bootstrap";

// Import the new GenerateSectorCodeModal
const GenerateSectorCodeModal = lazy(
  () =>
    import("@components/modal/specific-modals/02050-GenerateSectorCodeModal.js")
);
const TextToAccordionModal = lazy(
  () =>
    import("@components/modal/specific-modals/02050-TextToAccordionModal.js")
); // New modal for text-to-accordion
import AddPagesToSectorModal from "@components/modal/specific-modals/02050-AddPagesToSectorModal.js";
const DuplicatePagesModal = lazy(
  () => import("@components/modal/specific-modals/02050-DuplicatePagesModal.js")
); // New modal for duplicating pages
const MultiSectorSelectModal = lazy(
  () =>
    import("@components/modal/specific-modals/02050-MultiSectorSelectModal.js")
); // New modal for multi-sector selection
const AddOrganizationToSectorModal = lazy(
  () =>
    import(
      "@components/modal/specific-modals/02050-AddOrganizationToSectorModal.js"
    )
); // New modal for adding organizations
import DeletePageModal from "@components/modal/specific-modals/02050-DeletePageModal.js"; // Directly import for debugging

const SectorManagementPage = () => {
  const navigate = useContext(NavigateContext);

  // Logout handler using the global function (like Construction page)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      // Fallback to the original signOut method
      try {
        signOut();
      } catch (error) {
        console.error("Logout failed:", error);
      }
    }
  };

  // State for the Generate Sector Code Modal
  const [showGenerateSectorModal, setShowGenerateSectorModal] = useState(false);
  const [generateSectorModalError, setGenerateSectorModalError] = useState("");
  const [generateSectorModalLoading, setGenerateSectorModalLoading] =
    useState(false);
  const [generateSectorModalInitialData, setGenerateSectorModalInitialData] =
    useState({});

  // State for Text-to-Accordion Modal
  const [showTextToAccordionModal, setShowTextToAccordionModal] =
    useState(false);
  const [textToAccordionModalError, setTextToAccordionModalError] =
    useState("");
  const [textToAccordionModalLoading, setTextToAccordionModalLoading] =
    useState(false);
  const [textToAccordionModalResult, setTextToAccordionModalResult] =
    useState("");

  // State for Add Pages to Sector Modal
  const [showAddPagesToSectorModal, setShowAddPagesToSectorModal] =
    useState(false);
  const [addPagesToSectorModalError, setAddPagesToSectorModalError] =
    useState("");
  const [addPagesToSectorModalLoading, setAddPagesToSectorModalLoading] =
    useState(false);

  // State for Duplicate Pages Modal
  const [showDuplicatePagesModal, setShowDuplicatePagesModal] = useState(false);
  const [duplicatePagesModalError, setDuplicatePagesModalError] = useState("");
  const [duplicatePagesModalLoading, setDuplicatePagesModalLoading] =
    useState(false);

  // State for Add Organization to Sector Modal
  const [showAddOrganizationModal, setShowAddOrganizationModal] = useState(false);
  const [addOrganizationModalError, setAddOrganizationModalError] = useState("");
  const [addOrganizationModalLoading, setAddOrganizationModalLoading] = useState(false);

  // State for Delete Page Modal
  const [showDeletePageModal, setShowDeletePageModal] = useState(false);
  const [deletePageModalError, setDeletePageModalError] = useState("");
  const [deletePageModalLoading, setDeletePageModalLoading] = useState(false);

  // General page state
  const [sectors, setSectors] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [selectedSectorId, setSelectedSectorId] = useState(""); // For the "Select Existing Sector" dropdown
  const [activeSectors, setActiveSectors] = useState([]); // Changed to activeSectors (plural)
  const [activeOrganization, setActiveOrganization] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [openAllSectors, setOpenAllSectors] = useState(false); // State for collapsible "All Sectors Overview"
  const [showMultiSectorSelectModal, setShowMultiSectorSelectModal] =
    useState(false); // State for Multi-Sector Select Modal
  const [showChangeOrganizationModal, setShowChangeOrganizationModal] =
    useState(false); // State for Change Organization Modal

  // Function to handle opening the Generate Sector Code Modal
  const handleOpenGenerateSectorModal = () => {
    setGenerateSectorModalInitialData({}); // Clear any previous data
    setGenerateSectorModalError("");
    setShowGenerateSectorModal(true);
  };

  // Function to handle closing the Generate Sector Code Modal
  const handleCloseGenerateSectorModal = () => {
    setShowGenerateSectorModal(false);
    setGenerateSectorModalError("");
  };

  // Function to handle the actual generation from the modal
  const handleGenerateSectorCode = async ({
    selectedSectorId,
    sectorName,
    rangeStart,
    rangeEnd,
    initialAccordionStructure,
    pageDescriptions,
  }) => {
    setGenerateSectorModalLoading(true);
    setGenerateSectorModalError("");
    try {
      const payload = {
        selectedSectorId: selectedSectorId || null, // Pass null if creating new
        sectorName: selectedSectorId ? undefined : sectorName, // Only for new sector
        rangeStart: selectedSectorId ? undefined : parseInt(rangeStart, 10), // Only for new sector
        rangeEnd: selectedSectorId ? undefined : parseInt(rangeEnd, 10), // Only for new sector
        initialAccordionStructure,
        pageDescriptions: pageDescriptions
          .split(",")
          .map((desc) => desc.trim())
          .filter((desc) => desc !== ""),
      };

      const response = await fetch("/api/generate-sector-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message + "\n\nInstructions:\n" + data.instructions); // Use alert for instructions
        handleCloseGenerateSectorModal(); // Close modal on success
        // After generating, re-fetch sectors to update the list
        await sectorConfig.initialize(); // Re-initialize sectorConfig to get latest data
        setSectors(sectorConfig.getAllSectors());
        if (sectorConfig.getAllSectors().length > 0) {
          setSelectedSectorId(sectorConfig.getAllSectors()[0].sector_id);
        }
      } else {
        setGenerateSectorModalError(
          data.error || "Failed to generate sector code."
        );
      }
    } catch (err) {
      console.error("Error generating sector code:", err);
      setGenerateSectorModalError(
        "An unexpected error occurred while generating sector code."
      );
    } finally {
      setGenerateSectorModalLoading(false);
    }
  };

  // Functions for Text-to-Accordion Modal
  const handleOpenTextToAccordionModal = () => {
    setTextToAccordionModalError("");
    setTextToAccordionModalResult("");
    setShowTextToAccordionModal(true);
  };

  const handleCloseTextToAccordionModal = () => {
    setShowTextToAccordionModal(false);
    setTextToAccordionModalError("");
    setTextToAccordionModalResult("");
  };

  const handleGenerateAccordionConfig = async ({
    inputText,
    targetSectorId,
  }) => {
    setTextToAccordionModalLoading(true);
    setTextToAccordionModalError("");
    setTextToAccordionModalResult("");
    try {
      if (!targetSectorId) {
        setTextToAccordionModalError(
          "Please select a sector before generating accordion config."
        );
        setTextToAccordionModalLoading(false);
        return;
      }

      const response = await fetch("/api/generate-accordion-config-from-text", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputText: inputText,
          sectorId: targetSectorId,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setTextToAccordionModalResult(
          JSON.stringify(data.config, null, 2) +
            "\n\nInstructions:\n" +
            data.instructions
        );
      } else {
        setTextToAccordionModalError(
          data.error || "Failed to generate accordion configuration."
        );
      }
    } catch (err) {
      console.error("Error generating accordion config:", err);
      setTextToAccordionModalError(
        "An unexpected error occurred while generating accordion config."
      );
    } finally {
      setTextToAccordionModalLoading(false);
    }
  };

  // Functions for Add Pages to Sector Modal
  const handleOpenAddPagesToSectorModal = () => {
    setAddPagesToSectorModalError("");
    setShowAddPagesToSectorModal(true);
  };

  const handleCloseAddPagesToSectorModal = () => {
    setShowAddPagesToSectorModal(false);
    setAddPagesToSectorModalError("");
  };

  const handleAddPagesToSector = async ({
    selectedSectorId,
    pageDescriptions,
    organization, // Add organization here
  }) => {
    console.log("[SectorManagementPage] handleAddPagesToSector called");
    console.log("[SectorManagementPage] selectedSectorId:", selectedSectorId);
    console.log("[SectorManagementPage] pageDescriptions:", pageDescriptions);
    console.log("[SectorManagementPage] pageDescriptions type:", typeof pageDescriptions);
    console.log("[SectorManagementPage] pageDescriptions isArray:", Array.isArray(pageDescriptions));
    console.log("[SectorManagementPage] pageDescriptions length:", pageDescriptions?.length);
    console.log("[SectorManagementPage] organization:", organization); // Log organization
    
    setAddPagesToSectorModalLoading(true);
    setAddPagesToSectorModalError("");

    try {
      const payload = {
        selectedSectorId: selectedSectorId,
        pageDescriptions: pageDescriptions, // Already an array from the modal
        organization: organization, // Include organization in the payload
      };

      console.log("[SectorManagementPage] Sending payload to server:", JSON.stringify(payload, null, 2));

      const response = await fetch("/api/generate-sector-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("[SectorManagementPage] Server response status:", response.status);
      const data = await response.json();
      console.log("[SectorManagementPage] Server response data:", data);
      
      if (response.ok) {
        alert(data.message + "\n\nInstructions:\n" + data.instructions);
        handleCloseAddPagesToSectorModal();
        // Re-fetch sectors and organizations to update the list
        await sectorConfig.initialize();
        setSectors(sectorConfig.getAllSectors());
        await organizationConfig.initialize(true); // Force re-initialization of organizations
        setOrganizations(organizationConfig.getAllOrganizations());
        // Force accordion to reload by re-applying settings
        try {
          await settingsManager.applySettings(true); // Force re-application
          console.log("[SectorManagementPage] Settings reapplied after adding pages");
        } catch (error) {
          console.error("[SectorManagementPage] Error reapplying settings after adding pages:", error);
        }
      } else {
        console.error("[SectorManagementPage] Server error:", JSON.stringify(data, null, 2));
        setAddPagesToSectorModalError(
          data.message || data.error || "Failed to add pages to sector."
        );
      }
    } catch (err) {
      console.error("Error adding pages to sector:", err);
      setAddPagesToSectorModalError(
        "An unexpected error occurred while adding pages to sector."
      );
    } finally {
      setAddPagesToSectorModalLoading(false);
    }
  };

  // Functions for Duplicate Pages Modal
  const handleOpenDuplicatePagesModal = () => {
    setDuplicatePagesModalError("");
    setShowDuplicatePagesModal(true);
  };

  const handleCloseDuplicatePagesModal = () => {
    setShowDuplicatePagesModal(false);
    setDuplicatePagesModalError("");
  };

  const handleDuplicatePages = async ({
    sourceSectorId,
    targetSectorId,
    pageDescriptions,
    newPrefixStart,
    newPrefixEnd,
  }) => {
    setDuplicatePagesModalLoading(true);
    setDuplicatePagesModalError("");
    try {
      const payload = {
        sourceSectorId,
        targetSectorId,
        pageDescriptions,
        newPrefixStart,
        newPrefixEnd,
      };

      const response = await fetch("/api/duplicate-sector-pages", {
        // Assuming a new API endpoint for duplication
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message + "\n\nInstructions:\n" + data.instructions);
        handleCloseDuplicatePagesModal();
        // Re-fetch sectors to update the list if necessary
        await sectorConfig.initialize();
        setSectors(sectorConfig.getAllSectors());
      } else {
        setDuplicatePagesModalError(data.error || "Failed to duplicate pages.");
      }
    } catch (err) {
      console.error("Error duplicating pages:", err);
      setDuplicatePagesModalError(
        "An unexpected error occurred while duplicating pages."
      );
    } finally {
      setDuplicatePagesModalLoading(false);
    }
  };

  // Functions for Add Organization Modal
  const handleOpenAddOrganizationModal = () => {
    setAddOrganizationModalError("");
    setShowAddOrganizationModal(true);
  };

  const handleCloseAddOrganizationModal = () => {
    setShowAddOrganizationModal(false);
    setAddOrganizationModalError("");
  };

  const handleAddOrganizationToSector = async ({
    organizationName,
    selectedSectorId,
    isTemplate,
  }) => {
    setAddOrganizationModalLoading(true);
    setAddOrganizationModalError("");
    try {
      const payload = {
        organizationName,
        sectorId: selectedSectorId,
        isTemplate,
      };

      const response = await fetch("/api/add-organization-to-sector", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message || "Organization added successfully!");
        handleCloseAddOrganizationModal();
        // Re-fetch organizations to update the list and force re-initialization
        await organizationConfig.initialize(true);
        setOrganizations(organizationConfig.getAllOrganizations());
        // Force accordion to reload by re-applying settings
        try {
          await settingsManager.applySettings(true); // Force re-application
          console.log("[SectorManagementPage] Settings reapplied after organization change");
        } catch (error) {
          console.error("[SectorManagementPage] Error reapplying settings after organization change:", error);
        }
      } else {
        setAddOrganizationModalError(
          data.error || "Failed to add organization to sector."
        );
      }
    } catch (err) {
      console.error("Error adding organization to sector:", err);
      setAddOrganizationModalError(
        "An unexpected error occurred while adding organization to sector."
      );
    } finally {
      setAddOrganizationModalLoading(false);
    }
  };

  // Functions for Delete Page Modal
  const handleOpenDeletePageModal = () => {
    console.log("[SectorManagementPage] Attempting to open Delete Page Modal.");
    setDeletePageModalError("");
    setShowDeletePageModal(true);
  };

  const handleCloseDeletePageModal = () => {
    setShowDeletePageModal(false);
    setDeletePageModalError("");
  };

  const handleDeletePage = async ({ pagePrefix }) => {
    console.log("[SectorManagementPage] handleDeletePage called");
    console.log("[SectorManagementPage] pagePrefix:", pagePrefix);
    console.log("[SectorManagementPage] pagePrefix type:", typeof pagePrefix);
    console.log("[SectorManagementPage] pagePrefix length:", pagePrefix?.length);
    
    setDeletePageModalLoading(true);
    setDeletePageModalError("");
    try {
      const payload = { pagePrefix };
      console.log("[SectorManagementPage] Sending payload to server:", JSON.stringify(payload, null, 2));

      const response = await fetch("/api/delete-page", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      console.log("[SectorManagementPage] Server response status:", response.status);
      const data = await response.json();
      console.log("[SectorManagementPage] Server response data:", data);
      
      if (response.ok) {
        console.log("[SectorManagementPage] Delete successful, showing instructions");
        alert(data.message + "\n\nInstructions:\n" + data.instructions);
        handleCloseDeletePageModal();
        // Re-fetch sectors to update the list if necessary (e.g., if a sector becomes empty)
        console.log("[SectorManagementPage] Re-initializing sector config after deletion");
        await sectorConfig.initialize();
        setSectors(sectorConfig.getAllSectors());
        console.log("[SectorManagementPage] Sector config updated after deletion");
      } else {
        console.error("[SectorManagementPage] Server error during deletion:", JSON.stringify(data, null, 2));
        setDeletePageModalError(data.error || data.message || "Failed to delete page.");
      }
    } catch (err) {
      console.error("[SectorManagementPage] Error deleting page:", err.message || err.toString());
      console.error("[SectorManagementPage] Full error object:", err);
      setDeletePageModalError(
        err.message || "An unexpected error occurred while deleting page."
      );
    } finally {
      setDeletePageModalLoading(false);
    }
  };

  // Initialize all configurations in the correct order
  useEffect(() => {
    const initAllConfigs = async () => {
      setGenerateSectorModalLoading(true); // Indicate loading for the page
      try {
        // Force re-initialization of sector config to ensure we get latest data
        await sectorConfig.initialize();
        const allSectors = sectorConfig.getAllSectors();
        console.log("[SectorManagementPage] Loaded sectors:", allSectors);
        setSectors(allSectors);
        setActiveSectors(sectorConfig.getActiveSector());
        if (allSectors.length > 0) {
          setSelectedSectorId(allSectors[0].sector_id);
        }

        // Force re-initialization of organization config to ensure we get latest data
        await organizationConfig.initialize();
        const allOrganizations = organizationConfig.getAllOrganizations();
        console.log("[SectorManagementPage] Loaded organizations:", allOrganizations);
        setOrganizations(allOrganizations);
        
        // Force get the current active organization
        const currentActiveOrg = organizationConfig.getActiveOrganization();
        console.log("[SectorManagementPage] Current active organization from config (after init):", JSON.stringify(currentActiveOrg, null, 2));
        setActiveOrganization(currentActiveOrg);

        // Then initialize and apply UI settings, which depend on sector/org configs
        await settingsManager.initialize();
        await settingsManager.applySettings(); // This will now use the correctly initialized sector/org data

        setIsInitialized(true);
      } catch (err) {
        console.error(
          "[SectorManagementPage] Critical error during configuration initialization:",
          err
        );
        setGenerateSectorModalError(
          "Failed to load essential configurations. Please check console for details."
        );
      } finally {
        setGenerateSectorModalLoading(false);
      }
    };
    initAllConfigs();
  }, []);

  // Periodically check for sector updates (fallback)
  useEffect(() => {
    const interval = setInterval(() => {
      const currentSectors = sectorConfig.getAllSectors();
      if (currentSectors.length > 0 && sectors.length === 0) {
        console.log("[SectorManagementPage] Periodic check - updating sectors:", currentSectors);
        setSectors(currentSectors);
        if (currentSectors.length > 0 && !selectedSectorId) {
          setSelectedSectorId(currentSectors[0].sector_id);
        }
      }
    }, 1000); // Check every 1 second

    return () => clearInterval(interval);
  }, [sectors, selectedSectorId]);

  // Listen for organization changes
  useEffect(() => {
    const handleOrganizationChange = (event) => {
      console.log("[SectorManagementPage] Organization changed event received:", JSON.stringify(event.detail, null, 2));
      const updatedActiveOrg = organizationConfig.getActiveOrganization();
      console.log("[SectorManagementPage] Updated active organization (from event listener):", JSON.stringify(updatedActiveOrg, null, 2));
      setActiveOrganization(updatedActiveOrg);
    };

    window.addEventListener('organizationChanged', handleOrganizationChange);
    
    return () => {
      window.removeEventListener('organizationChanged', handleOrganizationChange);
    };
  }, []);

  // Periodically check for organization updates (fallback)
  useEffect(() => {
    const interval = setInterval(() => {
      const currentActiveOrg = organizationConfig.getActiveOrganization();
      if (currentActiveOrg && (!activeOrganization || 
          (Array.isArray(currentActiveOrg) && Array.isArray(activeOrganization) && 
           currentActiveOrg[0]?.organization_name !== activeOrganization[0]?.organization_name))) {
        console.log("[SectorManagementPage] Periodic check - updating active organization (fallback):", JSON.stringify(currentActiveOrg, null, 2));
        setActiveOrganization(currentActiveOrg);
      }
    }, 2000); // Check every 2 seconds

    return () => clearInterval(interval);
  }, [activeOrganization]);

  // Handle sector change (now opens MultiSectorSelectModal)
  const handleOpenMultiSectorSelectModal = () => {
    setShowMultiSectorSelectModal(true);
  };

  const handleCloseMultiSectorSelectModal = () => {
    setShowMultiSectorSelectModal(false);
  };

  const handleApplyMultiSectorSelection = async (selectedNames) => {
    const success = sectorConfig.setActiveSector(selectedNames);
    if (success) {
      setActiveSectors(sectorConfig.getActiveSector()); // Update to activeSectors
      
      // Force accordion to reload by re-applying settings
      try {
        await settingsManager.applySettings(true); // Force re-application
        console.log("[SectorManagementPage] Settings reapplied after sector change");
      } catch (error) {
        console.error("[SectorManagementPage] Error reapplying settings after sector change:", error);
      }
    }
  };

  // Handle organization change
  const handleOrganizationChange = async (e) => { // Make this handler async
    const selectedOrganizationName = e.target.value;
    console.log("[SectorManagementPage] handleOrganizationChange - selectedOrganizationName:", selectedOrganizationName);
    
    const success = organizationConfig.setActiveOrganization(selectedOrganizationName);
    
    if (success) {
      const updatedActiveOrg = organizationConfig.getActiveOrganization();
      console.log("[SectorManagementPage] handleOrganizationChange - Updated active organization (after setActiveOrganization):", JSON.stringify(updatedActiveOrg, null, 2));
      setActiveOrganization(updatedActiveOrg);
      
      // Force accordion to reload by re-applying settings and re-fetching pages
      try {
        console.log("[SectorManagementPage] Re-fetching pages from database after organization change...");
        await settingsManager.fetchPagesFromDatabase(); // Re-fetch pages first
        
        console.log("[SectorManagementPage] Re-initializing settings manager after organization change...");
        await settingsManager.initialize(); // Re-initialize settings manager
        
        console.log("[SectorManagementPage] Re-applying settings after organization change...");
        await settingsManager.applySettings(true); // Force re-application
        
        console.log("[SectorManagementPage] Settings reapplied successfully after organization change");
        
        // Manually dispatch organization change event to ensure accordion gets it
        console.log("[SectorManagementPage] Manually dispatching organizationChanged event...");
        window.dispatchEvent(new CustomEvent('organizationChanged', { 
          detail: { activeOrganizations: updatedActiveOrg } 
        }));
        
      } catch (error) {
        console.error("[SectorManagementPage] Error reapplying settings after organization change:", error);
      }
    }
  };

  return (
    <>
    <div className="page-container" style={{ backgroundColor: 'white', minHeight: '100vh', color: 'black' }}>
      {/* Global Modal Styling */}
      <style>
        {`
          .custom-positioned-modal {
            position: fixed;
            top: 10vh;
            left: 50%;
            transform: translateX(-50%);
            width: 90vw;
            max-width: 1200px;
            max-height: 85vh;
            margin: 0;
            z-index: 1055;
          }
          
          .custom-positioned-modal .modal-content {
            height: 100%;
            display: flex;
            flex-direction: column;
            border: 3px solid #FF8C00;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(255, 140, 0, 0.3);
          }
          
          .custom-positioned-modal .modal-body {
            flex: 1;
            overflow-y: auto;
            max-height: calc(85vh - 120px);
            padding: 1.5rem;
          }
          
          .custom-positioned-modal .modal-header,
          .custom-positioned-modal .modal-footer {
            flex-shrink: 0;
          }
          
          /* Grid layout with max 3 columns */
          .management-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
            gap: 1.5rem;
            margin-bottom: 2rem;
          }
          
          @media (min-width: 1400px) {
            .management-grid {
              grid-template-columns: repeat(3, 1fr);
            }
          }
          
          @media (max-width: 768px) {
            .custom-positioned-modal {
              top: 5vh;
              width: 95vw;
              max-height: 90vh;
            }
            
            .custom-positioned-modal .modal-body {
              max-height: calc(90vh - 120px);
              padding: 1rem;
            }
            
            .management-grid {
              grid-template-columns: 1fr;
              gap: 1rem;
            }
          }
        `}
      </style>
      
      {/* Accordion Navigation */}
      <AccordionComponent settingsManager={settingsManager} />
      

      <div style={{ 
        padding: '0 3rem', 
        maxWidth: '1600px', 
        margin: '0 auto' 
      }}>
        <div className="mt-4">
          <h1 className="mb-4" style={{ color: 'black', textAlign: 'center' }}>Sector Management</h1>

          {/* General page error/loading */}
          {generateSectorModalError && (
            <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>
              {generateSectorModalError}
            </Alert>
          )}
          {generateSectorModalLoading && (
            <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>
              Initializing configurations or generating sector code...
            </Alert>
          )}

          {isInitialized && (
          <>
            {/* Active Status Card - Compact and card-like */}
            <div style={{ marginBottom: '2rem' }}>
              <Card className="shadow-sm" style={{ border: '2px solid #FF8C00' }}>
                <Card.Header className="text-center" style={{ backgroundColor: '#FF8C00', color: 'black' }}>
                  <i className="bi bi-check-circle me-2"></i>
                  <h5 className="mb-0">Active Status</h5>
                </Card.Header>
                <Card.Body style={{ padding: '1.5rem' }}>
                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap',
                    gap: '2rem',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between'
                  }}>
                    {/* Active Sectors Column */}
                    <div style={{ flex: '1', minWidth: '250px' }}>
                      <h6 className="mb-2">
                        <i className="bi bi-layers me-2"></i>
                        Active Sector(s):
                      </h6>
                      <div className="mb-2" style={{ minHeight: '60px' }}>
                        {Array.isArray(activeSectors) && activeSectors.length > 0 ? (
                          activeSectors.map((sector, index) => (
                            <div key={sector.sector_id} className="mb-1">
                              <span className="fw-normal">
                                {sector.sector_name} (
                                {String(sector.page_number_prefix_start).padStart(5, "0")}
                                -
                                {String(sector.page_number_prefix_end).padStart(5, "0")}
                                )
                              </span>
                              &nbsp;
                              <Badge bg={sector.is_active ? "warning" : "secondary"} text={sector.is_active ? "dark" : "light"} className="me-1">
                                {sector.is_active ? "Active" : "Inactive"}
                              </Badge>
                              {sector.sector_name === 'Shared' && (
                                <Badge bg="info">Foundation</Badge>
                              )}
                            </div>
                          ))
                        ) : (
                          <span className="text-muted">None selected</span>
                        )}
                      </div>
                      <Button
                        size="sm"
                        onClick={handleOpenMultiSectorSelectModal}
                        disabled={sectors.length === 0}
                        style={{
                          backgroundColor: '#FFE4B5',
                          color: 'black',
                          border: '1px solid #FF8C00'
                        }}
                      >
                        <i className="bi bi-layers me-1"></i>
                        Select Sectors
                      </Button>
                    </div>

                    {/* Active Organization Column */}
                    <div style={{ flex: '1', minWidth: '250px' }}>
                      <h6 className="mb-2">
                        <i className="bi bi-building me-2"></i>
                        Active Organization:
                      </h6>
                      <div className="mb-2" style={{ minHeight: '60px' }}>
                        {Array.isArray(activeOrganization) && activeOrganization.length > 0 ? (
                          <div>
                            <span className="fw-normal">
                              {activeOrganization[0].organization_name || activeOrganization[0].organisation_name}
                            </span>
                            &nbsp;
                            <Badge bg={activeOrganization[0].is_active ? "warning" : "secondary"} text={activeOrganization[0].is_active ? "dark" : "light"} className="me-1">
                              {activeOrganization[0].is_active ? "Active" : "Inactive"}
                            </Badge>
                            {activeOrganization[0].is_template && (
                              <Badge bg="warning" text="dark">Template</Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted">None selected</span>
                        )}
                      </div>
                      <Button
                        size="sm"
                        onClick={() => setShowChangeOrganizationModal(true)}
                        disabled={organizations.length === 0}
                        style={{
                          backgroundColor: '#FFE4B5',
                          color: 'black',
                          border: '1px solid #FF8C00'
                        }}
                      >
                        <i className="bi bi-building-gear me-1"></i>
                        Change Organization
                      </Button>
                    </div>

                    {/* Info Column */}
                    <div style={{ flex: '1', minWidth: '250px' }}>
                      <h6 className="mb-2">
                        <i className="bi bi-info-circle me-2"></i>
                        Multi-Sector Support:
                      </h6>
                      <p className="small text-muted mb-0" style={{ lineHeight: '1.4' }}>
                        You can activate multiple sectors simultaneously. 
                        The Shared sector (00000-00199) contains foundation pages that complement other sectors.
                      </p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </div>

            {/* Management Functions Grid - Max 3 per row */}
            <div className="management-grid">
            {/* Organization Management */}
            <Card className="h-100 shadow-sm" style={{ border: '2px solid #FF8C00' }}>
              <Card.Header className="text-center" style={{ backgroundColor: '#FF8C00', color: 'black' }}>
                <i className="bi bi-building me-2"></i>
                <h5 className="mb-0">Organization Management</h5>
              </Card.Header>
              <Card.Body className="d-flex flex-column">
                <Card.Text className="flex-grow-1">
                  Configure and manage organizational structures, departments, and hierarchies within existing sectors.
                </Card.Text>
                <div className="mt-auto">
                  <Button 
                    onClick={handleOpenAddOrganizationModal} 
                    disabled={addOrganizationModalLoading || sectors.length === 0}
                    className="w-100 mb-2"
                    style={{
                      backgroundColor: '#FFE4B5',
                      color: 'black',
                      border: '1px solid #FF8C00'
                    }}
                  >
                    <i className="bi bi-building-add me-2"></i>
                    Manage Organizations
                  </Button>
                </div>
              </Card.Body>
            </Card>

            {/* Sector Configuration */}
            <Card className="h-100 shadow-sm" style={{ border: '2px solid #FF8C00' }}>
              <Card.Header className="text-center" style={{ backgroundColor: '#FF8C00', color: 'black' }}>
                <i className="bi bi-gear me-2"></i>
                <h5 className="mb-0">Sector Configuration</h5>
              </Card.Header>
              <Card.Body className="d-flex flex-column">
                <Card.Text className="flex-grow-1">
                  Set up and configure different business sectors, their properties, and associated workflows.
                </Card.Text>
                <div className="mt-auto">
                  <Button
                    onClick={handleOpenGenerateSectorModal}
                    disabled={generateSectorModalLoading}
                    className="w-100 mb-2"
                    style={{
                      backgroundColor: '#FFE4B5',
                      color: 'black',
                      border: '1px solid #FF8C00'
                    }}
                  >
                    <i className="bi bi-plus-square me-2"></i>
                    Configure Sectors
                  </Button>
                  <Button
                    onClick={handleOpenAddPagesToSectorModal}
                    disabled={addPagesToSectorModalLoading || sectors.length === 0}
                    className="w-100 mb-2"
                    style={{
                      backgroundColor: '#FFE4B5',
                      color: 'black',
                      border: '1px solid #FF8C00'
                    }}
                  >
                    <i className="bi bi-file-earmark-plus me-2"></i>
                    Add Pages to Sector
                  </Button>
                </div>
              </Card.Body>
            </Card>

            {/* Department Setup */}
            <Card className="h-100 shadow-sm" style={{ border: '2px solid #FF8C00' }}>
              <Card.Header className="text-center" style={{ backgroundColor: '#FF8C00', color: 'black' }}>
                <i className="bi bi-diagram-3 me-2"></i>
                <h5 className="mb-0">Department Setup</h5>
              </Card.Header>
              <Card.Body className="d-flex flex-column">
                <Card.Text className="flex-grow-1">
                  Configure department structures, page hierarchies, and automated code generation tools.
                </Card.Text>
                <div className="mt-auto">
                  <Button
                    onClick={handleOpenTextToAccordionModal}
                    disabled={textToAccordionModalLoading}
                    className="w-100 mb-2"
                    style={{
                      backgroundColor: '#FFE4B5',
                      color: 'black',
                      border: '1px solid #FF8C00'
                    }}
                  >
                    <i className="bi bi-gear me-2"></i>
                    Text-to-Accordion Tool
                  </Button>
                  <Button
                    onClick={handleOpenDuplicatePagesModal}
                    disabled={duplicatePagesModalLoading || sectors.length === 0}
                    className="w-100 mb-2"
                    style={{
                      backgroundColor: '#FFE4B5',
                      color: 'black',
                      border: '1px solid #FF8C00'
                    }}
                  >
                    <i className="bi bi-files me-2"></i>
                    Duplicate Pages
                  </Button>
                </div>
              </Card.Body>
            </Card>

            {/* User Assignment */}
            <Card className="h-100 shadow-sm" style={{ border: '2px solid #FF8C00' }}>
              <Card.Header className="text-center" style={{ backgroundColor: '#FF8C00', color: 'black' }}>
                <i className="bi bi-people me-2"></i>
                <h5 className="mb-0">User Assignment</h5>
              </Card.Header>
              <Card.Body className="d-flex flex-column">
                <Card.Text className="flex-grow-1">
                  Manage user permissions, sector assignments, and access control for different organizational levels.
                </Card.Text>
                <div className="mt-auto">
                  <Button
                    onClick={handleOpenMultiSectorSelectModal}
                    disabled={sectors.length === 0}
                    className="w-100 mb-2"
                    style={{
                      backgroundColor: '#FFE4B5',
                      color: 'black',
                      border: '1px solid #FF8C00'
                    }}
                  >
                    <i className="bi bi-layers me-2"></i>
                    Multi-Sector Selection
                  </Button>
                  <Button
                    onClick={() => setShowChangeOrganizationModal(true)}
                    disabled={organizations.length === 0}
                    className="w-100 mb-2"
                    style={{
                      backgroundColor: '#FFE4B5',
                      color: 'black',
                      border: '1px solid #FF8C00'
                    }}
                  >
                    <i className="bi bi-person-gear me-2"></i>
                    Change Organization
                  </Button>
                </div>
              </Card.Body>
            </Card>

            {/* System Utilities */}
            <Card className="h-100 shadow-sm" style={{ border: '2px solid #FF8C00' }}>
              <Card.Header className="text-center" style={{ backgroundColor: '#FF8C00', color: 'black' }}>
                <i className="bi bi-tools me-2"></i>
                <h5 className="mb-0">System Utilities</h5>
              </Card.Header>
              <Card.Body className="d-flex flex-column">
                <Card.Text className="flex-grow-1">
                  Access system utilities, view comprehensive overviews, and manage page deletion operations.
                </Card.Text>
                <div className="mt-auto">
                  <Button
                    onClick={() => setOpenAllSectors(true)}
                    disabled={sectors.length === 0}
                    className="w-100 mb-2"
                    style={{
                      backgroundColor: '#FFE4B5',
                      color: 'black',
                      border: '1px solid #FF8C00'
                    }}
                  >
                    <i className="bi bi-eye me-2"></i>
                    View All Sectors
                  </Button>
                  <Button
                    onClick={handleOpenDeletePageModal}
                    disabled={deletePageModalLoading}
                    className="w-100 mb-2"
                    style={{
                      backgroundColor: '#FFE4B5',
                      color: 'black',
                      border: '1px solid #FF8C00'
                    }}
                  >
                    <i className="bi bi-trash me-2"></i>
                    Delete Page
                  </Button>
                </div>
              </Card.Body>
            </Card>

            </div>
          </>
        )}
        </div>
      </div>

      {/* Render Modals (kept outside the conditional rendering for isInitialized for consistency) */}
      <Suspense fallback={<div>Loading Generate Sector Modal...</div>}>
        <GenerateSectorCodeModal
          show={showGenerateSectorModal}
          handleClose={handleCloseGenerateSectorModal}
          handleGenerate={handleGenerateSectorCode}
          loading={generateSectorModalLoading}
          error={generateSectorModalError}
          initialData={generateSectorModalInitialData}
          sectors={sectors}
        />
      </Suspense>

      {/* Render the DeletePageModal (no Suspense for direct import) */}
      <DeletePageModal
        show={showDeletePageModal}
        handleClose={handleCloseDeletePageModal}
        handleDelete={handleDeletePage}
        loading={deletePageModalLoading}
        error={deletePageModalError}
      />

      <Suspense fallback={<div>Loading Text-to-Accordion Modal...</div>}>
        <TextToAccordionModal
          show={showTextToAccordionModal}
          handleClose={handleCloseTextToAccordionModal}
          handleGenerate={handleGenerateAccordionConfig}
          loading={textToAccordionModalLoading}
          error={textToAccordionModalError}
          result={textToAccordionModalResult}
          sectors={sectors}
          selectedSectorId={selectedSectorId}
        />
      </Suspense>

      <AddPagesToSectorModal
        show={showAddPagesToSectorModal}
        handleClose={handleCloseAddPagesToSectorModal}
        handleAddPages={handleAddPagesToSector}
        loading={addPagesToSectorModalLoading}
        error={addPagesToSectorModalError}
        sectors={sectors}
        currentActiveSectors={activeSectors}
        organizations={organizations}
      />

      {/* Render the DuplicatePagesModal */}
      <Suspense fallback={<div>Loading Duplicate Pages Modal...</div>}>
        <DuplicatePagesModal
          show={showDuplicatePagesModal}
          handleClose={handleCloseDuplicatePagesModal}
          handleDuplicate={handleDuplicatePages}
          loading={duplicatePagesModalLoading}
          error={duplicatePagesModalError}
          sectors={sectors}
        />
      </Suspense>

      {/* Render the AddOrganizationToSectorModal */}
      <Suspense fallback={<div>Loading Add Organization Modal...</div>}>
        <AddOrganizationToSectorModal
          show={showAddOrganizationModal}
          handleClose={handleCloseAddOrganizationModal}
          handleAddOrganization={handleAddOrganizationToSector}
          loading={addOrganizationModalLoading}
          error={addOrganizationModalError}
          sectors={sectors}
        />
      </Suspense>

      {/* Render the MultiSectorSelectModal */}
      <Suspense fallback={<div>Loading Multi-Sector Select Modal...</div>}>
        <MultiSectorSelectModal
          show={showMultiSectorSelectModal}
          handleClose={handleCloseMultiSectorSelectModal}
          handleApply={handleApplyMultiSectorSelection}
          sectors={sectors}
          currentActiveSectors={activeSectors}
        />
      </Suspense>

      <Modal
        show={openAllSectors}
        onHide={() => setOpenAllSectors(false)}
        size="xl"
        backdrop="static"
        keyboard={false}
        dialogClassName="custom-positioned-modal"
        style={{ 
          border: '3px solid #FF8C00',
          borderRadius: '8px',
          boxShadow: '0 4px 20px rgba(255, 140, 0, 0.3)'
        }}
      >
        <Modal.Header closeButton style={{ backgroundColor: '#FF8C00', color: 'black', borderBottom: '1px solid #FFDAB9' }}>
          <Modal.Title>
            <i className="bi bi-eye me-2"></i>
            All Sectors Overview
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'white' }}>
          {sectors.length > 0 ? (
            <Row>
              {sectors.map((sector) => (
                <Col md={6} lg={4} key={sector.sector_id} className="mb-3">
                  <Card className="h-100" style={{ border: '1px solid #FF8C00' }}>
                    <Card.Body className="p-3">
                      <h6 className="card-title">{sector.sector_name}</h6>
                      <p className="card-text small mb-1">
                        <strong>Range:</strong>{" "}
                        {String(sector.page_number_prefix_start).padStart(
                          5,
                          "0"
                        )}{" "}
                        -{" "}
                        {String(sector.page_number_prefix_end).padStart(5, "0")}
                      </p>
                      <p className="card-text small mb-2">
                        <strong>ID:</strong> {sector.sector_id}
                      </p>
                      <Badge
                        bg={sector.is_active ? "warning" : "secondary"}
                        text={sector.is_active ? "dark" : "light"}
                        className="me-2"
                      >
                        {sector.is_active ? "Active" : "Inactive"}
                      </Badge>
                      {activeSectors?.some(
                        (s) => s.sector_id === sector.sector_id
                      ) && <Badge bg="primary">Current</Badge>}
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          ) : (
            <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>No sectors available.</Alert>
          )}
        </Modal.Body>
        <Modal.Footer className="d-flex justify-content-end">
          <Button onClick={() => setOpenAllSectors(false)} style={{
            backgroundColor: '#FFE4B5',
            color: 'black',
            border: '1px solid #FF8C00'
          }}>
            <i className="bi bi-x-circle me-2"></i>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={showChangeOrganizationModal}
        onHide={() => setShowChangeOrganizationModal(false)}
        size="lg"
        backdrop="static"
        keyboard={false}
        dialogClassName="custom-positioned-modal"
        style={{ 
          border: '3px solid #FF8C00',
          borderRadius: '8px',
          boxShadow: '0 4px 20px rgba(255, 140, 0, 0.3)'
        }}
      >
        <Modal.Header closeButton style={{ backgroundColor: '#FF8C00', color: 'black', borderBottom: '1px solid #FFDAB9' }}>
          <Modal.Title>
            <i className="bi bi-building me-2"></i>
            Change Active Organization
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'white' }}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">
              <i className="bi bi-list-check me-2"></i>
              Select an Organization:
            </Form.Label>
            <Form.Select
              value={Array.isArray(activeOrganization) ? activeOrganization[0]?.organization_name || "" : activeOrganization?.organization_name || ""}
              onChange={handleOrganizationChange}
              className="form-select-lg"
            >
              {organizations.length === 0 && (
                <option value="">No organizations available</option>
              )}
              {organizations.map((org) => (
                <option key={org.organization_id} value={org.organization_name}>
                  {org.organization_name} {org.is_template ? "(Template)" : ""}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="d-flex justify-content-between">
          <div>
            {/* No Reset button for this modal */}
          </div>
          <div>
            <Button
              onClick={() => setShowChangeOrganizationModal(false)}
              className="me-2"
              style={{
                backgroundColor: '#FFE4B5',
                color: 'black',
                border: '1px solid #FF8C00'
              }}
            >
              <i className="bi bi-x-circle me-2"></i>
              Close
            </Button>
            <Button
              onClick={async () => { // Make the onClick handler async
                const currentOrgName = Array.isArray(activeOrganization) ? activeOrganization[0]?.organization_name : activeOrganization?.organization_name;
                if (currentOrgName) {
                  organizationConfig.setActiveOrganization(currentOrgName);
                  setActiveOrganization(organizationConfig.getActiveOrganization());
                  setShowChangeOrganizationModal(false);
                  // Force accordion to reload by re-applying settings
                  try {
                    await settingsManager.applySettings(true); // Force re-application
                    console.log("[SectorManagementPage] Settings reapplied after organization change (Apply button)");
                  } catch (error) {
                    console.error("[SectorManagementPage] Error reapplying settings after organization change (Apply button):", error);
                  }
                }
              }}
              disabled={!activeOrganization?.organization_name && !(Array.isArray(activeOrganization) && activeOrganization[0]?.organization_name)}
              style={{
                backgroundColor: '#FF8C00',
                color: 'white',
                border: '1px solid #FF8C00'
              }}
            >
              <i className="bi bi-check-circle me-2"></i>
              Apply
            </Button>
          </div>
        </Modal.Footer>
      </Modal>

      {/* Logout Button - Using standard style like Construction page */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-2400-logout-button"
      >
        <svg
          className="icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
    </>
  );
};

// Wrap the main component in the provider and suspense for lazy loading modals
const SectorManagementPageWithProvider = () => (
  // Wrapper for AppModalProvider and Suspense
  <AppModalProvider>
    <Suspense fallback={<div>Loading Sector Management Page...</div>}>
      <SectorManagementPage />
    </Suspense>
  </AppModalProvider>
);

export default SectorManagementPageWithProvider;
