/**
 * @fileoverview SECTION_TITLE Main Module
 * Initializes and manages the SECTION_NAME page functionality
 */

import { log } from '/js/0200-all-common/0200-all-common.js';
import { getModulePath } from '/js/0200-all-common/0200-file-paths.js';
import { initializeAccordion } from '/js/0200-all-common/0200-all-accordion.js';
import { initializeModals } from '/js/pages/SECTION_NUMBER-SECTION_NAME/SECTION_NUMBER-common/SECTION_NUMBER-modals/SECTION_NUMBER-modal-initializer.js';

/**
 * Initialize SECTION_TITLE page
 * Sets up event listeners, initializes components
 */
export async function initializeSECTION_TITLE() {
    try {
        log('🚀 [SECTION_TITLE] Starting initialization');

        // Initialize accordion menu
        await initializeAccordion();
        log('✅ [SECTION_TITLE] Accordion menu initialized');

        // Initialize modals
        await initializeModals();
        log('✅ [SECTION_TITLE] Modals initialized');

        // Set up state management
        setupStateManagement();
        log('✅ [SECTION_TITLE] State management initialized');

        log('✨ [SECTION_TITLE] Initialization complete');

    } catch (error) {
        log('❌ [SECTION_TITLE] Initialization error:', error);
        throw error;
    }
}

/**
 * Set up state management for navigation and buttons
 */
function setupStateManagement() {
    try {
        log('🔄 [SECTION_TITLE] Setting up state management');

        // Get all state buttons and content sections
        const stateButtons = document.querySelectorAll('.state-button');
        const modalButtons = document.querySelectorAll('.A-SECTION_NUMBER-modal-trigger-button');

        // Set initial state
        let currentState = 'settings';
        updateVisibleButtons(currentState);

        // Add click handlers to state buttons
        for (const button of stateButtons) {
            button.addEventListener('click', () => {
                const newState = button.dataset.state;
                currentState = newState;
                updateVisibleButtons(newState);

                // Update active state
                for (const btn of stateButtons) {
                    btn.classList.remove('active');
                }
                button.classList.add('active');
            });
        }

        log('✅ [SECTION_TITLE] State management setup complete');

    } catch (error) {
        log('❌ [SECTION_TITLE] State management setup error:', error);
        throw error;
    }
}

/**
 * Update visible buttons based on current state
 * @param {string} state Current state
 */
function updateVisibleButtons(state) {
    try {
        log('🔄 [SECTION_TITLE] Updating visible buttons for state:', state);

        // Get all modal trigger buttons
        const buttons = document.querySelectorAll('.A-SECTION_NUMBER-modal-trigger-button');

        // Show/hide buttons based on state
        for (const button of buttons) {
            if (button.dataset.state === state) {
                button.style.display = 'block';
            } else {
                button.style.display = 'none';
            }
        }

        log('✅ [SECTION_TITLE] Button visibility updated');

    } catch (error) {
        log('❌ [SECTION_TITLE] Error updating button visibility:', error);
        throw error;
    }
}
