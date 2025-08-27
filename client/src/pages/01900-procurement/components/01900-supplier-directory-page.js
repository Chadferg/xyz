/**
 * Supplier Directory Page Component
 * Direct page access for supplier management (not modal-based)
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import SupplierDirectory from "./01900-supplier-directory.js";

// Import page-specific CSS
import "../css/01900-supplier-directory.css";
import "../../../common/css/pages/01900-procurement/01900-pages-style.css";

const SupplierDirectoryPage = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[SupplierDirectoryPage] useEffect init started.");

      try {
        console.log("[SupplierDirectoryPage] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[SupplierDirectoryPage] AFTER settingsManager.initialize()");
        console.log("[SupplierDirectoryPage] BEFORE setIsSettingsInitialized(true)");
        setIsSettingsInitialized(true);
        console.log("[SupplierDirectoryPage] AFTER setIsSettingsInitialized(true)");
      } catch (error) {
        console.error(
          "[SupplierDirectoryPage] Error during settings initialization:",
          error
        );
        console.error("[SupplierDirectoryPage] Error Name:", error?.name);
        console.error("[SupplierDirectoryPage] Error Message:", error?.message);
        console.error("[SupplierDirectoryPage] Error Stack:", error?.stack);
        setIsSettingsInitialized(true);
      }
    };

    console.log("[SupplierDirectoryPage] Calling init() function...");
    init();
    console.log("[SupplierDirectoryPage] Called init() function.");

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
  // const backgroundImagePath = getThemedImagePath("01900.png");

  return (
    <div
      className="supplier-directory-page page-background"
      style={{
        // backgroundImage: `url(${backgroundImagePath})`,
        // backgroundSize: "cover",
        // backgroundPosition: "center bottom",
        // backgroundRepeat: "no-repeat",
        // backgroundAttachment: "fixed",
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
        {/* Supplier Directory Component */}
        <div style={{ width: "100%", marginBottom: "2rem" }}>
          <SupplierDirectory />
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

export default SupplierDirectoryPage;
