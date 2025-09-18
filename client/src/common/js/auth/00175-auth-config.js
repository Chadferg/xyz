/**
 * Authentication Configuration
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import { environment } from '../config/00200-environment.js'; // Use relative path for server-side compatibility

// Public paths that don't require authentication
const publicPaths = [
    '/00100-user-login/',
    '/00150-user-signup/',
    '/00175-auth-callback/',
    '/pages/02025-quantity-surveying/',
    '/pages/01850-other-parties/',
    '/scope-of-work',
    '/01900-scope-of-work',
    '/pages/', // Allow access to all pages in development mode
];

// Check if a path is public - DISABLED AUTH FOR TESTING
const isPublic = (path = window.location.pathname) => {
    // Development/testing mode bypass for travel arrangements, CV processing, and HTML forms
    if ((process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost')) {
        if (path.includes('/travel-arrangements')) {
            console.warn(`[Auth Config] TESTING MODE: Treating ${path} as public - AUTH DISABLED`);
            return true;
        }
        // Bypass authentication for CV Processing page in development mode
        if (path.includes('/cv-processing')) {
            console.warn(`[Auth Config] DEVELOPMENT MODE: Treating ${path} as public - AUTH DISABLED`);
            return true;
        }
        // Bypass authentication for HTML forms in development mode
        if (path.includes('/forms/') && path.endsWith('.html')) {
            console.warn(`[Auth Config] DEVELOPMENT MODE: Treating ${path} as public - AUTH DISABLED (HTML Form)`);
            return true;
        }
    }
    
    // Normal public path check
    return publicPaths.some(publicPath => path.startsWith(publicPath));
};

// Get redirect URL for auth (needs to be absolute)
const getRedirectUrl = () => {
    const origin = window.location.origin;
    // Return absolute URL
    return `${origin}/auth-callback`;
};

// Get login URL (relative path for deployment)
const getLoginUrl = () => {
    // Return path relative to the site root, assuming dist2 is served at root
    return '/login';
};

// Auth configuration
const authConfig = {
    publicPaths,
    isPublic,
    getRedirectUrl,
    getLoginUrl,
    // Default redirect paths (relative to site root, assuming dist2 is served at root)
    defaultLoginPath: '/login',
    defaultHomePath: '/home',
    // Session configuration
    sessionCheckInterval: 5000, // 5 seconds
    maxSessionCheckAttempts: 3,
    sessionCheckRetryDelay: 1000, // 1 second
    // Password requirements
    passwordRequirements: {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: true
    },
    // Environment configuration
    isLocal: environment.isLocal,
    debug: environment.debug,
    supabase: environment.supabase,
    google: environment.google
};

export default authConfig;
