import { getModulePath } from "../utils/00200-file-paths.js";
import { log } from "../other/00200-all-common.js";
import { BaseModalRegistry } from "./00200-modal-registry.js";

/**
 * Base Modal Initializer for managing modals across all disciplines
 */
class BaseModalInitializer {
  constructor(disciplineCode, modalContainerId) {
    console.log(`🏗️ [ModalInit-${disciplineCode}] Constructing modal initializer`);
    this.disciplineCode = disciplineCode;
    this.modalContainerId = modalContainerId;
    this.initialized = false;
    this.modalHandlers = new Map();
    this.templatePaths = new Map();
    this.registry = new BaseModalRegistry(disciplineCode);
    console.log(`✅ [ModalInit-${disciplineCode}] Modal initializer constructed`);
  }

  /**
   * Register a modal template path
   * @param {string} modalId - The ID of the modal
   * @param {string} templatePath - Path to the modal's HTML template
   */
  registerTemplatePath(modalId, templatePath) {
    console.log(`🔄 [ModalInit-${this.disciplineCode}] Registering template path for: ${modalId}`);
    this.templatePaths.set(modalId, getModulePath(templatePath));
  }

  /**
   * Load a modal template
   * @param {string} modalId - The ID of the modal
   * @returns {Promise<string>} The template content
   */
  async loadTemplate(modalId) {
    try {
      console.log(`🔄 [ModalInit-${this.disciplineCode}] Loading template for modal: ${modalId}`);
      const templatePath = this.templatePaths.get(modalId);
      if (!templatePath) {
        throw new Error(`Template path not found for modal: ${modalId}`);
      }
      const response = await fetch(templatePath);
      if (!response.ok) {
        throw new Error(`Failed to load template: ${response.statusText}`);
      }
      const templateContent = await response.text();
      console.log(`✅ [ModalInit-${this.disciplineCode}] Template loaded for: ${modalId}`);
      return templateContent;
    } catch (error) {
      console.error(`❌ [ModalInit-${this.disciplineCode}] Error loading template for ${modalId}:`, error);
      throw error;
    }
  }

  /**
   * Clean up existing modals
   */
  cleanupExistingModals() {
    console.log(`🧹 [ModalInit-${this.disciplineCode}] Cleaning up existing modals...`);

    // Remove all existing modals and backdrops
    const existingModals = document.querySelectorAll(".modal");
    for (const modal of existingModals) {
      const $modal = $(modal);
      if ($modal.data("bs.modal")) {
        $modal.modal("dispose");
      }
      modal.remove();
    }

    $(".modal-backdrop").remove();
    $("body").removeClass("modal-open").css("padding-right", "");

    console.log(`✅ [ModalInit-${this.disciplineCode}] Existing modals cleaned up`);
  }

  /**
   * Wait for DOM to be ready
   */
  async waitForDOM() {
    return new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        window.addEventListener("load", resolve);
      }
    });
  }

  /**
   * Initialize a modal
   * @param {string} modalId - The ID of the modal
   * @param {object} modalConfig - Configuration for the modal
   */
  async initializeModal(modalId, modalConfig) {
    try {
      console.log(`🔄 [ModalInit-${this.disciplineCode}] Initializing modal: ${modalId}`);

      const modalContainer = document.getElementById(this.modalContainerId);
      if (!modalContainer) {
        throw new Error(`Modal container not found: ${this.modalContainerId}`);
      }

      // Load and insert template
      const content = await this.loadTemplate(modalId);
      modalContainer.insertAdjacentHTML("beforeend", content);

      // Get the modal element
      const modalElement = document.getElementById(modalId);
      if (!modalElement) {
        throw new Error(`Modal element not found after insertion: ${modalId}`);
      }

      // Set up Bootstrap modal
      $(modalElement).modal({
        backdrop: "static",
        keyboard: false,
        show: false,
      });

      // Set up event handlers
      $(modalElement)
        .on("show.bs.modal", () => {
          $(".modal-backdrop").remove();
          modalElement.removeAttribute("inert");
          document.querySelector(".content-wrapper")?.setAttribute("inert", "");
          modalElement.style.zIndex = "1050";
        })
        .on("shown.bs.modal", () => {
          $(".modal-backdrop").css("z-index", "1040");
        })
        .on("hide.bs.modal", () => {
          modalElement.setAttribute("inert", "");
          document.querySelector(".content-wrapper")?.removeAttribute("inert");
        })
        .on("hidden.bs.modal", () => {
          $(".modal-backdrop").remove();
          $("body").removeClass("modal-open").css("padding-right", "");
        });

      // Initially set modal as inert
      modalElement.setAttribute("inert", "");

      // Create and initialize modal instance
      const instance = new modalConfig.Class(modalId);
      await instance.init();

      // Register instance
      this.registry.registerModal(modalId, instance);
      this.modalHandlers.set(modalId, instance);

      console.log(`✅ [ModalInit-${this.disciplineCode}] Modal initialized: ${modalId}`);
    } catch (error) {
      console.error(`❌ [ModalInit-${this.disciplineCode}] Error initializing modal ${modalId}:`, error);
      throw error;
    }
  }

  /**
   * Initialize all modals
   * @param {Array<object>} modalConfigs - Array of modal configurations
   */
  async initialize(modalConfigs) {
    try {
      console.log(`🚀 [ModalInit-${this.disciplineCode}] Starting modal system initialization...`);

      if (this.initialized) {
        console.log(`⏭️ [ModalInit-${this.disciplineCode}] Modal system already initialized`);
        return;
      }

      // Wait for DOM
      await this.waitForDOM();

      // Clean up existing modals
      this.cleanupExistingModals();

      // Initialize registry
      this.registry.initialize();

      // Initialize each modal
      for (const config of modalConfigs) {
        await this.initializeModal(config.id, config);
      }

      this.initialized = true;
      log(`✅ [ModalInit-${this.disciplineCode}] Modal system initialization complete`);
    } catch (error) {
      console.error(`❌ [ModalInit-${this.disciplineCode}] Error initializing modal system:`, error);
      log(`❌ [ModalInit-${this.disciplineCode}] Error initializing modal system: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Get a modal handler
   * @param {string} modalId - The ID of the modal
   * @returns {object|null} The modal handler or null if not found
   */
  getModalHandler(modalId) {
    return this.modalHandlers.get(modalId) || null;
  }

  /**
   * Share a modal with another discipline
   * @param {string} modalId - The ID of the modal to share
   * @param {BaseModalInitializer} targetInitializer - The initializer to share with
   */
  async shareModal(modalId, targetInitializer) {
    try {
      console.log(`🔄 [ModalInit-${this.disciplineCode}] Sharing modal ${modalId} with ${targetInitializer.disciplineCode}`);
      
      // Share the template path
      const templatePath = this.templatePaths.get(modalId);
      if (!templatePath) {
        throw new Error(`Template path not found for modal: ${modalId}`);
      }
      targetInitializer.registerTemplatePath(modalId, templatePath);

      // Share the modal through registries
      await this.registry.shareModal(modalId, targetInitializer.registry);

      console.log(`✅ [ModalInit-${this.disciplineCode}] Modal shared: ${modalId}`);
      return true;
    } catch (error) {
      console.error(`❌ [ModalInit-${this.disciplineCode}] Error sharing modal ${modalId}:`, error);
      log(`❌ [ModalInit-${this.disciplineCode}] Error sharing modal: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Clean up the modal system
   */
  cleanup() {
    try {
      console.log(`🧹 [ModalInit-${this.disciplineCode}] Cleaning up modal system...`);

      // Clean up all modal handlers
      for (const handler of this.modalHandlers.values()) {
        if (handler.cleanup) {
          handler.cleanup();
        }
      }

      // Clear collections
      this.modalHandlers.clear();
      this.registry.clearRegistry();

      // Clean up existing modals
      this.cleanupExistingModals();

      this.initialized = false;
      log(`✅ [ModalInit-${this.disciplineCode}] Modal system cleanup complete`);
    } catch (error) {
      console.error(`❌ [ModalInit-${this.disciplineCode}] Error cleaning up modal system:`, error);
      log(`❌ [ModalInit-${this.disciplineCode}] Error cleaning up modal system: ${error.message}`, "error");
      throw error;
    }
  }
}

export { BaseModalInitializer };
