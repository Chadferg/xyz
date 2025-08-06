// client/src/modules/accordion/0200-accordion-manager.js
/**
 * Accordion Manager Module
 *
 * ==========================================================================
 * IMPORTANT: CORE COMPONENT - DO NOT EDIT DIRECTLY
 * ==========================================================================
 * This file contains the core implementation of the Accordion Manager.
 * Modifications should be made cautiously and ideally through configuration
 * or extension points provided by the settings, rather than direct edits
 * to this file.
 * Consult the documentation (docs/0950_ACCORDION_MANAGEMENT.md) for usage guidelines.
 * ==========================================================================
 *
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

// Import necessary modules
import authCore from "@common/js/auth/00175-auth-core.js"; // Import authCore
import { environment } from "@common/js/config/00100-environment.js"; // Import environment config
import { transformLegacyUrl } from "@common/js/utils/00200-url-utils.js"; // Import URL transformation utility

const log = (...args) => console.log(...args);

export class AccordionManager {
  constructor(settingsManager) {
    this.builder = null;
    this.config = null;
    this.isInitialized = false;
    this.isDestroyed = false; // Flag to prevent async operations after destroy
    this.eventListeners = new Map(); // No longer used for direct DOM manipulation, but kept for consistency if needed elsewhere
    this.internalTimeouts = []; // To track timeouts set within the manager
    this.settingsManager = settingsManager;
    this._navigate = null; // Internal property to store the navigate function
    log(
      "[Accordion Manager] Instance created with settings manager. Initial _navigate:",
      this._navigate
    ); // Added _navigate log
  }

  async initialize(navigate) { // Removed container parameter
    console.log(
      "[AccordionManager DEBUG] initialize method received navigate:",
      navigate
    ); // New log
    this._navigate = navigate; // Store the navigate function
    try {
      if (!this.settingsManager) {
        throw new Error("Settings manager is required");
      }

      // Get the processed sections data
      const processedSections = this.settingsManager.getAccordionSections();
      this.config = { sections: processedSections }; // Store processed data

      if (this.isDestroyed) return; // Check if destroyed

      this.isInitialized = true;
      log("[Accordion Manager] Initialization complete (now purely data/logic).");
    } catch (error) {
      log("[Accordion Manager] Initialization error:", error);
      throw error;
    }
  }

  setNavigate(navigateFn) {
    this._navigate = navigateFn;
    console.log(
      "[AccordionManager DEBUG] setNavigate called. this._navigate:",
      this._navigate
    );
  }

  // buildSection method removed as React will handle rendering
  // buildSection(buttonId, section) { /* ... */ }

  // createLink method removed as React will handle rendering of links
  // createLink(link, sectionId) { /* ... */ }

  // setupEventListeners method removed as React will handle rendering and event handling
  // setupEventListeners() { /* ... */ }

  // toggleSectionState method removed as React component will directly dispatch to context
  // toggleSectionState(buttonId) { /* ... */ }

  destroy() {
    log("[Accordion Manager] Starting destroy...");
    this.isDestroyed = true;

    this.internalTimeouts.forEach(clearTimeout);
    this.internalTimeouts = [];

    try {
      // No direct event listeners to clean up as React handles them
      this.eventListeners.clear(); // Clear map, though it won't contain listeners now

      // No longer clearing container children as React manages DOM
      // if (this.accordionContainer) { /* ... */ }

      this.isInitialized = false;
      this.settingsManager = null;
      this.accordionContainer = null; // No longer holding a direct container ref
      this.config = null;

      log(
        "[Accordion Manager] Instance destroyed/cleaned up successfully. Final _navigate:",
        this._navigate
      ); // Added _navigate log
    } catch (error) {
      log("[Accordion Manager] Error during destruction:", error);
    }
  }

  calculateMaxWidth() {
    let maxWidth = 0;
    // No longer querying DOM directly for this, React will handle layout
    // if (!this.accordionContainer) return 0;
    // const titleElements = this.accordionContainer.querySelectorAll(".accordion-button .title");
    // titleElements.forEach((title) => { /* ... */ });
    return maxWidth; // Return 0 or handle in React
  }
}
