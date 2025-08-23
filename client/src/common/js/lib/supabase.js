(function() {
  const supabaseClient = {
    createClient: function (supabaseUrl, supabaseKey, options = {}) {
      if (!supabaseUrl) throw new Error("supabaseUrl is required");
      if (!supabaseKey) throw new Error("supabaseKey is required");

      return {
        auth: {
          async signInWithPassword({ email, password }) {
            try {
              console.log('[Auth] Attempting password login:', { email });
              
              const response = await fetch(
                `${supabaseUrl}/auth/v1/token?grant_type=password`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    apikey: supabaseKey,
                    Authorization: `Bearer ${supabaseKey}`,
                  },
                  body: JSON.stringify({ email, password }),
                }
              );

              const data = await response.json();
              
              if (!response.ok) {
                console.error('[Auth] Login failed:', data);
                return {
                  data: null,
                  error: new Error(data.message || "Authentication failed")
                };
              }

              console.log('[Auth] Login successful');
              
              // Store the access token
              localStorage.setItem("supabase.auth.token", data.access_token);
              
              return {
                data: {
                  session: {
                    access_token: data.access_token,
                    refresh_token: data.refresh_token,
                    expires_in: data.expires_in,
                    user: data.user,
                  },
                  user: data.user,
                },
                error: null,
              };
            } catch (error) {
              console.error('[Auth] Login error:', error);
              return {
                data: null,
                error: error
              };
            }
          },

          async signInWithOAuth({ provider, options = {} }) {
            try {
              // Build OAuth parameters
              // Get environment info
              const isProd = window.__ENV.NODE_ENV === 'production';
              const baseUrl = window.__ENV.BASE_URL || 'http://localhost:3000';
              
              const params = new URLSearchParams({
                provider: 'google',
                redirect_to: isProd 
                  ? `${window.location.origin}/auth/v1/callback`
                  : `${baseUrl}/auth/v1/callback`,
                apikey: supabaseKey
              });

              // Add state parameter from options
              if (options.state) {
                const state = {
                  returnTo: isProd 
                    ? `${window.location.origin}/pages/0100-home/00100-home.html` // Updated home path
                    : `${baseUrl}/pages/0100-home/00100-home.html`, // Updated home path
                  nonce: options.state // Include the random nonce for security
                };
                params.append('state', encodeURIComponent(JSON.stringify(state)));
              }

              // Build auth URL
              const authUrl = `${supabaseUrl}/auth/v1/authorize?${params.toString()}`;

              // Log for debugging (once)
              console.log('[Auth] Starting OAuth flow:', {
                provider: 'google',
                redirectTo: isProd 
                  ? `${window.location.origin}/auth/v1/callback`
                  : `${baseUrl}/auth/v1/callback`,
                returnTo: isProd 
                  ? `${window.location.origin}/pages/0100-home/00100-home.html` // Updated home path
                  : `${baseUrl}/pages/0100-home/00100-home.html`, // Updated home path
                hasState: !!options.state
              });

              // Perform direct browser redirect
              window.location.href = authUrl;

              return {
                data: { provider, url: authUrl },
                error: null
              };
            } catch (error) {
              console.error('[Auth] OAuth error:', error);
              return {
                data: null,
                error: error.message || 'Failed to start OAuth flow'
              };
            }
          },

          async signOut() {
            const response = await fetch(`${supabaseUrl}/auth/v1/logout`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                apikey: supabaseKey,
              },
            });

            if (!response.ok) {
              const error = await response.json();
              throw new Error(error.message || "Sign out failed");
            }

            return { error: null };
          },

          async getUser() {
            const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
              headers: {
                apikey: supabaseKey,
                Authorization: `Bearer ${localStorage.getItem("supabase.auth.token")}`,
              },
            });

            if (!response.ok) {
              return { data: { user: null }, error: null };
            }

            const data = await response.json();
            return {
              data: { user: data },
              error: null,
            };
          },

          onAuthStateChange(callback) {
            // Simple implementation - in real world would use WebSocket
            const checkAuth = () => {
              const token = localStorage.getItem("supabase.auth.token");
              callback("SIGNED_IN", token ? { user: { id: "user_id" } } : null);
            };

            window.addEventListener("storage", (e) => {
              if (e.key === "supabase.auth.token") {
                checkAuth();
              }
            });

            checkAuth();
            return {
              data: { subscription: { unsubscribe: () => {} } },
              error: null,
            };
          },
        },
      };
    },
  };

  // Export to window object
  window.supabase = supabaseClient;
})();
