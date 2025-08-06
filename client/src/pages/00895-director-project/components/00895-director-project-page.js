/**
 * Director Project Page Component - Based on 0888 structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import the default background image directly using a relative path for project page
// Background image is now referenced directly via public path, no import needed
import "../../../common/css/pages/00895-director-project/00895-pages-style.css"; // Page-specific CSS
// TODO: Import 0895-director-project specific modal handlers/system if needed

const DirectorProjectPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    console.log("[DirectorProjectPage DEBUG] useEffect init started."); // Updated log
    const init = async () => {
      console.log(
        "[DirectorProjectPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
      );
      try {
        await settingsManager.initialize();
        console.log(
          "[DirectorProjectPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // Removed settingsManager.applySettings() as it causes conflicts
        console.log(
          "[DirectorProjectPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DirectorProjectPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DirectorProjectPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DirectorProjectPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DirectorProjectPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[DirectorProjectPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[DirectorProjectPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DirectorProjectPage DEBUG] Called init() function."); // Updated log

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
    setCurrentState(newState);
  };

  // Placeholder for modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 0895 Director Project modal:", modalTarget); // Updated log
    // Add logic to handle 0895 modals later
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
  const backgroundImagePath = getThemedImagePath('00895.png');

  const pageBackgroundStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100vh",
    backgroundImage: `url(${backgroundImagePath})`,
    backgroundSize: "cover",
    backgroundPosition: "center bottom",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: 'fixed', // Added for consistency
    minHeight: '100vh', // Added for consistency
    width: '100%', // Added for consistency
    zIndex: -1,
  };

  return (
    <div
      className="director-project-page page-background"
      style={pageBackgroundStyle}
    >
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-0895-navigation-container"> {/* Updated class */}
            <div className="A-0895-nav-row"> {/* Updated class */}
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
            <button className="nav-button primary">Director Project</button> {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`page-button-container ${isButtonContainerVisible ? "visible" : ""}`} /* Updated class */
          >
            {/* Action buttons */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0895-01-01-modal-upsert-url") /* Updated target */
                  }
                  data-modal-target="A-0895-01-01-modal-upsert-url" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0895-01-02-modal-upsert-pdf") /* Updated target */
                  }
                  data-modal-target="A-0895-01-02-modal-upsert-pdf" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0895-03-01-modal-minutes-compile") /* Updated target */
                  }
                  data-modal-target="A-0895-03-01-modal-minutes-compile" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0895-03-02-modal-method-statmt") /* Updated target */
                  }
                  data-modal-target="A-0895-03-02-modal-method-statmt" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0895-03-03-modal-risk-assess") /* Updated target */
                  }
                  data-modal-target="A-0895-03-03-modal-risk-assess" /* Updated target */
                >
                  To be customised {/* Updated title as requested */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="modal-trigger-button" /* Updated class */
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                To be customised {/* Updated title as requested */}
              </button>
            )}
          </div>
        </div>{" "}
        {/* Close main-content */}
        {/* Chatbot Containers */}
        <div className="chatbot-container">
          {currentState === "workspace" && <DirectorProjectWorkspaceChatbot />}
          {currentState === "upsert" && <DirectorProjectUpsertChatbot />}
          {currentState === "agents" && <DirectorProjectAgentChatbot />}
        </div>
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
        className="A-0895-logout-button" // Use page-specific style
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
      {/* Modal container */}
      <div id="A-0895-modal-container" className="modal-container-root"> {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0895 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default DirectorProjectPageComponent;
