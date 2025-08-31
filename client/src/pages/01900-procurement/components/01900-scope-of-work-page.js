/**
 * Scope of Work Page Component
 * Direct page access for scope of work management (not modal-based)
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import ScopeOfWork from "./01900-scope-of-work.js";

// Import page-specific CSS
import "../../../common/css/pages/01900-procurement/01900-pages-style.css";

const ScopeOfWorkPageComponent = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[ScopeOfWorkPage] useEffect init started.");

      try {
        console.log("[ScopeOfWorkPage] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[ScopeOfWorkPage] AFTER settingsManager.initialize()");
        console.log("[ScopeOfWorkPage] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[ScopeOfWorkPage] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error(
          "[ScopeOfWorkPage] Error during settings initialization:",
          error
        );
        console.error("[ScopeOfWorkPage] Error Name:", error?.name);
        console.error("[ScopeOfWorkPage] Error Message:", error?.message);
        console.error("[ScopeOfWorkPage] Error Stack:", error?.stack);
        setIsSettingsInitialized(true);
      }
    };

    console.log("[ScopeOfWorkPage] Calling init() function...");
    init();
    console.log("[ScopeOfWorkPage] Called init() function.");

    return () => {
      // Cleanup function
    };
  }, []);

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path for procurement
  const backgroundImagePath = getThemedImagePath("01900.png");

  return (
    <div
      className="scope-of-work-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: "cover",
        backgroundPosition: "center bottom",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: "2rem",
      }}
    >
      {/* Main Content */}
      <div
        className="content-wrapper"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "center",
          width: "100%",
          flex: 1,
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "0 2rem",
        }}
      >
        {/* Scope of Work Component */}
        <div style={{ width: "100%", marginBottom: "2rem" }}>
          <ScopeOfWork />
        </div>
      </div>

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
        className="logout-button"
      >
        <svg
          className="logout-icon"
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
  );
};

export default ScopeOfWorkPageComponent;
