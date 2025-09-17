/**
 * Inspection Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
import { useModal } from '../../../components/modal/hooks/00170-useModal.js'; // Added prefix and .js extension

// Import chatbot components

// Import CSS
import "../../../common/css/pages/02075-inspection/02075-pages-style.css"; // Added CSS import

const InspectionPageComponent = () => { // Renamed component
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Inspection Page";
  }, []);
 // Default state already null, no change needed here
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[InspectionPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[InspectionPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[InspectionPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[InspectionPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[InspectionPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
        console.error("[InspectionPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[InspectionPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[InspectionPage DEBUG] Error Stack:", error?.stack); // Updated log
      } catch (error) {
        console.error("[InspectionPage DEBUG] Error during initialization:", error);
      }
    };
    console.log("[InspectionPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[InspectionPage DEBUG] Called init() function."); // Updated log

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

  // Define class string for button container
  const buttonContainerClasses = `A-2075-button-container ${isButtonContainerVisible ? "visible" : ""}`;

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('02075.png');

  return (
    <div
      className="inspection-page page-background" // Updated class name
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
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-2075-navigation-container"> {/* Updated class name */}
            <div className="A-2075-nav-row"> {/* Updated class name */}
              {/* State buttons matching 2075 */}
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
            <button className="nav-button primary">Inspection</button>
          </div>

          {/* Page Header */}
          <div className="inspection-header">
            <div className="inspection-header-content">
              <div className="inspection-header-icon">
                <i className="bi bi-clipboard-check"></i>
              </div>
              <div className="inspection-header-text">
                <h1 style={{ color: "black" }}>Safety Inspections</h1>
                <p style={{ color: "black" }}>Comprehensive safety inspection management and tracking system</p>
              </div>
            </div>
          </div>

          {/* Button container */}
          <div
            className={buttonContainerClasses} // Use the variable here
          >
            {/* Action buttons matching 2075 structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-2075-modal-trigger-button"
                  onClick={() =>
                    openModal("InspectionUpsertUrlModal", { 
                      triggerPage: 'Inspection',
                      config: {
                        chatbot_id: 'inspection-url-upsert',
                      }
                    })
                  }
                >
                  Upsert URL {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-2075-modal-trigger-button"
                  onClick={() =>
                    openModal("InspectionUpsertPdfModal", { 
                      triggerPage: 'Inspection',
                      config: {
                        chatbot_id: 'inspection-upsert',
                      }
                    })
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
                  className="A-2075-modal-trigger-button"
                  onClick={() =>
                    openModal("SafetyMinutesCompileModal", { triggerPage: 'Inspection' }) // Use modal_key from Safety
                  }
                >
                  Compile Minutes {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-2075-modal-trigger-button"
                  onClick={() =>
                    openModal("A-2075-03-02-modal-method-statmt", { triggerPage: 'Inspection' })
                  }
                >
                  Method Statement {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-2075-modal-trigger-button"
                  onClick={() =>
                    openModal("SafetyRiskAssessmentModal", { triggerPage: 'Inspection' }) // Use modal_key from Safety
                  }
                >
                  Risk Assessment {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-2075-modal-trigger-button"
                onClick={() => openModal("developmentModal", { triggerPage: 'Inspection' })}
              >
                Open Development Modal {/* Updated title */}
              </button>
            )}
          </div>
        </div>
      </div>
      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <React.Fragment>
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        </React.Fragment>
      ) : (
        <React.Fragment>
          <p>Loading Accordion...</p>
        </React.Fragment>
      )}
      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-2075-logout-button"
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
        {currentState === "workspace" && <WorkspaceChatbot />}
        {currentState === "upsert" && <UpsertChatbot />}
        {currentState === "agents" && <AgentChatbot />}
      </div>

    </div> 
  );
};

// Export the component as default
export default InspectionPageComponent;
