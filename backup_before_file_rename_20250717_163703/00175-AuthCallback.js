/**
 * Auth Callback Component
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import React, { useEffect, useState } from 'react';
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import { handleOAuthCallback } from '@common/js/auth/00175-google-provider.js';

const AuthCallback = () => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Function to check if Supabase is loaded
  const waitForSupabase = (maxAttempts = 20, interval = 100) => {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      const check = () => {
        if (window.supabase) {
          console.log("✅ Supabase loaded successfully");
          resolve();
        } else if (attempts >= maxAttempts) {
          reject(new Error("Supabase failed to load"));
        } else {
          attempts++;
          console.log(`⏳ Waiting for Supabase (${attempts}/${maxAttempts})`);
          setTimeout(check, interval);
        }
      };
      check();
    });
  };

  const performRedirect = (url) => {
    console.log(">>> [AuthCallback] performRedirect called with URL:", url); // Enhanced Log
    // Remove navigation warning
    window.onbeforeunload = null;

    console.log(">>> [AuthCallback] Performing redirect", { // Enhanced Log
      url,
      from: window.location.href,
      timestamp: new Date().toISOString(),
    });

    // Clear stored path before redirect
    localStorage.removeItem("intendedPath");
    console.log("🗑️ Cleared stored path before redirect");

    // Use replace to prevent back button issues
    window.location.replace(url);
  };

  const determineRedirectUrl = (session) => {
    console.log(">>> [AuthCallback] determineRedirectUrl called. Session:", session ? 'Exists' : 'Does not exist'); // Enhanced Log
    // Always redirect to home page after successful auth
    const defaultUrl = `${window.location.origin}/00100-home.html`; // Corrected path
    console.log(">>> [AuthCallback] Using home page redirect:", { // Enhanced Log
      redirectUrl: defaultUrl,
      timestamp: new Date().toISOString(),
    });
    return defaultUrl;
  };

  useEffect(() => {
    console.log(">>> [AuthCallback] useEffect triggered."); // Enhanced Log
    const handleCallback = async () => {
      console.log(">>> [AuthCallback] handleCallback started."); // Enhanced Log
      try {
        console.log(">>> [AuthCallback] Starting callback handler details:", { // Enhanced Log
          fullUrl: window.location.href,
          search: window.location.search,
          hash: window.location.hash,
          referrer: document.referrer,
          storedPath: localStorage.getItem("intendedPath"),
          timestamp: new Date().toISOString(),
        });

        // Wait for Supabase to load
        console.log(">>> [AuthCallback] Waiting for Supabase..."); // Enhanced Log
        await waitForSupabase();
        console.log(">>> [AuthCallback] Supabase wait complete."); // Enhanced Log

        console.log(">>> [AuthCallback] Getting Supabase instance..."); // Enhanced Log
        const supabase = await getSupabase();
        console.log(">>> [AuthCallback] Supabase instance obtained."); // Enhanced Log

        console.log(">>> [AuthCallback] Calling handleOAuthCallback from google-provider..."); // Enhanced Log
        const result = await handleOAuthCallback({
          fullUrl: window.location.href,
          search: window.location.search,
          hash: window.location.hash,
        });

        if (!result.success) {
          throw new Error(result.message || "Authentication failed");
        }

        // Ensure we have a session before redirecting
        console.log(">>> [AuthCallback] Getting session after handleOAuthCallback..."); // Enhanced Log
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        console.log(">>> [AuthCallback] getSession result:", { session: !!session, sessionError }); // Enhanced Log

        if (sessionError) {
          throw new Error(`Session error: ${sessionError.message}`);
        }

        if (!session) {
          throw new Error("No session established");
        }

        // Determine where to redirect
        console.log(">>> [AuthCallback] Determining redirect URL..."); // Enhanced Log
        const redirectUrl = determineRedirectUrl(session);
        console.log(">>> [AuthCallback] Determined redirect URL:", redirectUrl); // Enhanced Log

        console.log(">>> [AuthCallback] Session verified before redirect:", { // Enhanced Log
          userId: session.user.id,
          email: session.user.email,
          redirectUrl,
          timestamp: new Date().toISOString(),
        });

        // Set a small delay to ensure logs are sent
        console.log(">>> [AuthCallback] Setting timeout for final redirect..."); // Enhanced Log
        setTimeout(() => {
          console.log(">>> [AuthCallback] Timeout executing. Calling performRedirect..."); // Enhanced Log
          performRedirect(redirectUrl);
        }, 100);

      } catch (error) {
        console.log(">>> [AuthCallback] ❌ Callback handler error:", { // Enhanced Log
          message: error.message,
          stack: error.stack,
          type: error.constructor.name,
          timestamp: new Date().toISOString(),
        });

        setError(error.message);
        setIsLoading(false);

        // On error, ensure home page redirect is set
        console.log(">>> [AuthCallback] Error occurred. Setting intendedPath fallback."); // Enhanced Log
        localStorage.setItem("intendedPath", "/00100-home.html"); // Corrected path

        // Auto-redirect to login after error
        console.log(">>> [AuthCallback] Setting timeout to redirect to login after error..."); // Enhanced Log
        setTimeout(() => {
          const loginUrl = `${window.location.origin}/pages/0100-user-login/00100-user-login.html?auth=failed`;
          console.log(">>> [AuthCallback] Timeout executing. Redirecting to login after error..."); // Enhanced Log
          performRedirect(loginUrl);
        }, 5000);
      }
    };

    handleCallback();
  }, []);

  return (
    <div className="callback-container">
      {isLoading ? (
        <div className="loading-indicator">
          <div className="loading">
            <div></div>
            <div></div>
            <div></div>
          </div>
          <p className="loading-message">Processing authentication...</p>
        </div>
      ) : error ? (
        <>
          <div className="error-message visible">{error}</div>
          <button 
            className="retry-button"
            onClick={() => {
              const loginUrl = `${window.location.origin}/pages/0100-user-login/00100-user-login.html`;
              performRedirect(loginUrl);
            }}
          >
            Retry Login
          </button>
        </>
      ) : null}
    </div>
  );
};

export default AuthCallback;
