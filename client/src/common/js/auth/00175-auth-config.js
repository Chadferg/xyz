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
];

// Check if a path is public
const isPublic = (path = window.location.pathname) => {
    // --- Development Bypass for Modal Management Page ---
    // Allow access to modal management page without login only in local dev environment
    if (environment.isLocal && path.includes('/modal-management')) {
        console.warn(`[Auth Config] DEV MODE: Treating ${path} as public for review.`);
        return true;
    }
    // --- Development Bypass for Timesheet and Travel Arrangements Pages ---
    // Allow access to timesheet and travel arrangements pages without login for development
    if (environment.isLocal && (path.includes('/timesheet') || path.includes('/travel-arrangements'))) {
        console.warn(`[Auth Config] DEV MODE: Treating ${path} as public for development.`);
        return true;
    }
    // --- Development Bypass for Contracts Post Award Page ---
    // Allow access to contracts post award page without login for debugging
    if (path.includes('/contracts-post-award')) {
        console.warn(`[Auth Config] DEBUG MODE: Treating ${path} as public for debugging.`);
        return true;
    }
    // --- End Development Bypass ---
    return publicPaths.some(publicPath => path.includes(publicPath));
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
