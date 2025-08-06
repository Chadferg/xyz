/**
 * Auth Callback Page Script v3
 * This script explicitly parses the URL fragment and calls setSession.
 */
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import authConfig from '@common/js/auth/00175-auth-config.js';

console.log("[AuthCallback Script v3] Running...");

const handleCallback = async () => {
    console.log("[AuthCallback Script v3] Parsing URL fragment...");
    const hash = window.location.hash.substring(1); // Remove leading '#'
    const params = new URLSearchParams(hash);

    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    const expiresIn = params.get('expires_in');
    // Add other potential params like provider_token if needed

    console.log("[AuthCallback Script v3] Tokens found:", { hasAccessToken: !!accessToken, hasRefreshToken: !!refreshToken });

    if (!accessToken || !refreshToken) {
        console.error("[AuthCallback Script v3] Missing tokens in URL fragment. Redirecting to login.");
        window.location.replace(authConfig.defaultLoginPath + '?error=callback_missing_tokens');
        return;
    }

    try {
        console.log("[AuthCallback Script v3] Attempting to initialize Supabase...");
        const supabase = await getSupabase();
        if (!supabase) {
            throw new Error("Supabase client instance not available.");
        }
        console.log("[AuthCallback Script v3] Supabase client obtained. Calling setSession...");

        // Explicitly set the session using the tokens from the URL
        const { data, error: setError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
        });

        if (setError) {
            console.error("[AuthCallback Script v3] Error calling setSession:", setError);
            throw setError; // Throw error to trigger catch block
        }

        console.log("[AuthCallback Script v3] setSession successful:", data);

        // Session is set, now redirect
        const intendedPath = localStorage.getItem("intendedPath");
        const defaultPath = authConfig.defaultHomePath;
        const storedPath = intendedPath || defaultPath;
        if (intendedPath) localStorage.removeItem("intendedPath");
        const finalRedirectUrl = `${window.location.origin}${storedPath}`;

        console.log(`[AuthCallback Script v3] Redirecting to: ${finalRedirectUrl}`);
        // Use timeout to ensure logs might be sent
        setTimeout(() => {
            window.location.replace(finalRedirectUrl);
        }, 50);

    } catch (error) {
        console.error("[AuthCallback Script v3] Error during callback handling:", error);
        // Fallback redirect to login page on any error
        window.location.replace(authConfig.defaultLoginPath + '?error=callback_failed');
    }
};

// Run the handler when the script loads
// handleCallback(); // DISABLED - Relying on global onAuthStateChange listener again
console.log("[AuthCallback Script v3] Logic disabled, relying on global listener.");
