import { getImagePath } from './0200-file-paths.js';
import { initLoadingAnimation, stopLoadingAnimation } from './0200-loading-animation.js';

function initLoginBackground() {
    try {
        console.log('[Login Background] Starting initialization...');
        
        const container = document.querySelector('.bg-container');
        console.log('[Login Background] Container found:', !!container);
        
        if (!container) {
            throw new Error('Background container not found');
        }

        // Log container state before modification
        console.log('[Login Background] Initial container state:', {
            width: container.offsetWidth,
            height: container.offsetHeight,
            position: getComputedStyle(container).position,
            zIndex: getComputedStyle(container).zIndex
        });

        // Ensure container covers the entire viewport
        container.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            z-index: var(--z-background);
            background-color: #f5f5f5;
            overflow: hidden;
        `;

        // Log container state after modification
        console.log('[Login Background] Updated container state:', {
            width: container.offsetWidth,
            height: container.offsetHeight,
            position: getComputedStyle(container).position,
            zIndex: getComputedStyle(container).zIndex
        });

        // Start loading animation
        console.log('[Login Background] Starting loading animation...');
        initLoadingAnimation(container);
        console.log('[Login Background] Loading animation started');

        // Load background image
        console.log('[Login Background] Loading background image...');
        const bgImage = document.getElementById("bg-image");
        console.log('[Login Background] Background image element found:', !!bgImage);

        const imagePath = getImagePath("login-background");
        console.log('[Login Background] Image path resolved:', imagePath);

        if (imagePath) {
            console.log('[Login Background] Setting image source...');
            bgImage.src = imagePath;
            
            bgImage.onload = () => {
                console.log('[Login Background] Image loaded successfully');
                bgImage.classList.add("loaded");
                console.log('[Login Background] Added loaded class to image');
            };
            
            bgImage.onerror = (error) => {
                console.error('[Login Background] Image load error:', error);
                container.style.backgroundColor = "#f5f5f5";
                console.log('[Login Background] Fallback background color applied');
            };
        } else {
            console.warn('[Login Background] No image path resolved');
        }

        console.log('[Login Background] Initialization complete');
    } catch (error) {
        console.error('[Login Background] Initialization error:', error);
        console.error('[Login Background] Error stack:', error.stack);
    }
}

function stopAnimation() {
    try {
        console.log('[Login Background] Stopping animation...');
        stopLoadingAnimation();
        console.log('[Login Background] Animation stopped');
    } catch (error) {
        console.error('[Login Background] Error stopping animation:', error);
    }
}

export { initLoginBackground, stopAnimation };
