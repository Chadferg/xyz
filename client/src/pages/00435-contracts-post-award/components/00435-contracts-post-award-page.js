/**
 * Contracts Post-Award Page Component - Based on 2075-inspection structure
 */

import React, { useState, useEffect, lazy, Suspense } from "react";
import ChatbotBase from "@components/chatbots/base/ChatbotBase";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js'; // Corrected path
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
// Import the default background image directly using a relative path for contracts post-award page
// Background image is now referenced directly via public path, no import needed
// Import Chatbots

// Import page-specific CSS
import "../../../common/css/pages/00435-contracts-post-award/00435-pages-style.css";
// TODO: Import 0435-specific modal handlers/system if needed

const ContractsPostAwardPageComponent = () => {
  // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ContractsPostAwardPage DEBUG] useEffect init started."); // Updated log
      
      // DEBUG: Check for grid system and CSS conflicts
      console.log("[ContractsPostAwardPage DEBUG] Checking grid system availability...");
      const gridElements = document.querySelectorAll('.layout-grid, .layout-grid--two-column, .layout-grid--three-column');
      console.log("[ContractsPostAwardPage DEBUG] Grid elements found:", gridElements.length);
      
      // DEBUG: Check for chatbot CSS conflicts
      console.log("[ContractsPostAwardPage DEBUG] Checking chatbot CSS conflicts...");
      const chatbotStyles = [];
      const stylesheets = Array.from(document.styleSheets);
      stylesheets.forEach((sheet, index) => {
        try {
          const rules = Array.from(sheet.cssRules || sheet.rules || []);
          rules.forEach(rule => {
            if (rule.selectorText && rule.selectorText.includes('chatbot')) {
              chatbotStyles.push({
                sheet: index,
                selector: rule.selectorText,
                width: rule.style.width,
                height: rule.style.height
              });
            }
          });
        } catch (e) {
          console.log("[ContractsPostAwardPage DEBUG] Cannot access stylesheet:", e.message);
        }
      });
      console.log("[ContractsPostAwardPage DEBUG] Chatbot CSS rules found:", chatbotStyles);
      
      try {
        console.log(
          "[ContractsPostAwardPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[ContractsPostAwardPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[ContractsPostAwardPage DEBUG] Settings applied."); // DO NOT CALL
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
        console.error("[ContractsPostAwardPage DEBUG] Error Name:", error?.name); // Updated log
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
    console.log("[ContractsPostAwardPage DEBUG] Called init() function."); // Updated log

    // Auth listener setup (Keep commented out for now)
    /* ... */

    // Cleanup function
    return () => {
      /* ... */
    };
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    // Always make the container visible after initial load
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Log state changes for debugging
  useEffect(() => {
    console.log('[ContractsPostAwardPage] Current state changed to:', currentState);
  }, [currentState]);

  const handleStateChange = (newState) => {
    console.log('[ContractsPostAwardPage] State button clicked:', newState);
    console.log('[ContractsPostAwardPage] Button event received - checking CSS pointer events');
    console.log('[ContractsPostAwardPage] Current state before change:', currentState);
    
    // Add debugging for CSS pointer events
    const navContainer = document.querySelector('.A-0435-navigation-container');
    const navRow = document.querySelector('.A-0435-nav-row');
    if (navContainer) {
      const computedStyle = window.getComputedStyle(navContainer);
      console.log('[ContractsPostAwardPage] Navigation container pointer-events:', computedStyle.pointerEvents);
    }
    if (navRow) {
      const computedStyle = window.getComputedStyle(navRow);
      console.log('[ContractsPostAwardPage] Navigation row pointer-events:', computedStyle.pointerEvents);
    }
    
    setCurrentState(newState);
    console.log('[ContractsPostAwardPage] State change completed to:', newState);
  };

  // --- Modal Trigger Handlers ---
  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ContractsPostAwardPage] Attempting to open modal: ${modalId}`);
    console.log(`[ContractsPostAwardPage] Modal Props:`, modalProps);
    openModal(modalId, modalProps);
  };

  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('00435.png');

  // Inline style for background image
  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    zIndex: -1, // Ensure it's behind content
  };

  return (
    <div
      className="contracts-post-award-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%'
      }}
    >
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
      {/* Navigation Container - Ensure always inspectable */}
      <div className="A-0435-navigation-container">
        <div className="A-0435-nav-row">
          {/* State Buttons */}
          <button
            type="button"
            className={`state-button ${currentState === "agents" ? "active" : ""}`}
            onClick={() => handleStateChange("agents")}
          >
            Agents
          </button>
          <button
            type="button"
            className={`state-button ${currentState === "upserts" ? "active" : ""}`}
            onClick={() => handleStateChange("upserts")}
          >
            Upserts
          </button>
          <button
            type="button"
            className={`state-button ${currentState === "workspace" ? "active" : ""}`}
            onClick={() => handleStateChange("workspace")}
          >
            Workspace
          </button>
        </div>
        <button className="nav-button primary">Contracts Post-Award</button>
      </div>

          {/* Modal Button Container - Using dynamic grid system */}
          <div
            className={`modal-button-container ${isButtonContainerVisible ? "visible" : ""}`}
            style={{ pointerEvents: 'auto' }}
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
              </>
            )}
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
          width: 'auto',
          height: 'auto'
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
              exampleQueries={
                currentState === 'agents'
                  ? [
                      "What tasks are due this week?",
                      "Summarize the latest project updates",
                      "Create a task list for the upcoming milestone",
                      "What are the key action items from the last meeting?"
                    ]
                  : currentState === 'upserts'
                  ? [
                      "Upload the new contract documents",
                      "Import files from the shared folder",
                      "Process the latest correspondence",
                      "Add these technical specifications to the knowledge base"
                    ]
                  : [
                      "Show me the current project status",
                      "What are the upcoming deadlines?",
                      "Display the team member assignments",
                      "Provide an overview of the budget allocation"
                    ]
              }
              enableDocumentCount={currentState === 'agents'}
              enableCitations={true}
              // Force enable for debugging across all environments
              autoFocus={true}
              theme={{
                primary: "#ffa500", // Orange to match logout button
                secondary: "#ff8c00", // Darker orange for hover states
                accent: "#ff4500",
                background: "white", // Pure white to match logout button and ensure no translucency
                border: "#FFE8CC",
                text: "#333",
                welcome: "#8B4513"
              }}
              // DEBUG: Add callback to log chatbot rendering
              onMessageSent={(message) => {
                console.log('[ContractsPostAwardPage DEBUG] Chatbot message sent:', message);
                const chatbotElement = document.querySelector('.document-chatbot-container');
                if (chatbotElement) {
                  const computedStyle = window.getComputedStyle(chatbotElement);
                  console.log('[ContractsPostAwardPage DEBUG] Chatbot computed dimensions:', {
                    width: computedStyle.width,
                    height: computedStyle.height,
                    position: computedStyle.position,
                    zIndex: computedStyle.zIndex
                  });
                }
              }}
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
      
      {/* Logout Button */}
      <button
        id="logout-button"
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
