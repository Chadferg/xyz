/**
 * @fileoverview File Path Management
 * Provides utilities for managing file paths across the application
 * with environment-aware path resolution
 */

import { resolvePath, environment } from "@common/js/config/00100-environment.js"; // Updated import path

// Environment-aware path resolver
function resolveEnvironmentPath(path) {
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }
  return path;
}

/**
 * Get the full path for a module with environment awareness
 * @param {string} path - Relative path to the module
 * @param {Object} options - Additional options for path resolution
 * @returns {Promise<string>} Full path to the module
 */
export async function getModulePath(path, options = {}) {
  try {
    let resolvedPath = await resolvePath(path);

    // Always use local paths when forceLocal is true
    if (options.forceLocal) {
      return resolvedPath;
    }

    // Use environment-aware path resolution
    if (environment.isProduction && !options.forceLocal) {
      resolvedPath = resolveEnvironmentPath(resolvedPath);
    } else {
      // Ensure we use the dist directory for common modules except env-loader
      if (
        resolvedPath.includes("/00200-all-common/") &&
        !resolvedPath.includes("0200-env-loader.js")
      ) {
        // Handle both src and dist paths
        if (resolvedPath.includes("/src/")) {
          resolvedPath = resolvedPath.replace("/src/", "/dist/");
        } else if (!resolvedPath.includes("/dist/")) {
          resolvedPath = resolvedPath.replace(
            "/00200-all-common/",
            "/00200-all-common/dist/"
          );
        }
      }
    }

    console.log("🔍 [Paths] Resolved module path:", {
      originalPath: path,
      resolvedPath,
      environment: environment.environment,
      options,
      currentLocation: window.location.href,
      fullUrl: new URL(resolvedPath, window.location.origin).href,
    });

    return resolvedPath;
  } catch (error) {
    console.error("❌ [Paths] Error resolving module path:", {
      path,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
}

/**
 * Get the full path for an image
 * @param {string} path - Relative path to the image
 * @returns {string} Full path to the image
 */
export async function getImagePath(path) {
  // Handle theme-specific images
  // Path should be relative to the assets directory in dist2
  const imagePath =
    path === "home-background" ? "/assets/mining/0100.png" : `/assets/${path}`; // Corrected path structure

  // Return the absolute path directly as it's relative to the domain root
  return imagePath; 
}

/**
 * Get the full path for a CSS file
 * @param {string} path - Relative path to the CSS file
 * @returns {Promise<string>} Full path to the CSS file
 */
export async function getCssPath(path) {
  // Handle CSS paths with environment awareness
  const cssPath = `css/${path}`;
  return resolvePath(cssPath);
}

/**
 * Get paths for accordion sections
 * @returns {Object} Object containing paths for accordion sections
 */
export async function getAccordionPaths() {
  return {
    home: await getModulePath("pages/0100-home/00100-home.html"), // Updated home path
    administration: await getModulePath(
      "pages/0102-administration/00102-administration.html" // Updated path
    ),
    commercial: await getModulePath(
      "pages/0200-commercial/00200-commercial.html" // Updated path
    ),
    construction: await getModulePath(
      "pages/0300-construction/00300-construction.html"
    ),
    contracts: {
      preAward: await getModulePath(
        "pages/0425-contracts-pre-award/00425-contracts-pre-award.html"
      ),
      postAward: await getModulePath(
        "pages/0435-contracts-post-award/00435-contracts-post-award.html"
      ),
    },
    design: {
      architectural: await getModulePath(
        "pages/0825-architectural/00825-architectural.html"
      ),
      civil: await getModulePath("pages/0800-civils/0800-civils.html"),
      electrical: await getModulePath(
        "pages/1000-electrical/01000-electrical.html"
      ),
      mechanical: await getModulePath(
        "pages/1100-mechanical/01100-mechanical.html"
      ),
    },
    directors: {
      board: await getModulePath("pages/0900-board/00900-board.html"),
      construction: await getModulePath(
        "pages/1200-director/01200-director.html"
      ),
    },
    documentControl: await getModulePath(
      "pages/1300-document-control/01300-document-control.html"
    ),
    environmental: await getModulePath(
      "pages/1400-environmental/01400-environmental.html"
    ),
    ethics: await getModulePath("pages/1500-ethics/01500-ethics.html"),
    finance: await getModulePath("pages/1600-finance/01600-finance.html"),
    governance: await getModulePath(
      "pages/1700-governance/01700-governance.html"
    ),
    health: await getModulePath("pages/1800-health/01800-health.html"),
    hr: await getModulePath(
      "pages/2000-human-resources/2000-human-resources.html"
    ),
    it: await getModulePath(
      "pages/2050-information-technology/02050-information-technology.html"
    ),
    local: await getModulePath(
      "pages/2100-local-content/02100-local-content.html"
    ),
    logistics: await getModulePath("pages/2200-logistics/02200-logistics.html"),
    operations: await getModulePath(
      "pages/2300-operations/2300-operations.html"
    ),
    procurement: await getModulePath(
      "pages/2400-procurement/02400-procurement.html"
    ),
    projectControls: await getModulePath(
      "pages/2500-project-controls/02500-project-controls.html"
    ),
    qa: await getModulePath(
      "pages/2600-quality-assurance/2600-quality-assurance.html"
    ),
    safety: await getModulePath("pages/2700-safety/2700-safety.html"),
    security: await getModulePath("pages/2800-security/2800-security.html"),
    qc: await getModulePath(
      "pages/2900-quality-control/2900-quality-control.html"
    ),
    landscaping: await getModulePath(
      "pages/3000-landscaping/03000-landscaping.html"
    ),
  };
}
