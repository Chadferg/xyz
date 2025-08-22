/**
 * Security Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from '@components/modal/hooks/00170-useModal'; // Import useModal using alias

// Import chatbot components
import ChatbotBase from "@components/chatbots/base/ChatbotBase.js";

// Import CSS
import "../../../common/css/pages/02500-security/02500-pages-style.css";

const SecurityPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Security Page";
  }, []);
 // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[SecurityPage 2500 DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[SecurityPage 2500 DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[SecurityPage 2500 DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[SecurityPage 2500 DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[SecurityPage 2500 DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[SecurityPage 2500 DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[SecurityPage 2500 DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[SecurityPage 2500 DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[SecurityPage 2500 DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[SecurityPage 2500 DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[SecurityPage 2500 DEBUG] Called init() function."); // Updated log

    // TODO: Add Auth listener setup if needed for this page

    // Cleanup function
    return () => {
      // Cleanup logic if needed
    };
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const handleStateChange = (newState) => {
    // Toggle logic: if clicking the same button, deactivate; otherwise, activate new state.
    setCurrentState(prevState => prevState === newState ? null : newState);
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
  const backgroundImagePath = getThemedImagePath('02500.png');

  return (
    <div
      className="security-page page-background"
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
          {/* Navigation Container */}
          <div className="A-2500-navigation-container">
            <div className="A-2500-nav-row">
              {/* State buttons */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                Upsert
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace
              </button>
            </div>
            {/* Page Title */}
            <button className="nav-button primary">Security</button>
          </div>

          {/* Button container */}
          <div
            className={`A-2500-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-2500-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("SecurityUpsertUrlModal", { triggerPage: 'Security' }) // Use modal_key
                  }
                >
                  Upsert URL {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-2500-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("SecurityUpsertPdfModal", { triggerPage: 'Security' }) // Use modal_key
                  }
                >
                  Upsert PDF {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-2500-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("SecurityMinutesCompileModal", { triggerPage: 'Security' }) // Use modal_key
                  }
                >
                  Compile Minutes {/* Updated title */}
                </button>
                {/* Method Statement button removed based on Safety template */}
                <button
                  type="button"
                  className="A-2500-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("SecurityRiskAssessmentModal", { triggerPage: 'Security' }) // Use modal_key
                  }
                >
                  Risk Assessment {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-2500-modal-trigger-button" // Updated class name
                onClick={() => openModal("developmentModal", { triggerPage: 'Security' })}
              >
                Development Info
              </button>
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
        className="A-2500-logout-button"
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
      {/* Modal container removed - handled by ModalProvider */}
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}

      {/* Conditionally Render Chatbots based on state */}
      <div className="chatbot-container">
        {/* Use ChatbotBase for all states */}
        {currentState && (
          <ChatbotBase 
            pageId="02500-security"
            disciplineCode="02500"
            userId="user-placeholder" // TODO: Replace with actual user ID from auth context
            chatType={
              currentState === "agents" ? "agent" :
              currentState === "upsert" ? "upsert" :
              currentState === "workspace" ? "workspace" : "document"
            }
          />
        )}
      </div>

    </div> 
  );
};

// Export the component as default
export default SecurityPageComponent;
