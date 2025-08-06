// Import path resolver only for assets
import { getImagePath } from '../utils/00200-file-paths.js';

console.log(
  "%c[PATH DEBUG] Auth global initializing:",
  "color: #00008B; font-weight: bold",
  {
    currentUrl: window.location.href,
    origin: window.location.origin,
    pathname: window.location.pathname
  }
);

// Wait for Supabase script to load
async function waitForSupabase(maxAttempts = 20, interval = 250) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const check = () => {
      attempts++;
      console.log(
        "%c[PATH DEBUG] Checking for Supabase script:",
        "color: #00008B; font-weight: bold",
        {
          attempt: attempts,
          maxAttempts,
          hasSupabase: !!window.supabase
        }
      );

      if (window.supabase) {
        resolve();
      } else if (attempts >= maxAttempts) {
        reject(new Error('Supabase script failed to load'));
      } else {
        setTimeout(check, interval);
      }
    };
    check();
  });
}

// Wait for Supabase script before proceeding
await waitForSupabase();

// Log import paths
console.log(
  "%c[PATH DEBUG] Auth global resolving import paths:",
  "color: #00008B; font-weight: bold"
);

// Dynamic imports using standard relative paths
const imports = Promise.all([
  import('./00175-supabase-client.js'),
  import('./00175-auth-roles.js'),
  import('./00175-auth-core.js'),
  import('./00175-auth-config.js'),
  import('../other/00200-all-common.js')
]).then(([
  { getSupabase },
  { isAdmin, hasPermission, initializeRBAC },
  { default: authCore },
  { default: ENV },
  { log }
]) => {
  /**
   * Global Authentication Manager
   */
  class GlobalAuthManager {
    PAGE_PERMISSIONS = {
      // Administration
      "0300": { permission: "read:admin", title: "Administration" },
      // Commercial
      "0200": { permission: "read:commercial", title: "Commercial" }, // Updated key from 0400 to 0200
      // Contracts
      "0500": { permission: "read:contracts", title: "Contracts Pre-Award" },
      "0550": { permission: "read:contracts", title: "Contracts Post-Award" },
      "0595": { permission: "read:contracts", title: "Contracts Documents" },
      "0597": { permission: "read:contracts", title: "Contracts Team Chat" },
      // Construction
      "0300": { permission: "read:construction", title: "Construction" },
      // Technical departments
      "0825": { permission: "read:architectural", title: "Architectural" },
      "0800": { permission: "read:civils", title: "Civils" },
      "0900": { permission: "read:board", title: "Board" },
      1000: { permission: "read:electrical", title: "Electrical" },
      1100: { permission: "read:mechanical", title: "Mechanical" },
      // Management & Control
      1200: { permission: "read:director", title: "Director" },
      1300: { permission: "read:docontrol", title: "Document Control" },
      1400: { permission: "read:environmental", title: "Environmental" },
      1500: { permission: "read:ethics", title: "Ethics" },
      1600: { permission: "read:finance", title: "Finance" },
      1700: { permission: "read:governance", title: "Governance" },
      1800: { permission: "read:health", title: "Health" },
      1900: { permission: "read:pr", title: "Public Relations" },
      2000: { permission: "read:hr", title: "HR" },
      2050: { permission: "read:it", title: "IT" },
      2100: { permission: "read:local", title: "Local Content" },
      2200: { permission: "read:logistics", title: "Logistics" },
      2300: { permission: "read:operations", title: "Operations" },
      2400: { permission: "read:procurement", title: "Procurement" },
      2500: { permission: "read:projcontrols", title: "Project Controls" },
      2600: { permission: "read:qa", title: "Quality Assurance" },
      2700: { permission: "read:safety", title: "Safety" },
      2800: { permission: "read:security", title: "Security" },
      2900: { permission: "read:qc", title: "Quality Control" },
      3000: { permission: "read:landscaping", title: "Landscaping" },
      // Other Party
      4000: { permission: "read:other", title: "Other Party Documents" },
      4100: { permission: "read:other", title: "Other Party Team Chat" },
    };

    constructor() {
      // Bind methods after they're defined
      this.hasPermissionForCurrentPage = this.hasPermissionForCurrentPage.bind(this);
      this.initGlobalAuth = this.initGlobalAuth.bind(this);
      this.initPageAuth = this.initPageAuth.bind(this);
      this.getPageConfig = this.getPageConfig.bind(this);
      this.handleAuthError = this.handleAuthError.bind(this);
      this.redirectToLogin = this.redirectToLogin.bind(this);

      // Initialize error handlers
      this.setupErrorHandlers();
    }

    setupErrorHandlers() {
      window.addEventListener('unhandledrejection', (event) => {
        if (event.reason?.message?.includes('Auth session missing')) {
          this.handleAuthError(event.reason);
        }
      });
    }

    async hasPermissionForCurrentPage() {
      try {
        // Get current page number from URL
        const pageMatch = window.location.pathname.match(/\/(\d{4})-/);
        if (!pageMatch) return true; // No page number found, assume public page

        const pageNum = pageMatch[1];
        const pageConfig = this.getPageConfig(pageNum);

        if (!pageConfig) return true; // No config found, assume public page
        
        // Check if user is admin or has required permission
        return await isAdmin() || await hasPermission(pageConfig.permission);
      } catch (error) {
        console.error('Error checking page permission:', error);
        return false;
      }
    }

    async initGlobalAuth() {
      try {
        const supabase = await getSupabase();
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          this.redirectToLogin();
          return false;
        }

        await initializeRBAC(session.user.id);
        return true;
      } catch (error) {
        this.handleAuthError(error);
        return false;
      }
    }

    async initPageAuth() {
      try {
        const hasPermission = await this.hasPermissionForCurrentPage();
        if (!hasPermission) {
          this.redirectToLogin();
          return false;
        }
        return true;
      } catch (error) {
        this.handleAuthError(error);
        return false;
      }
    }

    getPageConfig(pageNum) {
      return this.PAGE_PERMISSIONS[pageNum];
    }

    handleAuthError(error) {
      console.error('Auth error:', error);
      this.redirectToLogin();
    }

    redirectToLogin() {
      const loginPath = ENV.getLoginUrl();
      const currentPath = window.location.pathname;
      if (!currentPath.includes('login')) {
        window.location.href = `${loginPath}?redirect=${encodeURIComponent(currentPath)}`;
      }
    }
  }

  // Create and export singleton instance
  const authManager = new GlobalAuthManager();

  // Export convenience methods
  return {
    PAGE_PERMISSIONS: authManager.PAGE_PERMISSIONS,
    hasPermissionForCurrentPage: authManager.hasPermissionForCurrentPage,
    initGlobalAuth: authManager.initGlobalAuth,
    initPageAuth: authManager.initPageAuth,
    getPageConfig: authManager.getPageConfig
  };
});

// Export the methods once imports are resolved
export const PAGE_PERMISSIONS = await imports.then(m => m.PAGE_PERMISSIONS);
export const hasPermissionForCurrentPage = await imports.then(m => m.hasPermissionForCurrentPage);
export const initGlobalAuth = await imports.then(m => m.initGlobalAuth);
export const initPageAuth = await imports.then(m => m.initPageAuth);
export const getPageConfig = await imports.then(m => m.getPageConfig);

console.log("%c[PATH DEBUG] Auth global module loaded", "color: #00008B; font-weight: bold");
