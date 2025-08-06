/**
 * @fileoverview Authentication Configuration Module
 * Provides configuration settings for authentication and session management.
 */

import { log } from '../other/00200-all-common.js';
import ENV from './00175-auth-config.js';
import { initializeRBAC } from './00175-auth-roles.js';

/**
 * Validate URL
 * @param {string} url URL to validate
 * @returns {boolean} True if valid
 */
function validateUrl(url) {
    try {
        const parsedUrl = new URL(url);
        // Log only essential URL components to reduce storage usage
        log('🔍 URL validation:', {
            valid: true,
            pathname: parsedUrl.pathname,
            origin: parsedUrl.origin,
            timestamp: new Date().toISOString()
        });
        return true;
    } catch (error) {
        log('❌ Invalid URL:', {
            error: error.message,
            pathname: url,
            timestamp: new Date().toISOString()
        });
        return false;
    }
}

/**
 * Gets the auth configuration
 * @returns {Object} Auth configuration object
 */
export function getAuthConfig() {
    const redirectUrl = ENV.getRedirectUrl();
    if (!validateUrl(redirectUrl)) {
        throw new Error('Invalid redirect URL in auth config');
    }

    log('🔧 Auth config:', {
        redirectUrl,
        isLocal: ENV.isLocal,
        timestamp: new Date().toISOString()
    });

    return {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storage: window.localStorage,
        storageKey: 'supabase.auth.token',
        redirectTo: redirectUrl,
        debug: ENV.isLocal,
        onAuthStateChange: (event, session) => {
            log('🔄 Auth state:', {
                event,
                hasSession: !!session,
                email: session?.user?.email,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });
            handleAuthStateChange(event, session);
        }
    };
}

/**
 * Handles auth state changes
 * @param {string} event - Auth event type
 * @param {Object} session - Session object
 */
async function handleAuthStateChange(event, session) {
    try {
        const currentPath = window.location.pathname;
        
        log('🔄 State change:', {
            event,
            hasSession: !!session,
            pathname: currentPath,
            timestamp: new Date().toISOString()
        });

        // Skip redirect handling on auth callback page
        if (currentPath.includes('auth-callback.html')) {
            log('⏭️ Skipping auth state handling on callback page');
            return;
        }

        switch (event) {
            case 'SIGNED_IN': {
                if (session?.user) {
                    // Store session info
                    sessionStorage.setItem('userId', session.user.id);
                    sessionStorage.setItem('userEmail', session.user.email);
                    sessionStorage.setItem('authProvider', session.user.app_metadata.provider);

                    log('✅ Session stored:', {
                        email: session.user.email,
                        provider: session.user.app_metadata.provider,
                        timestamp: new Date().toISOString()
                    });

                    // Initialize RBAC
                    if (session.user.id) {
                        await initializeRBAC(session.user.id);
                    }

                    // Always redirect to home page
                    const redirectUrl = `${window.location.origin}/00100-home.html`; // Corrected path
                    
                    // Perform redirect if not already on home page
                    if (currentPath !== '/00100-home.html') { // Corrected path
                        log('↪️ Redirecting to home:', {
                            from: currentPath,
                            to: redirectUrl,
                            timestamp: new Date().toISOString()
                        });
                        window.location.replace(redirectUrl);
                    }
                }
                break;
            }

            case 'SIGNED_OUT': {
                log('👋 Signed out:', {
                    pathname: currentPath,
                    timestamp: new Date().toISOString()
                });

                // Clear session info
                sessionStorage.clear();
                localStorage.removeItem('supabase.auth.token');

                // Redirect to login if not already there and not on callback page
                if (!currentPath.includes('login.html') && !currentPath.includes('auth-callback.html')) {
                    const loginUrl = `${window.location.origin}/login`;
                    log('↪️ To login:', {
                        from: currentPath,
                        to: loginUrl,
                        timestamp: new Date().toISOString()
                    });
                    window.location.replace(loginUrl);
                }
                break;
            }

            case 'USER_UPDATED': {
                if (session?.user) {
                    sessionStorage.setItem('userId', session.user.id);
                    sessionStorage.setItem('userEmail', session.user.email);
                    log('👤 User updated:', {
                        email: session.user.email,
                        timestamp: new Date().toISOString()
                    });
                }
                break;
            }

            case 'TOKEN_REFRESHED': {
                log('🔄 Token refreshed:', {
                    pathname: currentPath,
                    timestamp: new Date().toISOString()
                });
                break;
            }

            case 'INITIAL_SESSION': {
                if (!session && 
                    !currentPath.includes('login.html') && 
                    !currentPath.includes('auth-callback.html')) {
                    const loginUrl = `${window.location.origin}/login`;
                    log('↪️ No session:', {
                        from: currentPath,
                        to: loginUrl,
                        timestamp: new Date().toISOString()
                    });
                    window.location.replace(loginUrl);
                }
                break;
            }

            default: {
                log('ℹ️ Auth event:', {
                    event,
                    hasSession: !!session,
                    timestamp: new Date().toISOString()
                });
            }
        }
    } catch (error) {
        log('❌ State change error:', {
            error: error.message,
            event,
            pathname: window.location.pathname,
            timestamp: new Date().toISOString()
        });

        // Redirect to login on error
        const loginUrl = `${window.location.origin}/login`;
        log('↪️ Error redirect:', {
            to: loginUrl,
            timestamp: new Date().toISOString()
        });
        window.location.replace(loginUrl);
    }
}

/**
 * Gets the current session info
 * @returns {Object} Session info
 */
export function getSessionInfo() {
    const info = {
        userId: sessionStorage.getItem('userId'),
        userEmail: sessionStorage.getItem('userEmail'),
        authProvider: sessionStorage.getItem('authProvider'),
        roles: JSON.parse(sessionStorage.getItem('userRoles') || '[]')
    };

    log('📊 Session info:', {
        hasUserId: !!info.userId,
        hasEmail: !!info.userEmail,
        provider: info.authProvider,
        rolesCount: info.roles.length,
        timestamp: new Date().toISOString()
    });

    return info;
}

/**
 * Checks if user is authenticated
 * @returns {boolean} True if authenticated
 */
export function isAuthenticated() {
    const authenticated = !!sessionStorage.getItem('userId');
    log('🔒 Auth check:', {
        isAuthenticated: authenticated,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
    });
    return authenticated;
}

/**
 * Gets the auth redirect URL
 * @returns {string} Redirect URL
 */
export function getRedirectUrl() {
    return ENV.getRedirectUrl();
}
