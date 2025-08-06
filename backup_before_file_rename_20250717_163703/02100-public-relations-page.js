/**
 * Public Relations Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from '@components/modal/hooks/00170-useModal'; // Import useModal using alias

// Import chatbot components

// Import CSS
import "../../../common/css/pages/02100-public-relations/02100-pages-style.css"; // Added CSS import

const PublicRelationsPageComponent = () => {
  // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[PublicRelationsPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[PublicRelationsPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[PublicRelationsPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[PublicRelationsPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[PublicRelationsPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[PublicRelationsPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[PublicRelationsPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[PublicRelationsPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[PublicRelationsPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[PublicRelationsPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[PublicRelationsPage DEBUG] Called init() function."); // Updated log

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
  const backgroundImagePath = getThemedImagePath('02100.png');

  return (
    <div
      className="public-relations-page page-background" // Updated class name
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
      {" "}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-2100-navigation-container">
            {" "}
            {/* Updated class name */}
            <div className="A-2100-nav-row">
              {" "}
              {/* Updated class name */}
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
            <button className="nav-button primary">Public Relations</button>
          </div>

          {/* Button container */}
          <div
            className={`A-2100-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-2100-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("PublicRelationsUpsertUrlModal", { triggerPage: 'PublicRelations' }) // Use modal_key
                  }
                >
                  Upsert URL
                </button>
                <button
                  type="button"
                  className="A-2100-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("PublicRelationsUpsertPdfModal", { triggerPage: 'PublicRelations' }) // Use modal_key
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
                  className="A-2100-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("PublicRelationsMinutesCompileModal", { triggerPage: 'PublicRelations' }) // Use modal_key
                  }
                >
                  Compile Minutes
                </button>
                {/* Method Statement button removed based on Safety template */}
                <button
                  type="button"
                  className="A-2100-modal-trigger-button" // Updated class name
                  onClick={() =>
                    openModal("PublicRelationsRiskAssessmentModal", { triggerPage: 'PublicRelations' }) // Use modal_key
                  }
                >
                  Risk Assessment
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-2100-modal-trigger-button" // Updated class name
                onClick={() => openModal("developmentModal", { triggerPage: 'PublicRelations' })}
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
        className="A-2100-logout-button" /* Updated class name */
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
export default PublicRelationsPageComponent;
