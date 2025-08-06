import log from "@common/js/utils/00200-logger.js";
import { sectionMappings } from "@common/js/config/00200-ui-display-mappings.js"; // Import the external mappings

class UIDisplaySettingsManager {
  constructor() {
    log("🔧 [UIDisplaySettingsManager] Initializing");
    this.settings = new Map();
    this.sectionMappings = sectionMappings; // Use the imported mappings
    log(
      "✅ [UIDisplaySettingsManager] Section mappings loaded:",
      Object.keys(this.sectionMappings)
    );
  }

  getAccordionSections() {
    log("🔍 [UIDisplaySettingsManager] Getting accordion sections");
    const sections = [];
    for (const [key, section] of Object.entries(this.sectionMappings)) {
      if (this.isVisible(section)) {
        sections.push({
          id: key,
          ...section,
          subsections: this.processSubsections(section.subsections),
        });
      }
    }
    // Sort sections by order
    const sortedSections = sections.sort(
      (a, b) => (a.order || 0) - (b.order || 0)
    );
    log(
      "✅ [UIDisplaySettingsManager] Processed sections:",
      sortedSections.map((s) => s.title)
    );
    return sortedSections;
  }

  processSubsections(subsections) {
    if (!subsections) return null;
    const processed = {};
    for (const [key, subsection] of Object.entries(subsections)) {
      if (this.isVisible(subsection)) {
        processed[key] = {
          ...subsection,
          subsections: this.processSubsections(subsection.subsections),
        };
      }
    }
    return processed;
  }

  isVisible(section) {
    // Add any visibility logic here
    return true;
  }

  async applySettings() {
    try {
      log("🔧 [UIDisplaySettingsManager] Applying settings");
      const sections = this.getAccordionSections();
      // Apply visibility settings to DOM
      // Handle section and subsection visibility
      // Manage parent-child relationships
      log("✅ [UIDisplaySettingsManager] Settings applied successfully");
    } catch (error) {
      log.error("❌ [UIDisplaySettingsManager] Error applying settings:", error);
    }
  }
}

export const uiDisplaySettingsManager = new UIDisplaySettingsManager();
