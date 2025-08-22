/**
 * Information Technology Page Component - Based on 0300-construction structure
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Import CSS
import "../../../common/css/pages/02050-information-technology/02050-pages-style.css"; // Added CSS import
// Import Chatbots
import ChatbotBase from "@components/chatbots/base/ChatbotBase.js";
// Import Organization and Sector Management Component
import OrganizationAndSectorManagementPage from "../organization-and-sector-management/02050-organization-and-sector-management-page.js";
// Import Accordion Template Management Component
import AccordionTemplateManagement from "./02050-accordion-template-management.js";
// Import Page Management Component
import PageManagement from "./02050-page-management.js";
// TODO: Import 2050-information-technology specific modal handlers/system if needed

const InformationTechnologyPageComponent = () => {
  // Updated component name
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [currentOrganizationId, setCurrentOrganizationId] = useState(null);
  // TODO: Add state for modal management if needed

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[InformationTechnologyPage DEBUG] useEffect init started."); // Updated log
      try {
        console.log(
          "[InformationTechnologyPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[InformationTechnologyPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        console.log(
          "[InformationTechnologyPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[InformationTechnologyPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[InformationTechnologyPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error(
          "[InformationTechnologyPage DEBUG] Error Name:",
          error?.name
        ); // Updated log
        console.error(
          "[InformationTechnologyPage DEBUG] Error Message:", // Updated log
          error?.message
        );
        console.error(
          "[InformationTechnologyPage DEBUG] Error Stack:",
          error?.stack
        ); // Updated log
      }
    };
    console.log("[InformationTechnologyPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[InformationTechnologyPage DEBUG] Called init() function."); // Updated log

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

  // Modal click handler - properly implemented
  const handleModalClick = (modalTarget) => {
    console.log("Opening 2050 Information Technology modal:", modalTarget);

    // Create modal element if it doesn't exist
    let modal = document.getElementById(modalTarget);
    if (!modal) {
      // Create a basic modal structure
      modal = document.createElement("div");
      modal.id = modalTarget;
      modal.className = "modal fade";
      modal.innerHTML = `
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Information Technology - ${modalTarget.replace("A-2050-", "").replace("-modal-", " ").replace(/-/g, " ")}</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
              <p>This modal is under development for Information Technology operations.</p>
              <p>Modal ID: ${modalTarget}</p>
              <p>Current State: ${currentState}</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
              <button type="button" class="btn btn-primary">Save Changes</button>
            </div>
          </div>
        </div>
      `;

      // Append to modal container
      const modalContainer = document.getElementById("A-2050-modal-container");
      if (modalContainer) {
        modalContainer.appendChild(modal);
      } else {
        document.body.appendChild(modal);
      }
    }

    // Show the modal using Bootstrap's modal API if available
    if (window.bootstrap && window.bootstrap.Modal) {
      const bootstrapModal = new window.bootstrap.Modal(modal);
      bootstrapModal.show();
    } else {
      // Fallback: show modal with basic CSS
      modal.style.display = "block";
      modal.classList.add("show");

      // Add click handler to close modal
      const closeButtons = modal.querySelectorAll(
        '[data-bs-dismiss="modal"], .btn-close'
      );
      closeButtons.forEach((button) => {
        button.addEventListener("click", () => {
          modal.style.display = "none";
          modal.classList.remove("show");
        });
      });
    }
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
  const backgroundImagePath = getThemedImagePath("02050.png");

  return (
    <div
      className="information-technology-page page-background" // Updated class
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: "cover",
        backgroundPosition: "center bottom",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        width: "100%",
      }}
    >
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-2050-navigation-container">
            {" "}
            {/* Updated class */}
            <div className="A-2050-nav-row">
              {" "}
              {/* Updated class */}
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
              <button
                type="button"
                className={`state-button ${currentState === "sector-management" ? "active" : ""}`}
                onClick={() => handleStateChange("sector-management")}
              >
                Sector Management
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "accordion-templates" ? "active" : ""}`}
                onClick={() => handleStateChange("accordion-templates")}
              >
                Accordion Templates
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "page-management" ? "active" : ""}`}
                onClick={() => handleStateChange("page-management")}
              >
                Page Management
              </button>
            </div>
            {/* Page Title */}
            <button className="nav-button primary">
              Information Technology
            </button>
          </div>

          {/* Button container */}
          <div
            className={`A-2050-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action buttons matching structure */}
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-2050-modal-trigger-button" /* Updated class */
                  onClick={
                    () =>
                      handleModalClick(
                        "A-2050-01-01-modal-upsert-url"
                      ) /* Updated target */
                  }
                  data-modal-target="A-2050-01-01-modal-upsert-url" /* Updated target */
                >
                  Upsert URL {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-2050-modal-trigger-button" /* Updated class */
                  onClick={
                    () =>
                      handleModalClick(
                        "A-2050-01-02-modal-upsert-pdf"
                      ) /* Updated target */
                  }
                  data-modal-target="A-2050-01-02-modal-upsert-pdf" /* Updated target */
                >
                  Upsert PDF {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-2050-modal-trigger-button" /* Updated class */
                  onClick={
                    () =>
                      handleModalClick(
                        "A-2050-03-01-modal-minutes-compile"
                      ) /* Updated target */
                  }
                  data-modal-target="A-2050-03-01-modal-minutes-compile" /* Updated target */
                >
                  Compile Minutes {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-2050-modal-trigger-button" /* Updated class */
                  onClick={
                    () =>
                      handleModalClick(
                        "A-2050-03-02-modal-method-statmt"
                      ) /* Updated target */
                  }
                  data-modal-target="A-2050-03-02-modal-method-statmt" /* Updated target */
                >
                  Method Statement {/* Updated title */}
                </button>
                <button
                  type="button"
                  className="A-2050-modal-trigger-button" /* Updated class */
                  onClick={
                    () =>
                      handleModalClick(
                        "A-2050-03-03-modal-risk-assess"
                      ) /* Updated target */
                  }
                  data-modal-target="A-2050-03-03-modal-risk-assess" /* Updated target */
                >
                  Risk Assessment {/* Updated title */}
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button
                type="button"
                className="A-2050-modal-trigger-button" /* Updated class */
                onClick={() => handleModalClick("developmentModal")}
                data-modal-target="developmentModal"
              >
                Open Development Modal {/* Updated title */}
              </button>
            )}
          </div>

          {/* Sector Management Section */}
          {currentState === "sector-management" && (
            <div
              className="sector-management-section"
              style={{
                marginTop: "20px",
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
              }}
            >
              <OrganizationAndSectorManagementPage />
            </div>
          )}

          {/* Accordion Template Management Section */}
          {currentState === "accordion-templates" && (
            <div
              className="accordion-template-management-section"
              style={{
                marginTop: "20px",
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
              }}
            >
              <AccordionTemplateManagement />
            </div>
          )}

          {/* Page Management Section */}
          {currentState === "page-management" && (
            <div
              className="page-management-section"
              style={{
                marginTop: "20px",
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                borderRadius: "12px",
                padding: "20px",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
              }}
            >
              <PageManagement />
            </div>
          )}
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
        className="A-2050-logout-button" /* Updated class */
      >
        <svg
          className="icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16,17 21,12 16,7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
      {/* Chatbot Container - Renders based on currentState */}
      <div id="chatbot-container">
        {/* Use ChatbotBase for all states */}
        {currentState && (
          <ChatbotBase 
            pageId="02050-information-technology"
            disciplineCode="02050"
            userId="user-placeholder" // TODO: Replace with actual user ID from auth context
            chatType={
              currentState === "agents" ? "agent" :
              currentState === "upsert" ? "upsert" :
              currentState === "workspace" ? "workspace" : "document"
            }
          />
        )}
      </div>
      {/* Modal container */}
      <div id="A-2050-modal-container" className="modal-container-root">
        {" "}
        {/* Updated ID */}
        {/* Modals will be dynamically created and inserted here */}
      </div>
      {/* Optional Error Display */}
      {/* <div id="error-display"></div> */}
    </div>
  );
};

// Export the component as default
export default InformationTechnologyPageComponent;
