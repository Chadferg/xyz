/**
 * @fileoverview Loading Animation Module
 * Handles loading animation functionality
 */

/**
 * Initialize loading animation
 * @param {HTMLElement} container - Container element for the loading animation
 */
export function initLoadingAnimation(container) {
    const loadingIndicator = document.getElementById('loading-indicator');
    if (!loadingIndicator) {
        return;
    }

    loadingIndicator.style.display = 'block';
}

/**
 * Stop loading animation
 */
export function stopLoadingAnimation() {
    const loadingIndicator = document.getElementById('loading-indicator');
    if (!loadingIndicator) {
        return;
    }

    loadingIndicator.style.display = 'none';
}

// Attach to window for backward compatibility
window.initLoadingAnimation = initLoadingAnimation;
window.stopLoadingAnimation = stopLoadingAnimation;

// Export as default object
export default {
    initLoadingAnimation,
    stopLoadingAnimation
};
