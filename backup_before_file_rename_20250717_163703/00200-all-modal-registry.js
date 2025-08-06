/**
 * Generic registry for managing modal instances
 */

class ModalRegistry {
  constructor() {
    this.modals = new Map();
    this.modalClasses = new Map();
    this.initialized = false;
    this.initializationPromise = null;
  }

  /**
   * Initialize the registry
   */
  async initialize() {
    try {
      if (this.initializationPromise) {
        return this.initializationPromise;
      }

      this.initializationPromise = this.#doInitialize();
      const result = await this.initializationPromise;
      return result;
    } catch (error) {
      this.initializationPromise = null;
      throw error;
    }
  }

  async #doInitialize() {
    try {
      // Clear any existing state
      this.modals.clear();
      this.modalClasses.clear();
      this.initialized = false;

      // Wait for any async initialization tasks
      await new Promise(resolve => {
        if (document.readyState === 'complete') {
          resolve();
        } else {
          window.addEventListener('load', resolve);
        }
      });

      // Verify DOM is ready
      if (document.readyState !== 'complete') {
        throw new Error('DOM not ready for modal initialization');
      }

      // Initialize registry state
      this.initialized = true;
      
      return true;
    } catch (error) {
      this.initializationPromise = null;
      throw error;
    }
  }

  /**
   * Get modal class by ID
   */
  getModalClass(modalId) {
    try {
      if (!this.initialized) {
        throw new Error('Registry not initialized');
      }

      // Validate modal ID
      this.#validateModalId(modalId);

      // Only do exact matches
      const ModalClass = this.modalClasses.get(modalId);
      if (ModalClass) {
        // Verify class has required methods
        const hasRequiredMethods = ['init', 'showModal', 'hideModal', 'cleanup'].every(
          method => typeof ModalClass.prototype[method] === 'function'
        );

        if (!hasRequiredMethods) {
          return null;
        }
        return ModalClass;
      }

      return null;

    } catch (error) {
      throw error;
    }
  }

  /**
   * Get the class hierarchy for a given class
   * Public method to expose hierarchy information
   */
  async getClassHierarchy(ModalClass) {
    try {
      if (!this.initialized) {
        throw new Error('Registry not initialized');
      }

      if (typeof ModalClass !== 'function') {
        throw new Error('Input must be a class constructor');
      }

      const hierarchy = [ModalClass.name];
      let currentProto = Object.getPrototypeOf(ModalClass);

      while (currentProto && currentProto.constructor.name !== 'Object') {
        const className = currentProto.constructor.name;
        hierarchy.push(className);

        // Verify each class in hierarchy is registered
        const isRegistered = await this.getModalClass(className) !== null;
        
        currentProto = Object.getPrototypeOf(currentProto);
      }

      return hierarchy;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get the class hierarchy for a given class
   * @private
   */
  #getClassHierarchy(ModalClass) {
    const hierarchy = [ModalClass.name];
    let currentProto = Object.getPrototypeOf(ModalClass);

    while (currentProto && currentProto.constructor.name !== 'Object') {
      hierarchy.push(currentProto.constructor.name);
      currentProto = Object.getPrototypeOf(currentProto);
    }

    return hierarchy;
  }

  /**
   * Check if a class extends ModalBase
   * @private
   */
  #isModalBaseDescendant(ModalClass) {
    // Find ModalBase class by checking all registered classes
    const ModalBase = Array.from(this.modalClasses.values()).find(cls =>
      cls.name === 'ModalBase' && cls.isModalBase === true
    );

    if (!ModalBase) {
      return false;
    }

    // Check if this is ModalBase itself
    if (ModalClass === ModalBase || ModalClass.name === 'ModalBase') {
      return true;
    }

    // Check inheritance using both instanceof and the static check method
    const isDescendant = (
      ModalClass.prototype instanceof ModalBase || 
      (typeof ModalBase.isModalBaseClass === 'function' && ModalBase.isModalBaseClass(ModalClass))
    );

    return isDescendant;
  }

  /**
   * Validate modal class
   * @private
   */
  #validateModalClass(ModalClass) {
    if (typeof ModalClass !== 'function') {
      throw new Error('Modal class must be a constructor function');
    }

    // Check if class extends ModalBase
    const extendsModalBase = ModalClass.name === 'ModalBase' || this.#isModalBaseDescendant(ModalClass);
    if (!extendsModalBase) {
      throw new Error(`Class ${ModalClass.name} must either be ModalBase or extend from it`);
    }

    // Verify required methods
    const requiredMethods = ['init', 'showModal', 'hideModal', 'cleanup'];
    const missingMethods = [];
    for (const method of requiredMethods) {
      if (typeof ModalClass.prototype[method] !== 'function') {
        missingMethods.push(method);
      }
    }

    if (missingMethods.length > 0) {
      throw new Error(`Class ${ModalClass.name} missing required methods: ${missingMethods.join(', ')}`);
    }

    return true;
  }

  /**
   * Validate modal ID
   * @private
   */
  #validateModalId(modalId) {
    if (!modalId || typeof modalId !== 'string') {
      throw new Error('Modal ID must be a non-empty string');
    }

    if (!/^[A-Za-z0-9-_.]+$/.test(modalId)) {
      throw new Error('Modal ID contains invalid characters');
    }

    return true;
  }

  /**
   * Register a modal instance or class
   */
  async registerModal(modalId, modalClassOrInstance) {
    try {
      if (!this.initialized) {
        throw new Error('Registry not initialized');
      }

      // Validate modal ID
      this.#validateModalId(modalId);

      // Ensure ModalBase is registered first if this is a derived class
      if (typeof modalClassOrInstance === 'function' && 
          modalId !== 'ModalBase' && 
          !this.modalClasses.has('ModalBase')) {
        throw new Error('ModalBase must be registered before derived classes');
      }

      if (!modalClassOrInstance) {
        throw new Error('Invalid modal registration parameters');
      }

      // Check if it's a class (function) or instance (object)
      if (typeof modalClassOrInstance === 'function') {
        try {
          // Create a temporary instance for validation
          const tempId = `temp-${modalId}-${Date.now()}`;
          const tempInstance = new modalClassOrInstance(tempId);
          if (!tempInstance.modalId) {
            throw new Error(`Modal instance missing modalId property: ${modalId}`);
          }
          await tempInstance.cleanup();

          // Validate modal class
          this.#validateModalClass(modalClassOrInstance);

          // Check if already registered
          if (this.modalClasses.has(modalId)) {
            return;
          }

          // Register the class
          this.modalClasses.set(modalId, modalClassOrInstance);

        } catch (error) {
          throw error;
        }
      } else {
        // For instances, register by ID
        this.modals.set(modalId, modalClassOrInstance);
      }

    } catch (error) {
      throw error;
    }
  }

  /**
   * Get a registered modal instance or create one from registered class
   */
  async getModal(modalId) {
    try {
      if (!this.initialized) {
        throw new Error('Registry not initialized');
      }

      // Validate modal ID
      this.#validateModalId(modalId);

      // First check for existing instance
      const instance = this.modals.get(modalId);
      if (instance) {
        return instance;
      }

      // If no instance, check for class and create new instance
      const ModalClass = this.modalClasses.get(modalId);
      if (!ModalClass) {
        return null;
      }

      // Create new instance with retry
      let attempts = 0;
      const maxAttempts = 3;
      let newInstance = null;

      while (attempts < maxAttempts) {
        try {
          newInstance = new ModalClass(modalId);
          await newInstance.init();
          this.modals.set(modalId, newInstance);
          break;
        } catch (error) {
          attempts++;
          // Cleanup failed instance
          if (newInstance) {
            try {
              await newInstance.cleanup();
            } catch (cleanupError) {
              // Ignore cleanup error
            }
            newInstance = null;
          }

          if (attempts === maxAttempts) {
            throw error;
          }
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      return newInstance;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Remove a modal from the registry
   */
  async removeModal(modalId) {
    try {
      if (!this.initialized) {
        throw new Error('Registry not initialized');
      }

      // Validate modal ID
      this.#validateModalId(modalId);

      // Cleanup instance if it exists
      const instance = this.modals.get(modalId);
      if (instance) {
        try {
          await instance.cleanup();
        } catch (error) {
          // Ignore cleanup error
        }
      }

      const instanceRemoved = this.modals.delete(modalId);
      const classRemoved = this.modalClasses.delete(modalId);
      const result = instanceRemoved || classRemoved;

      return result;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all registered modal IDs
   */
  getRegisteredModalIds() {
    try {
      if (!this.initialized) {
        throw new Error('Registry not initialized');
      }

      const instanceIds = Array.from(this.modals.keys());
      const classIds = Array.from(this.modalClasses.keys());
      const allIds = [...new Set([...instanceIds, ...classIds])];
      return allIds;
    } catch (error) {
      return [];
    }
  }

  /**
   * Check if a modal is registered
   */
  hasModal(modalId) {
    try {
      if (!this.initialized) {
        throw new Error('Registry not initialized');
      }

      // Validate modal ID
      this.#validateModalId(modalId);

      const exists = this.modals.has(modalId) || this.modalClasses.has(modalId);
      return exists;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get the number of registered modals
   */
  getModalCount() {
    try {
      if (!this.initialized) {
        throw new Error('Registry not initialized');
      }

      const counts = {
        instances: this.modals.size,
        classes: this.modalClasses.size,
        total: this.modals.size + this.modalClasses.size
      };
      return counts;
    } catch (error) {
      return { instances: 0, classes: 0, total: 0 };
    }
  }

  /**
   * Clear all registered modals
   */
  async clearRegistry() {
    try {
      if (!this.initialized) {
        throw new Error('Registry not initialized');
      }

      // Track initial state with hierarchy info (optional, removed logging)
      const initialState = {
        instances: Array.from(this.modals.entries()).map(([id, instance]) => ({
          id,
          className: instance.constructor.name,
          baseClass: Object.getPrototypeOf(instance.constructor).name,
          hierarchy: this.#getClassHierarchy(instance.constructor)
        })),
        classes: Array.from(this.modalClasses.entries()).map(([id, cls]) => ({
          id,
          className: cls.name,
          baseClass: Object.getPrototypeOf(cls).name,
          hierarchy: this.#getClassHierarchy(cls)
        }))
      };

      // Cleanup all instances with error tracking
      const cleanupResults = [];
      for (const [modalId, instance] of this.modals.entries()) {
        try {
          await instance.cleanup();
          cleanupResults.push({
            id: modalId,
            success: true
          });
        } catch (error) {
          cleanupResults.push({
            id: modalId,
            success: false,
            error: error.message
          });
          // Ignore cleanup error
        }
      }

      const instanceCount = this.modals.size;
      const classCount = this.modalClasses.size;
      
      // Clear maps
      this.modals.clear();
      this.modalClasses.clear();

      // Verify cleared state
      const finalState = {
        instancesRemoved: instanceCount,
        classesRemoved: classCount,
        modsCleared: this.modals.size === 0,
        classesCleared: this.modalClasses.size === 0,
        cleanupResults
      };

      // Verify no registrations remain
      const verificationState = {
        noInstancesRemain: this.modals.size === 0,
        noClassesRemain: this.modalClasses.size === 0
      };

      // Throw if verification fails
      if (!Object.values(verificationState).every(Boolean)) {
        throw new Error('Registry cleanup verification failed: Some items remain registered');
      }
    } catch (error) {
      throw error;
    }
  }
}

// Create and export singleton instance
export const modalRegistry = new ModalRegistry();
