/**
 * Document Control Page Component - Based on 0880 structure
 */

import React, { useState, useEffect } from "react";
// import Background0900 from "./00900-background.js"; // Removed import
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import ChatbotBase from "@components/chatbots/base/ChatbotBase";
// Import placeholder view components
import AgentsView from "./00900-AgentsView.js";
import UpsertView from "./00900-UpsertView.js";
import WorkspaceView from "./00900-WorkspaceView.js";

// Import placeholder modal components
import DocumentDetailsModal from "./modals/00900-DocumentDetailsModal.js";
import DocumentUploadModal from "./modals/00900-DocumentUploadModal.js";
import QaDocInputModal from "./modals/00900-QaDocInputModal.js";

// Import page-specific CSS
import "../../../common/css/pages/00900-document-control/00900-pages-style.css";

const DocumentControlPageComponent = () => {
  // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // State for modal management
  const [openModalKey, setOpenModalKey] = useState(null);

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[DocumentControlPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[DocumentControlPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[DocumentControlPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[DocumentControlPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DocumentControlPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DocumentControlPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DocumentControlPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DocumentControlPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[DocumentControlPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[DocumentControlPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DocumentControlPage DEBUG] Called init() function."); // Updated log

    // TODO: Add Auth listener setup if needed for this page

    // Cleanup function
    return () => {
      // Cleanup logic if needed
    };
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    console.log(
      `[DocumentControlPage DEBUG] currentState changed to: ${currentState}`
    ); // Added log
    setIsButtonContainerVisible(false);
    console.log(
      `[DocumentControlPage DEBUG] isButtonContainerVisible set to false for state: ${currentState}`
    ); // Added log
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
      console.log(
        `[DocumentControlPage DEBUG] isButtonContainerVisible set to true after timeout for state: ${currentState}`
      ); // Added log
    }, 100);
    return () => {
      clearTimeout(timer);
      console.log(
        `[DocumentControlPage DEBUG] Cleanup: Timer cleared for state: ${currentState}`
      ); // Added log
    };
  }, [currentState]);

  const handleStateChange = (newState) => {
    setCurrentState(newState);
  };

  // Modal click handler
  const handleModalClick = (modalKey) => {
    console.log("Opening modal:", modalKey);
    setOpenModalKey(modalKey);
  };

  // Close modal handler
  const handleCloseModal = () => {
    setOpenModalKey(null);
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('00900.png');

  return (
    <div
      className="document-control-page page-background"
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
      <div className="content-wrapper">
        <div className="main-content">
          {/* Render content based on currentState */}
          {currentState === "agents" && <AgentsView />}
          {currentState === "upsert" && <UpsertView />}
          {currentState === "workspace" && <WorkspaceView />}

          {/* Navigation Container */}
          <div className="A-0900-navigation-container">
            {" "}
            {/* Updated class */}
            <div className="A-0900-nav-row">
              {" "}
              {/* Updated class */}
              {/* State buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents {/* Renamed as requested */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                Upsert {/* Renamed as requested */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace {/* Renamed as requested */}
              </button>
            </div>
            {/* Page Title */}
            <button className="nav-button primary">Document Control</button>
          </div>

          {/* Button container */}
          <div
            className={`A-0900-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Action buttons matching structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-0900-modal-trigger-button" // Updated class
                  onClick={
                    () => handleModalClick("A-0900-01-02-modal-document-upload") // Updated target to new modal key
                  }
                  data-modal-target="A-0900-01-02-modal-document-upload" // Updated target
                >
                  Upload Document {/* Updated title */}
                </button>
                {/* Keep other upsert buttons if needed, update targets */}
                <button
                  type="button"
                  className="A-0900-modal-trigger-button" // Updated class
                  onClick={
                    () => handleModalClick("A-0900-01-01-modal-upsert-url") // Keep original target for now
                  }
                  data-modal-target="A-0900-01-01-modal-upsert-url" // Keep original target for now
                >
                  Upsert URL {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-0900-modal-trigger-button" // Updated class
                  onClick={
                    () =>
                      handleModalClick("A-0900-03-01-modal-summarize-doc-input") // Updated target to new modal key
                  }
                  data-modal-target="A-0900-03-01-modal-summarize-doc-input" // Updated target
                >
                  Summarize Document {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-0900-modal-trigger-button" // Updated class
                  onClick={
                    () => handleModalClick("A-0900-03-02-modal-qa-doc-input") // Updated target to new modal key
                  }
                  data-modal-target="A-0900-03-02-modal-qa-doc-input" // Updated target
                >
                  Ask Document Question {/* Updated title */}
                </button>
                {/* Keep other agent buttons if needed, update targets */}
                <button
                  type="button"
                  className="A-0900-modal-trigger-button" // Updated class
                  onClick={
                    () => handleModalClick("A-0900-03-01-modal-minutes-compile") // Keep original target for now
                  }
                  data-modal-target="A-0900-03-01-modal-minutes-compile" // Keep original target for now
                >
                  Compile Minutes {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-0900-modal-trigger-button" // Updated class
                  onClick={
                    () => handleModalClick("A-0900-03-02-modal-method-statmt") // Keep original target for now
                  }
                  data-modal-target="A-0900-03-02-modal-method-statmt" // Keep original target for now
                >
                  Method Statement {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-0900-modal-trigger-button" // Updated class
                  onClick={
                    () => handleModalClick("A-0900-03-03-modal-risk-assess") // Keep original target for now
                  }
                  data-modal-target="A-0900-03-03-modal-risk-assess" // Keep original target for now
                >
                  Risk Assessment {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                <button
                  type="button"
                  className="A-0900-modal-trigger-button" // Updated class
                  onClick={() =>
                    handleModalClick("A-0900-01-01-modal-document-details")
                  } // Updated target to new modal key
                  data-modal-target="A-0900-01-01-modal-document-details" // Updated target
                >
                  View Document Details {/* Updated title */}
                </button>
                {/* Keep other workspace buttons if needed, update targets */}
                <button
                  type="button"
                  className="A-0900-modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("developmentModal")} // Keep original target for now
                  data-modal-target="developmentModal" // Keep original target for now
                >
                  Open Development Modal {/* Updated title */}
                </button>
              </>
            )}
          </div>
        </div>{" "}
        {/* Close main-content */}
      </div>{" "}
      {/* Close content-wrapper */}
      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-2400-logout-button" // Use template style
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
      {/* Chatbot Container - Using base ChatbotBase component */}
      <div className="chatbot-container">
        {currentState && (
          <ChatbotBase 
            pageId="0900-document-control"
            userId={window.currentUser?.id || 'guest'}
            chatType={currentState === 'agents' ? 'agent' : 
                     currentState === 'upsert' ? 'upsert' : 'workspace'}
            title={`Document Control ${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
          />
        )}
      </div>
      {/* Modal container */}
      {/* Render modals based on openModalKey state */}
      {openModalKey === "A-0900-01-01-modal-document-details" && (
        <DocumentDetailsModal isOpen={true} onClose={handleCloseModal} />
      )}
      {openModalKey === "A-0900-01-02-modal-document-upload" && (
        <DocumentUploadModal isOpen={true} onClose={handleCloseModal} />
      )}
      {openModalKey === "A-0900-03-02-modal-qa-doc-input" && (
        <QaDocInputModal isOpen={true} onClose={handleCloseModal} />
      )}
      {/* TODO: Implement modal rendering based on 0900 system */}
      {/* <div id="A-0900-modal-container" className="modal-container-root"></div> */}
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default DocumentControlPageComponent;
