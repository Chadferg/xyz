/**
 * Core authentication functionality
 */

import { getSupabase } from './00175-supabase-client.js';
import authConfig from './00175-auth-config.js';

console.log('🔄 [Auth Core] Module loading...');

class AuthCore {
    constructor() {
        this.sessionCheckInterval = null;
        this.currentSession = null;
        this.isCheckingSession = false;
        this.authStateListener = null;
        this.sessionLock = null;
        this.sessionCheckAttempts = 0;
        this.maxSessionCheckAttempts = 3;
        this.sessionCheckRetryDelay = 1000; // 1 second
        this.userInputRequired = true; // Flag to track if user input is required

        // Bind methods
        this.initialize = this.initialize.bind(this);
        this.checkSession = this.checkSession.bind(this);
        this.startSessionChecking = this.startSessionChecking.bind(this);
        this.stopSessionChecking = this.stopSessionChecking.bind(this);
        this.handleNoSession = this.handleNoSession.bind(this);
        this.signOut = this.signOut.bind(this);
        this.getSession = this.getSession.bind(this);
        this.getUser = this.getUser.bind(this);
        this.initAuthStateListener = this.initAuthStateListener.bind(this);
        this.acquireSessionLock = this.acquireSessionLock.bind(this);
        this.releaseSessionLock = this.releaseSessionLock.bind(this);
        this.signup = this.signup.bind(this);
    }

    /**
     * Initialize the auth core functionality
     */
    async initialize() {
        try {
            console.log('🔄 [Auth Core] Initializing...', {
                userInputRequired: this.userInputRequired,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });

            // Check if we're on the login page
            const isLoginPage = window.location.pathname.includes('/00100-user-login/');
            if (isLoginPage) {
                console.log('✋ [Auth Core] On login page, waiting for user input', {
                    pathname: window.location.pathname,
                    timestamp: new Date().toISOString()
                });
                return; // Don't proceed with auto-auth on login page
            }

            await this.checkSession();
            this.startSessionChecking();
            this.initAuthStateListener();
            
            console.log('✅ [Auth Core] Initialized successfully', {
                currentUrl: window.location.href,
                origin: window.location.origin,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });
        } catch (error) {
            console.log('❌ [Auth Core] Initialization failed:', {
                error: error.message,
                stack: error.stack,
                currentUrl: window.location.href,
                timestamp: new Date().toISOString()
            });
            throw error;
        }
    }

    /**
     * Check if current path is public
     */
    isPublicPath(path = window.location.pathname) {
        console.log('🔍 [Auth Core] Checking if path is public:', {
            path,
            currentUrl: window.location.href,
            timestamp: new Date().toISOString()
        });

        const isPublic = authConfig.isPublic(path);

        console.log('🔒 [Auth Core] Public path check result:', {
            path,
            isPublic,
            timestamp: new Date().toISOString()
        });

        return isPublic;
    }

    /**
     * Check the current session status
     */
    async checkSession() {
        if (this.isCheckingSession) {
            console.log('⏳ [Auth Core] Session check already in progress', {
                timestamp: new Date().toISOString()
            });
            return;
        }

        try {
            this.isCheckingSession = true;
            const supabase = await getSupabase();

            console.log('🔄 [Auth Core] Checking session...', {
                userInputRequired: this.userInputRequired,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });

            const { data: { session }, error } = await supabase.auth.getSession();

            if (error) {
                throw error;
            }

            if (!session) {
                console.log('⚠️ [Auth Core] No valid session found', {
                    currentUrl: window.location.href,
                    origin: window.location.origin,
                    pathname: window.location.pathname,
                    timestamp: new Date().toISOString()
                });

                // Check if current path is public before redirecting
                const currentPath = window.location.pathname;
                const isPublic = this.isPublicPath(currentPath);
                console.log('🔒 [Auth Core] Public path check:', {
                    isPublic,
                    pathname: currentPath,
                    timestamp: new Date().toISOString()
                });

                // Check if we're in development mode (localhost or local IP)
                const isDevelopment = window.location.hostname === 'localhost' || 
                                    window.location.hostname === '127.0.0.1' ||
                                    window.location.hostname.startsWith('192.168.') ||
                                    window.location.hostname.startsWith('10.') ||
                                    window.location.hostname.includes('.local');
                
                console.log('🔍 [Auth Core] Development mode check:', {
                    hostname: window.location.hostname,
                    isDevelopment,
                    timestamp: new Date().toISOString()
                });

                // In development mode, skip all auth redirects
                if (isDevelopment) {
                    console.log('🚫 [Auth Core] Development mode - skipping auth redirects', {
                        pathname: currentPath,
                        hostname: window.location.hostname,
                        timestamp: new Date().toISOString()
                    });
                    return;
                }

                // Only redirect if path is not public and not on login page (production only)
                if (!isPublic && this.userInputRequired && !currentPath.includes('/00100-user-login/')) {
                    console.log('↪️ [Auth Core] Redirecting to login page (production mode)', {
                        from: currentPath,
                        isDevelopment,
                        timestamp: new Date().toISOString()
                    });
                    await this.handleNoSession();
                } else {
                    console.log('✅ [Auth Core] No redirect needed:', {
                        isPublic,
                        isLoginPage: currentPath.includes('/00100-user-login/'),
                        isDevelopment,
                        pathname: currentPath,
                        timestamp: new Date().toISOString()
                    });
                }
                return;
            }

            this.currentSession = session;
            this.sessionCheckAttempts = 0;

            console.log('✅ [Auth Core] Session check successful', {
                userId: session.user.id,
                email: session.user.email,
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.log('❌ [Auth Core] Session check failed:', {
                error: error.message,
                stack: error.stack,
                attempts: this.sessionCheckAttempts + 1,
                maxAttempts: this.maxSessionCheckAttempts,
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });
            
            this.sessionCheckAttempts++;

            if (this.sessionCheckAttempts >= this.maxSessionCheckAttempts) {
                await this.handleNoSession();
            }

            throw error;
        } finally {
            this.isCheckingSession = false;
        }
    }

    /**
     * Start periodic session checking
     */
    startSessionChecking() {
        if (this.sessionCheckInterval) {
            return;
        }

        const checkInterval = 5000; // 5 seconds
        this.sessionCheckInterval = setInterval(async () => {
            try {
                await this.checkSession();
            } catch (error) {
                console.log('❌ [Auth Core] Periodic session check failed:', {
                    error: error.message,
                    stack: error.stack,
                    currentUrl: window.location.href,
                    pathname: window.location.pathname,
                    timestamp: new Date().toISOString()
                });
            }
        }, checkInterval);

        console.log('🔄 [Auth Core] Started periodic session checking', {
            interval: checkInterval,
            currentUrl: window.location.href,
            pathname: window.location.pathname,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Stop periodic session checking
     */
    stopSessionChecking() {
        if (this.sessionCheckInterval) {
            clearInterval(this.sessionCheckInterval);
            this.sessionCheckInterval = null;
            console.log('⏹️ [Auth Core] Stopped periodic session checking', {
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });
        }
    }

    /**
     * Handle case when no session exists or access is unauthorized
     */
    async handleNoSession() {
        this.currentSession = null;
        this.stopSessionChecking();

        const currentPath = window.location.pathname;
        const isDevelopment = process.env.NODE_ENV === 'development';

        // If we're in development, on the login page, or it's a public path, no need to redirect
        if (isDevelopment || currentPath.includes('/00100-user-login/') || this.isPublicPath(currentPath)) {
            console.log('ℹ️ [Auth Core] No redirect needed:', {
                isDevelopment,
                pathname: currentPath,
                isPublic: this.isPublicPath(currentPath),
                timestamp: new Date().toISOString()
            });
            return;
        }

        // Store current path for post-login redirect
        if (!currentPath.includes('/00175-auth-callback/')) {
            localStorage.setItem('intendedPath', currentPath);
            console.log('💾 [Auth Core] Stored current path:', {
                path: currentPath,
                timestamp: new Date().toISOString()
            });
        }

        // Redirect to login
        const loginUrl = `${window.location.origin}/pages/0100-user-login/00100-user-login.html`;
        console.log('↪️ [Auth Core] Redirecting to login:', {
            from: currentPath,
            to: loginUrl,
            timestamp: new Date().toISOString()
        });
        window.location.replace(loginUrl);
    }

    /**
     * Handle successful sign in
     */
    async handleSignedIn(session) {
        // Update internal state
        this.currentSession = session;
        this.startSessionChecking();

        // Skip redirect if we're on the auth callback page
        if (window.location.pathname.includes('/00175-auth-callback/')) {
            console.log('⏭️ [Auth Core] Skipping redirect on callback page', {
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });
            return;
        }

        // Get stored path or default to home
        const storedPath = localStorage.getItem('intendedPath') || '/pages/0100-home/00100-home.html'; // Updated home path
        const redirectUrl = `${window.location.origin}${storedPath}`;

        // Clear stored path
        localStorage.removeItem('intendedPath');

        // Perform redirect
        console.log('↪️ [Auth Core] Redirecting after sign in:', {
            from: window.location.pathname,
            to: redirectUrl,
            timestamp: new Date().toISOString()
        });
        window.location.replace(redirectUrl);
    }

    /**
     * Sign out the current user
     */
    async signOut() {
        try {
            console.log('🔄 [Auth Core] Signing out user...', {
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });

            const supabase = await getSupabase();
            const { error } = await supabase.auth.signOut();
            
            if (error) {
                throw error;
            }

            console.log('✅ [Auth Core] User signed out successfully', {
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });

            await this.handleNoSession();
        } catch (error) {
            console.log('❌ [Auth Core] Sign out failed:', {
                error: error.message,
                stack: error.stack,
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });
            throw error;
        }
    }

    /**
     * Get the current session
     */
    getSession() {
        return this.currentSession;
    }

    /**
     * Get the current user
     */
    getUser() {
        return this.currentSession?.user;
    }

    /**
     * Initialize the auth state change listener
     */
    async initAuthStateListener() {
        if (this.authStateListener) {
            return;
        }

        try {
            const supabase = await getSupabase();
            
            this.authStateListener = supabase.auth.onAuthStateChange(async (event, session) => {
                console.log('🔄 [Auth Core] Auth state changed:', {
                    event,
                    hasSession: !!session,
                    userId: session?.user?.id,
                    email: session?.user?.email,
                    currentUrl: window.location.href,
                    pathname: window.location.pathname,
                    userInputRequired: this.userInputRequired,
                    timestamp: new Date().toISOString()
                });

                if (event === 'SIGNED_OUT') {
                    await this.handleNoSession();
                } else if (event === 'SIGNED_IN' && !this.userInputRequired) {
                    await this.handleSignedIn(session);
                }
            });

            console.log('✅ [Auth Core] Auth state listener initialized', {
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.log('❌ [Auth Core] Failed to initialize auth state listener:', {
                error: error.message,
                stack: error.stack,
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });
            throw error;
        }
    }

    /**
     * Acquire a lock for session operations
     */
    async acquireSessionLock() {
        if (this.sessionLock) {
            return false;
        }
        this.sessionLock = true;
        return true;
    }

    /**
     * Release the session operations lock
     */
    releaseSessionLock() {
        this.sessionLock = false;
    }

    /**
     * Sign up a new user
     */
    async signup(email, password, role) {
        try {
            console.log('🔄 [Auth Core] Starting user signup:', {
                email,
                role,
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });

            const supabase = await getSupabase();
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        role
                    }
                }
            });

            if (error) {
                throw error;
            }

            console.log('✅ [Auth Core] User signup successful:', {
                userId: data.user?.id,
                email: data.user?.email,
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });

            return data;
        } catch (error) {
            console.log('❌ [Auth Core] Signup failed:', {
                error: error.message,
                stack: error.stack,
                currentUrl: window.location.href,
                pathname: window.location.pathname,
                timestamp: new Date().toISOString()
            });
            throw error;
        }
    }
}

// Create singleton instance
const authCore = new AuthCore();

// Attach to window for backward compatibility
window.authCore = authCore;

console.log('✅ [Auth Core] Module loaded');

// Export singleton instance as default
export default authCore;
