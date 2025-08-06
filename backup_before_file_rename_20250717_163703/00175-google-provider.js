/**
 * Google OAuth Provider
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import { getSupabase } from './00175-supabase-client.js';

/**
 * Handle OAuth callback from Google
 * @param {Object} params Callback parameters
 * @param {string} params.fullUrl Full callback URL
 * @param {string} params.search URL search params
 * @param {string} params.hash URL hash
 * @returns {Promise<{success: boolean, message?: string}>}
 */
const handleOAuthCallback = async ({ fullUrl, search, hash }) => {
  console.log(">>> [Google Provider] handleOAuthCallback started."); // Enhanced Log
  try {
    console.log(">>> [Google Provider] Processing OAuth callback with params:", { // Enhanced Log
      fullUrl,
      search,
      hash,
      timestamp: new Date().toISOString(),
    });

    const supabase = await getSupabase();
    console.log(">>> [Google Provider] Supabase instance obtained."); // Enhanced Log

    // Extract access_token and refresh_token from URL
    console.log(">>> [Google Provider] Extracting tokens from URL hash/search params..."); // Enhanced Log
    const hashParams = new URLSearchParams(hash.substring(1));
    const searchParams = new URLSearchParams(search);

    const accessToken = hashParams.get("access_token") || searchParams.get("access_token");
    const refreshToken = hashParams.get("refresh_token") || searchParams.get("refresh_token");
    console.log(">>> [Google Provider] Extracted tokens:", { hasAccessToken: !!accessToken, hasRefreshToken: !!refreshToken }); // Enhanced Log

    if (!accessToken) {
      console.log(">>> [Google Provider] ❌ No access token found in URL.", { // Enhanced Log
        timestamp: new Date().toISOString(),
      });
      return {
        success: false,
        message: "No access token found in callback URL",
      };
    }

    // Set session using tokens
    console.log(">>> [Google Provider] Calling supabase.auth.setSession..."); // Enhanced Log
    const { data: { session }, error: sessionError } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    if (sessionError) {
      console.log(">>> [Google Provider] ❌ Error setting session:", { // Enhanced Log
        error: sessionError.message,
        timestamp: new Date().toISOString(),
      });
      return {
        success: false,
        message: sessionError.message,
      };
    }

    if (!session) {
      console.log(">>> [Google Provider] ❌ No session established after setSession.", { // Enhanced Log
        timestamp: new Date().toISOString(),
      });
      return {
        success: false,
        message: "Failed to establish session",
      };
    }

    console.log(">>> [Google Provider] ✅ OAuth callback processed successfully.", { // Enhanced Log
      userId: session.user.id,
      email: session.user.email,
      timestamp: new Date().toISOString(),
    });

    return {
      success: true,
    };
  } catch (error) {
    console.log(">>> [Google Provider] ❌ OAuth callback error:", { // Enhanced Log
      message: error.message,
      stack: error.stack,
      type: error.constructor.name,
      timestamp: new Date().toISOString(),
    });

    return {
      success: false,
      message: error.message,
    };
  }
};

export { handleOAuthCallback };
