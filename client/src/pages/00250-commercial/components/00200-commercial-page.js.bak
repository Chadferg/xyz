/**
 * Commercial Page Component - Based on 2075-inspection structure
 */

import React, { useState, useEffect } from "react";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
// Import the default background image directly using a relative path for commercial page
// Background image is now referenced directly via public path, no import needed
// Import Chatbots with new names
// TODO: Import 0200-specific modal handlers/system if needed

// Import page-specific CSS
import "../../../common/css/pages/00200-commercial/00200-pages-style.css"; // Added CSS import

const PAGE_ID = "0200-commercial"; // Define page ID

const CommercialPageComponent = () => {
  // Renamed component
  // State based on template structure
  const [currentState, setCurrentState] = useState(null);

  // Effect to set page title and reset state on mount
  useEffect(() => {
    console.log("[CommercialPage DEBUG] Component mounting - setting title and resetting state");
    document.title = "Commercial Page";
    
    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);

    // Cleanup function (optional, but good practice for consistency)
    return () => {
      console.log("[CommercialPage DEBUG] Component unmounting");
      // Potentially reset document title or other global states if necessary
    };
  }, []); // Empty dependency array ensures this runs only on mount/unmount
 // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[CommercialPage DEBUG] useEffect init started."); // Updated log
      console.log("[CommercialPage DEBUG] Background image URL will be: /assets/mining/00200.png");
      try {
        console.log(
          "[CommercialPage DEBUG] BEFORE settingsManager.initialize()"
        ); // Updated log
        await settingsManager.initialize();
        console.log(
          "[CommercialPage DEBUG] AFTER settingsManager.initialize()"
        ); // Updated log
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[CommercialPage DEBUG] Settings applied."); // Updated log
        console.log(
          "[CommercialPage DEBUG] BEFORE setIsSettingsInitialized(true)"
        ); // Updated log
        setIsSettingsInitialized(true);
        console.log(
          "[CommercialPage DEBUG] AFTER setIsSettingsInitialized(true)"
        ); // Updated log
      } catch (error) {
        console.error(
          "[CommercialPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[CommercialPage DEBUG] Error Name:", error?.name); // Updated log
        console.error("[CommercialPage DEBUG] Error Message:", error?.message); // Updated log
        console.error("[CommercialPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };

    console.log("[CommercialPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[CommercialPage DEBUG] Called init() function."); // Updated log

    // Auth listener setup (Keep commented out as per template)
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
    setCurrentState(newState);
  };

  // Placeholder for modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("TODO: Open 0200 modal:", modalTarget); // Updated log
    // Add logic to handle 0200 modals later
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
  const backgroundImagePath = getThemedImagePath('00200.png');

  return (
    <div
      className="commercial-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom', // Corrected position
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
          <div className="A-0200-navigation-container">
            {" "}
            {/* Updated class */}
            <div className="A-0200-nav-row">
              {" "}
              {/* Updated class */}
              {/* Standard State Buttons */}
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
            <button className="nav-button primary">Commercial</button>{" "}
            {/* Updated title */}
          </div>

          {/* Button container */}
          <div
            className={`page-button-container ${isButtonContainerVisible ? "visible" : ""}`} // Updated class
          >
            {/* Placeholder Action Buttons - Define based on Commercial needs */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={
                    () => handleModalClick("A-0200-upsert-placeholder-1") // Placeholder target
                  }
                  data-modal-target="A-0200-upsert-placeholder-1" // Placeholder target
                >
                  To be customised {/* Renamed */}
                </button>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={
                    () => handleModalClick("A-0200-upsert-placeholder-2") // Placeholder target
                  }
                  data-modal-target="A-0200-upsert-placeholder-2" // Placeholder target
                >
                  To be customised {/* Renamed */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="modal-trigger-button" // Updated class
                  onClick={
                    () => handleModalClick("A-0200-agents-placeholder-1") // Placeholder target
                  }
                  data-modal-target="A-0200-agents-placeholder-1" // Placeholder target
                >
                  To be customised {/* Renamed */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="modal-trigger-button" // Updated class
                onClick={() => handleModalClick("A-0200-workspace-placeholder")} // Placeholder target
                data-modal-target="A-0200-workspace-placeholder" // Placeholder target
              >
                To be customised {/* Renamed */}
              </button>
            )}
          </div>
        </div>{" "}
        {/* Close main-content */}
      </div>{" "}
      {/* Close content-wrapper */}
      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <>
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        </>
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

      {/* Modal container */}
      <div id="A-0200-modal-container" className="modal-container-root">
        {" "}
        {/* Updated ID */}
        {/* TODO: Implement modal rendering based on 0200 system */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div>
  );
};

// Export the component as default
export default CommercialPageComponent;
