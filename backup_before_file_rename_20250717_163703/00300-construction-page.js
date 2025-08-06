/**
 * Construction Page Component - Based on 1000-electrical structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js'; // Corrected path
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
// Import the default background image directly using a relative path for construction page
// Background image is now referenced directly via public path, no import needed
// Import Chatbots with new names

// Import page-specific CSS
import "../../../common/css/pages/00300-construction/00300-pages-style.css";

const PAGE_ID = "0300-construction"; // Use full page ID

const ConstructionPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title
  useEffect(() => {
    document.title = "Construction Page";
  }, []);
 // Default state to null
  // Remove chatbotFlowIds state as children will fetch their own IDs
  // const [chatbotFlowIds, setChatbotFlowIds] = useState({});
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ConstructionPage DEBUG] useEffect init started.");
      try {
        console.log(
          "[ConstructionPage DEBUG] BEFORE settingsManager.initialize()"
        );
        await settingsManager.initialize();
        console.log(
          "[ConstructionPage DEBUG] AFTER settingsManager.initialize()"
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[ConstructionPage DEBUG] Settings applied."); // DO NOT CALL
        console.log(
          "[ConstructionPage DEBUG] BEFORE setIsSettingsInitialized(true)"
        );
        setIsSettingsInitialized(true);
        console.log(
          "[ConstructionPage DEBUG] AFTER setIsSettingsInitialized(true)"
        );
      } catch (error) {
        console.error(
          "[ConstructionPage DEBUG] Error during settings initialization:",
          error
        );
        console.error("[ConstructionPage DEBUG] Error Name:", error?.name);
        console.error(
          "[ConstructionPage DEBUG] Error Message:",
          error?.message
        );
        console.error("[ConstructionPage DEBUG] Error Stack:", error?.stack);
      }
    };
    console.log("[ConstructionPage DEBUG] Calling init() function...");
    init();
    console.log("[ConstructionPage DEBUG] Called init() function.");

    // TODO: Add Auth listener setup if needed for this page

    // Cleanup function
    return () => {
      // Cleanup logic if needed
    };
  }, []); // Keep original dependency array

  // Removed the useEffect block that fetched chatbot IDs in the parent

  // Effect for button visibility animation
  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const handleStateChange = (newState) => {
    setCurrentState(newState);
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Inline style for background image
  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    zIndex: -1, // Ensure it's behind content
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('00300.png');

  return (
    <div
      className="construction-page page-background"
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
          {/* Navigation Container */}
          <div className="A-0300-navigation-container">
            <div className="A-0300-nav-row">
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
            <button className="nav-button primary">Construction</button>
          </div>

          {/* Button container */}
          <div
            className={`A-0300-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons */}
            {currentState === "upsert" && (
              <>
                {/* Upsert buttons re-added */}
                <button
                  type="button"
                  className="A-0300-modal-trigger-button"
                  onClick={() =>
                    openModal("A-0300-01-01-modal-upsert-url", { triggerPage: 'Construction' }) // Placeholder ID
                  }
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="A-0300-modal-trigger-button"
                  onClick={() =>
                    openModal("A-0300-01-02-modal-upsert-pdf", { triggerPage: 'Construction' }) // Placeholder ID
                  }
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                {/* Compile Minutes button removed */}
                {/* Method Statement Button (Moved Here) */}
                <button
                  type="button"
                  className="A-0300-modal-trigger-button"
                  onClick={() =>
                    openModal("A-0300-03-02-modal-method-statmt", { triggerPage: 'Construction' }) // Use correct ID
                  }
                >
                  To be customised
                </button>
                {/* Risk Assessment button added */}
                <button
                  type="button"
                  className="A-0300-modal-trigger-button"
                  onClick={() =>
                    openModal("A-0300-03-03-modal-risk-assessment", { triggerPage: 'Construction' }) // Use updated modal_key
                  }
                >
                  To be customised
                </button>
                {/* Risk Agent button added */}
                <button
                  type="button"
                  className="A-0300-modal-trigger-button"
                  onClick={() =>
                    openModal("A-0300-03-01-modal-risk-agent", { triggerPage: 'Construction' }) // Use new modal_key
                  }
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                {/* Development Info button re-added */}
                 <button
                  type="button"
                  className="A-0300-modal-trigger-button"
                  onClick={() => openModal("A-0300-02-01-modal-development-info", { triggerPage: 'Construction' })} // Use updated modal_key
                >
                  To be customised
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

      {/* Chatbot Container - Renders based on currentState, passing pageId and state */}
      <div className="chatbot-container"> {/* Added className */}
        {currentState === "workspace" && (
          <AdminWorkspaceChatbot pageId={PAGE_ID} state="workspace" />
        )}
        {currentState === "upsert" && (
          <AdminUpsertChatbot pageId={PAGE_ID} state="upsert" />
        )}
        {currentState === "agents" && (
          <AdminAgentChatbot pageId={PAGE_ID} state="agent" />
        )}
      </div>

      {/* Modal container removed - handled by ModalProvider */}
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default ConstructionPageComponent;
