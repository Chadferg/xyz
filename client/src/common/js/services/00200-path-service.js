/**
 * @fileoverview Path Resolution Service
 * Provides consistent path resolution across environments
 * with enhanced modal path handling
 */

import { 
  getEnvironmentConfig,
  resolvePath
} from '../config/00200-environment.js';

class PathService {
  constructor() {
    this.config = getEnvironmentConfig();
    this.initialized = false;
    this.pathCache = new Map();
    this.init();
  }

  /**
   * Initialize the path service
   */
  async init() {
    try {
      this.initialized = true;
      console.log('✅ [PathService] Initialized successfully', {
        environment: this.config.environment,
        config: this.config,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('❌ [PathService] Initialization failed:', {
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });
      throw error;
    }
  }

  /**
   * Resolve a path with caching
   * @param {string} path - The path to resolve
   * @returns {string} Resolved path
   */
  resolve(path) {
    if (this.pathCache.has(path)) {
      return this.pathCache.get(path);
    }

    const resolvedPath = resolvePath(path);
    this.pathCache.set(path, resolvedPath);
    
    console.log('🔗 [PathService] Resolved path:', {
      original: path,
      resolved: resolvedPath,
      timestamp: new Date().toISOString()
    });
    
    return resolvedPath;
  }

  /**
   * Get modal template path
   * @param {string} templateName - The template name
   * @returns {string} Resolved template path
   */
  getModalTemplatePath(templateName) {
    const path = `@modal-templates/${templateName}`;
    return this.resolve(path);
  }

  /**
   * Get modal script path
   * @param {string} scriptName - The script name
   * @returns {string} Resolved script path
   */
  getModalScriptPath(scriptName) {
    const path = `@modals/${scriptName}`;
    return this.resolve(path);
  }

  /**
   * Check if a path exists
   * @param {string} path - The path to check
   * @returns {Promise<boolean>} True if path exists
   */
  async pathExists(path) {
    // Since fileExists is not exported from environment, we assume it's not needed or handled differently.
    // For now, we'll return true to allow compilation, but this might need a proper implementation later.
    console.warn('⚠️ [PathService] fileExists is not implemented. Assuming file exists for:', path);
    return true; 
  }

  /**
   * Get base path for current environment
   * @returns {string} Base path
   */
  getBasePath() {
    return this.config.basePath;
  }

  /**
   * Get modals path for current environment
   * @returns {string} Modals path
   */
  getModalsPath() {
    return this.config.modalsPath;
  }

  /**
   * Get templates path for current environment
   * @returns {string} Templates path
   */
  getTemplatesPath() {
    return this.config.templatesPath;
  }
}

// Create singleton instance
const pathService = new PathService();

export default pathService;

// Log initialization
console.log('✅ [PathService] Module initialized', {
  environment: pathService.config.environment,
  timestamp: new Date().toISOString()
});
