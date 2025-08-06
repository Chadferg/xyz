import { modalRegistry } from '@common/js/ui/00200-all-modal-registry.js';
import ModalBase from '@common/js/ui/00200-all-modal-base.js';
import logger from '@common/js/utils/00200-logger.js';

class ModalInitializer {
  constructor() {
    logger.log('🏗️ [Initializer] Constructing modal initializer');
    this.initialized = false;
    this.activeModals = new Set();
    this.modalConfigs = new Map();
    this.initializationPromise = null;
    this.observer = null;
    logger.log('✅ [Initializer] Modal initializer constructed');
  }

  /**
   * Initialize the modal system
   */
  async initialize() {
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this.#doInitialize();
    return this.initializationPromise;
  }

  async #doInitialize() {
    try {
      logger.log('🚀 [Initializer] Starting modal system initialization...');

      // Clear existing state
      this.activeModals.clear();
      this.modalConfigs.clear();
      this.initialized = false;

      // Cleanup any existing observer
      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }

      // Initialize modal registry first
      await modalRegistry.initialize();

      // Wait for DOM to be ready
      await new Promise(resolve => {
        if (document.readyState === 'complete') {
          resolve();
        } else {
          window.addEventListener('load', resolve);
        }
      });

      // Find and initialize all modals in the DOM
      await this.initializeExistingModals();

      // Set up mutation observer to handle dynamically added modals
      this.observer = new MutationObserver(mutations => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node instanceof Element && node.classList?.contains('A-2700-modal')) {
              this.initializeModal(node.id).catch(error => {
                logger.error('❌ [Initializer] Error initializing dynamic modal:', {
                  modalId: node.id,
                  error,
                  message: error.message,
                  stack: error.stack
                });
              });
            }
          }
        }
      });

      this.observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      this.initialized = true;
      logger.log('✅ [Initializer] Modal system initialization complete');
      return true;
    } catch (error) {
      logger.error('❌ [Initializer] Error initializing modal system:', {
        error,
        message: error.message,
        stack: error.stack
      });
      this.initializationPromise = null;
      throw error;
    }
  }

  /**
   * Find and initialize all modals in the DOM
   */
  async initializeExistingModals() {
    try {
      logger.log('🔍 [Initializer] Finding existing modals...');
      const modalElements = document.querySelectorAll('.A-2700-modal');

      if (!modalElements.length) {
        logger.log('ℹ️ [Initializer] No modals found in DOM');
        return;
      }

      logger.log('📦 [Initializer] Found modals:', {
        count: modalElements.length,
        modalIds: Array.from(modalElements).map(el => el.id)
      });

      // Initialize each modal with retry
      const initPromises = [];
      for (const element of modalElements) {
        const modalId = element.id;
        if (!modalId) {
          logger.warn('⚠️ [Initializer] Modal element missing ID:', element);
          continue;
        }

        initPromises.push(
          this.initializeModal(modalId).catch(error => {
            logger.error('❌ [Initializer] Error initializing modal:', {
              modalId,
              error,
              message: error.message,
              stack: error.stack
            });
          })
        );
      }

      await Promise.allSettled(initPromises);
      logger.log('✅ [Initializer] All existing modals initialized');
    } catch (error) {
      logger.error('❌ [Initializer] Error initializing existing modals:', {
        error,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  /**
   * Initialize a specific modal with retry
   */
  async initializeModal(modalId) {
    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      try {
        logger.log('🔄 [Initializer] Initializing modal (attempt ' + (attempts + 1) + '/' + maxAttempts + '):', {
          modalId,
          registeredModals: modalRegistry.getRegisteredModalIds()
        });

        // Check if modal is already initialized
        if (this.activeModals.has(modalId)) {
          logger.log('⏭️ [Initializer] Modal already initialized:', modalId);
          return;
        }

        // Get modal class from registry
        const ModalClass = modalRegistry.getModalClass(modalId);
        if (!ModalClass) {
          throw new Error('Modal class not found for ' + modalId);
        }

        logger.log('🏗️ [Initializer] Creating modal instance:', {
          modalId,
          className: ModalClass.name
        });

        // Create and initialize modal instance
        const modal = new ModalClass(modalId);
        await modal.init();

        // Store configuration and register instance
        this.modalConfigs.set(modalId, {
          initialized: true,
          timestamp: new Date().toISOString(),
          className: ModalClass.name
        });

        // Track active modal
        this.activeModals.add(modalId);

        logger.log('✅ [Initializer] Modal initialized:', {
          modalId,
          className: ModalClass.name,
          isActive: this.activeModals.has(modalId)
        });
        return modal;
      } catch (error) {
        attempts++;
        logger.error('❌ [Initializer] Error initializing modal (attempt ' + attempts + '/' + maxAttempts + '):', {
          modalId,
          error,
          message: error.message
        });

        if (attempts === maxAttempts) {
          throw error;
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  /**
   * Get a modal instance
   */
  async getModal(modalId) {
    try {
      if (!this.initialized) {
        throw new Error('Modal initializer not initialized');
      }

      return modalRegistry.getModal(modalId);
    } catch (error) {
      logger.error('❌ [Initializer] Error getting modal:', {
        modalId,
        error,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  /**
   * Show a modal
   */
  async showModal(modalId) {
    try {
      if (!this.initialized) {
        throw new Error('Modal initializer not initialized');
      }

      const modal = await this.getModal(modalId);
      if (!modal) {
        throw new Error('Modal not found: ' + modalId);
      }

      await modal.showModal();
    } catch (error) {
      logger.error('❌ [Initializer] Error showing modal:', {
        modalId,
        error,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  /**
   * Hide a modal
   */
  async hideModal(modalId) {
    try {
      if (!this.initialized) {
        throw new Error('Modal initializer not initialized');
      }

      const modal = await this.getModal(modalId);
      if (!modal) {
        throw new Error('Modal not found: ' + modalId);
      }

      await modal.hideModal();
    } catch (error) {
      logger.error('❌ [Initializer] Error hiding modal:', {
        modalId,
        error,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  /**
   * Clean up a modal
   */
  async cleanupModal(modalId) {
    try {
      if (!this.initialized) {
        throw new Error('Modal initializer not initialized');
      }

      logger.log('🧹 [Initializer] Cleaning up modal:', modalId);

      const modal = await this.getModal(modalId);
      if (!modal) {
        logger.log('⚠️ [Initializer] Modal not found for cleanup:', modalId);
        return;
      }

      // Clean up modal
      await modal.cleanup();

      // Remove from registry and active modals
      await modalRegistry.removeModal(modalId);
      this.activeModals.delete(modalId);
      this.modalConfigs.delete(modalId);

      logger.log('✅ [Initializer] Modal cleaned up:', modalId);
    } catch (error) {
      logger.error('❌ [Initializer] Error cleaning up modal:', {
        modalId,
        error,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  /**
   * Clean up all modals
   */
  async cleanupAllModals() {
    try {
      if (!this.initialized) {
        throw new Error('Modal initializer not initialized');
      }

      logger.log('🧹 [Initializer] Cleaning up all modals...');

      // Disconnect observer
      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }

      // Clean up modals in parallel
      const modalIds = [...this.activeModals];
      const cleanupPromises = modalIds.map(modalId =>
        this.cleanupModal(modalId).catch(error => {
          logger.error('❌ [Initializer] Error cleaning up modal:', {
            modalId,
            error,
            message: error.message
          });
        })
      );

      await Promise.allSettled(cleanupPromises);

      // Clear all state
      this.activeModals.clear();
      this.modalConfigs.clear();
      this.initialized = false;
      this.initializationPromise = null;

      logger.log('✅ [Initializer] All modals cleaned up');
    } catch (error) {
      logger.error('❌ [Initializer] Error cleaning up all modals:', {
        error,
        message: error.message,
        stack: error.stack
      });
      throw error;
    }
  }

  /**
   * Get modal configuration
   */
  getModalConfig(modalId) {
    try {
      if (!this.initialized) {
        throw new Error('Modal initializer not initialized');
      }

      return this.modalConfigs.get(modalId) || null;
    } catch (error) {
      logger.error('❌ [Initializer] Error getting modal config:', {
        modalId,
        error,
        message: error.message,
        stack: error.stack
      });
      return null;
    }
  }

  /**
   * Get all active modal IDs
   */
  getActiveModalIds() {
    try {
      if (!this.initialized) {
        throw new Error('Modal initializer not initialized');
      }

      return Array.from(this.activeModals);
    } catch (error) {
      logger.error('❌ [Initializer] Error getting active modal IDs:', {
        error,
        message: error.message,
        stack: error.stack
      });
      return [];
    }
  }
}

// Create and export singleton instance
logger.log('🏗️ [Initializer] Creating modal initializer singleton');
export const modalInitializer = new ModalInitializer();
logger.log('✅ [Initializer] Modal initializer singleton created');
