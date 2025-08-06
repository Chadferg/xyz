/**
 * Director Projects Page Component - Based on 0888 structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import the default background image directly using a relative path for projects page
// Background image is now referenced directly via public path, no import needed
// Import page-specific CSS
import "../../../common/css/pages/00890-director-projects/00890-pages-style.css";
// TODO: Import 0890-director-projects specific modal handlers/system if needed

const DirectorProjectsPageComponent = () => {
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    console.log("[DirectorProjectsPage DEBUG] useEffect init started."); // Updated log
    const init = async () => {
      console.log(
        "[DirectorProjectsPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
      );
      try {
        await settingsManager.initialize();
        console.log(
          "[DirectorProjectsPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[DirectorProjectsPage DEBUG] Settings applied."); // DO NOT CALL
        console.log(
          "[DirectorProjectsPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[DirectorProjectsPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[DirectorProjectsPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[DirectorProjectsPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[DirectorProjectsPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error("[DirectorProjectsPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };
    console.log("[DirectorProjectsPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[DirectorProjectsPage DEBUG] Called init() function."); // Updated log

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
    console.log("TODO: Open 0890 Director Projects modal:", modalTarget); // Updated log
    // Add logic to handle 0890 modals later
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
  const backgroundImagePath = getThemedImagePath('00890.png');

  return (
    <div
      className="director-projects-page page-background"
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
          <div className="A-0890-navigation-container"> {/* Updated class */}
            <div className="A-0890-nav-row"> {/* Updated class */}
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
            <button className="nav-button primary">Director Projects</button> {/* Updated text */}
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
                    handleModalClick("A-0890-01-01-modal-upsert-url") /* Updated target */
                  }
                  data-modal-target="A-0890-01-01-modal-upsert-url" /* Updated target */
                >
                  Upsert URL {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0890-01-02-modal-upsert-pdf") /* Updated target */
                  }
                  data-modal-target="A-0890-01-02-modal-upsert-pdf" /* Updated target */
                >
                  Upsert PDF {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0890-03-01-modal-minutes-compile") /* Updated target */
                  }
                  data-modal-target="A-0890-03-01-modal-minutes-compile" /* Updated target */
                >
                  Compile Minutes {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0890-03-02-modal-method-statmt") /* Updated target */
                  }
                  data-modal-target="A-0890-03-02-modal-method-statmt" /* Updated target */
                >
                  Method Statement {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" /* Updated class */
                  onClick={() =>
                    handleModalClick("A-0890-03-03-modal-risk-assess") /* Updated target */
                  }
                  data-modal-target="A-0890-03-03-modal-risk-assess" /* Updated target */
                >
                  Risk Assessment {/* Updated title */}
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
                Open Development Modal {/* Updated title */}
              </button>
            )}
          </div>
        </div>{" "}
        {/* Close main-content */}
        {/* Chatbot Containers */}
        <div className="chatbot-container">
          {currentState === "workspace" && <DirectorProjectsWorkspaceChatbot />}
          {currentState === "upsert" && <DirectorProjectsUpsertChatbot />}
          {currentState === "agents" && <DirectorProjectsAgentChatbot />}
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
        className="A-1300-logout-button" // Use template style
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
      <div id="A-1300-modal-container" className="modal-container-root"> {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0890 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div> 
  );
};

// Export the component as default
export default DirectorProjectsPageComponent;
