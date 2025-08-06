// Environment variables loader
(function() {
  // Load environment variables from server-provided config
  window.__ENV = window.__ENV || {};

  // Function to safely load environment variables
  async function loadEnvironmentVariables() {
    try {
      // Use local environment configuration
      window.__ENV = {
        SUPABASE_URL: 'https://mseizswoiwyewsidknta.supabase.co',
        SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU',
        GOOGLE_CLIENT_ID: '636166823177-2a8dq8r52rtctfg9l8j3lspoemchfh6c.apps.googleusercontent.com',
        NODE_ENV: 'development',
        API_URL: 'http://localhost:3000'
      };

      console.log('[Environment] Local configuration loaded successfully');
    } catch (error) {
      console.error('[Environment] Failed to load configuration:', error);
      // Set defaults for critical values
      window.__ENV = {
        ...window.__ENV,
        NODE_ENV: 'development',
        API_URL: 'http://localhost:3000'
      };
    }
  }

  // Load environment variables before other scripts
  loadEnvironmentVariables().catch(console.error);
})();
