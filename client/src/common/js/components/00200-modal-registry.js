import { getModulePath } from "../utils/00200-file-paths.js";
import { log } from "../other/00200-all-common.js";

/**
 * Base Modal Registry for managing modals across all disciplines
 */
class BaseModalRegistry {
  constructor(disciplineCode) {
    console.log(`🏗️ [Registry-${disciplineCode}] Constructing modal registry`);
    this.disciplineCode = disciplineCode;
    this.modals = new Map();
    this.modalClasses = new Map();
    this.initialized = false;
    console.log(`✅ [Registry-${disciplineCode}] Modal registry constructed`);
  }

  /**
   * Initialize the registry
   */
  initialize() {
    if (this.initialized) {
      console.log(`⏭️ [Registry-${this.disciplineCode}] Modal registry already initialized`);
      return;
    }

    try {
      console.log(`🚀 [Registry-${this.disciplineCode}] Initializing modal registry...`);
      this.initialized = true;
      console.log(`✅ [Registry-${this.disciplineCode}] Modal registry initialized`);
    } catch (error) {
      console.error(`❌ [Registry-${this.disciplineCode}] Error initializing modal registry:`, error);
      log(`❌ [Registry-${this.disciplineCode}] Error initializing modal registry: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Register a modal instance or class
   * @param {string} modalId - The ID of the modal
   * @param {object|function} modalClassOrInstance - The modal class or instance to register
   */
  registerModal(modalId, modalClassOrInstance) {
    try {
      console.log(`🔄 [Registry-${this.disciplineCode}] Registering modal: ${modalId}`);

      if (!modalId || !modalClassOrInstance) {
        console.error(`❌ [Registry-${this.disciplineCode}] Invalid registration parameters`);
        throw new Error("Invalid modal registration parameters");
      }

      // Check if it's a class (function) or instance (object)
      if (typeof modalClassOrInstance === "function") {
        this.modalClasses.set(modalId, modalClassOrInstance);
        console.log(`✅ [Registry-${this.disciplineCode}] Modal class registered: ${modalId}`);
      } else {
        this.modals.set(modalId, modalClassOrInstance);
        console.log(`✅ [Registry-${this.disciplineCode}] Modal instance registered: ${modalId}`);
      }

      console.log(`📊 [Registry-${this.disciplineCode}] Total registered: Classes: ${this.modalClasses.size}, Instances: ${this.modals.size}`);
    } catch (error) {
      console.error(`❌ [Registry-${this.disciplineCode}] Error registering modal ${modalId}:`, error);
      log(`❌ [Registry-${this.disciplineCode}] Error registering modal: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Get a registered modal instance or create one from registered class
   * @param {string} modalId - The ID of the modal to retrieve
   * @returns {object|null} The modal instance or null if not found
   */
  getModal(modalId) {
    try {
      console.log(`🔍 [Registry-${this.disciplineCode}] Getting modal: ${modalId}`);

      // First check for existing instance
      let modal = this.modals.get(modalId);
      if (modal) {
        console.log(`✅ [Registry-${this.disciplineCode}] Found existing instance: ${modalId}`);
        return modal;
      }

      // If no instance exists, check for registered class
      const ModalClass = this.modalClasses.get(modalId);
      if (ModalClass) {
        console.log(`🔄 [Registry-${this.disciplineCode}] Creating new instance from class: ${modalId}`);
        modal = new ModalClass(modalId);
        this.modals.set(modalId, modal);
        console.log(`✅ [Registry-${this.disciplineCode}] Created and registered new instance: ${modalId}`);
        return modal;
      }

      console.log(`⚠️ [Registry-${this.disciplineCode}] Modal not found: ${modalId}`);
      return null;
    } catch (error) {
      console.error(`❌ [Registry-${this.disciplineCode}] Error getting modal ${modalId}:`, error);
      log(`❌ [Registry-${this.disciplineCode}] Error getting modal: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Share a modal with another discipline
   * @param {string} modalId - The ID of the modal to share
   * @param {BaseModalRegistry} targetRegistry - The registry to share with
   */
  shareModal(modalId, targetRegistry) {
    try {
      console.log(`🔄 [Registry-${this.disciplineCode}] Sharing modal ${modalId} with ${targetRegistry.disciplineCode}`);
      
      const modalClass = this.modalClasses.get(modalId);
      if (modalClass) {
        targetRegistry.registerModal(modalId, modalClass);
        console.log(`✅ [Registry-${this.disciplineCode}] Shared modal class: ${modalId}`);
        return true;
      }

      const modalInstance = this.modals.get(modalId);
      if (modalInstance) {
        targetRegistry.registerModal(modalId, modalInstance);
        console.log(`✅ [Registry-${this.disciplineCode}] Shared modal instance: ${modalId}`);
        return true;
      }

      console.log(`⚠️ [Registry-${this.disciplineCode}] Modal not found for sharing: ${modalId}`);
      return false;
    } catch (error) {
      console.error(`❌ [Registry-${this.disciplineCode}] Error sharing modal ${modalId}:`, error);
      log(`❌ [Registry-${this.disciplineCode}] Error sharing modal: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Remove a modal from the registry
   * @param {string} modalId - The ID of the modal to remove
   * @returns {boolean} True if the modal was removed, false otherwise
   */
  removeModal(modalId) {
    try {
      console.log(`🗑️ [Registry-${this.disciplineCode}] Removing modal: ${modalId}`);
      const instanceRemoved = this.modals.delete(modalId);
      const classRemoved = this.modalClasses.delete(modalId);
      return instanceRemoved || classRemoved;
    } catch (error) {
      console.error(`❌ [Registry-${this.disciplineCode}] Error removing modal ${modalId}:`, error);
      log(`❌ [Registry-${this.disciplineCode}] Error removing modal: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Clear all registered modals
   */
  clearRegistry() {
    try {
      console.log(`🧹 [Registry-${this.disciplineCode}] Clearing modal registry...`);
      this.modals.clear();
      this.modalClasses.clear();
      console.log(`✅ [Registry-${this.disciplineCode}] Modal registry cleared`);
    } catch (error) {
      console.error(`❌ [Registry-${this.disciplineCode}] Error clearing modal registry:`, error);
      log(`❌ [Registry-${this.disciplineCode}] Error clearing modal registry: ${error.message}`, "error");
      throw error;
    }
  }
}

// Export the base registry class
export { BaseModalRegistry };
