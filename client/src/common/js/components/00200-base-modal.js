import { log } from "../other/00200-all-common.js";

/**
 * Base Modal class that all discipline-specific modals should extend
 */
class BaseModal {
  constructor(modalId) {
    this.modalId = modalId;
    this.initialized = false;
    this.$modal = null;
    this.eventHandlers = new Map();
  }

  /**
   * Initialize the modal
   */
  async init() {
    try {
      console.log(`🚀 [Modal-${this.modalId}] Initializing...`);

      if (this.initialized) {
        console.log(`⏭️ [Modal-${this.modalId}] Already initialized`);
        return;
      }

      // Get modal element
      const modalElement = document.getElementById(this.modalId);
      if (!modalElement) {
        throw new Error(`Modal element not found: ${this.modalId}`);
      }
      this.$modal = $(modalElement);

      // Initialize form if exists
      const form = modalElement.querySelector('form');
      if (form) {
        this.initForm(form);
      }

      // Set up event handlers
      await this.setupEventHandlers();

      this.initialized = true;
      console.log(`✅ [Modal-${this.modalId}] Initialized`);
    } catch (error) {
      console.error(`❌ [Modal-${this.modalId}] Initialization error:`, error);
      log(`❌ [Modal-${this.modalId}] Initialization error: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Initialize form handling
   * @param {HTMLFormElement} form - The form element
   */
  initForm(form) {
    try {
      console.log(`🔄 [Modal-${this.modalId}] Initializing form...`);
      
      // Prevent default form submission
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSubmit(e);
      });

      // Add reset handler
      form.addEventListener('reset', (e) => {
        this.handleReset(e);
      });

      console.log(`✅ [Modal-${this.modalId}] Form initialized`);
    } catch (error) {
      console.error(`❌ [Modal-${this.modalId}] Form initialization error:`, error);
      log(`❌ [Modal-${this.modalId}] Form initialization error: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Set up event handlers - Override in child classes
   */
  async setupEventHandlers() {
    try {
      console.log(`🔄 [Modal-${this.modalId}] Setting up event handlers...`);

      // Modal events
      this.addEventHandler('show.bs.modal', () => this.onShow());
      this.addEventHandler('shown.bs.modal', () => this.onShown());
      this.addEventHandler('hide.bs.modal', () => this.onHide());
      this.addEventHandler('hidden.bs.modal', () => this.onHidden());

      console.log(`✅ [Modal-${this.modalId}] Event handlers set up`);
    } catch (error) {
      console.error(`❌ [Modal-${this.modalId}] Error setting up event handlers:`, error);
      log(`❌ [Modal-${this.modalId}] Error setting up event handlers: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Add an event handler
   * @param {string} event - The event name
   * @param {Function} handler - The event handler
   */
  addEventHandler(event, handler) {
    try {
      console.log(`🔄 [Modal-${this.modalId}] Adding handler for ${event}`);
      this.$modal.on(event, handler);
      this.eventHandlers.set(event, handler);
      console.log(`✅ [Modal-${this.modalId}] Handler added for ${event}`);
    } catch (error) {
      console.error(`❌ [Modal-${this.modalId}] Error adding event handler:`, error);
      log(`❌ [Modal-${this.modalId}] Error adding event handler: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Remove an event handler
   * @param {string} event - The event name
   */
  removeEventHandler(event) {
    try {
      console.log(`🔄 [Modal-${this.modalId}] Removing handler for ${event}`);
      const handler = this.eventHandlers.get(event);
      if (handler) {
        this.$modal.off(event, handler);
        this.eventHandlers.delete(event);
      }
      console.log(`✅ [Modal-${this.modalId}] Handler removed for ${event}`);
    } catch (error) {
      console.error(`❌ [Modal-${this.modalId}] Error removing event handler:`, error);
      log(`❌ [Modal-${this.modalId}] Error removing event handler: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Show the modal
   */
  show() {
    try {
      console.log(`🔄 [Modal-${this.modalId}] Showing modal...`);
      this.$modal.modal('show');
    } catch (error) {
      console.error(`❌ [Modal-${this.modalId}] Error showing modal:`, error);
      log(`❌ [Modal-${this.modalId}] Error showing modal: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Hide the modal
   */
  hide() {
    try {
      console.log(`🔄 [Modal-${this.modalId}] Hiding modal...`);
      this.$modal.modal('hide');
    } catch (error) {
      console.error(`❌ [Modal-${this.modalId}] Error hiding modal:`, error);
      log(`❌ [Modal-${this.modalId}] Error hiding modal: ${error.message}`, "error");
      throw error;
    }
  }

  /**
   * Handle form submission - Override in child classes
   * @param {Event} event - The submit event
   */
  async handleSubmit(event) {
    console.log(`🔄 [Modal-${this.modalId}] Form submitted`);
  }

  /**
   * Handle form reset - Override in child classes
   * @param {Event} event - The reset event
   */
  handleReset(event) {
    console.log(`🔄 [Modal-${this.modalId}] Form reset`);
  }

  /**
   * Modal show event handler - Override in child classes
   */
  onShow() {
    console.log(`🔄 [Modal-${this.modalId}] Show event`);
  }

  /**
   * Modal shown event handler - Override in child classes
   */
  onShown() {
    console.log(`🔄 [Modal-${this.modalId}] Shown event`);
  }

  /**
   * Modal hide event handler - Override in child classes
   */
  onHide() {
    console.log(`🔄 [Modal-${this.modalId}] Hide event`);
  }

  /**
   * Modal hidden event handler - Override in child classes
   */
  onHidden() {
    console.log(`🔄 [Modal-${this.modalId}] Hidden event`);
  }

  /**
   * Clean up the modal
   */
  cleanup() {
    try {
      console.log(`🧹 [Modal-${this.modalId}] Cleaning up...`);

      // Remove all event handlers
      for (const [event] of this.eventHandlers) {
        this.removeEventHandler(event);
      }

      // Clear form if exists
      const form = this.$modal[0].querySelector('form');
      if (form) {
        form.reset();
      }

      this.initialized = false;
      console.log(`✅ [Modal-${this.modalId}] Cleanup complete`);
    } catch (error) {
      console.error(`❌ [Modal-${this.modalId}] Error during cleanup:`, error);
      log(`❌ [Modal-${this.modalId}] Error during cleanup: ${error.message}`, "error");
      throw error;
    }
  }
}

export { BaseModal };
