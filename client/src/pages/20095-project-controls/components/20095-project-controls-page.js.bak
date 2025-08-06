/**
 * Project Controls Page Component - Based on 2075-inspection structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import sectorConfig from "@common/js/config/00200-sector-config.js";
import organizationConfig from "@common/js/config/00200-organization-config.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath
// Background image is now referenced directly via public path, no import needed
// TODO: Import 0102-specific modal handlers/system if needed

// Import chatbot components for Project Controls page

// Import page-specific CSS
import "../../../common/css/pages/20095-project-controls/20095-pages-style.css"; // Added CSS import

const ProjectControlsPage = () => { // Renamed component
  // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect to set page title and reset state on mount
  useEffect(() => {
    console.log("[ProjectControlsPage DEBUG] Component mounting - setting title and resetting state");
    document.title = "Project Controls Page";
    
    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);

    // Cleanup function (optional, but good practice for consistency)
    return () => {
      console.log("[ProjectControlsPage DEBUG] Component unmounting");
      // Potentially reset document title or other global states if necessary
    };
  }, []); // Empty dependency array ensures this runs only on mount/unmount

  // Effect for initialization (separate from state reset)
  useEffect(() => {
    console.log("[ProjectControlsPage DEBUG] useEffect init started.");
    const init = async () => {
      try {
        console.log("[ProjectControlsPage DEBUG] Initializing sector and organization configurations...");
        
        // Initialize sector configuration (already initialized in App.js, but ensure it's ready)
        await sectorConfig.initialize();
        console.log("[ProjectControlsPage DEBUG] sectorConfig initialized successfully.");
        
        // Initialize organization configuration
        await organizationConfig.initialize();
        console.log("[ProjectControlsPage DEBUG] organizationConfig initialized successfully.");
        
        console.log("[ProjectControlsPage DEBUG] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[ProjectControlsPage DEBUG] AFTER settingsManager.initialize()");
        
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        console.log("[ProjectControlsPage DEBUG] Settings applied.");
        
        console.log("[ProjectControlsPage DEBUG] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[ProjectControlsPage DEBUG] AFTER setIsSettingsInitialized(true)");
        
        // Log current sector and organization for debugging
        const currentSector = sectorConfig.getActiveSector();
        const currentOrganization = organizationConfig.getActiveOrganization();
        console.log("[ProjectControlsPage DEBUG] Current sector:", currentSector?.sector_name);
        console.log("[ProjectControlsPage DEBUG] Current organization:", currentOrganization?.organization_name);
        
      } catch (error) {
        console.error("[ProjectControlsPage DEBUG] Error during initialization:", error);
        console.error("[ProjectControlsPage DEBUG] Error Name:", error?.name);
        console.error("[ProjectControlsPage DEBUG] Error Message:", error?.message);
        console.error("[ProjectControlsPage DEBUG] Error Stack:", error?.stack);
      }
    };

    console.log("[ProjectControlsPage DEBUG] Calling init() function...");
    init();
    console.log("[ProjectControlsPage DEBUG] Called init() function.");

    // Auth listener setup (Keep commented out for now)
    /* ... */

    // Cleanup function
    return () => {
      /* ... */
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
    setCurrentState((prevState) => (prevState === newState ? null : newState));
  };

  // Placeholder for modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 20095 modal:", modalTarget); // Updated log
    // Add logic to handle 20095 modals later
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
  const backgroundImagePath = getThemedImagePath('20095.png');

  return (
    <div
      className="project-controls-page page-background"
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
      {/* Updated class and added inline style */}
      {/* Main Layout Structure */}
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-20095-navigation-container">
            {" "}
            {/* Updated class */}
            <div className="A-20095-nav-row">
              {" "}
              {/* Updated class */}
              {/* Define appropriate states for Project Controls */}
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
            <button className="nav-button primary">Project Controls</button>{" "}
            {/* Updated text */}
          </div>

          {/* Button container */}
          <div
            className={`page-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Updated Action Buttons (Placeholders) */}
            {currentState === "agents" && ( // Corrected state check to 'agents'
              <>
                {/* Placeholder buttons for Agents state */}
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction1")}
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("agentAction2")}
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "upserts" && ( // Corrected state check to 'upserts'
              <>
                {/* Placeholder buttons for Upserts state */}
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction1")}
                >
                  To be customised
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={() => handleModalClick("upsertAction2")}
                >
                  To be customised
                </button>
              </>
            )}
            {currentState === "workspace" && ( // Corrected state check to 'workspace'
              // Placeholder button for Workspace state
              <button
                type="button"
                className="modal-trigger-button" // Updated class
                onClick={() => handleModalClick("workspaceAction1")}
              >
                To be customised
              </button>
            )}
          </div>
        </div>
      </div>
      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <AccordionComponent settingsManager={settingsManager} />
      ) : (
        <p>Loading Accordion...</p>
      )}
      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-2400-logout-button" // Use 2400 class for styling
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
        {/*currentState === "workspace" && (
          <ProjectControlsWorkspaceChatbot
            pageId="20095-project-controls"
            state="workspace"
          />
        )}
        {currentState === "upserts" && (
          <ProjectControlsUpsertChatbot pageId="20095-project-controls" state="upsert" />
        )}
        {currentState === "agents" && (
          <ProjectControlsAgentChatbot pageId="20095-project-controls" state="agent" />
        )*/}
      </div>
      {/* Modal container removed - handled by ModalProvider or similar */}
    </div>
  );
};

// Export the component as default
export default ProjectControlsPage;
