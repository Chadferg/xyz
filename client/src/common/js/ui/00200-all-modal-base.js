import logger from '@common/js/utils/00200-logger.js';

class ModalBase {
  #baseModalId;
  #contentState;

  constructor(modalId) {
    logger.log('🏗️ === Constructing Modal Base ===');
    logger.log('📝 Modal ID:', modalId);

    // Prevent direct instantiation of ModalBase
    if (new.target === ModalBase) {
      const error = new Error('ModalBase is abstract and cannot be instantiated directly');
      logger.error('❌ [ModalBase]', error);
      throw error;
    }

    if (!modalId) {
      const error = new Error('Modal ID not provided to ModalBase constructor');
      logger.error('❌ [ModalBase]', error);
      throw error;
    }

    this.#baseModalId = modalId;
    this.initialized = false;
    this.$modal = null;
    this.isOpen = false;
    this.triggerElement = null;
    this.isHiding = false;
    this.modalState = {
      isTransitioning: false,
      lastError: null,
    };

    // Initialize content state
    this.#contentState = {
      isDirty: false,
      lastUpdate: null,
      validationErrors: [],
      pendingChanges: new Map(),
    };

    // Initialize bound methods
    this.handleClose = this.handleClose.bind(this);
    this.onShow = this.onShow.bind(this);
    this.onShown = this.onShown.bind(this);
    this.onHide = this.onHide.bind(this);
    this.onHidden = this.onHidden.bind(this);
    this.handleModalError = this.handleModalError.bind(this);
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);

    logger.log('✅ [ModalBase] Construction complete for:', this.#baseModalId);
  }

  // Getters for state access
  get modalId() {
    return this.#baseModalId;
  }

  get contentState() {
    return { ...this.#contentState };
  }

  // Content management methods
  async loadContent(content, options = {}) {
    try {
      const contentContainer = this.$modal?.find('.modal-body');
      if (!contentContainer?.length) {
        throw new Error('Modal body container not found');
      }

      // Trigger content loading event
      this.$modal?.trigger('contentLoading.A-2700-modal', [{
        id: this.#baseModalId,
        timestamp: new Date().toISOString(),
      }]);

      // Handle different content types
      if (typeof content === 'string') {
        // HTML content
        await this.validateContent(content);
        contentContainer.html(content);
      } else if (content instanceof HTMLElement) {
        // DOM element
        await this.validateContent(content.outerHTML);
        contentContainer.empty().append(content);
      } else if (typeof content === 'object') {
        // JSON/Object content
        const template = options.template || this.defaultTemplate;
        const html = template(content);
        await this.validateContent(html);
        contentContainer.html(html);
      }

      // Update content state
      this.#contentState.lastUpdate = new Date().toISOString();
      this.#contentState.isDirty = false;
      this.#contentState.validationErrors = [];

      // Initialize any dynamic elements
      await this.initializeContentElements();

      // Trigger content loaded event
      this.$modal?.trigger('contentLoaded.A-2700-modal', [{
        id: this.#baseModalId,
        timestamp: new Date().toISOString(),
      }]);
    } catch (error) {
      this.handleModalError(error, 'Error loading content');
      throw error;
    }
  }

  async validateContent(content) {
    // Reset validation state
    this.#contentState.validationErrors = [];

    try {
      // Basic XSS check
      if (/<script\b[^>]*>[\s\S]*?<\/script>/gi.test(content)) {
        throw new Error('Content contains script tags');
      }

      // Check for required elements
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = content;

      // Validate structure
      const validationRules = [
        {
          test: () => tempDiv.querySelector('.modal-content'),
          error: 'Missing modal content container'
        },
        {
          test: () => !tempDiv.querySelector('iframe:not([sandbox])'),
          error: 'Unsandboxed iframes not allowed'
        },
        {
          test: () => !tempDiv.querySelector('script'),
          error: 'Script elements not allowed'
        },
        {
          test: () => !tempDiv.querySelector('object'),
          error: 'Object elements not allowed'
        },
        {
          test: () => !tempDiv.querySelector('embed'),
          error: 'Embed elements not allowed'
        },
        {
          test: () => !tempDiv.querySelector('form[action]'),
          error: 'Forms with action attributes not allowed'
        }
      ];

      for (const rule of validationRules) {
        if (!rule.test()) {
          this.#contentState.validationErrors.push(rule.error);
        }
      }

      if (this.#contentState.validationErrors.length > 0) {
        throw new Error('Content validation failed: ' + this.#contentState.validationErrors.join(', '));
      }
    } catch (error) {
      this.handleModalError(error, 'Content validation error');
      throw error;
    }
  }

  async initializeContentElements() {
    try {
      // Find and initialize any dynamic elements
      const dynamicElements = this.$modal?.find('[data-dynamic]');
      if (!dynamicElements?.length) return;

      const initPromises = [];
      for (const element of dynamicElements) {
        const $element = $(element);
        const type = $element.data('dynamic');

        switch (type) {
          case 'form':
            initPromises.push(this.initializeForm($element));
            break;
          case 'datatable':
            initPromises.push(this.initializeDataTable($element));
            break;
          // Add more element types as needed
        }
      }

      await Promise.all(initPromises);
    } catch (error) {
      this.handleModalError(error, 'Error initializing content elements');
      throw error;
    }
  }

  async initializeForm($form) {
    try {
      // Set up form validation and change tracking
      $form.on('change.A-2700-modal input.A-2700-modal', 'input, select, textarea', event => {
        this.#contentState.isDirty = true;

        // Track individual field changes
        const $field = $(event.target);
        const fieldName = $field.attr('name');
        if (!fieldName) return;

        const fieldValue = $field.val();
        this.#contentState.pendingChanges.set(fieldName, fieldValue);

        // Trigger change event
        this.$modal?.trigger('contentChanged.A-2700-modal', [{
          id: this.#baseModalId,
          timestamp: new Date().toISOString(),
          isDirty: true,
          field: fieldName,
          value: fieldValue,
        }]);
      });

      // Handle form submission
      $form.on('submit.A-2700-modal', async event => {
        event.preventDefault();
        try {
          const formData = new FormData($form[0]);
          await this.handleFormSubmit(formData);
        } catch (error) {
          this.handleModalError(error, 'Form submission error');
        }
      });
    } catch (error) {
      this.handleModalError(error, 'Error initializing form');
      throw error;
    }
  }

  async handleFormSubmit(formData) {
    try {
      // Trigger submission start event
      this.$modal?.trigger('formSubmitting.A-2700-modal', [{
        id: this.#baseModalId,
        timestamp: new Date().toISOString(),
      }]);

      // Validate form data
      const validationErrors = this.validateFormData(formData);
      if (validationErrors.length > 0) {
        throw new Error('Form validation failed: ' + validationErrors.join(', '));
      }

      // Convert FormData to object for easier handling
      const formObject = Object.fromEntries(formData.entries());

      // Trigger submission success event
      this.$modal?.trigger('formSubmitted.A-2700-modal', [{
        id: this.#baseModalId,
        timestamp: new Date().toISOString(),
        data: formObject,
      }]);

      // Reset dirty state and pending changes
      this.#contentState.isDirty = false;
      this.#contentState.pendingChanges.clear();
    } catch (error) {
      // Trigger submission error event
      this.$modal?.trigger('formError.A-2700-modal', [{
        id: this.#baseModalId,
        timestamp: new Date().toISOString(),
        error: error.message,
      }]);

      throw error;
    }
  }

  validateFormData(formData) {
    const errors = [];

    try {
      // Get required fields
      const requiredFields = Array.from(this.$modal?.find('[required]') || [])
        .map(el => el.name)
        .filter(Boolean);

      // Check required fields
      for (const fieldName of requiredFields) {
        if (!formData.get(fieldName)) {
          errors.push(fieldName + ' is required');
        }
      }

      // Get fields with pattern validation
      const patternFields = Array.from(this.$modal?.find('[pattern]') || [])
        .map(el => ({
          name: el.name,
          pattern: new RegExp(el.pattern)
        }))
        .filter(field => field.name);

      // Check pattern validation
      for (const { name, pattern } of patternFields) {
        const value = formData.get(name);
        if (value && !pattern.test(value)) {
          errors.push(name + ' has invalid format');
        }
      }

      return errors;
    } catch (error) {
      this.handleModalError(error, 'Form validation error');
      return ['Form validation failed: ' + error.message];
    }
  }

  async initializeDataTable($table) {
    try {
      // Initialize DataTable with standard classes
      return $table?.DataTable({
        dom: '<"datatable-wrapper"<"datatable-header"<"datatable-tools">f>t<"datatable-footer"lip>>',
        language: {
          search: '_INPUT_',
          searchPlaceholder: 'Search...',
        },
        // Add more DataTable options as needed
      });
    } catch (error) {
      this.handleModalError(error, 'Error initializing datatable');
      throw error;
    }
  }

  defaultTemplate(data) {
    const fields = [];
    for (const [key, value] of Object.entries(data)) {
      fields.push(
        '<div class="modal-field">' +
          '<label class="modal-label">' + key + '</label>' +
          '<div class="modal-value">' + value + '</div>' +
        '</div>'
      );
    }
    return '<div class="modal-content">' + fields.join('') + '</div>';
  }

  setupFocusTrap() {
    try {
      // Get all focusable elements
      const getFocusableElements = () => {
        return this.$modal
          ?.find(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
          .filter(':visible:not([disabled])');
      };

      // Handle tab key
      this.$modal?.on('keydown.A-2700-modal-focus', event => {
        if (event.key !== 'Tab') return;

        const focusableElements = getFocusableElements();
        if (!focusableElements?.length) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey) {
          // If shift + tab and first element is focused, move to last
          if (document.activeElement === firstElement) {
            event.preventDefault();
            lastElement?.focus();
          }
        } else {
          // If tab and last element is focused, move to first
          if (document.activeElement === lastElement) {
            event.preventDefault();
            firstElement?.focus();
          }
        }
      });
    } catch (error) {
      this.handleModalError(error, 'Error setting up focus trap');
    }
  }

  handleModalError(error, context = '') {
    logger.error('❌ [Modal Error]:', context, error);
    this.modalState.lastError = error;

    // Create error container if it doesn't exist
    const $errorContainer = this.$modal?.find('.A-2700-modal-error-container');
    const errorContainer = $errorContainer?.length
      ? $errorContainer
      : $('<div class="A-2700-modal-error-container alert alert-danger" role="alert"></div>');

    // Add to modal if new
    if (!errorContainer?.parent()?.length) {
      this.$modal?.find('.modal-content')?.prepend(errorContainer);
    }

    // Update error message with ARIA attributes
    const errorHtml = [
      '<strong>Error:</strong> ',
      error.message || 'An error occurred',
      context ? '<br><small>' + context + '</small>' : ''
    ].join('');

    errorContainer
      .html(errorHtml)
      .attr({
        'aria-live': 'polite',
        'aria-atomic': 'true',
      });

    // Trigger error event
    this.$modal?.trigger('error.A-2700-modal', [error]);

    // Log the error
    logger.error('❌ [ModalBase] Error:', this.#baseModalId, error.message || error);
  }

  handleClose(event) {
    if (!event || this.isHiding) return;

    event.preventDefault();
    logger.log('🚪 Initiating modal close');
    this.hideModal();
  }

  handleVisibilityChange() {
    if (document.hidden) {
      // Page is being hidden
      if (this.isOpen) {
        this.$modal?.data('wasOpen', true);
        // Store current modal state
        this.$modal?.data('modalState', {
          isOpen: this.isOpen,
          formData: this.$modal?.find('form')?.serialize(),
        });
      }
    } else {
      // Page is being shown
      if (this.$modal?.data('wasOpen')) {
        const modalState = this.$modal?.data('modalState');
        if (modalState?.isOpen) {
          // Prevent navigation and restore modal
          history.pushState(null, '', window.location.href);
          if (!this.isOpen) {
            this.showModal();
            // Restore form data if exists
            if (modalState?.formData) {
              this.$modal?.find('form')?.deserialize(modalState.formData);
            }
          }
        }
        this.$modal?.data('wasOpen', false);
        this.$modal?.removeData('modalState');
      }
    }
  }

  async init() {
    logger.log('🚀 === Starting Modal Initialization ===');
    logger.log('📝 Initializing modal:', this.#baseModalId);

    try {
      if (this.initialized) {
        logger.log('⏭️ Modal already initialized:', this.#baseModalId);
        return;
      }

      // Wait for DOM to be ready
      await new Promise(resolve => {
        if (document.readyState === 'complete') {
          resolve();
        } else {
          window.addEventListener('load', resolve);
        }
      });

      // Ensure modal container exists
      let $container = $('#A-2700-modal-container');
      if (!$container.length) {
        $container = $('<div id="A-2700-modal-container" class="A-2700-modal-container-root"></div>');
        $('body').append($container);
      }

      // Find or move modal element to container
      this.$modal = $('#' + this.#baseModalId);
      if (!this.$modal?.length) {
        throw new Error('Modal element not found: ' + this.#baseModalId);
      }

      // Move modal to container if not already there
      if (this.$modal.parent().attr('id') !== 'A-2700-modal-container') {
        $container.append(this.$modal);
      }

      // Ensure proper modal structure and classes
      if (!this.$modal.hasClass('A-2700-modal')) {
        this.$modal.addClass('A-2700-modal');
      }

      // Add required ARIA attributes
      this.$modal
        .attr({
          'role': 'dialog',
          'aria-modal': 'true',
          'aria-hidden': 'true'
        });

      // Set up event handlers
      this.$modal
        .on('show.A-2700-modal', () => this.onShow())
        .on('shown.A-2700-modal', () => this.onShown())
        .on('hide.A-2700-modal', () => this.onHide())
        .on('hidden.A-2700-modal', () => this.onHidden())
        .on('error.A-2700-modal', (e, error) => this.handleModalError(error));

      // Set up event delegation for close buttons
      this.$modal.on('click.A-2700-modal', '.A-2700-modal-close-btn, .close', this.handleClose);

      // Set up focus trap
      this.setupFocusTrap();

      // Handle ESC key
      $(document).on('keydown.A-2700-modal-esc', event => {
        if (event.key === 'Escape' && this.isOpen && !this.isHiding) {
          event.preventDefault();
          logger.log('🚪 ESC key pressed, closing modal');
          this.hideModal();
        }
      });

      // Add visibility change handler
      document.addEventListener(
        'visibilitychange',
        this.handleVisibilityChange
      );

      // Initially set modal as inert
      this.$modal[0]?.setAttribute('inert', '');

      // Prevent navigation on popstate
      window.addEventListener('popstate', () => {
        if (this.isOpen) {
          history.pushState(null, '', window.location.href);
        }
      });

      this.initialized = true;
      logger.log('✅ Modal initialization complete');
    } catch (error) {
      logger.error('❌ Error initializing modal:', error);
      this.modalState.lastError = error;
      throw error;
    }
  }

  async showModal() {
    if (!this.initialized || !this.$modal?.length || this.isHiding) {
      logger.error('❌ Cannot show modal - not ready:', this.#baseModalId);
      return;
    }

    this.isHiding = false;

    try {
      // Remove inert attribute
      this.$modal[0]?.removeAttribute('inert');

      // Add modal-open class to body
      document.body.classList.add('modal-open');

      // Create backdrop if it doesn't exist
      if (!document.querySelector('.modal-backdrop')) {
        const backdrop = document.createElement('div');
        backdrop.className = 'modal-backdrop';
        document.body.appendChild(backdrop);
        // Force reflow to ensure transition works
        backdrop.offsetHeight;
        backdrop.classList.add('show');
      }

      // Set initial display and attributes
      this.$modal
        .css({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        })
        .attr({
          'aria-modal': 'true',
          'role': 'dialog'
        })
        .removeAttr('aria-hidden');

      // Force reflow to ensure transition works
      this.$modal[0].offsetHeight;
      
      // Add show class to trigger transition
      this.$modal.addClass('show');

      // Wait for transition
      await new Promise(resolve => setTimeout(resolve, 300));

      logger.log('✅ [ModalBase] Modal shown:', this.#baseModalId);
    } catch (error) {
      logger.error('❌ Error showing modal:', error);
      this.handleModalError(error, 'Error showing modal');
    }
  }

  async hideModal() {
    if (this.isHiding || !this.$modal?.length) {
      return;
    }

    this.isHiding = true;

    try {
      // Remove show class to trigger transition
      this.$modal?.removeClass('show');

      // Set modal as inert
      this.$modal[0]?.setAttribute('inert', '');

      // Remove backdrop with transition
      const backdrop = document.querySelector('.modal-backdrop');
      if (backdrop) {
        backdrop.classList.remove('show');
      }

      // Wait for transitions to complete
      await new Promise(resolve => setTimeout(resolve, 300));

      // Clean up after transition
      if (this.isHiding) {
        this.$modal?.css('display', 'none');
        backdrop?.remove();
        document.body.classList.remove('modal-open');
      }

      logger.log('✅ [ModalBase] Modal hidden:', this.#baseModalId);
    } catch (error) {
      logger.error('❌ Error hiding modal:', error);
      this.handleModalError(error, 'Error hiding modal');
    }
  }

  onShow() {
    logger.log('🔄 [ModalBase] Modal showing:', this.#baseModalId);
    this.isOpen = true;
    this.isHiding = false;
    this.triggerElement = document.activeElement;
    this.$modal[0]?.removeAttribute('inert');

    // Push state to prevent navigation
    history.pushState(null, '', window.location.href);
  }

  onShown() {
    logger.log('✅ [ModalBase] Modal shown:', this.#baseModalId);

    // Focus the first focusable element
    const focusableElements = this.$modal
      ?.find(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      .filter(':visible:not([disabled])');

    // Try to focus the first input, if none found focus first focusable
    const firstInput = focusableElements
      ?.filter('input:not([type="hidden"])')
      .first();
    if (firstInput?.length) {
      firstInput[0]?.focus();
    } else if (focusableElements?.length) {
      focusableElements[0]?.focus();
    }

    // Announce modal open for screen readers
    const title = this.$modal?.find('.modal-title').text();
    if (title) {
      $('<div>', {
        'aria-live': 'polite',
        class: 'sr-only',
        text: title + ' dialog opened',
      }).appendTo(this.$modal);
    }
  }

  onHide() {
    logger.log('🔄 [ModalBase] Modal hiding:', this.#baseModalId);
    this.isOpen = false;
    this.isHiding = true;
    this.$modal[0]?.setAttribute('inert', '');
  }

  onHidden() {
    logger.log('✅ [ModalBase] Modal hidden:', this.#baseModalId);

    if (this.triggerElement) {
      this.triggerElement.focus();
    }

    this.isHiding = false;
    this.isOpen = false;

    // Clean up event handlers
    $(document).off('keydown.A-2700-modal-esc');
  }

  cleanup() {
    if (this.$modal?.length) {
      // Trigger cleanup start event
      this.$modal?.trigger('cleanup.A-2700-modal', [{
        id: this.#baseModalId,
        timestamp: new Date().toISOString(),
      }]);

      // Remove event handlers
      this.$modal?.off('.A-2700-modal');
      $(document).off('keydown.A-2700-modal-esc');
      document.removeEventListener(
        'visibilitychange',
        this.handleVisibilityChange
      );

      // Remove any screen reader announcements
      this.$modal?.find('.sr-only')?.remove();

      // Remove backdrop if exists
      const backdrop = document.querySelector('.modal-backdrop');
      if (backdrop) {
        backdrop.remove();
      }

      // Reset modal state
      this.$modal
        ?.removeClass('show')
        ?.css('display', 'none')
        ?.attr('aria-hidden', 'true')
        ?.removeAttr('aria-modal');

      // Remove modal-open class from body
      document.body.classList.remove('modal-open');

      // Reset internal state
      this.initialized = false;
      this.isOpen = false;
      this.isHiding = false;
      this.triggerElement = null;
      this.modalState = {
        isTransitioning: false,
        lastError: null,
      };
      this.#contentState = {
        isDirty: false,
        lastUpdate: null,
        validationErrors: [],
        pendingChanges: new Map(),
      };
    }
  }
}

export default ModalBase;
