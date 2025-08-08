/**
 * Contracts Post-Award Page Component - Based on 2075-inspection structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import sectorConfig from "@common/js/config/00200-sector-config.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js';
// Import the default background image directly using a relative path for contracts post-award page
// Background image is now referenced directly via public path, no import needed

import ChatbotBase from "../../../components/chatbots/base/ChatbotBase.js";

// Import page-specific CSS only (no conflicting chatbot CSS)
import "../../../common/css/pages/00435-contracts-post-award/00435-pages-style.css"; // Added CSS import
import "../../../components/chatbots/base/chatbot-base.css"; // Import chatbot CSS
const ContractsPostAwardPageComponent = () => {
  // Add comprehensive logging for Render debugging
  console.log("[ContractsPostAwardPage] Component function called - RENDER DEBUG");
  
  // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Log initial state
  console.log("[ContractsPostAwardPage] Initial state:", {
    currentState,
    isButtonContainerVisible,
    isSettingsInitialized
  });

  // State for page sector information
  const [pageSectorId, setPageSectorId] = useState(null);
  const [currentPage, setCurrentPage] = useState(null);

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ContractsPostAwardPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[ContractsPostAwardPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[ContractsPostAwardPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[ContractsPostAwardPage DEBUG] Settings applied."); // Updated log
        console.log(
          "[ContractsPostAwardPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[ContractsPostAwardPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[ContractsPostAwardPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error(
          "[ContractsPostAwardPage DEBUG] Error Name:",
          error?.name
        ); // Updated log
        console.error(
          "[ContractsPostAwardPage DEBUG] Error Message:",
          error?.message
        ); // Updated log
        console.error(
          "[ContractsPostAwardPage DEBUG] Error Stack:",
          error?.stack
        ); // Updated log
      }
    };

    console.log("[ContractsPostAwardPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[ContractsPostAwardPage DEBUG] Called init() function."); // Updated log)

    // Auth listener setup (Keep commented out for now)
    /* ... */

    // Cleanup function
    return () => {
      /* ... */
    };
  }, []); // Empty dependency array ensures this runs only once on mount

  // Effect to fetch page sector information
  useEffect(() => {
    const fetchPageSector = async () => {
      try {
        console.log('[ContractsPostAwardPage] Starting fetchPageSector');
        // Determine API base URL
        const apiBaseUrl = (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API_BASE_URL)
          ? process.env.REACT_APP_API_BASE_URL
          : (typeof window !== 'undefined' && window.location
              ? `${window.location.protocol}//${window.location.host}`
              : 'http://localhost:3060');

        console.log('[ContractsPostAwardPage] API Base URL:', apiBaseUrl);

        // Fetch page information from API
        console.log('[ContractsPostAwardPage] Fetching pages from API');
        const response = await fetch(`${apiBaseUrl}/api/pages/hierarchy`, {
          headers: {
            'Accept': 'application/json',
            'Cache-Control': 'no-cache',
            'X-Requested-With': 'XMLHttpRequest'
          },
          cache: 'no-store'
        });

        console.log('[ContractsPostAwardPage] API response status:', response.status);

        if (!response.ok) {
          throw new Error(`Failed to fetch pages: ${response.status} ${response.statusText}`);
        }

        const { pages } = await response.json();
        console.log('[ContractsPostAwardPage] Received pages data:', pages);

        // Find the page with prefix 00435
        console.log('[ContractsPostAwardPage] Searching for page with prefix 00435');
        const currentPage = pages.find(page => page.page_prefix === '00435');
        console.log('[ContractsPostAwardPage] Found page:', currentPage);
        
        if (currentPage) {
          console.log('[ContractsPostAwardPage] Setting current page data:', currentPage);
          setCurrentPage(currentPage);
          
          if (currentPage.sector_id) {
            console.log('[ContractsPostAwardPage] Setting sector ID from page data:', currentPage.sector_id);
            setPageSectorId(currentPage.sector_id);
          } else {
            console.log('[ContractsPostAwardPage] No sector ID found, using default');
            // Fallback to default if page not found or no sector assigned
            setPageSectorId('default');
          }
        } else {
          console.log('[ContractsPostAwardPage] No page found with prefix 00435');
          setCurrentPage(null);
          setPageSectorId('default');
        }
      } catch (error) {
        console.error('[ContractsPostAwardPage] Error fetching page sector information:', error);
        // Fallback to default on error
        setPageSectorId('default');
      }
    };

    fetchPageSector();
  }, []);

  // Add viewport resize handler for background image
  useEffect(() => {
    const handleResize = () => {
      // Force background image refresh on viewport changes
      const pageElement = document.querySelector('.contracts-post-award-page');
      if (pageElement) {
        // Trigger repaint by temporarily changing a style
        pageElement.style.transform = 'translateZ(0)';
        setTimeout(() => {
          pageElement.style.transform = '';
        }, 10);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Add DOM mutation observer for debugging
  useEffect(() => {
    console.log('[ContractsPostAwardPage] Setting up DOM mutation observer');
    const pageElement = document.querySelector('.contracts-post-award-page');
    
    if (pageElement) {
      console.log('[ContractsPostAwardPage] Found page element for observation');
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          console.log('[ContractsPostAwardPage] DOM Mutation detected:', {
            type: mutation.type,
            target: mutation.target,
            attributeName: mutation.attributeName,
            addedNodes: Array.from(mutation.addedNodes),
            removedNodes: Array.from(mutation.removedNodes)
          });
          
          // Log specific changes to style attribute
          if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
            console.log('[ContractsPostAwardPage] Style attribute changed:', mutation.target.style.cssText);
          }
        });
      });

      // Configuration of the observer
      const config = {
        attributes: true,
        childList: true,
        subtree: true,
        attributeOldValue: true,
        characterData: true,
        characterDataOldValue: true
      };

      console.log('[ContractsPostAwardPage] Starting DOM observation');
      observer.observe(pageElement, config);

      // Clean up observer on component unmount
      return () => {
        console.log('[ContractsPostAwardPage] Disconnecting DOM observer');
        observer.disconnect();
      };
    } else {
      console.log('[ContractsPostAwardPage] Page element not found for observation');
    }
  }, []);

  // Effect to track background image loading
  useEffect(() => {
    console.log('[ContractsPostAwardPage] Setting up background image load tracking');
    if (!backgroundImagePath) {
      console.log('[ContractsPostAwardPage] No background image path available');
      return;
    }

    // Create image element to test loading
    const img = new Image();
    img.onload = () => {
      console.log('[ContractsPostAwardPage] Background image loaded successfully:', backgroundImagePath);
    };
    img.onerror = (error) => {
      console.error('[ContractsPostAwardPage] Error loading background image:', backgroundImagePath, error);
    };
    img.src = backgroundImagePath;
    console.log('[ContractsPostAwardPage] Attempting to load background image:', backgroundImagePath);
  }, [backgroundImagePath]);

  // Effect for button visibility animation (remains the same)
  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const handleStateChange = (newState) => {
    console.log("[ContractsPostAwardPage] handleStateChange called:", {
      from: currentState,
      to: newState,
      timestamp: new Date().toISOString()
    });
    setCurrentState(newState);
    console.log("[ContractsPostAwardPage] State change completed");
  };

  // --- Modal Trigger Handlers ---
  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ContractsPostAwardPage] Attempting to open modal: ${modalId}`);
    console.log(`[ContractsPostAwardPage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  // --- End Modal Trigger Handlers ---
  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path
  // Map organization to theme folder, fallback to 'default' if not available
  const organizationId = currentPage?.organization_id;
  console.log('[ContractsPostAwardPage] === VERBOSE LOGGING ===');
  console.log('[ContractsPostAwardPage] Current page data:', currentPage);
  console.log('[ContractsPostAwardPage] Using organization ID for background image:', organizationId);
  console.log('[ContractsPostAwardPage] Page sector ID state:', pageSectorId);
  
  // Map organization ID to theme name
  // Updated to handle the actual organization ID from the database
  const organizationThemeMap = {
    '90cd635a-380f-4586-a3b7-a09103b6df94': 'civils',  // Organizations - EPCM
    '8965e2e0-47b3-4da1-9eaa-fdc1ac2661a1': 'industrial',  // Organizations - Contractors
    '02477804-5d5b-416f-9068-33db504807b8': 'legal',  // Organizations - Judicial
    '02477804-5d5b-416f-9068-33db504807b9': 'default',  // Organizations - Shared
    '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1': 'default',  // Organizations - All
    'org-organisations-epcm-uuid': 'civils', // Handle the actual EPCM organization ID
    'org-organisations-all-uuid': 'default', // Handle the all organizations ID
  };
  
  const themeName = organizationId ? organizationThemeMap[organizationId] || 'default' : 'default';
  console.log('[ContractsPostAwardPage] Organization ID to theme mapping:', organizationId, '->', themeName);
  console.log('[ContractsPostAwardPage] Available organization mappings:', Object.keys(organizationThemeMap));
  
  // Image file name is based on page prefix (00435.png)
  const imageFileName = '00435.png';
  console.log('[ContractsPostAwardPage] Image file name:', imageFileName);
  
  // Try to get image from theme folder first, fallback to default if not found
  // We're using themeName directly as the folder name for the image
  const themedImagePath = getThemedImagePath(imageFileName, themeName);
  console.log('[ContractsPostAwardPage] getThemedImagePath called with:', imageFileName, themeName);
  console.log('[ContractsPostAwardPage] Generated themed background image path:', themedImagePath);
  
  // For now, use the themed path directly. In a production environment, we would check if the image exists
  // and fall back to default if it doesn't. However, for this implementation, we'll assume the image exists.
  const backgroundImagePath = themedImagePath;
  console.log('[ContractsPostAwardPage] Final background image path:', backgroundImagePath);
  console.log('[ContractsPostAwardPage] === END VERBOSE LOGGING ===');

  // Add debugging for image loading
  console.log('[ContractsPostAwardPage] DEBUG: Checking if image file exists at:', backgroundImagePath);
  fetch(backgroundImagePath)
    .then(response => {
      console.log('[ContractsPostAwardPage] DEBUG: Image fetch response:', response.status, response.statusText);
      if (response.ok) {
        console.log('[ContractsPostAwardPage] DEBUG: Image exists and is accessible');
      } else {
        console.log('[ContractsPostAwardPage] DEBUG: Image not found or inaccessible');
      }
    })
    .catch(error => {
      console.log('[ContractsPostAwardPage] DEBUG: Error checking image:', error);
    });

  // Add comprehensive CSS debugging
  console.log('[ContractsPostAwardPage] DEBUG: Background image path being used:', backgroundImagePath);
  console.log('[ContractsPostAwardPage] DEBUG: Page background style object:', pageBackgroundStyle);
  console.log('[ContractsPostAwardPage] DEBUG: zIndex value:', pageBackgroundStyle.zIndex);
  console.log('[ContractsPostAwardPage] DEBUG: position value:', pageBackgroundStyle.position);
  console.log('[ContractsPostAwardPage] DEBUG: backgroundImage value:', pageBackgroundStyle.backgroundImage);
  console.log('[ContractsPostAwardPage] DEBUG: pointerEvents value:', pageBackgroundStyle.pointerEvents);

  // Inline style for background image
  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundImage: `url(${backgroundImagePath})`,
    backgroundSize: "cover",
    backgroundPosition: "center bottom",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: 'fixed',
    zIndex: -1, // Ensure it's behind content
    pointerEvents: 'none', // Don't interfere with clicks
  };

  // Add visual debugging - temporarily make background visible for debugging
  console.log('[ContractsPostAwardPage] DEBUG: Adding visual debugging styles');
  setTimeout(() => {
    const bgElement = document.querySelector('.contracts-post-award-page');
    if (bgElement) {
      console.log('[ContractsPostAwardPage] DEBUG: Background element found, adding border for visibility');
      // Temporarily add a border to see if element exists
      bgElement.style.border = '5px solid red';
      console.log('[ContractsPostAwardPage] DEBUG: Background element style:', bgElement.style.cssText);
      
      // Force the background to be behind everything
      bgElement.style.zIndex = '-1';
      console.log('[ContractsPostAwardPage] DEBUG: Forced z-index to -1');
    } else {
      console.log('[ContractsPostAwardPage] DEBUG: Background element NOT found');
    }
  }, 100);
  
  console.log('[ContractsPostAwardPage] Page background style:', pageBackgroundStyle);

  // Log render attempt
  console.log("[ContractsPostAwardPage] About to render component:", {
    currentState,
    isButtonContainerVisible,
    isSettingsInitialized,
    pageSectorId,
    backgroundImagePath
  });

  return (
    <div
      className="contracts-post-award-page page-background"
      style={pageBackgroundStyle}
    >
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container - Using Common CSS Classes */}
          <div className="navigation-container">
            <div className="nav-row">
              {/* State Buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => {
                  console.log("[ContractsPostAwardPage] Agents button clicked - RENDER DEBUG");
                  handleStateChange("agents");
                }}
              >
                Agents
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upserts" ? "active" : ""}`}
                onClick={() => {
                  console.log("[ContractsPostAwardPage] Upserts button clicked - RENDER DEBUG");
                  handleStateChange("upserts");
                }}
              >
                Upserts
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => {
                  console.log("[ContractsPostAwardPage] Workspace button clicked - RENDER DEBUG");
                  handleStateChange("workspace");
                }}
              >
                Workspace
              </button>
            </div>
            <button className="nav-button primary">Contracts Post-Award</button>
          </div>

          {/* Modal Button Container - Using Common CSS Classes */}
          <div
            className={`modal-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action Buttons based on state */}
            {currentState === "agents" && (
              <>
                {/* --- Minutes Compile Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('MinutesCompileModal', { 
                    modalTitle: "Minutes Compilation",
                    triggerPage: "0435-contracts-post-award"
                  })}
                >
                  📋 Minutes Compilation
                </button>
                {/* --- Correspondence Reply Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('CorrespondenceReplyModal', { 
                    modalTitle: "Correspondence Reply",
                    triggerPage: "0435-contracts-post-award"
                  })}
                >
                  ✉️ Correspondence Reply
                </button>
              </>
            )}
            {currentState === "upserts" && (
              <>
                {/* --- Upload Files Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertFileModal', {
                    modalTitle: "Upload Files",
                    triggerPage: "0435-contracts-post-award"
                  })}
                >
                  📄 Upload Files
                </button>
                {/* --- Import from URL Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertUrlModal', { 
                    modalTitle: "Import from URL",
                    triggerPage: "0435-contracts-post-award"
                  })}
                >
                  🌐 Import from URL
                </button>
                {/* --- Cloud Import Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertCloudModal', { 
                    modalTitle: "Cloud Import",
                    triggerPage: "0435-contracts-post-award"
                  })}
                >
                  ☁️ Cloud Import
                </button>
                {/* --- Advanced/Bulk Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('UpsertUnstructuredModal', { 
                    modalTitle: "Advanced/Bulk Processing",
                    triggerPage: "0435-contracts-post-award"
                  })}
                >
                  ⚙️ Advanced/Bulk
                </button>
              </>
            )}
            {currentState === "workspace" && (
               <>
                 {/* --- Contractor Setup Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('ContractSetupModal', { 
                    modalTitle: "Contractor Setup",
                    triggerPage: "0435-contracts-post-award"
                  })}
                >
                  📝 Contractor Setup
                </button>
                {/* --- Working Contractor Details Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() => handleOpenModal('WorkingContractorDetailsModal', { 
                    modalTitle: "Working Contractor Details",
                    triggerPage: "0435-contracts-post-award"
                  })}
                >
                  👷 Working Contractor
                </button>
                  {/* WorkspaceChatbot moved outside */}
                </>
             )}
             {/* AgentChatbot moved outside */}
             {/* UpsertChatbot moved outside */}
           </div>
         </div>
       </div>
      {/* LangChain Chatbot - Full implementation - Production Safe - Always render when state is selected */}
      {currentState && (
        <div className="chatbot-container-wrapper" style={{
          position: 'fixed',
          bottom: '10px', // Same distance as logout button
          right: '20px',
          zIndex: 6000,
          pointerEvents: 'none',
          // Force visibility to override any conflicting styles
          visibility: 'visible',
          opacity: 1,
          display: 'block'
        }}>
          <div style={{
            pointerEvents: 'auto',
            // Ensure proper rendering on all environments
            transform: 'translateZ(0)',
            willChange: 'transform'
          }}>
            <ChatbotBase
              pageId="0435-contracts-post-award"
              disciplineCode="00435"
              userId="demo-user-001"
              chatType={currentState === 'agents' ? 'agent' :
                       currentState === 'upserts' ? 'upsert' : 'workspace'}
              title={`${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
              welcomeMessage="Ask me anything about your tasks. I'm here to help!"
              enableDocumentCount={currentState === 'agents'}
              enableCitations={true}
              // Force enable for debugging across all environments
              autoFocus={true}
            />
          </div>
        </div>
      )}
      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <>
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        </>
      ) : (
        <p>Loading Accordion...</p>
      )}
      {/* Logout Button - Using Common CSS Class */}
      <button
        onClick={handleLogout}
        className="logout-button"
      >
        <svg
          className="logout-icon"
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
      {/* Modal container removed - handled by ModalProvider */}
    </div>
  );
};

// Export the component as named export
export const ContractsPostAwardPage = ContractsPostAwardPageComponent;
