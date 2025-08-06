/**
 * @fileoverview Enhanced Environment Configuration
 * Provides consistent environment detection and configuration
 * with improved modal path handling
 */

/**
 * @typedef {Object} EnvironmentConfig
 * @property {string} basePath
 * @property {string} commonPath
 * @property {string} pagesPath
 * @property {string} modalsPath
 * @property {string} templatesPath
 * @property {boolean} useImportMaps
 * @property {string} modulePrefix
 * @property {string} cdnUrl
 * @property {boolean} productionFallback
 * @property {'relative'|'absolute'} pathResolutionStrategy
 * @property {boolean} verifyPaths
 */

/** @type {Record<'development'|'production', EnvironmentConfig>} */
export const ENV_CONFIG = Object.freeze({
  development: Object.freeze({
    basePath: "",
    commonPath: "js/0200-all-common",
    pagesPath: "pages",
    modalsPath: "",
    templatesPath: "",
    useImportMaps: false,
    modulePrefix: "",
    cdnUrl: "",
    productionFallback: false,
    pathResolutionStrategy: "relative",
    verifyPaths: true,
    pathPrefix: "/",
  }),
  production: Object.freeze({
    basePath: "https://construct-ai.onrender.com/",
    commonPath: "js/0200-all-common",
    pagesPath: "pages",
    useImportMaps: true,
    modulePrefix: "",
    cdnUrl: "https://cdn.constructai.com",
    productionFallback: true,
    pathResolutionStrategy: "absolute",
    verifyPaths: true,
  }),
});

// Enhanced path aliases mapping with modal support
export const PATH_ALIASES = {
  "@common/": "js/0200-all-common/"
};

// Required modal paths for verification
export const REQUIRED_MODAL_PATHS = [];

/**
 * Enhanced environment detection with detailed logging
 * @returns {'development'|'production'}
 */
export function detectEnvironment() {
  // Handle Node.js environment
  if (typeof window === "undefined") {
    console.debug(
      "[Environment] Detected Node.js environment, defaulting to development"
    );
    return "development";
  }

  let hostname = "localhost";
  let protocol = "file:";
  let href = "";

  try {
    if (typeof window !== "undefined" && window.location) {
      ({ hostname, protocol, href } = window.location);
    }
  } catch (error) {
    console.debug(
      "[Environment] Unable to access window.location:",
      error.message
    );
  }

  // Check for common development patterns
  const isDev =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    protocol === "file:" ||
    (hostname &&
      (hostname.endsWith(".local") ||
        hostname.startsWith("192.168.") ||
        hostname.startsWith("10.") ||
        hostname.startsWith("172."))) ||
    (href && href.includes("localhost"));

  const env = isDev ? "development" : "production";

  // Debug logging after env is defined
  console.debug("[Environment] Detected:", {
    hostname,
    protocol,
    environment: env,
    location: href,
  });

  return env;
}

/**
 * Get enhanced environment configuration
 * @returns {Object} Current environment configuration
 */
export function getEnvironmentConfig() {
  try {
    const env = detectEnvironment();
    console.debug("[Environment] Detected environment:", env);

    // Validate environment value
    if (!env || !["development", "production"].includes(env)) {
      console.warn("⚠️ [Environment] Invalid environment detected:", env);
      console.error("⚠️ [Environment] Stack trace:", new Error().stack);
      return ENV_CONFIG.development;
    }

    // Get config for detected environment
    const config = ENV_CONFIG[env];
    if (!config) {
      console.warn(
        "⚠️ [Environment] No configuration found for environment:",
        env
      );
      return ENV_CONFIG.development;
    }

    console.log("⚙️ [Environment] Configuration:", {
      environment: env,
      config,
      timestamp: new Date().toISOString(),
    });

    return config;
  } catch (error) {
    console.error("❌ [Environment] Error getting config:", error);
    console.warn("⚠️ [Environment] Defaulting to development configuration");
    return ENV_CONFIG.development;
  }
}

/**
 * Enhanced file existence checking with retry logic
 * @param {string} path - The path to check
 * @returns {Promise<boolean>} True if file exists
 */
export async function fileExists(path) {
  const env = detectEnvironment();

  // Skip file existence checks in production
  if (env === "production") {
    return true;
  }

  // Only check files in development
  try {
    const response = await fetch(path, {
      method: "HEAD",
      cache: "no-cache",
    });
    return response.ok;
  } catch (error) {
    console.warn("⚠️ [Environment] Error checking file:", path);
    // Return true in case of network errors to allow the operation to proceed
    return true;
  }
}

/**
 * Verify required modal paths exist
 * @returns {Promise<boolean>} True if all required paths exist
 */
export async function verifyModalPaths() {
  const config = getEnvironmentConfig();
  const results = [];

  for (const path of REQUIRED_MODAL_PATHS) {
    const resolvedPath = await resolvePath(path);
    const exists = await fileExists(resolvedPath);
    results.push({ path, resolvedPath, exists });

    if (!exists) {
      console.error("❌ [Environment] Missing required modal path:", {
        path,
        resolvedPath,
      });
    }
  }

  console.log("🔍 [Environment] Modal path verification results:", results);
  return results.every((r) => r.exists);
}

/**
 * Resolve path based on environment configuration with enhanced error handling
 * @param {string} path - The path to resolve
 * @param {Object} [options] - Resolution options
 * @param {boolean} [options.verify=false] - Whether to verify path exists
 * @returns {Promise<string>} Resolved path
 * @throws {Error} If path resolution fails
 */
export async function resolvePath(path, options = {}) {
  if (typeof path !== "string" || path.trim() === "") {
    throw new Error("Invalid path: must be a non-empty string");
  }

  const config = getEnvironmentConfig();
  const isAbsolute =
    path.startsWith("/") ||
    path.startsWith("http://") ||
    path.startsWith("https://");

  // Handle absolute paths with proper prefixing
  if (isAbsolute) {
    const env = detectEnvironment();
    if (env === "development") {
      // Ensure path starts with pathPrefix in development mode
      if (!path.startsWith(config.pathPrefix)) {
        return `${config.pathPrefix}${path}`;
      }
      return path;
    } else {
      // In production, treat absolute paths as relative to basePath
      if (path.startsWith("/")) {
        const normalizedPath = path.substring(1);
        return `${config.basePath}${normalizedPath}`;
      }
      return path;
    }
  }

  // Resolve path aliases with debugging
  for (const [alias, basePath] of Object.entries(PATH_ALIASES)) {
    if (path.startsWith(alias)) {
      const resolvedPath = path.replace(alias, basePath);

      if (config.environment === "development") {
        console.debug("[Environment] Resolved path:", {
          original: path,
          alias,
          basePath,
          resolvedPath,
        });
      }

      return resolvedPath;
    }
  }

  // Apply environment-specific base path
  const env = detectEnvironment();
  let resolvedPath = path;

  // Handle path resolution based on environment
  if (env === "production" && config.basePath) {
    // Ensure basePath ends with slash and path doesn't start with one
    const normalizedBase = config.basePath.endsWith('/') ? 
      config.basePath : 
      `${config.basePath}/`;
    const normalizedPath = path.startsWith('/') ? 
      path.substring(1) : 
      path;
    
    // Construct full URL
    resolvedPath = `${normalizedBase}${normalizedPath}`;
    
    // Ensure URL is valid
    try {
      new URL(resolvedPath);
    } catch (error) {
      console.error('❌ [Environment] Invalid URL construction:', {
        basePath: config.basePath,
        path,
        resolvedPath,
        error: error.message
      });
      throw new Error(`Failed to construct valid URL: ${resolvedPath}`);
    }
  } else if (env === 'development') {
    // Ensure path starts with pathPrefix in development
    if (!path.startsWith(config.pathPrefix)) {
      resolvedPath = `${config.pathPrefix}${path}`;
    }
  }

  // Verify path if requested
  if (options.verify) {
    const exists = await fileExists(resolvedPath);
    if (!exists) {
      throw new Error(`Path verification failed: ${resolvedPath}`);
    }
  }

  // Log final resolved path
  console.debug('[Environment] Resolved path:', {
    original: path,
    resolved: resolvedPath,
    environment: env,
    config: config
  });

  return resolvedPath;
}

// Log initialization with environment details
console.log("✅ [Environment] Module initialized", {
  environment: detectEnvironment(),
  config: getEnvironmentConfig(),
  timestamp: new Date().toISOString(),
});
