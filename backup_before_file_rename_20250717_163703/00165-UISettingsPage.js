/**
 * UI Settings Page Main Component
 *
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import React, { useEffect, useState } from "react";
import logger from "@common/js/utils/00200-logger.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings-fixed.js";
// Import Modal and Button components directly from react-bootstrap main entry
import { Modal, Button, Tabs, Tab } from 'react-bootstrap';
// Import both the component and the provider
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import { AccordionSettings } from "./00165-AccordionSettings.js";
import { ActivatePageModal } from "./00165-ActivatePageModal.js";
import { ActivateLinkModal } from "./00165-ActivateLinkModal.js"; // Import the new link modal
import { LangChainSettings } from "./00165-LangChainSettings.js"; // Import LangChain settings
import { LLMSettingsPage } from "./00165-LLMSettingsPage.js"; // Import LLM Settings page
// import { DebugPanel } from "./00165-DebugPanel.js"; // Removed import for non-existent DebugPanel
import { initializeI18n } from "@common/js/config/00200-i18n-config.js";
import { sectionMappings } from "@common/js/config/00200-ui-display-mappings.js";

export const UISettingsPage = () => {
  console.log("🔧 UISettingsPage component is rendering!");
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState([]);
  const [error, setError] = useState(null);
  const [accordionKey, setAccordionKey] = useState(1);
  const [activeTab, setActiveTab] = useState("pages");
  const [showActivatePageModal, setShowActivatePageModal] = useState(false); // Renamed state
  const [showActivateLinkModal, setShowActivateLinkModal] = useState(false); // State for new link modal

  const handleShowActivatePageModal = () => setShowActivatePageModal(true); // Renamed handler
  const handleCloseActivatePageModal = () => setShowActivatePageModal(false); // Renamed handler

  const handleShowActivateLinkModal = () => setShowActivateLinkModal(true); // Handler for new link modal
  const handleCloseActivateLinkModal = () => setShowActivateLinkModal(false); // Handler for new link modal

  useEffect(() => {
    initializeSettings();
  }, []);

  // Helper function to build the sections state from mappings and settings
  const buildSectionsState = async () => {
    console.log('[buildSectionsState] Starting to build sections state...');
    
    try {
      // Use the getAccordionSections method from the settings manager
      // This method handles all the complex logic for fetching, filtering, and processing pages
      const sections = settingsManager.getAccordionSections();
      
      console.log('[buildSectionsState] Got sections from settings manager:', sections.length);
      
      if (sections.length === 0) {
        console.warn('[buildSectionsState] No sections returned from settings manager, trying fallback...');
        
        // Fallback: create basic sections from settings
        let settings = settingsManager.getSettings();
        if (!settings || settings.size === 0) {
          logger.warn("Attempting to build sections state, but settings are not loaded. Initializing defaults.");
          settingsManager.initializeDefaultSettings();
          settings = settingsManager.getSettings();
        }
        
        // Create basic fallback sections
        const fallbackSections = [
          {
            id: 'home',
            title: 'Home',
            links: [{ url: '00100-home.html', title: 'Home', type: 'document', visible: true }],
            visible: true,
            optionId: 100,
            subsections: {}
          },
          {
            id: 'document-control',
            title: 'Document Control',
            links: [{ url: '00200-all-documents.html', title: 'All Documents', type: 'document', visible: true }],
            visible: true,
            optionId: 200,
            subsections: {}
          },
          {
            id: 'email-management',
            title: 'Email Management',
            links: [{ url: '03010-email-management.html', title: 'Email Management', type: 'document', visible: true }],
            visible: true,
            optionId: 3010,
            subsections: {}
          }
        ];
        
        console.log('[buildSectionsState] Using fallback sections:', fallbackSections.length);
        return fallbackSections;
      }
      
      console.log('[buildSectionsState] Successfully built sections:', sections.length);
      return sections;
      
    } catch (error) {
      console.error('[buildSectionsState] Error building sections:', error);
      
      // Ultimate fallback
      const ultimateFallback = [
        {
          id: 'home',
          title: 'Home',
          links: [{ url: '00100-home.html', title: 'Home', type: 'document', visible: true }],
          visible: true,
          optionId: 100,
          subsections: {}
        }
      ];
      
      console.log('[buildSectionsState] Using ultimate fallback sections');
      return ultimateFallback;
    }
  };


  const initializeSettings = async () => {
    try {
      logger.info("🚀 Initializing UI Settings page...");

      // Initialize i18n with error handling
      try {
        await initializeI18n({
          ns: ["0165-ui-settings", "0200-accordion"],
          defaultNS: "0165-ui-settings",
          fallbackLng: "en",
          fallbackNS: "0165-ui-settings"
        });
      } catch (i18nError) {
        logger.warn("⚠️ i18n initialization warning:", i18nError.message);
      }

      if (!settingsManager.isInitialized) {
        await settingsManager.initialize();
      }

      // Build the initial sections state including all items
      let initialSections;
      try {
        initialSections = await buildSectionsState();
      } catch (orgError) {
        logger.warn("⚠️ Falling back to basic pages without organization data:", orgError.message);
        // Fallback to just fixed pages if organization data fails
        const fixedPages = await settingsManager.getFixedPages();
        initialSections = fixedPages.map(page => ({
          ...page,
          id: page.id,
          optionId: page.id,
          visible: true,
          links: settingsManager.processLinks(page.links || []),
        }));
      }

      setSections(initialSections);
      setLoading(false);
      logger.info("✅ UI Settings initialized successfully");
    } catch (error) {
      console.error("Error initializing UI Settings:", {
        error,
        message: error.message,
        stack: error.stack,
        settings: settingsManager.getSettings(), // Log current settings state on error
        mappings: sectionMappings,
      });
      logger.error("❌ Error initializing UI Settings:", error.message);
      setError("Failed to initialize settings. Please refresh and try again.");
      setLoading(false);
    }
  };

  // Handler for deleting a page/link setting
  const handleDeleteClick = async (optionId) => {
    // Confirmation dialog
    if (!window.confirm(`Are you sure you want to delete the item with ID ${optionId}? This action cannot be undone.`)) {
      return; // Abort if user cancels
    }

    try {
      logger.info(`🗑️ Deleting setting for option ${optionId}`);
      // Call the deleteSetting method in the settings manager
      await settingsManager.deleteSetting(optionId);

      // Optimistically remove the item from the local state
      setSections(prevSections => {
        const newSections = prevSections.map(section => {
          // Filter out the deleted subsection if it exists
          const updatedSubsections = section.subsections
            ? Object.entries(section.subsections)
                .filter(([_, subsection]) => subsection.optionId !== optionId)
                .reduce((acc, [key, subsection]) => {
                  acc[key] = subsection;
                  return acc;
                }, {})
            : undefined;

          // Return the section with updated subsections, or null if the section itself is deleted
          if (section.optionId === optionId) {
            return null; // Mark section for removal
          } else {
            return { ...section, subsections: updatedSubsections };
          }
        }).filter(section => section !== null); // Remove sections marked as null

        return newSections;
      });


      setAccordionKey((prevKey) => prevKey + 1); // Force re-render
      logger.info(`✅ Setting for option ${optionId} marked for deletion (UI updated).`);
      // Add actual backend deletion logic in settingsManager

    } catch (error) {
      logger.error(`❌ Error deleting setting for option ${optionId}:`, error);
      setError("Failed to delete the setting. Please try again.");
    }
  };

  // Handler for removing links from sections
  const handleRemoveLink = async (sectionId, linkType) => {
    try {
      logger.info(`🗑️ Removing ${linkType} link from section ${sectionId}`);
      await settingsManager.removeLinkFromSection(sectionId, linkType);
      
      // Refresh sections to reflect the change
      const updatedSections = await buildSectionsState();
      setSections(updatedSections);
      setAccordionKey((prevKey) => prevKey + 1); // Force re-render
      
      logger.info(`✅ Successfully removed ${linkType} link from section ${sectionId}`);
    } catch (error) {
      logger.error(`❌ Error removing ${linkType} link from section ${sectionId}:`, error);
      setError("Failed to remove link. Please try again.");
    }
  };

  // Handler for restoring links to sections
  const handleRestoreLink = async (sectionId, linkType) => {
    try {
      logger.info(`🔄 Restoring ${linkType} link to section ${sectionId}`);
      await settingsManager.restoreLinkToSection(sectionId, linkType);
      
      // Refresh sections to reflect the change
      const updatedSections = await buildSectionsState();
      setSections(updatedSections);
      setAccordionKey((prevKey) => prevKey + 1); // Force re-render
      
      logger.info(`✅ Successfully restored ${linkType} link to section ${sectionId}`);
    } catch (error) {
      logger.error(`❌ Error restoring ${linkType} link to section ${sectionId}:`, error);
      setError("Failed to restore link. Please try again.");
    }
  };


  const handleVisibilityChange = async (optionId, isVisible) => { // Changed param name to optionId for clarity
    try {
      logger.info(`🔄 Updating visibility for option ${optionId} to ${isVisible}`);

      await settingsManager.updateSetting(optionId, isVisible); // Use optionId to update setting

      // Update the local sections state based on the new setting
      const updatedSettings = settingsManager.getSettings();
      setSections(prevSections =>
        prevSections.map(section => {
          let sectionVisible = section.visible;
          if (section.optionId === optionId) {
            sectionVisible = isVisible;
          }

          const updatedSubsections = section.subsections
            ? Object.entries(section.subsections).reduce((acc, [key, subsection]) => {
                acc[key] = {
                  ...subsection,
                  visible: subsection.optionId === optionId ? isVisible : subsection.visible,
                };
                return acc;
              }, {})
            : undefined;

          return {
            ...section,
            visible: sectionVisible,
            subsections: updatedSubsections,
          };
        })
      );


      setAccordionKey((prevKey) => prevKey + 1); // Increment key to force re-render

      logger.info("✅ Visibility updated successfully");
    } catch (error) {
      logger.error("❌ Error updating visibility:", error);
      setError("Failed to update settings. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  // console.log("[UISettingsPage] Rendering with sections:", sections); // Keep console logs for debugging if needed
  // console.log("[UISettingsPage] Loading state:", loading);
  // console.log("[UISettingsPage] Error state:", error);

  return (
    <AccordionProvider>
      <div className="page-container">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2>Settings</h2>
            <div className="position-absolute top-0 end-0 me-3 mt-2" style={{ zIndex: 1000 }}>
              {sections && sections.length > 0 ? (
                <AccordionComponent 
                  key={accordionKey}
                  settingsManager={settingsManager}
                  sections={sections}
                  showToggle={true}
                  initialOpen={false}
                  loadingText="Loading menu..."
                />
              ) : (
                <div className="text-muted">No menu items available</div>
              )}
            </div>
          </div>
          
          {/* Custom Tab Navigation */}
          <ul className="nav nav-tabs mb-3" id="settings-tabs">
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'pages' ? 'active' : ''}`}
                onClick={() => {
                  console.log('Tab selected: pages, Previous active:', activeTab);
                  setActiveTab('pages');
                  console.log('Tab state updated to: pages');
                }}
              >
                👁️ Page Visibility
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'llm' ? 'active' : ''}`}
                onClick={() => {
                  console.log('Tab selected: llm, Previous active:', activeTab);
                  setActiveTab('llm');
                  console.log('Tab state updated to: llm');
                }}
              >
                🤖 LLM Settings
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'langchain' ? 'active' : ''}`}
                onClick={() => {
                  console.log('Tab selected: langchain, Previous active:', activeTab);
                  setActiveTab('langchain');
                  console.log('Tab state updated to: langchain');
                }}
              >
                🔗 LangChain
              </button>
            </li>
          </ul>

          {/* Tab Content with Conditional Rendering */}
          <div className="tab-content">
            {activeTab === 'pages' && (
              <div className="tab-pane active">
                {console.log('[UISettingsPage] Rendering AccordionSettings with sections:', sections)}
                {console.log('[UISettingsPage] Sections length:', sections.length)}
                <AccordionSettings
                  sections={sections}
                  onVisibilityChange={handleVisibilityChange}
                  onActivateNewPageClick={handleShowActivatePageModal}
                  onActivateNewLinkClick={handleShowActivateLinkModal}
                  onDeleteClick={handleDeleteClick}
                  onRemoveLink={handleRemoveLink}
                  onRestoreLink={handleRestoreLink}
                />
              </div>
            )}
            
            {activeTab === 'llm' && (
              <div className="tab-pane active">
                <LLMSettingsPage />
              </div>
            )}
            
            {activeTab === 'langchain' && (
              <div className="tab-pane active">
                <LangChainSettings />
              </div>
            )}
          </div>
          
          {/* Render the Activate Page modal */}
          <ActivatePageModal
            show={showActivatePageModal}
            handleClose={handleCloseActivatePageModal}
            sections={sections}
          />
          {/* Render the Activate Link modal */}
          <ActivateLinkModal
            show={showActivateLinkModal}
            handleClose={handleCloseActivateLinkModal}
            sections={sections}
          />
        </div>
      </div>
    </AccordionProvider>
  );
};
