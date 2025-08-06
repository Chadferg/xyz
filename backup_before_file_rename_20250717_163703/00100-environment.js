/**
 * Home Page Environment Configuration
 * Provides environment-specific settings for the home page
 */

// Load environment variables from window.__env if available
const __ENV = window.__env || {};

export const environment = {
  isProduction: __ENV.NODE_ENV === "production",
  apiUrl: __ENV.API_URL || "http://localhost:3008",
  debug: __ENV.DEBUG === "true",
};

/**
 * Provides login environment configuration
 * @returns {Object} Login environment settings
 */
export const loginEnvironment = () => ({
  hasGoogleConfig: __ENV.GOOGLE_CLIENT_ID !== undefined,
  hasSupabaseConfig: __ENV.SUPABASE_URL !== undefined,
  origin: window.location.origin,
});

/**
 * Resolves a path relative to the environment
 * @param {string} path - The path to resolve
 * @returns {string} The resolved path
 */
export const resolvePath = (path) => {
  const basePath = environment.isProduction ? "/dist" : "/src";
  return `${basePath}/${path}`;
};

// Log environment state on load
console.log("[Home Environment Debug] Configuration:", {
  environment: environment.isProduction ? "production" : "development",
  apiUrl: environment.apiUrl,
  debug: environment.debug,
});
