/**
 * Quality Control Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
import { useModal } from '@components/modal/hooks/00170-useModal'; // Import useModal using alias

// Import chatbot components
import { createAgentChatbot, createUpsertChatbot, createWorkspaceChatbot } from '@components/chatbots/chatbotService.js';

// Import CSS
import "../../../common/css/pages/02250-quality-control/02250-pages-style.css"; // Added CSS import

const QualityControlPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[QualityControlPage 2250 DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[QualityControlPage 2250 DEBUG] BEFORE settingsManager.initialize()"
        ); // Updated log
        await settingsManager.initialize();
        console.log(
          "[QualityControlPage 2250 DEBUG] AFTER settingsManager.initialize()"
        ); // Updated log
        console.log(
          "[QualityControlPage 2250 DEBUG] BEFORE setIsSettingsInitialized(true)"
        ); // Updated log
        setIsSettingsInitialized(true);
        console.log(
          "[QualityControlPage 2250 DEBUG] AFTER setIsSettingsInitialized(true)"
        ); // Updated log
      } catch (error) {
        console.error(
          "[QualityControlPage 2250 DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[QualityControlPage 2250 DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[QualityControlPage 2250 DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[QualityControlPage 2250 DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[QualityControlPage 2250 DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[QualityControlPage 2250 DEBUG] Called init() function."); // Updated log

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
  const backgroundImagePath = getThemedImagePath('02250.png');

  return (
    <div
      className="quality-control-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%',
        zIndex: -1, // Ensure it's behind content
      }}
    >
      {/* Updated class */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-2250-navigation-container">
            {" "}
            {/* Updated class */}
            <div className="A-2250-nav-row">
              {" "}
              {/* Updated class */}
              {/* State buttons matching 2075 */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents {/* Renamed */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                Upsert {/* Renamed */}
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace {/* Renamed */}
              </button>
            </div>
            {/* Page Title */}
            <button className="nav-button primary">Quality Control</button>
          </div>

          {/* Button container */}
          <div
            className={`A-2250-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching 2075 structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-2250-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("QualityControlUpsertUrlModal", { triggerPage: 'QualityControl' }) // Use modal_key
                  }
                >
                  Upsert URL
                </button>
                <button
                  type="button"
                  className="A-2250-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("QualityControlUpsertPdfModal", { triggerPage: 'QualityControl' }) // Use modal_key
                  }
                >
                  Upsert PDF
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-2250-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("QualityControlMinutesCompileModal", { triggerPage: 'QualityControl' }) // Use modal_key
                  }
                >
                  Compile Minutes
                </button>
                {/* Method Statement button removed based on Safety template */}
                <button
                  type="button"
                  className="A-2250-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("QualityControlRiskAssessmentModal", { triggerPage: 'QualityControl' }) // Use modal_key
                  }
                >
                  Risk Assessment
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-2250-modal-trigger-button" // Updated class name
                onClick={() => openModal("developmentModal", { triggerPage: 'QualityControl' })}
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
        className="A-2250-logout-button" /* Updated class */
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
        {currentState === "workspace" && createWorkspaceChatbot({
          pageId: "02250-quality-control",
          disciplineCode: "02250",
          userId: "user123" // Should be replaced with actual user context, e.g. currentUser?.id
        })}
        {currentState === "upsert" && createUpsertChatbot({
          pageId: "02250-quality-control",
          disciplineCode: "02250",
          userId: "user123" // Should be replaced with actual user context, e.g. currentUser?.id
        })}
        {currentState === "agents" && createAgentChatbot({
          pageId: "02250-quality-control",
          disciplineCode: "02250",
          userId: "user123" // Should be replaced with actual user context, e.g. currentUser?.id
        })}
      </div>

    </div>
  );
};

// Export the component as default
export default QualityControlPageComponent;
