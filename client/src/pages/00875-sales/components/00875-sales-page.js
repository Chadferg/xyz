/**
 * Sales Page Component - Based on 00435-contracts-post-award architecture pattern
 *
 * ARCHITECTURE OVERVIEW:
 * This page implements the exact same structure as 00435-contracts-post-award:
 * - Bottom-positioned navigation with fixed positioning
 * - Pure CSS/HTML solution (no Bootstrap dependencies)
 * - Modal button containers with dynamic grid system
 * - Document chatbot integration
 * - State-based button visibility toggles
 */

import React, { useState, useEffect, lazy, Suspense, useMemo } from "react";
import { createDocumentChatbot } from "@components/chatbots/chatbotService.js";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from "@components/modal/hooks/00170-useModal.js"; // Corrected path
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js"; // Import getThemedImagePath

// Import page-specific CSS
import "../../../common/css/pages/00875-sales/00875-pages-style.css";

const SalesPageComponent = () => {
  // Renamed component
  const [currentState, setCurrentState] = useState(null); // Default state to null
  const [isButtonContainerVisible, setIsButtonContainerVisible] =
    useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isModalReady, setIsModalReady] = useState(false);
  const { openModal } = useModal(); // Instantiate useModal hook - only after provider is ready

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[SalesPage DEBUG] useEffect init started."); // Updated log

      // DEBUG: Check for grid system and CSS conflicts
      console.log("[SalesPage DEBUG] Checking grid system availability...");
      const gridElements = document.querySelectorAll(
        ".layout-grid, .layout-grid--two-column, .layout-grid--three-column"
      );
      console.log(
        "[SalesPage DEBUG] Grid elements found:",
        gridElements.length
      );

      // DEBUG: Check for chatbot CSS conflicts
      console.log("[SalesPage DEBUG] Checking chatbot CSS conflicts...");
      const chatbotStyles = [];
      const stylesheets = Array.from(document.styleSheets);
      stylesheets.forEach((sheet, index) => {
        try {
          const rules = Array.from(sheet.cssRules || sheet.rules || []);
          rules.forEach((rule) => {
            if (rule.selectorText && rule.selectorText.includes("chatbot")) {
              chatbotStyles.push({
                sheet: index,
                selector: rule.selectorText,
                width: rule.style.width,
                height: rule.style.height,
              });
            }
          });
        } catch (e) {
          console.log("[SalesPage DEBUG] Cannot access stylesheet:", e.message);
        }
      });
      console.log("[SalesPage DEBUG] Chatbot CSS rules found:", chatbotStyles);

      try {
        console.log(
          "[SalesPage DEBUG] BEFORE settingsManager.initialize()" // Updated log
        );
        await settingsManager.initialize();
        console.log(
          "[SalesPage DEBUG] AFTER settingsManager.initialize()" // Updated log
        );
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        // console.log("[SalesPage DEBUG] Settings applied."); // DO NOT CALL
        console.log(
          "[SalesPage DEBUG] BEFORE setIsSettingsInitialized(true)" // Updated log
        );
        setIsSettingsInitialized(true);
        console.log(
          "[SalesPage DEBUG] AFTER setIsSettingsInitialized(true)" // Updated log
        );
      } catch (error) {
        console.error(
          "[SalesPage DEBUG] Error during settings initialization:", // Updated log
          error
        );
        console.error("[SalesPage DEBUG] Error Name:", error?.name); // Updated log
        console.error(
          "[SalesPage DEBUG] Error Message:", // Updated log
          error?.message
        ); // Updated log
        console.error("[SalesPage DEBUG] Error Stack:", error?.stack); // Updated log
      }
    };

    console.log("[SalesPage DEBUG] Calling init() function..."); // Updated log
    init();
    console.log("[SalesPage DEBUG] Called init() function."); // Updated log

    // Auth listener setup (Keep commented out for now)
    /* ... */

    // Cleanup function
    return () => {
      /* ... */
    };
  }, []);

  // Effect to initialize modal ready state
  useEffect(() => {
    // Set modal ready after component mounts (necessary for useModal hook to work)
    setIsModalReady(true);
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    // Always make the container visible after initial load
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Debug effect to log button container visibility
  useEffect(() => {
    console.log(
      "[SalesPage] Button container visibility changed to:",
      isButtonContainerVisible
    );
  }, [isButtonContainerVisible]);

  // Log state changes for debugging
  useEffect(() => {
    console.log("[SalesPage] Current state changed to:", currentState);
  }, [currentState]);

  const handleStateChange = (newState) => {
    console.log("[SalesPage] State button clicked:", newState);
    console.log(
      "[SalesPage] Button event received - checking CSS pointer events"
    );
    console.log("[SalesPage] Current state before change:", currentState);

    // Add debugging for CSS pointer events
    const navContainer = document.querySelector(".A-0875-navigation-container");
    const navRow = document.querySelector(".A-0875-nav-row");
    const stateButtons = document.querySelectorAll(".state-button");

    if (navContainer) {
      const computedStyle = window.getComputedStyle(navContainer);
      console.log(
        "[SalesPage] Navigation container pointer-events:",
        computedStyle.pointerEvents
      );
      console.log(
        "[SalesPage] Navigation container display:",
        computedStyle.display
      );
      console.log(
        "[SalesPage] Navigation container position:",
        computedStyle.position
      );
      console.log(
        "[SalesPage] Navigation container z-index:",
        computedStyle.zIndex
      );
    }
    if (navRow) {
      const computedStyle = window.getComputedStyle(navRow);
      console.log(
        "[SalesPage] Navigation row pointer-events:",
        computedStyle.pointerEvents
      );
      console.log("[SalesPage] Navigation row display:", computedStyle.display);
    }

    stateButtons.forEach((button, index) => {
      const computedStyle = window.getComputedStyle(button);
      console.log(
        `[SalesPage] State button ${index} pointer-events:`,
        computedStyle.pointerEvents
      );
      console.log(
        `[SalesPage] State button ${index} display:`,
        computedStyle.display
      );
      console.log(
        `[SalesPage] State button ${index} visibility:`,
        computedStyle.visibility
      );
    });

    setCurrentState(newState);
    console.log("[SalesPage] State change completed to:", newState);
  };

  // --- Modal Trigger Handlers ---
  const handleOpenModal = (modalId, modalProps = {}) => {
    console.log(`[SalesPage] Attempting to open modal: ${modalId}`);
    console.log(`[SalesPage] Modal Props:`, modalProps);
    console.log('[SalesPage] About to call openModal with:', modalId, modalProps);
    openModal(modalId, modalProps);
    console.log('[SalesPage] openModal function called successfully');
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  // Get the themed background image path for sales (memoized to prevent re-rendering)
  const backgroundImagePath = useMemo(() => {
    const path = getThemedImagePath("00875.png");
    console.log("[SalesPageComponent] Background image path calculated:", path);
    return path;
  }, []);
  return (
    <div
      className="sales-page page-0875 page-background"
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
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Main Layout Structure */}
      <div
        className="content-wrapper"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          flex: 1,
        }}
      >
        {/* Navigation Container - BOTTOM POSITIONED AS PER 00435 PATTERN */}
        <div className="page-0875 A-0875-navigation-container">
          <div className="A-0875-nav-row">
            {/* State Buttons */}
            <button
              type="button"
              className={`state-button ${currentState === "agents" ? "active" : ""}`}
              onClick={() => handleStateChange("agents")}
              style={{ pointerEvents: "auto" }}
            >
              Agents
            </button>
            <button
              type="button"
              className={`state-button ${currentState === "upserts" ? "active" : ""}`}
              onClick={() => handleStateChange("upserts")}
              style={{ pointerEvents: "auto" }}
            >
              Upserts
            </button>
            <button
              type="button"
              className={`state-button ${currentState === "workspace" ? "active" : ""}`}
              onClick={() => handleStateChange("workspace")}
              style={{ pointerEvents: "auto" }}
            >
              Workspace
            </button>
          </div>
          <button className="nav-button primary">Sales</button>
        </div>

        {/* Modal Button Container - Using dynamic grid system */}
        <div className="content-wrapper-centered">
          <div
            className={`A-0875-button-container ${isButtonContainerVisible ? "visible" : ""}`}
          >
            {/* Action Buttons based on state */}
            {currentState === "upserts" && (
              <>
                {/* --- Upload Files Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("UpsertFileModal", {
                      modalTitle: "Upload Files",
                      triggerPage: "00875-sales",
                    })
                  }
                >
                  📄 Upload Files
                </button>
                {/* --- Import from URL Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("UpsertUrlModal", {
                      modalTitle: "Import from URL",
                      triggerPage: "00875-sales",
                    })
                  }
                >
                  🌐 Import from URL
                </button>
                {/* --- Cloud Import Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("UpsertCloudModal", {
                      modalTitle: "Cloud Import",
                      triggerPage: "00875-sales",
                    })
                  }
                >
                  ☁️ Cloud Import
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                {/* --- Retrieve Government Tenders Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={(e) => {
                    console.log("🎯 SALES PAGE: 'Populate Government Tenders' button clicked!");
                    console.log("🎯 BUTTON EVENT:", e);
                    handleOpenModal("PopulateTendersModal", {
                      modalTitle: "Populate Government Tenders",
                      triggerPage: "00875-sales",
                    });
                  }}
                >
                  🏭 Populate Government Tenders
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                {/* --- Sales Dashboard Button --- */}
                <button
                  type="button"
                  className="modal-trigger-button"
                  onClick={() =>
                    handleOpenModal("SalesDashboardModal", {
                      modalTitle: "Sales Dashboard",
                      triggerPage: "00875-sales",
                    })
                  }
                >
                  📊 Sales Dashboard
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Document Chatbot - Always available for document-related operations */}
      {createDocumentChatbot({
        pageId: "00875-sales",
        disciplineCode: "00875",
        userId: "demo-user-001",
        title: "Sales Document Chat",
        welcomeMessage:
          "Welcome to Sales Document Chat! Ask me anything about your sales documents, tenders, and procurement opportunities. I can help you find information, summarize content, analyze tender documents, and answer questions about your uploaded files.",
        exampleQueries: [
          "What documents were uploaded today?",
          "Find tenders by value range",
          "Summarize the latest tender document",
          "Show me all sales documents from this month",
        ],
        autoFocus: false,
        theme: {
          primary: "#FF8C00",
          secondary: "#FFA500",
          accent: "#FF4500",
          background: "white",
          border: "#FFE8CC",
          text: "#333",
          welcome: "#8B4513",
        },
      })}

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

      {/* Modal container removed - handled by ModalProvider */}
    </div>
  );
};

// Export the component as named export to match 00435 pattern
export const SalesPage = SalesPageComponent;
