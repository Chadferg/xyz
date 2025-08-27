/**
 * Contracts Pre-Award Page Component - Based on 00435 architecture pattern
 */

import React, { useState, useEffect } from "react";
import { createAgentChatbot, createUpsertChatbot, createWorkspaceChatbot, createDocumentChatbot } from '@components/chatbots/chatbotService.js';
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js';
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";

// Import page-specific CSS
import "../../../common/css/pages/00425-contracts-pre-award/00425-pages-style.css";

const ContractsPreAwardPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ContractsPreAwardPage DEBUG] useEffect init started.");
      
      // DEBUG: Check for grid system and CSS conflicts
      console.log("[ContractsPreAwardPage DEBUG] Checking grid system availability...");
      const gridElements = document.querySelectorAll('.layout-grid, .layout-grid--two-column, .layout-grid--three-column');
      console.log("[ContractsPreAwardPage DEBUG] Grid elements found:", gridElements.length);
      
      try {
        console.log("[ContractsPreAwardPage DEBUG] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[ContractsPreAwardPage DEBUG] AFTER settingsManager.initialize()");
        console.log("[ContractsPreAwardPage DEBUG] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[ContractsPreAwardPage DEBUG] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error("[ContractsPreAwardPage DEBUG] Error during settings initialization:", error);
        console.error("[ContractsPreAwardPage DEBUG] Error Name:", error?.name);
        console.error("[ContractsPreAwardPage DEBUG] Error Message:", error?.message);
        console.error("[ContractsPreAwardPage DEBUG] Error Stack:", error?.stack);
      }
    };

    console.log("[ContractsPreAwardPage DEBUG] Calling init() function...");
    init();
    console.log("[ContractsPreAwardPage DEBUG] Called init() function.");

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
    console.log('[ContractsPreAwardPage] Current state changed to:', currentState);
  }, [currentState]);

  const handleStateChange = (newState) => {
    console.log('[ContractsPreAwardPage] State button clicked:', newState);
    console.log('[ContractsPreAwardPage] Button event received - checking CSS pointer events');
    console.log('[ContractsPreAwardPage] Current state before change:', currentState);
    
    // Add debugging for CSS pointer events
    const navContainer = document.querySelector('.A-0425-navigation-container');
    const navRow = document.querySelector('.A-0425-nav-row');
    if (navContainer) {
      const computedStyle = window.getComputedStyle(navContainer);
      console.log('[ContractsPreAwardPage] Navigation container pointer-events:', computedStyle.pointerEvents);
    }
    if (navRow) {
      const computedStyle = window.getComputedStyle(navRow);
      console.log('[ContractsPreAwardPage] Navigation row pointer-events:', computedStyle.pointerEvents);
    }
    
    setCurrentState(newState);
    console.log('[ContractsPreAwardPage] State change completed to:', newState);
  };

  // --- Modal Trigger Handlers ---
  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[ContractsPreAwardPage] Attempting to open modal: ${modalId}`);
    console.log(`[ContractsPreAwardPage] Modal Props:`, modalProps);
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
  const backgroundImagePath = getThemedImagePath('00425.png');

  return (
    <div
      className="contracts-pre-award-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
      }}
    >
      {/* Main Layout Structure */}
      <div className="content-wrapper" style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'center', 
        alignItems: 'center',
        width: '100%',
        flex: 1
      }}>
        <div className="main-content">
          {/* Navigation Container - Ensure always inspectable */}
          <div className="A-0425-navigation-container">
            <div className="A-0425-nav-row">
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
            <button className="nav-button primary">Contracts Pre-Award</button>
          </div>

          {/* Modal Button Container - Using dynamic grid system */}
          <div className="content-wrapper-centered">
            <div
              className={`A-0425-button-container ${isButtonContainerVisible ? "visible" : ""}`}
            >
              {/* Action Buttons based on state */}
              {currentState === "agents" && (
                <>
                  {/* Placeholder buttons for Agents state */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('AgentAction1Modal', { 
                      modalTitle: "Agent Action 1",
                      triggerPage: "0425-contracts-pre-award"
                    })}
                  >
                    🤖 Agent Action 1
                  </button>
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('AgentAction2Modal', { 
                      modalTitle: "Agent Action 2",
                      triggerPage: "0425-contracts-pre-award"
                    })}
                  >
                    📊 Agent Action 2
                  </button>
                </>
              )}
              {currentState === "upserts" && (
                <>
                  {/* Placeholder buttons for Upserts state */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('UpsertAction1Modal', {
                      modalTitle: "Upsert Action 1",
                      triggerPage: "0425-contracts-pre-award"
                    })}
                  >
                    📄 Upsert Action 1
                  </button>
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('UpsertAction2Modal', { 
                      modalTitle: "Upsert Action 2",
                      triggerPage: "0425-contracts-pre-award"
                    })}
                  >
                    🌐 Upsert Action 2
                  </button>
                </>
              )}
              {currentState === "workspace" && (
                <>
                  {/* Placeholder button for Workspace state */}
                  <button
                    type="button"
                    className="modal-trigger-button"
                    onClick={() => handleOpenModal('WorkspaceAction1Modal', { 
                      modalTitle: "Workspace Action 1",
                      triggerPage: "0425-contracts-pre-award"
                    })}
                  >
                    ⚙️ Workspace Action 1
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Document Chatbot - Always available for document-related operations */}
      <div className="document-chatbot-container-wrapper" style={{
        position: 'fixed',
        bottom: '70px', // Above logout button
        right: '20px',
        zIndex: 5999,
        visibility: 'visible',
        opacity: 1,
        width: 'auto',
        height: 'auto'
      }}>
        {createDocumentChatbot({
          pageId: "0425-contracts-pre-award",
          disciplineCode: "00425",
          userId: "demo-user-001",
          title: "Document Chat",
          welcomeMessage: "Ask me anything about your contract documents. I can help you find information, summarize content, and answer questions about your uploaded files.",
          exampleQueries: [
            "What documents were uploaded today?",
            "Find documents about important terms",
            "Summarize the latest document",
            "Show me all contracts from this month"
          ],
          autoFocus: false,
          theme: {
            primary: "#FF8C00",
            secondary: "#FFA500",
            accent: "#FF4500",
            background: "white",
            border: "#FFE8CC",
            text: "#333",
            welcome: "#8B4513"
          }
        })}
      </div>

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
export const ContractsPreAwardPage = ContractsPreAwardPageComponent;
