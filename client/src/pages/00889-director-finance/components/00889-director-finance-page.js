/**
 * Director Finance Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
// Import Chatbots
// Import CSS
import "../../../common/css/pages/00884-1-director-finance/00884-1-pages-style.css";
// TODO: Import 00889-director-finance specific modal handlers/system if needed

const DirectorFinancePageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect to set page title and reset state on mount
  useEffect(() => {
    console.log("[DirectorFinancePage DEBUG] Component mounting - setting title and resetting state");
    document.title = "Director Finance";
    
    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);

    // Cleanup function (optional, but good practice for consistency)
    return () => {
      console.log("[DirectorFinancePage DEBUG] Component unmounting");
      // Potentially reset document title or other global states if necessary
    };
  }, []); // Empty dependency array ensures this runs only on mount/unmount

  // Effect for initialization (separate from state reset)
  useEffect(() => {
    const init = async () => {
      console.log("[DirectorFinancePage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[DirectorFinancePage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[DirectorFinancePage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[DirectorFinancePage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DirectorFinancePage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DirectorFinancePage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DirectorFinancePage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DirectorFinancePage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[DirectorFinancePage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[DirectorFinancePage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DirectorFinancePage DEBUG] Called init() function."); // Updated log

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

  // Placeholder for modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 00889 Director Finance modal:", modalTarget); // Updated log
    // Add logic to handle 00889 modals later
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  const backgroundImagePath = getThemedImagePath('00889.png');

  return (
    <div
      className="director-finance-page page-background"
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
      {/* Removed Background0884_1 component */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-00889-navigation-container"> {/* Updated class */}
            <div className="A-00889-nav-row"> {/* Updated class */}
              {/* State buttons */}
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
            <button className="nav-button primary">Director Finance</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`A-00889-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-00889-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-00889-01-01-modal-upsert-url") /* Updated target */
                  }
                  data-modal-target="A-00889-01-01-modal-upsert-url" /* Updated target */
                >
                  To be customised {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-00889-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-00889-01-02-modal-upsert-pdf") /* Updated target */
                  }
                  data-modal-target="A-00889-01-02-modal-upsert-pdf" /* Updated target */
                >
                  To be customised {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-00889-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-00889-03-01-modal-minutes-compile") /* Updated target */
                  }
                  data-modal-target="A-00889-03-01-modal-minutes-compile" /* Updated target */
                >
                  To be customised {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-00889-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-00889-03-02-modal-method-statmt") /* Updated target */
                  }
                  data-modal-target="A-00889-03-02-modal-method-statmt" /* Updated target */
                >
                  To be customised {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-00889-modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-00889-03-03-modal-risk-assess") /* Updated target */
                  }
                  data-modal-target="A-00889-03-03-modal-risk-assess" /* Updated target */
                >
                  To be customised {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-00889-modal-trigger-button" /* Updated class */
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                To be customised {/* Updated title */}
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
        className="A-2400-logout-button" // Use 2400 class for styling (as per previous task)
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

      {/* Conditionally Render Chatbots based on state */}
      <div className="chatbot-container">
        {/* Pass pageId and state instead of flowId, use updated component name and full pageId */}
        {currentState === "workspace" && (
          <DirectorFinanceWorkspaceChatbot pageId="00889-director-finance" state="workspace" />
        )}
        {currentState === "upsert" && (
          <DirectorFinanceUpsertChatbot pageId="00889-director-finance" state="upsert" />
        )}
        {currentState === "agents" && (
          <DirectorFinanceAgentChatbot pageId="00889-director-finance" state="agent" />
        )}
      </div>

      {/* Modal container removed - handled by ModalProvider or similar */}
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default DirectorFinancePageComponent;
