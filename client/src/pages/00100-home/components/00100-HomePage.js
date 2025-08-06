/* Removed invalid/unused import that was breaking Babel parsing */
// import { bootstrapOrganizationAndSections } from "../../../common/js/config/00210-org-bootstrap.js";
/**
 * Home Page Component
 *
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import React, { useEffect, useState, useContext } from "react"; // Added useState, useContext
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { NavigateContext } from "@components/Layout"; // Import NavigateContext
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import organizationConfig from "@common/js/config/00200-organization-config.js";
import sectorConfig from "@common/js/config/00200-sector-config.js";
import { signOut } from "@common/js/auth/00100-auth-core.js"; // Import signOut function
import { useLocation } from "react-router-dom"; // Import useLocation
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
// Background image is now handled by CSS
// Import CSS
import "@common-css/components/00200-all-components.css";
import "@common-css/components/00200-chatbot.css";
import "../../../common/css/pages/00100-home/00100-pages-style.css"; // Keep this for other page-specific styles
const HomePage = ({ onRenderComplete }) => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [activeSector, setActiveSector] = useState(null);
  const [activeOrganization, setActiveOrganization] = useState(null);
  const navigate = useContext(NavigateContext); // Consume navigate from context

  // Logout Handler
  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        console.log("[HomePage DEBUG] Starting initialization sequence...");

        // Initialize sector configuration first (already initialized in App.js, but ensure it's ready)
        console.log("[HomePage DEBUG] Initializing sectorConfig...");
        await sectorConfig.initialize();
        setActiveSector(sectorConfig.getActiveSector());
        console.log("[HomePage DEBUG] sectorConfig initialized successfully.");

        console.log("[HomePage DEBUG] Initializing organizationConfig...");
        await organizationConfig.initialize();
        setActiveOrganization(organizationConfig.getActiveOrganization());
        console.log(
          "[HomePage DEBUG] organizationConfig initialized successfully."
        );

        console.log(
          "[HomePage DEBUG] Starting settingsManager initialization..."
        );
        await settingsManager.initialize();
        console.log(
          "[HomePage DEBUG] settingsManager initialized successfully."
        );

        // Initialize chat after settings are loaded - REMOVED
        // console.log("[HomePage DEBUG] Initializing chat...");
        // initializeChat();
        // console.log("[HomePage DEBUG] Chat initialized.");

        if (onRenderComplete) {
          onRenderComplete();
        }

        const loadingIndicator = document.getElementById("loading-indicator");
        const loadingOverlay = document.getElementById("loading-overlay");
        if (loadingIndicator) loadingIndicator.style.display = "none";
        if (loadingOverlay) loadingOverlay.style.display = "none";

        setIsSettingsInitialized(true);
      } catch (error) {
        console.error("Error initializing HomePage:", error);
        const loadingIndicator = document.getElementById("loading-indicator");
        const loadingOverlay = document.getElementById("loading-overlay");
        if (loadingIndicator) loadingIndicator.style.display = "none";
        if (loadingOverlay) loadingOverlay.style.display = "none";
      }
    };

    init();
  }, [onRenderComplete]);

  // Effect to monitor sector/organization changes and trigger re-renders
  useEffect(() => {
    const handleConfigChanges = () => {
      const currentSector = sectorConfig.getActiveSector();
      const currentOrganization = organizationConfig.getActiveOrganization();

      if (currentSector?.sector_id !== activeSector?.sector_id) {
        console.log(
          "[HomePage DEBUG] Sector changed:",
          currentSector?.sector_name
        );
        setActiveSector(currentSector);
      }

      if (
        currentOrganization?.organization_id !==
        activeOrganization?.organization_id
      ) {
        console.log(
          "[HomePage DEBUG] Organization changed:",
          currentOrganization?.organization_name
        );
        setActiveOrganization(currentOrganization);
      }
    };

    // Set up periodic checks for configuration changes
    const configCheckInterval = setInterval(handleConfigChanges, 1000);

    return () => {
      clearInterval(configCheckInterval);
    };
  }, [activeSector, activeOrganization]);

  const backgroundImagePath = getThemedImagePath("00100.png");

  return (
    <div
      className="page-container page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: "cover",
        backgroundPosition: "center bottom",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        width: "100vw",
      }}
    >
      {/* Content Wrapper */}
      <div className="content-wrapper">
        {/* Wrapper for Centered Title */}
        <div className="title-wrapper">
          <h1 className="home-page-title">CONSTRUCT.AI</h1>
        </div>

        {/* Chatbot Container */}
        <div id="A-0200-chatbot-container"></div>

        {/* Accordion - Always render */}
        <AccordionComponent settingsManager={settingsManager} />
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
      </div>
    </div>
  );
};

export default HomePage;
