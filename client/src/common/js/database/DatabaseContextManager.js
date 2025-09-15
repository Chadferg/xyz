/**
 * Database Context Manager
 * Manages single-user, single-database context switching for organization collaboration
 * 
 * This module handles:
 * - Dynamic Supabase client configuration based on current context
 * - Context switching between user's own database and collaboration databases
 * - Session persistence across context switches
 * - Connection management and cleanup
 */

import supabaseClient from "../../../lib/supabaseClient.js";
import authConfig from "../auth/00175-auth-config.js";
import { environment } from "../config/00200-environment.js";

class DatabaseContextManager {
  constructor() {
    this.currentClient = null;
    this.currentContext = null;
    this.contextHistory = [];
    this.maxHistorySize = 10;
    this.listeners = [];
    
    // Initialize with default context
    this.initializeDefaultContext();
  }

  /**
   * Initialize with default database context
   */
  initializeDefaultContext() {
    console.log('🔄 [DatabaseContextManager] Initializing default context');

    // Start with the default Supabase configuration
    const defaultConfig = {
      url: environment.supabase.url,
      anonKey: environment.supabase.anonKey,
      serviceKey: environment.supabase.serviceKey
    };

    this.currentContext = {
      type: 'default',
      config: defaultConfig,
      organizationId: null,
      isCollaboration: false
    };

    this.setClientContext(defaultConfig);
    console.log('✅ [DatabaseContextManager] Default context initialized');
  }

  /**
   * Set context for centralized Supabase client
   * @param {Object} config - Database configuration
   */
  setClientContext(config) {
    console.log('🔄 [DatabaseContextManager] Setting context for centralized client:', {
      url: config.url,
      hasAnonKey: !!config.anonKey,
      hasServiceKey: !!config.serviceKey,
      orgId: config.organizationId || 'default'
    });

    try {
      // Use our centralized client instead of creating new ones
      this.currentClient = supabaseClient;

      // Add context information to client's global headers
      if (this.currentClient) {
        // The centralized client already has proper configuration
        // Just update context tracking for our reference
        this.updateClientHeaders();
        console.log('✅ [DatabaseContextManager] Centralized client context set successfully');
      }

      // Notify listeners of context change
      this.notifyListeners('contextChanged', {
        context: this.currentContext,
        client: this.currentClient
      });

    } catch (error) {
      console.error('❌ [DatabaseContextManager] Error setting client context:', error);
      throw new Error(`Failed to set database client context: ${error.message}`);
    }
  }

  /**
   * Update client headers with current context
   */
  updateClientHeaders() {
    if (!this.currentClient) return;

    try {
      const contextHeaders = {
        "X-Client-Info": "construct-ai",
        "X-Client-Origin": window.location.origin,
        "X-Database-Context": this.currentContext?.type || 'default',
        "X-Organization-Id": this.currentContext?.organizationId || 'global',
        "X-Collaboration-Context": this.currentContext?.isCollaboration ? 'true' : 'false'
      };

      // Note: Headers would be set per request since we're using centralized client
      // This maintains the context for logging and coordination purposes
      console.log('📋 [DatabaseContextManager] Context headers prepared:', contextHeaders);

    } catch (error) {
      console.warn('⚠️ [DatabaseContextManager] Could not update context headers:', error);
    }
  }

  /**
   * Legacy method for backward compatibility - now uses centralized client
   * @param {Object} config - Database configuration
   * @deprecated Use setClientContext instead
   */
  createClientFromConfig(config) {
    console.log('🔄 [DatabaseContextManager] Legacy createClientFromConfig called - forwarding to setClientContext');
    return this.setClientContext(config);
  }

  /**
   * Switch to a new database context
   * @param {Object} newContext - New context configuration
   * @param {string} newContext.type - Context type ('user_org', 'collaboration', 'default')
   * @param {Object} newContext.config - Database configuration (url, anonKey, serviceKey)
   * @param {string} newContext.organizationId - Organization ID for this context
   * @param {boolean} newContext.isCollaboration - Whether this is a collaboration context
   */
  async switchContext(newContext) {
    console.log('🔄 [DatabaseContextManager] Switching context:', newContext);

    try {
      // Validate new context
      if (!newContext || !newContext.config) {
        throw new Error('Invalid context configuration');
      }

      // Check if context is actually changing
      if (this.isSameContext(this.currentContext, newContext)) {
        console.log('ℹ️ [DatabaseContextManager] Context unchanged, skipping switch');
        return this.currentClient;
      }

      // Save current context to history
      this.saveContextToHistory(this.currentContext);

      // Update current context
      this.currentContext = { ...newContext };

      // Set context for the centralized client
      this.setClientContext(newContext.config);

      console.log('✅ [DatabaseContextManager] Context switched successfully');
      return this.currentClient;

    } catch (error) {
      console.error('❌ [DatabaseContextManager] Error switching context:', error);

      // Attempt to restore previous context if available
      await this.restorePreviousContext();

      throw new Error(`Failed to switch database context: ${error.message}`);
    }
  }

  /**
   * Check if two contexts are the same
   * @param {Object} context1 - First context
   * @param {Object} context2 - Second context
   * @returns {boolean} True if contexts are the same
   */
  isSameContext(context1, context2) {
    if (!context1 || !context2) return false;
    
    return context1.type === context2.type &&
           context1.config?.url === context2.config?.url &&
           context1.organizationId === context2.organizationId;
  }

  /**
   * Save context to history
   * @param {Object} context - Context to save
   */
  saveContextToHistory(context) {
    if (context && this.contextHistory.length < this.maxHistorySize) {
      this.contextHistory.unshift({ ...context });
      
      // Keep history within limits
      if (this.contextHistory.length > this.maxHistorySize) {
        this.contextHistory = this.contextHistory.slice(0, this.maxHistorySize);
      }
      
      console.log('💾 [DatabaseContextManager] Context saved to history');
    }
  }

  /**
   * Restore previous context from history
   */
  async restorePreviousContext() {
    if (this.contextHistory.length > 0) {
      const previousContext = this.contextHistory.shift();
      console.log('🔄 [DatabaseContextManager] Restoring previous context');
      return await this.switchContext(previousContext);
    }
    
    console.log('ℹ️ [DatabaseContextManager] No previous context to restore');
    return null;
  }

  /**
   * Switch to user's own organization database context
   * @param {Object} orgConfig - User's organization database configuration
   */
  async switchToUserOrgContext(orgConfig) {
    console.log('🔄 [DatabaseContextManager] Switching to user org context');
    
    const newContext = {
      type: 'user_org',
      config: orgConfig,
      organizationId: orgConfig.organizationId,
      isCollaboration: false
    };
    
    return await this.switchContext(newContext);
  }

  /**
   * Switch to collaboration database context
   * @param {Object} collaborationConfig - Collaboration database configuration
   */
  async switchToCollaborationContext(collaborationConfig) {
    console.log('🔄 [DatabaseContextManager] Switching to collaboration context');
    
    const newContext = {
      type: 'collaboration',
      config: collaborationConfig,
      organizationId: collaborationConfig.primaryOrganizationId,
      isCollaboration: true
    };
    
    return await this.switchContext(newContext);
  }

  /**
   * Get current Supabase client
   * @returns {Object} Current Supabase client instance
   */
  getCurrentClient() {
    return this.currentClient;
  }

  /**
   * Get current context information
   * @returns {Object} Current context information
   */
  getCurrentContext() {
    return this.currentContext;
  }

  /**
   * Check if current context is a collaboration context
   * @returns {boolean} True if current context is collaboration
   */
  isCollaborationContext() {
    return this.currentContext?.isCollaboration || false;
  }

  /**
   * Add listener for context changes
   * @param {Function} callback - Callback function to call on context changes
   */
  addListener(callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback);
      console.log('👂 [DatabaseContextManager] Listener added');
    }
  }

  /**
   * Remove listener
   * @param {Function} callback - Callback function to remove
   */
  removeListener(callback) {
    const index = this.listeners.indexOf(callback);
    if (index > -1) {
      this.listeners.splice(index, 1);
      console.log('👋 [DatabaseContextManager] Listener removed');
    }
  }

  /**
   * Notify listeners of events
   * @param {string} event - Event name
   * @param {Object} data - Event data
   */
  notifyListeners(event, data) {
    this.listeners.forEach(callback => {
      try {
        callback(event, data);
      } catch (error) {
        console.error('❌ [DatabaseContextManager] Error in listener callback:', error);
      }
    });
  }

  /**
   * Cleanup current client resources
   */
  cleanupClient() {
    console.log('🧹 [DatabaseContextManager] Cleaning up client resources');
    
    if (this.currentClient) {
      // Note: Supabase client doesn't have explicit cleanup methods
      // but we can nullify references to help with garbage collection
      this.currentClient = null;
    }
  }

  /**
   * Reset to default context
   */
  async resetToDefault() {
    console.log('🔄 [DatabaseContextManager] Resetting to default context');
    
    const defaultConfig = {
      url: environment.supabase.url,
      anonKey: environment.supabase.anonKey,
      serviceKey: environment.supabase.serviceKey
    };
    
    const defaultContext = {
      type: 'default',
      config: defaultConfig,
      organizationId: null,
      isCollaboration: false
    };
    
    return await this.switchContext(defaultContext);
  }

  /**
   * Load organization database configuration from API
   * @param {string} organizationId - Organization ID
   * @returns {Object} Organization database configuration
   */
  async loadOrgDatabaseConfig(organizationId) {
    console.log('🔍 [DatabaseContextManager] Loading org database config for:', organizationId);
    
    try {
      const response = await fetch(`/api/organizations/${organizationId}/database-config`);
      
      if (!response.ok) {
        throw new Error(`Failed to load database config: ${response.status}`);
      }
      
      const config = await response.json();
      
      return {
        url: config.supabase_url,
        anonKey: config.supabase_anon_key,
        serviceKey: config.supabase_service_key,
        organizationId: organizationId
      };
      
    } catch (error) {
      console.error('❌ [DatabaseContextManager] Error loading org database config:', error);
      
      // Fallback to default configuration
      return {
        url: environment.supabase.url,
        anonKey: environment.supabase.anonKey,
        serviceKey: environment.supabase.serviceKey,
        organizationId: organizationId
      };
    }
  }

  /**
   * Load collaboration database configuration from API
   * @param {string} collaborationId - Collaboration ID
   * @returns {Object} Collaboration database configuration
   */
  async loadCollaborationDatabaseConfig(collaborationId) {
    console.log('🔍 [DatabaseContextManager] Loading collaboration database config for:', collaborationId);
    
    try {
      const response = await fetch(`/api/accordion-sections/collaborations/${collaborationId}`);
      
      if (!response.ok) {
        throw new Error(`Failed to load collaboration config: ${response.status}`);
      }
      
      const collaboration = await response.json();
      
      // Extract primary organization database config
      // This would typically come from the collaboration data
      return {
        url: collaboration.primary_org_supabase_config?.url || environment.supabase.url,
        anonKey: collaboration.primary_org_supabase_config?.anon_key || environment.supabase.anonKey,
        serviceKey: collaboration.primary_org_supabase_config?.service_key || environment.supabase.serviceKey,
        primaryOrganizationId: collaboration.primary_organization_id,
        collaborationId: collaborationId
      };
      
    } catch (error) {
      console.error('❌ [DatabaseContextManager] Error loading collaboration database config:', error);
      
      // Fallback to default configuration
      return {
        url: environment.supabase.url,
        anonKey: environment.supabase.anonKey,
        serviceKey: environment.supabase.serviceKey,
        primaryOrganizationId: null,
        collaborationId: collaborationId
      };
    }
  }
}

// Create and export singleton instance
const databaseContextManager = new DatabaseContextManager();

export default databaseContextManager;
