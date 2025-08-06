/**
 * @fileoverview Authentication Core Module
 * Handles core authentication functionality including initialization and providers.
 */
import { getSupabase } from './00175-supabase-client.js'; // Import Supabase client
import authConfig from './00175-auth-config.js'; // Import authConfig
import logger from '../utils/00200-logger.js'; // Use logger alias if available, otherwise adjust path

logger.info('🔄 [Auth Core] Module loading...'); // Use logger

/**
 * Initialize authentication system
 * @returns {Promise<void>}
 */
export async function initializeAuth() { // Export function
    console.log(">>> [Auth Core] initializeAuth started."); // Enhanced Log
    try {
        console.log(">>> [Auth Core] Initializing authentication..."); // Enhanced Log

        const supabase = await window.getSupabase();
        console.log(">>> [Auth Core] Supabase instance obtained in initializeAuth."); // Enhanced Log

        // Check if already authenticated
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
            throw error;
        }

        if (session) {
            console.log(">>> [Auth Core] initializeAuth - Session exists. Calling handleAuthenticatedState."); // Enhanced Log
            handleAuthenticatedState();
        } else {
            console.log(">>> [Auth Core] initializeAuth - No session. Calling handleUnauthenticatedState."); // Enhanced Log
            handleUnauthenticatedState();
        }

        // REMOVED duplicate onAuthStateChange listener. The one in 0175-supabase-client.js handles this.

        log('✅ [Auth] Authentication initialized');
    } catch (error) {
        log('❌ [Auth] Initialization error:', 'error', error);
        throw error;
    }
}

/**
 * Sign in with Google
 * @returns {Promise<void>}
 */
export async function signInWithGoogle() { // Export function
    console.log(">>> [Auth Core] signInWithGoogle started."); // Enhanced Log
    try {
        console.log(">>> [Auth Core] Starting Google sign in..."); // Enhanced Log
        
        const supabase = await getSupabase(); // Use imported function
        console.log(">>> [Auth Core] Supabase instance obtained in signInWithGoogle."); // Enhanced Log
        // Explicitly provide the CORRECT callback URL to ensure Google redirects there.
        const callbackUrl = authConfig.getRedirectUrl(); 
        console.log(">>> [Auth Core] Using explicit callback URL for signInWithOAuth:", callbackUrl); // Enhanced Log
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: callbackUrl,
                // Explicitly pass site_url in queryParams as a potential override
                queryParams: { 
                    site_url: window.location.origin 
                }
            }
        });

        if (error) {
            throw error;
        }

        logger.info('✅ [Auth] Google sign in initiated'); // Use logger
    } catch (error) {
        logger.error('❌ [Auth] Google sign in error:', error); // Use logger
        throw error;
    }
}

/**
 * Sign out the current user
 * @returns {Promise<void>}
 */
export async function signOut() { // Export function
    try {
        logger.info('🔄 [Auth] Signing out...'); // Use logger
        
        const supabase = await getSupabase(); // Use imported function
        const { error } = await supabase.auth.signOut();
        
        if (error) {
            throw error;
        }

        log('✅ [Auth] Sign out successful');
    } catch (error) {
        log('❌ [Auth] Sign out error:', 'error', error);
        throw error;
    }
}

/**
 * Handle authenticated state
 * @private
 */
// Keep internal functions as they are, not exported
function handleAuthenticatedState() {
    console.log(">>> [Auth Core] handleAuthenticatedState called."); // Enhanced Log
    const currentPath = window.location.pathname;
    console.log(">>> [Auth Core] handleAuthenticatedState - Current Path:", currentPath); // Enhanced Log
    
    // Redirect to home if on login page
    if (currentPath.includes('login')) {
        console.log(">>> [Auth Core] handleAuthenticatedState - On login page, redirecting to home."); // Enhanced Log
        window.location.href = '/home'; // Use clean URL without .html extension
    } else {
        console.log(">>> [Auth Core] handleAuthenticatedState - Not on login page, no redirect needed by this handler."); // Enhanced Log
    }
}

/**
 * Handle unauthenticated state
 * @private
 */
// Keep internal functions as they are, not exported
function handleUnauthenticatedState() {
    console.log(">>> [Auth Core] handleUnauthenticatedState called."); // Enhanced Log
    const currentPath = window.location.pathname;
    console.log(">>> [Auth Core] handleUnauthenticatedState - Current Path:", currentPath); // Enhanced Log
    
    // Redirect to login if not already there
    if (!currentPath.includes('login')) {
        console.log(">>> [Auth Core] handleUnauthenticatedState - Not on login page, redirecting to login."); // Enhanced Log
        window.location.href = '/login'; // Use clean URL without .html extension
    } else {
        console.log(">>> [Auth Core] handleUnauthenticatedState - Already on login page, no redirect needed by this handler."); // Enhanced Log
    }
}

// Add error event listener - This might be better placed in the main app entry point
// window.addEventListener('error', (event) => {
//     logger.error('🚨 [Auth] Unhandled error:', event.error); // Use logger.error
// });

logger.info('✅ [Auth Core] Module loaded'); // Use logger
