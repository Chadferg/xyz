import { VectorStoreAdapter } from './00200-vector-store-adapter.js';

export class SettingsManager {
    static SETTINGS_KEY = "simandouAISettings";

    static getSettings() {
        const settings = localStorage.getItem(this.SETTINGS_KEY);
        return settings ? JSON.parse(settings) : {};
    }

    static saveSettings(settings) {
        localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
    }

  static updateSettings(updates) {
    const currentSettings = this.getSettings();
    const newSettings = { ...currentSettings, ...updates };
    const result = this.saveSettings(newSettings);
    if (!result) {
      throw new Error('Failed to save settings to storage. Please check browser storage capacity.');
    }
    return newSettings;
  }

  /**
   * Get storage usage information
   * @returns {Object} Storage usage statistics
   */
  static getStorageInfo() {
    try {
      let used = 0;
      const keys = Object.keys(localStorage);

      keys.forEach(key => {
        const value = localStorage.getItem(key) || '';
        used += key.length + value.length;
      });

      // Convert to KB for better readability
      const usedKB = Math.round((used * 2) / 1024); // UTF-16 uses 2 bytes per character
      const estimatedLimit = 5000; // 5MB typical limit in KB

      return {
        usedKB,
        estimatedLimit,
        percentageUsed: Math.round((usedKB / estimatedLimit) * 100),
        isNearLimit: usedKB > (estimatedLimit * 0.8), // 80% threshold
        canStoreMore: usedKB < estimatedLimit,
        suggestions: usedKB > (estimatedLimit * 0.8) ? [
          'Clear browser cache and temporary data',
          'Remove old or unused local data',
          'Use smaller settings configurations',
          'Consider using server-side storage'
        ] : []
      };
    } catch (error) {
      return {
        usedKB: 0,
        estimatedLimit: 5000,
        percentageUsed: 0,
        error: 'Unable to calculate storage usage',
        isNearLimit: false,
        canStoreMore: true,
        suggestions: []
      };
    }
  }

  /**
   * Clear excess storage space
   * @returns {Object} Cleanup results
   */
  static cleanupStorage() {
    const results = {
      success: false,
      keysRemoved: 0,
      spaceFreed: 0,
      errors: []
    };

    try {
      const info = this.getStorageInfo();
      if (!info.isNearLimit) {
        results.success = true;
        results.message = 'Storage cleanup not needed - usage is within limits';
        return results;
      }

      const initialUsed = info.usedKB;
      const keys = Object.keys(localStorage);

      // Remove temporary and cache keys first
      const patternsToRemove = [
        /^temp-/,
        /^cache-/,
        /^old-/,
        /^backup-/
      ];

      let removedCount = 0;
      let errors = [];

      keys.forEach(key => {
        const shouldRemove = patternsToRemove.some(pattern => pattern.test(key));
        if (shouldRemove) {
          try {
            localStorage.removeItem(key);
            removedCount++;
          } catch (error) {
            errors.push(`Failed to remove ${key}: ${error.message}`);
          }
        }
      });

      // Check if we need to remove actual settings (last resort)
      if (removedCount === 0) {
        const settingsKeys = [
          'langchain-settings',
          'ocrSettings',
          'activeEntitySettings'
        ];

        settingsKeys.forEach(key => {
          if (localStorage.getItem(key)) {
            try {
              localStorage.removeItem(key);
              removedCount++;
            } catch (error) {
              errors.push(`Failed to remove ${key}: ${error.message}`);
            }
          }
        });
      }

      const finalInfo = this.getStorageInfo();
      results.success = true;
      results.keysRemoved = removedCount;
      results.spaceFreed = initialUsed - finalInfo.usedKB;
      results.errors = errors;
      results.message = `Cleaned up ${removedCount} items, freed ~${results.spaceFreed} KB`;

      return results;
    } catch (error) {
      results.errors.push(`Cleanup failed: ${error.message}`);
      return results;
    }
  }

    static configureVectorStore(type = VectorStoreAdapter.STORES.SUPABASE, config = {}) {
        const updates = {
            vectorStoreType: type,
            ...config
        };

        if (type === VectorStoreAdapter.STORES.SUPABASE) {
            // Set default Supabase configuration if not provided
            if (!config.supabaseUrl) {
                // Use environment-aware URL or localhost for development
                updates.supabaseUrl = typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
                    ? window.location.origin 
                    : 'http://localhost:3060';
            }
            if (!config.vectorStoreEndpoint) {
                // Use environment-aware endpoint
                updates.vectorStoreEndpoint = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
                    ? `${window.location.origin}/api/vector/upsert`
                    : 'http://localhost:3060/api/vector/upsert';
            }
        }

        return this.updateSettings(updates);
    }

    static setSupabaseConfig(url, key) {
        return this.configureVectorStore(VectorStoreAdapter.STORES.SUPABASE, {
            supabaseUrl: url,
            supabaseKey: key
        });
    }

    static setPineconeConfig(apiKey, index) {
        return this.configureVectorStore(VectorStoreAdapter.STORES.PINECONE, {
            pineconeApiKey: apiKey,
            pineconeIndex: index
        });
    }
}
