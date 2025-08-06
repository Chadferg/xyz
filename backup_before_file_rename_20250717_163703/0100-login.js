// Import required modules
import { getSupabase } from './0175-supabase-client.js';
import ENV from './0175-auth-config.js';
import { log } from './0200-all-common.js';
import { stopLoadingAnimation } from './0200-loading-animation.js';

// Cache DOM elements
const elements = {};

/**
 * Initialize the login page
 */
async function initLoginPage() {
    log('🚀 Initializing login page');

    try {
        // Cache DOM elements
        elements.loginForm = document.getElementById('loginForm');
        elements.resetForm = document.getElementById('resetPasswordForm');
        elements.googleBtn = document.getElementById('googleSignInBtn');
        elements.forgotLink = document.getElementById('forgotPasswordLink');
        elements.backLink = document.getElementById('backToLoginLink');
        elements.errorMsg = document.getElementById('errorMessage');
        elements.successMsg = document.getElementById('successMessage');
        elements.email = document.getElementById('email');
        elements.password = document.getElementById('password');
        elements.resetEmail = document.getElementById('resetEmail');

        log('✅ DOM elements cached successfully', {
            elements: Object.keys(elements),
            timestamp: new Date().toISOString()
        });

        // Get login state
        const state = {
            referrer: document.referrer,
            isAuthFlow: window.location.search.includes('auth='),
            currentPath: window.location.pathname,
            searchParams: Object.fromEntries(new URLSearchParams(window.location.search))
        };

        log('🔄 Login page state:', state);

        // Set up event listeners
        setupEventListeners();

        log('✅ Login page initialized successfully');
    } catch (error) {
        log('❌ Login page initialization failed:', error);
        throw error;
    }
}

/**
 * Set up event listeners for the login page
 */
function setupEventListeners() {
    // Google Sign In
    elements.googleBtn?.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
            const supabase = await getSupabase();
            
            // Always set redirect to home page for initial login
            localStorage.setItem('intendedPath', '/0100-home.html'); // Updated home path
            
            log('🔄 Starting Google sign in', {
                redirectPath: '/0100-home.html', // Updated home path
                timestamp: new Date().toISOString()
            });

            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: ENV.getRedirectUrl()
                }
            });

            if (error) throw error;

        } catch (error) {
            log('❌ Google sign in failed:', error);
            showError('Failed to initialize Google sign in');
        }
    });

    // Form submissions and other event listeners...
}

/**
 * Show an error message
 */
function showError(message) {
    if (elements.errorMsg) {
        elements.errorMsg.textContent = message;
        elements.errorMsg.style.display = 'block';
        setTimeout(() => {
            elements.errorMsg.style.display = 'none';
        }, 5000);
    }
}

/**
 * Show a success message
 */
function showSuccess(message) {
    if (elements.successMsg) {
        elements.successMsg.textContent = message;
        elements.successMsg.style.display = 'block';
        setTimeout(() => {
            elements.successMsg.style.display = 'none';
        }, 5000);
    }
}

// Initialize the login page
log('📦 Login module imported successfully');
await initLoginPage();

// Export functions that might be needed elsewhere
export {
    initLoginPage,
    showError,
    showSuccess
};
