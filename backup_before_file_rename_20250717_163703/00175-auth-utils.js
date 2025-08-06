/**
 * Auth Utilities
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import { log } from "@common/js/other/00200-all-common.js";

/**
 * Map error messages to translation keys
 * @param {string} error - The error message
 * @param {string} prefix - Translation prefix (e.g., 'login' or 'signup')
 * @returns {string} Translation key
 */
export const mapErrorToTranslationKey = (error, prefix = 'login') => {
  const errorMap = {
    'Passwords do not match': `${prefix}.errors.passwordMismatch`,
    'Password is too weak': `${prefix}.errors.weakPassword`,
    'Email is required': `${prefix}.errors.emailRequired`,
    'Password is required': `${prefix}.errors.passwordRequired`,
    'Role is required': `${prefix}.errors.roleRequired`,
    'already in use': `${prefix}.errors.emailInUse`,
    'invalid email': `${prefix}.errors.invalidEmail`,
    'network': `${prefix}.errors.networkError`,
    'Invalid login credentials': `${prefix}.errors.invalidCredentials`,
    'User not found': `${prefix}.errors.userNotFound`,
    'Too many attempts': `${prefix}.errors.tooManyAttempts`
  };

  // Find matching error key
  const matchingKey = Object.keys(errorMap).find(key => error.includes(key));
  return matchingKey ? errorMap[matchingKey] : `${prefix}.errors.unknownError`;
};

/**
 * Check password strength
 * @param {string} password - Password to check
 * @returns {"strong"|"medium"|"weak"} Password strength
 */
export const checkPasswordStrength = (password) => {
  const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/;
  const mediumRegex = /^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})/;
  
  if (strongRegex.test(password)) {
    return "strong";
  }
  if (mediumRegex.test(password)) {
    return "medium";
  }
  return "weak";
};

/**
 * Handle auth state changes
 * @param {Object} event - Auth state change event
 * @param {Object} session - Current session
 * @param {Object} options - Configuration options
 */
export const handleAuthStateChange = (event, session, options = {}) => {
  const {
    onSignedIn,
    onSignedOut,
    defaultRedirect = "/pages/0100-home/00100-home.html", // Updated home path
    loginPath = "/pages/0100-user-login/00100-user-login.html"
  } = options;

  // Don't handle redirects for auth callback page
  const currentPath = window.location.pathname;
  if (currentPath.includes("auth-callback.html")) {
    log("🔄 Skipping auth state handling on callback page");
    return;
  }

  if (event === "SIGNED_IN" && session) {
    log("✅ User signed in:", {
      email: session.user.email,
      id: session.user.id,
      path: currentPath
    });

    // Get stored path or default to home
    const storedPath = localStorage.getItem("intendedPath") || defaultRedirect;
    const redirectUrl = `${window.location.origin}/${storedPath}`;
    
    if (onSignedIn) {
      onSignedIn(session, redirectUrl);
    } else {
      window.location.replace(redirectUrl);
    }
  } else if (event === "SIGNED_OUT") {
    log("👋 User signed out");

    // Store current path for post-login redirect
    if (!currentPath.includes("login.html")) {
      log("💾 Storing current path:", currentPath);
      localStorage.setItem("intendedPath", currentPath);
    }

    if (onSignedOut) {
      onSignedOut(loginPath);
    } else {
      window.location.replace(loginPath);
    }
  }
};

/**
 * Show error message with translation
 * @param {string} error - Error message
 * @param {Function} t - Translation function
 * @param {string} prefix - Translation prefix
 * @param {Function} setError - State setter for error message
 */
export const showError = (error, t, prefix, setError) => {
  const errorKey = mapErrorToTranslationKey(error, prefix);
  setError(t(errorKey));
  
  // Clear error after 5 seconds
  setTimeout(() => setError(''), 5000);
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};
