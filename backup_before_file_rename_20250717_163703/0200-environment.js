/**
 * Environment Configuration
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

// Environment configuration
window.ENV = {
  // API endpoints
  API_URL: 'http://localhost:3000',
  
  // Feature flags
  FEATURES: {
    ENABLE_CHATBOT: true,
    ENABLE_ANALYTICS: false,
  },
  
  // Theme configuration
  THEME: {
    PRIMARY_COLOR: '#007bff',
    SECONDARY_COLOR: '#6c757d',
  },
  
  // Paths
  PATHS: {
    ASSETS: '/assets',
    IMAGES: '/img',
    CSS: '/css',
    JS: '/js',
    LOGIN: '/pages/0100-user-login/0100-user-login.html'
  },
  
  // Debug mode
  DEBUG: true,

  // Supabase configuration
  SUPABASE: {
    URL: 'https://your-project-url.supabase.co',
    ANON_KEY: 'your-anon-key'
  }
};

// Initialize Supabase
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Wait for Supabase client to be available
    let attempts = 0;
    const maxAttempts = 10;
    const waitForSupabase = async () => {
      if (window.supabaseClient) {
        // Initialize client
        window.supabase = window.supabaseClient.createClient(
          window.ENV.SUPABASE.URL,
          window.ENV.SUPABASE.ANON_KEY
        );

        // Check if there's an existing session
        const { data: { session }, error } = await window.supabase.auth.getSession();
        if (error) {
          console.error('Error checking session:', error);
          window.location.href = window.ENV.PATHS.LOGIN;
          return;
        }

        if (!session) {
          window.location.href = window.ENV.PATHS.LOGIN;
          return;
        }

        console.log('Environment initialized:', window.ENV);
      } else if (attempts < maxAttempts) {
        attempts++;
        setTimeout(waitForSupabase, 100);
      } else {
        console.error('Supabase client not available after maximum attempts');
        window.location.href = window.ENV.PATHS.LOGIN;
      }
    };

    await waitForSupabase();
  } catch (error) {
    console.error('Error initializing environment:', error);
    window.location.href = window.ENV.PATHS.LOGIN;
  }
});
