/**
 * Environment Configuration
 * Provides environment-specific settings for the application
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 * @chatbot - Points to src/modules/chat
 * @assets - Points to src/common/assets
 */

console.log('[Environment Debug] TOP OF FILE 0200-environment.js'); // Log entry

// Create environment object with defaults
// Using hardcoded development values to bypass process.env issues

console.log('[Environment Debug] BEFORE defining export const environment'); // Log before definition

export const environment = {
  environment: "development",
  apiUrl: "http://localhost:3001",
  apiHost: "http://localhost:3001", // Assuming apiHost should also use API_URL
  isLocal: true,
  debug: false, // Set debug to false or a specific value as needed
  google: {
    clientId: "568426014014-a1tob5iatjb3terhj2tc2rmnp2cqpce4.apps.googleusercontent.com", // Updated Client ID
    clientSecret: "", // Add actual secret if needed for testing, otherwise leave blank
    scopes: ["profile", "email"],
    redirectUri: typeof window !== 'undefined' ? window.location.origin : '', // Use current origin for dev, check window exists
  },
  supabase: {
    url: "https://mseizswoiwyewsidknta.supabase.co", // Add actual Supabase URL if needed for testing
    anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU" // Add actual Supabase anon key if needed for testing
  },
  flowise: {
    endpoint: "https://flowise-l8hx.onrender.com", // Default Flowise endpoint
    chatflowId: "68d0aed3-0e29-4f79-a0c0-41507423d913", // Default Flowise chatflow ID
    apiKey: "OH/B2Q3LuEryNcP1ogl4x1aF9yWWxP6eBP64/93hjWw=" // Default Flowise API key
  }
};

console.log('[Environment Debug] AFTER defining export const environment'); // Log after definition

// Log environment state on load
// Check if running in a browser environment before accessing window
if (typeof window !== 'undefined') {
  console.log('[Environment Debug] Configuration:', {
    environment: environment.environment,
    hasGoogleConfig: !!environment.google.clientId,
    hasSupabaseConfig: !!(environment.supabase.url && environment.supabase.anonKey),
    hasFlowiseConfig: !!(environment.flowise.endpoint && environment.flowise.chatflowId),
    origin: window.location.origin
  });
} else {
  console.log('[Environment Debug] Configuration (non-browser):', {
    environment: environment.environment,
    // Avoid logging window-dependent properties
  });
}


/**
 * Get environment configuration
 * @returns {Object} Environment configuration object
 */
export function getEnvironmentConfig() {
  return environment;
}

/**
 * Resolve paths based on environment
 * @param {string} path - Relative path to resolve
 * @returns {string} Resolved path
 */
export function resolvePath(path) {
  if (environment.environment === 'production') {
    if (!path.startsWith('/')) {
      path = `/${path}`;
    }
    return `${environment.apiUrl}${path}`;
  }
  return path;
}
