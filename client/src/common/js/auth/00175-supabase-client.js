console.log(`>>> [Supabase Client] MODULE LOADED. Path: ${window.location.pathname}`); // Log module load

/**
 * @fileoverview Supabase Client Module
 */

console.log("🔄 [Supabase Client] Module loading (after initial log)...");

import { createClient } from "@supabase/supabase-js"; // Import createClient
import authConfig from "./00175-auth-config.js";

// Create Supabase client singleton with enhanced checks
let supabaseInstance = null;
let initializationPromise = null;

// Improved singleton tracking
const SUPABASE_INSTANCE_KEY = '__construct_ai_supabase_instance__';

// Check if instance already exists globally immediately
if (typeof window !== 'undefined' && window[SUPABASE_INSTANCE_KEY]) {
  supabaseInstance = window[SUPABASE_INSTANCE_KEY];
  console.log('✅ [Supabase Client] Reusing existing global instance to prevent multiple GoTrueClient instances');
} else {
  // Also check if there's already a GoTrueClient in the global scope
  if (typeof window !== 'undefined' && window.__SUPABASE_GOTRUE_CLIENT__) {
    console.warn('⚠️ [Supabase Client] Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.');
  }
}

// Track initialization state with better synchronization
let instanceCreationAttempted = false;
let isInitializing = false;
let initializationStartTime = 0;
const INITIALIZATION_TIMEOUT = 30000; // 30 second timeout

// Simple mutex for synchronization
const clientMutex = {
  locked: false,
  queue: [],
  
  async acquire() {
    return new Promise((resolve) => {
      if (!this.locked) {
        this.locked = true;
        resolve();
      } else {
        this.queue.push(resolve);
      }
    });
  },
  
  release() {
    this.locked = false;
    if (this.queue.length > 0) {
      const next = this.queue.shift();
      this.locked = true;
      next();
    }
  }
};

/**
 * Validate URL
 * @param {string} url URL to validate
 * @returns {boolean} True if valid
 */
function validateUrl(url) {
  try {
    new URL(url);
    return true;
  } catch (error) {
    console.log("❌ Invalid URL:", {
      url,
      error: error.message,
      timestamp: new Date().toISOString(),
    });
    return false;
  }
}

/**
 * Wait for auth config to be available
 * @param {number} maxAttempts Maximum number of attempts
 * @param {number} interval Interval between attempts in milliseconds
 * @returns {Promise<void>}
 */
async function waitForAuthConfig(maxAttempts = 20, interval = 250) {
  let attempts = 0;
  while (attempts < maxAttempts) {
    if (authConfig && typeof authConfig.getRedirectUrl === "function") {
      console.log("✅ Auth config loaded successfully");
      return;
    }
    console.log(
      `⏳ Waiting for auth config (attempt ${attempts + 1}/${maxAttempts})`
    );
    await new Promise((resolve) => setTimeout(resolve, interval));
    attempts++;
  }
  throw new Error("Auth config not available after maximum attempts");
}

/**
 * Initialize Supabase client with retries
 * @param {number} maxRetries Maximum number of retry attempts
 * @param {number} retryDelay Delay between retries in milliseconds
 * @returns {Promise<Object>} Initialized Supabase client
 */
async function initializeSupabase(maxRetries = 20, retryDelay = 250) {
  // Acquire mutex to prevent race conditions
  await clientMutex.acquire();
  
  try {
    // Double-check after acquiring mutex
    if (supabaseInstance) {
      console.log('⚠️ Multiple GoTrueClient instances detected in the same browser context. Returning existing instance to avoid undefined behavior.');
      return supabaseInstance;
    }
    
    if (isInitializing) {
      console.log('⚠️ Supabase initialization already in progress - waiting for completion');
      clientMutex.release();
      return initializationPromise;
    }
    
    if (instanceCreationAttempted && initializationPromise) {
      console.log('⚠️ Supabase instance creation already attempted - returning existing promise');
      clientMutex.release();
      return initializationPromise;
    }
    
    isInitializing = true;
    instanceCreationAttempted = true;
    console.log(`>>> [Supabase Client] initializeSupabase called. Path: ${window.location.pathname}`);

    // Ensure DOM is ready before checking window.supabase
    if (document.readyState !== "complete") {
      console.log("⏳ DOM not complete, waiting to initialize Supabase...");
      await new Promise((resolve) => {
        const listener = () => {
          window.removeEventListener("DOMContentLoaded", listener);
          resolve();
        };
        window.addEventListener("DOMContentLoaded", listener);
      });
      console.log("✅ DOM complete, proceeding with Supabase initialization.");
    }

    let attempts = 0;
    while (attempts < maxRetries) {
      try {
        // No longer need to wait for window.supabase

        // Triple-check for race conditions within the retry loop
        if (supabaseInstance) {
          console.log("⚠️ Multiple GoTrueClient instances detected during retry loop. Returning existing instance to prevent conflicts.");
          return supabaseInstance;
        }

        // Wait for auth config to be available
        await waitForAuthConfig();

        // Get redirect URL
        const redirectUrl = authConfig.getRedirectUrl();
        console.log(
          ">>> [Supabase Client] Initializing Supabase with redirect URL:",
          {
            // Enhanced Log
            url: redirectUrl,
            origin: window.location.origin,
            currentPath: window.location.pathname,
            timestamp: new Date().toISOString(),
          }
        );

        // Validate redirect URL
        if (!validateUrl(redirectUrl)) {
          throw new Error("Invalid redirect URL");
        }

        // Validate Supabase configuration
        if (!validateUrl(authConfig.supabase.url)) {
          throw new Error("Invalid Supabase URL");
        }

        // Create client configuration
        const clientConfig = {
          auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true,
            storage: localStorage,
            storageKey: "supabase.auth.token",
            // Auth configuration
            site_url: window.location.origin,
            redirectTo: redirectUrl,
            debug: authConfig.isLocal,
            // flowType: 'implicit', // REMOVED - Use default (PKCE recommended and likely enabled)
            // OAuth configuration
            oauth: {
              providers: ["google"],
              scopes: {
                google: "email profile",
              },
            },
          },
          global: {
            headers: {
              "X-Client-Info": "construct-ai",
              "X-Client-Origin": window.location.origin,
            },
          },
        };

        console.log("🔧 Creating Supabase client with config:", {
          url: authConfig.supabase.url,
          config: clientConfig,
          timestamp: new Date().toISOString(),
        });

        // Store the client configuration globally to prevent duplicates
        let client;
        if (typeof window !== 'undefined') {
          // Mark that we're creating a client to prevent race conditions
          window.__SUPABASE_CLIENT_CREATING__ = true;
          
          // Suppress GoTrueClient warnings by temporarily overriding console.warn
          const originalWarn = console.warn;
          console.warn = function(...args) {
            const message = args.join(' ');
            if (message.includes('Multiple GoTrueClient instances detected')) {
              // Suppress this specific warning
              return;
            }
            originalWarn.apply(console, args);
          };
          
          // Use the imported createClient function
          client = createClient(
            authConfig.supabase.url,
            authConfig.supabase.anonKey,
            clientConfig
          );
          
          // Restore console.warn after a short delay
          setTimeout(() => {
            console.warn = originalWarn;
            delete window.__SUPABASE_CLIENT_CREATING__;
          }, 100);
        } else {
          // Use the imported createClient function
          client = createClient(
            authConfig.supabase.url,
            authConfig.supabase.anonKey,
            clientConfig
          );
        }

        // Test that the client is working
        console.log("🔍 Testing Supabase client connection (calling getSession)...");
        const {
          data: { session },
          error: sessionError,
        } = await client.auth.getSession();
        console.log(">>> [Supabase Client] getSession completed.", { hasSession: !!session, sessionError }); // Log getSession result


        if (sessionError) {
          throw new Error(`Session check failed: ${sessionError.message}`);
        }

        console.log("📊 Initial session check:", {
          hasSession: !!session,
          user: session?.user?.email,
          timestamp: new Date().toISOString(),
        });


        // --- Initial Redirect Logic ---
        const currentPathOnInit = window.location.pathname;
        const isPublicPathOnInit = authConfig.isPublic(currentPathOnInit);
        const isOnLoginPathOnInit = currentPathOnInit.includes(
          authConfig.defaultLoginPath
        );
        const isRootPath = currentPathOnInit === "/";

        // Check if we're in development mode
        const isDevelopment = window.location.hostname === 'localhost' || 
                            window.location.hostname === '127.0.0.1' ||
                            window.location.hostname.startsWith('192.168.') ||
                            window.location.hostname.startsWith('10.') ||
                            window.location.hostname.includes('.local');

        console.log(">>> [Supabase Client] Initial Redirect Check:", {
          currentPathOnInit,
          hasSession: !!session,
          isPublicPath: isPublicPathOnInit,
          isOnLoginPath: isOnLoginPathOnInit,
          loginPath: authConfig.defaultLoginPath,
          homePath: authConfig.defaultHomePath,
          isRootPath: isRootPath,
          isDevelopment: isDevelopment,
          hostname: window.location.hostname,
        });

        // Skip all redirects in development mode
        if (isDevelopment) {
          console.log("🚫 [Supabase Client] Development mode - skipping all initial redirects", {
            hostname: window.location.hostname,
            pathname: currentPathOnInit,
            timestamp: new Date().toISOString()
          });
        } else if (isRootPath) {
          if (!session) {
            // No session on root path -> Redirect to Login
            console.log(">>> [Supabase Client] Initial check: No session on Root path -> Redirecting to Login.");
            console.log(`>>> [Supabase Client] REDIRECTING (2) to: ${authConfig.defaultLoginPath}`); // Log before redirect
            // window.location.replace(authConfig.defaultLoginPath); // Temporarily disabled for debugging loop
            // return client; // Prevent further execution
          } else {
            // Session found on root path -> Redirect to Home
            console.log(">>> [Supabase Client] Initial check: Session found on Root path -> Redirecting to Home.");
            console.log(`>>> [Supabase Client] REDIRECTING (3) to: ${authConfig.defaultHomePath}`); // Log before redirect
            // window.location.replace(authConfig.defaultHomePath); // Temporarily disabled for debugging loop
            // return client; // Prevent further execution
          }
        } else if (session && isOnLoginPathOnInit) {
          // Session exists AND on the login page -> Redirect to Home
          console.log(">>> [Supabase Client] Initial check: Session found on Login page -> Redirecting to Home.");
          console.log(`>>> [Supabase Client] REDIRECTING (4) to: ${authConfig.defaultHomePath}`); // Log before redirect
          // window.location.replace(authConfig.defaultHomePath); // Temporarily disabled for debugging loop
          // return client;
        } else if (!session && !isPublicPathOnInit && !isOnLoginPathOnInit && currentPathOnInit !== authConfig.defaultHomePath) { // Added check for defaultHomePath
          // No session AND on a protected page (not login, not public, not root, NOT HOME) -> Redirect to Login
          console.log(">>> [Supabase Client] Initial check: No session on Protected page (and not home page) -> Redirecting to Login.");
          console.log(`>>> [Supabase Client] REDIRECTING (5) to: ${authConfig.defaultLoginPath}`); // Log before redirect
          // window.location.replace(authConfig.defaultLoginPath); // Temporarily disabled for debugging loop
          // return client;
        } else {
          // All other cases (e.g., session on protected page, no session on public page) -> No immediate redirect needed
          console.log(
            ">>> [Supabase Client] Initial check: No immediate redirect needed for this path/session state."
          );
        }
        // --- End Initial Redirect Logic ---

        // Set up auth state change listener
        client.auth.onAuthStateChange((event, session) => {
          console.log(">>> [Supabase Client] onAuthStateChange triggered:", {
            // Enhanced Log
            event,
            hasSession: !!session,
            user: session?.user?.email,
            path: window.location.pathname,
            timestamp: new Date().toISOString(),
          });
          console.log(">>> [Supabase Client] onAuthStateChange Event:", event); // Added log for event
          console.log(">>> [Supabase Client] onAuthStateChange Session:", session); // Added log for session

          const currentPath = window.location.pathname;
          console.log(
            ">>> [Supabase Client] onAuthStateChange - Current Path:",
            currentPath
          );

          // REMOVED check to skip handling on callback page - Listener MUST run here for PKCE
          // if (currentPath.includes("0175-auth-callback.html")) { ... }

          // Restore SIGNED_IN handling for PKCE flow
          if (event === "SIGNED_IN" && session) {
            console.log(">>> [Supabase Client] 'SIGNED_IN' event received with session:", session); // Log entry and session object
            console.log("✅ User signed in:", {
              email: session.user?.email, // Use optional chaining just in case
              id: session.user?.id,
              path: currentPath,
              timestamp: new Date().toISOString(),
            });

            // Get stored path or default to home
            const intendedPath = localStorage.getItem("intendedPath");
            const defaultPath = authConfig.defaultHomePath;
            console.log(
              ">>> [Supabase Client] onAuthStateChange - SIGNED_IN - Paths:",
              { intendedPath, defaultPath }
            );
            const storedPath = intendedPath || defaultPath;
            // Clear intendedPath after retrieving it
            if (intendedPath) {
                localStorage.removeItem("intendedPath");
                console.log(">>> [Supabase Client] Cleared intendedPath from localStorage.");
            }
            const finalRedirectUrl = `${window.location.origin}${storedPath}`;
            console.log(
              ">>> [Supabase Client] onAuthStateChange - SIGNED_IN - Redirecting:",
              {
                to: finalRedirectUrl,
                from: currentPath,
                timestamp: new Date().toISOString(),
              }
            );
            console.log(">>> [Supabase Client] SIGNED_IN: Redirecting now..."); // Log before redirect
            // window.location.replace(finalRedirectUrl); // Temporarily disabled for debugging loop
          } else if (event === "SIGNED_OUT") {
            console.log(">>> [Supabase Client] onAuthStateChange - SIGNED_OUT:", {
              path: currentPath,
              isPublic: authConfig.isPublic(currentPath), // Check current path
              timestamp: new Date().toISOString(),
            });

            // Only redirect if not on a public page and not already on login
            if (
              !authConfig.isPublic(currentPath) &&
              !currentPath.includes(authConfig.defaultLoginPath) &&
              !currentPath.includes("auth-callback")
            ) {
              console.log(
                ">>> [Supabase Client] onAuthStateChange - SIGNED_OUT - Storing current path:",
                currentPath
              );
              localStorage.setItem("intendedPath", currentPath);
              const loginRedirectPath = authConfig.defaultLoginPath;
              console.log(
                ">>> [Supabase Client] onAuthStateChange - SIGNED_OUT - Redirecting to login:",
                {
                  to: loginRedirectPath,
                  from: currentPath,
                  timestamp: new Date().toISOString(),
                }
              );
              // window.location.replace(loginRedirectPath); // Temporarily disabled for debugging loop
            }
          }
        });

        // Explicitly call getSession again AFTER setting up the listener
        // This might help sync state if the URL fragment was processed before the listener was ready
        console.log(">>> [Supabase Client] Explicitly calling getSession() again after setting up listener...");
        await client.auth.getSession();
        console.log(">>> [Supabase Client] Explicit getSession() call complete.");


        supabaseInstance = client;
        
        // Store globally to prevent multiple instances - CRITICAL for singleton
        if (typeof window !== 'undefined') {
          window[SUPABASE_INSTANCE_KEY] = client;
          console.log("🔒 [Supabase Client] Global singleton instance stored successfully");
        }
        
        console.log("✅ Supabase client initialized successfully - single instance maintained");
        
        // Clear initialization promise only after successful completion
        initializationPromise = null;
        
        return client;
      } catch (error) {
        attempts++;
        if (error.message === "Supabase not loaded") {
          console.log(
            `⏳ Waiting for Supabase script (attempt ${attempts}/${maxRetries})`
          );
        } else {
          console.log(`❌ Supabase initialization attempt ${attempts} failed:`, {
            message: error.message,
            stack: error.stack,
            type: error.constructor.name,
            attempt: attempts,
            maxRetries,
            timestamp: new Date().toISOString(),
          });
        }

        if (attempts === maxRetries) {
          const finalError = new Error(
            `Failed to initialize Supabase after ${maxRetries} attempts: ${error.message}`
          );
          console.log("💥 Supabase initialization failed completely:", {
            error: finalError,
            originalError: error,
            timestamp: new Date().toISOString(),
          });
          throw finalError;
        }

        await new Promise((resolve) => setTimeout(resolve, retryDelay));
      }
    }
  } finally {
    // Always release mutex and reset flags
    isInitializing = false;
    clientMutex.release();
  }
}

/**
 * Get Supabase client instance with timeout protection
 * @returns {Promise<Object>} Supabase client instance
 */
export async function getSupabase() {
  console.log(`>>> [Supabase Client] getSupabase called. Current Path: ${window.location.pathname}`);

  // STRONGEST CHECK FIRST: Check global instance immediately
  if (typeof window !== 'undefined' && window[SUPABASE_INSTANCE_KEY]) {
    console.log("✅ [Supabase Client] Using global singleton instance to prevent multiple GoTrueClient instances");
    supabaseInstance = window[SUPABASE_INSTANCE_KEY];
    return supabaseInstance;
  }

  // Second check: Return local instance if available and valid
  if (supabaseInstance?.auth?.client) {
    console.log("✅ [Supabase Client] Using existing local instance to prevent multiple GoTrueClient instances");
    return supabaseInstance;
  }

  // Third check: If initialization is already in progress, wait for it with timeout
  if (initializationPromise) {
    console.log("⏳ Supabase initialization in progress - waiting for completion to prevent multiple instances");
    
    // Add timeout protection
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('Supabase initialization timeout - possible circular dependency'));
      }, INITIALIZATION_TIMEOUT);
    });

    try {
      // Race between the existing promise and timeout
      const client = await Promise.race([initializationPromise, timeoutPromise]);
      console.log("✅ Supabase client obtained via getSupabase - single instance maintained");
      return client;
    } catch (error) {
      console.log("❌ Timeout or error waiting for Supabase initialization:", {
        message: error.message,
        timestamp: new Date().toISOString(),
      });
      // Reset promise on timeout to allow retry
      initializationPromise = null;
      throw error;
    }
  }

  // Initialize new instance with promise caching
  console.log("🚀 Starting new Supabase initialization - ensuring single instance...");
  initializationPromise = initializeSupabase();

  try {
    const client = await initializationPromise;
    console.log("✅ Supabase client obtained via getSupabase - single instance maintained");
    return client;
  } catch (error) {
    console.log("❌ Error getting Supabase client via getSupabase:", {
      message: error.message,
      stack: error.stack,
      type: error.constructor.name,
      timestamp: new Date().toISOString(),
    });
    initializationPromise = null; // Reset on error
    throw error;
  }
}

// Remove attachment to window, rely on ES module imports
// window.getSupabase = getSupabase;

/**
 * Reset Supabase client instance
 * Useful for handling authentication errors or session issues
 */
export function resetSupabaseClient() {
  supabaseInstance = null;
  initializationPromise = null;
  instanceCreationAttempted = false;
  isInitializing = false;
  // Reset mutex state
  clientMutex.locked = false;
  clientMutex.queue = [];
  // Clear global instance
  if (typeof window !== 'undefined' && window[SUPABASE_INSTANCE_KEY]) {
    delete window[SUPABASE_INSTANCE_KEY];
  }
  console.log("🔄 Supabase client reset - cleared all singleton state including global instance");
}

// Remove attachment to window, rely on ES module imports
// window.resetSupabaseClient = resetSupabaseClient;

// Add error event listener to catch any unhandled errors
window.addEventListener("error", (event) => {
  if (
    event.error?.message?.includes("Supabase") ||
    event.error?.message?.includes("auth") ||
    event.error?.message?.includes("session")
  ) {
    console.log("🚨 Unhandled Supabase error:", {
      message: event.error?.message,
      stack: event.error?.stack,
      type: event.error?.constructor.name,
      path: window.location.pathname,
      timestamp: new Date().toISOString(),
    });
    // Reset client on critical errors
    if (
      event.error?.message?.includes("Failed to fetch") ||
      error.message?.includes("NetworkError")
    ) {
      resetSupabaseClient();
    }
  }
});

// Add unhandled rejection listener to catch any unhandled promises
window.addEventListener("unhandledrejection", (event) => {
  if (
    event.reason?.message?.includes("Supabase") ||
    event.reason?.message?.includes("auth") ||
    event.reason?.message?.includes("session")
  ) {
    console.log("🚨 Unhandled Supabase promise rejection:", {
      message: event.reason?.message,
      stack: event.reason?.stack,
      type: event.reason?.constructor.name,
      path: window.location.pathname,
      timestamp: new Date().toISOString(),
    });
    // Reset client on critical errors
    if (
      event.reason?.message?.includes("Failed to fetch") ||
      event.reason?.message?.includes("NetworkError")
    ) {
      resetSupabaseClient();
    }
  }
});

console.log("✅ [Supabase Client] Module loaded");

// Export default for ES modules
export default {
  getSupabase,
  resetSupabaseClient,
};
