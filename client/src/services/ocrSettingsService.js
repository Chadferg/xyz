/**
 * OCR Settings Service
 * Handles retrieval and management of OCR configuration settings
 */

class OCRSettingsService {
  constructor() {
    this.defaultSettings = {
      googleCloudVision: {
        enabled: false,
        apiKey: '',
        projectId: '',
        region: 'us-central1'
      },
      awsTextract: {
        enabled: false,
        accessKeyId: '',
        secretAccessKey: '',
        region: 'us-east-1'
      },
      tesseractJs: {
        enabled: true,
        language: 'eng',
        workerPath: '/tesseract/worker.min.js',
        corePath: '/tesseract/tesseract-core.wasm.js'
      },
      general: {
        defaultProvider: 'googleCloudVision',
        confidenceThreshold: 0.8,
        maxFileSize: 50, // MB
        enableBatchProcessing: true,
        retryAttempts: 3,
        timeoutSeconds: 120
      }
    };
  }

  /**
   * Get OCR settings from localStorage with fallback to defaults
   * @returns {Object} OCR settings object
   */
  getSettings() {
    try {
      const savedSettings = localStorage.getItem('ocrSettings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        // Merge with defaults to ensure all properties exist
        return this.mergeWithDefaults(parsed);
      }
    } catch (error) {
      console.error('Error loading OCR settings from localStorage:', error);
    }
    
    return { ...this.defaultSettings };
  }

  /**
   * Save OCR settings to localStorage
   * @param {Object} settings - OCR settings object
   * @returns {boolean|Object} Success status or error details
   */
  saveSettings(settings) {
    try {
      // Validate input
      if (!settings || typeof settings !== 'object') {
        throw new Error('Invalid settings object provided');
      }

      // Check data size (localStorage limit is typically 5-10MB)
      const serialized = JSON.stringify(settings);
      if (serialized.length > 4 * 1024 * 1024) { // 4MB limit to be safe
        throw new Error('OCR settings data too large to store in localStorage');
      }

      localStorage.setItem('ocrSettings', serialized);
      console.log('OCR settings saved successfully');
      return true;
    } catch (error) {
      const errorMessage = error.name === 'QuotaExceededError' ?
        'Browser storage quota exceeded. Please clear some browser data to free up space.' :
        error.name === 'SecurityError' ?
          'Storage access denied. Please check browser settings.' :
          `Failed to save OCR settings: ${error.message}`;

      console.error('Error saving OCR settings to localStorage:', error);
      console.error('Error details:', {
        name: error.name,
        message: error.message,
        code: error.code,
        dataSize: JSON.stringify(settings)?.length || 0
      });

      // Try cleanup if quota exceeded
      if (error.name === 'QuotaExceededError') {
        try {
          console.log('Attempting to free up storage space...');
          // Remove other settings temporarily
          const tempKeys = ['temp-ocr-1', 'old-ocr-cache'];
          tempKeys.forEach(key => localStorage.removeItem(key));

          // Try to save again
          const serialized = JSON.stringify(settings);
          localStorage.setItem('ocrSettings', serialized);
          console.log('OCR settings saved after clearing space');
          return true;
        } catch (retryError) {
          console.error('Failed to save even after clearing space:', retryError);
        }
      }

      return { success: false, error: errorMessage };
    }
  }

  /**
   * Get the currently enabled OCR provider
   * @returns {string|null} Provider name or null if none enabled
   */
  getEnabledProvider() {
    const settings = this.getSettings();
    
    // Check in order of preference
    if (settings.googleCloudVision.enabled && this.isProviderConfigured('googleCloudVision', settings)) {
      return 'googleCloudVision';
    }
    
    if (settings.awsTextract.enabled && this.isProviderConfigured('awsTextract', settings)) {
      return 'awsTextract';
    }
    
    if (settings.tesseractJs.enabled) {
      return 'tesseractJs';
    }
    
    return null;
  }

  /**
   * Check if a provider is properly configured
   * @param {string} provider - Provider name
   * @param {Object} settings - Settings object (optional, will fetch if not provided)
   * @returns {boolean} Configuration status
   */
  isProviderConfigured(provider, settings = null) {
    if (!settings) {
      settings = this.getSettings();
    }

    switch (provider) {
      case 'googleCloudVision':
        return !!(settings.googleCloudVision.apiKey && settings.googleCloudVision.projectId);
      
      case 'awsTextract':
        return !!(settings.awsTextract.accessKeyId && settings.awsTextract.secretAccessKey);
      
      case 'tesseractJs':
        return true; // Always available as client-side fallback
      
      default:
        return false;
    }
  }

  /**
   * Get OCR processing options for a specific file
   * @param {File} file - File object
   * @param {boolean} userOCREnabled - User's OCR toggle state
   * @returns {Object} Processing options
   */
  getProcessingOptions(file, userOCREnabled = true) {
    const settings = this.getSettings();
    const enabledProvider = this.getEnabledProvider();
    
    // Only enable OCR for PDFs and images
    const supportedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/tiff'];
    const isOCRSupported = supportedTypes.includes(file.type);
    
    return {
      ocrEnabled: userOCREnabled && isOCRSupported && enabledProvider !== null,
      provider: enabledProvider,
      maxFileSize: settings.general.maxFileSize * 1024 * 1024, // Convert MB to bytes
      confidenceThreshold: settings.general.confidenceThreshold,
      timeoutSeconds: settings.general.timeoutSeconds,
      retryAttempts: settings.general.retryAttempts,
      enableBatchProcessing: settings.general.enableBatchProcessing,
      providerSettings: enabledProvider ? settings[enabledProvider] : null
    };
  }

  /**
   * Test connection to an OCR provider
   * @param {string} provider - Provider name
   * @param {Object} providerSettings - Provider-specific settings
   * @returns {Promise<Object>} Test result
   */
  async testConnection(provider, providerSettings = null) {
    if (!providerSettings) {
      const settings = this.getSettings();
      providerSettings = settings[provider];
    }

    try {
      const response = await fetch('/api/ocr/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          provider,
          settings: providerSettings
        })
      });

      const result = await response.json();
      
      return {
        success: result.success,
        responseTime: result.responseTime,
        error: result.error,
        provider
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        provider
      };
    }
  }

  /**
   * Get usage statistics (placeholder for future implementation)
   * @returns {Promise<Object>} Usage statistics
   */
  async getUsageStatistics() {
    try {
      const response = await fetch('/api/ocr/usage');
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error('Error fetching OCR usage statistics:', error);
    }
    
    // Return mock data for now
    return {
      documentsProcessed: 0,
      monthlySpend: 0,
      averageAccuracy: 0.95,
      averageProcessingTime: 12000 // milliseconds
    };
  }

  /**
   * Validate file for OCR processing
   * @param {File} file - File to validate
   * @returns {Object} Validation result
   */
  validateFile(file) {
    const settings = this.getSettings();
    const maxSize = settings.general.maxFileSize * 1024 * 1024; // Convert MB to bytes
    
    const supportedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png', 
      'image/gif',
      'image/bmp',
      'image/tiff'
    ];

    if (!supportedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `File type ${file.type} is not supported for OCR processing`
      };
    }

    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File size (${Math.round(file.size / 1024 / 1024)}MB) exceeds maximum allowed size (${settings.general.maxFileSize}MB)`
      };
    }

    return {
      valid: true,
      supportedProvider: this.getEnabledProvider()
    };
  }

  /**
   * Merge user settings with defaults to ensure all properties exist
   * @param {Object} userSettings - User's saved settings
   * @returns {Object} Merged settings
   * @private
   */
  mergeWithDefaults(userSettings) {
    const merged = { ...this.defaultSettings };
    
    // Deep merge each provider section
    Object.keys(this.defaultSettings).forEach(key => {
      if (userSettings[key] && typeof userSettings[key] === 'object') {
        merged[key] = { ...this.defaultSettings[key], ...userSettings[key] };
      }
    });
    
    return merged;
  }

  /**
   * Reset settings to defaults
   * @returns {boolean} Success status
   */
  resetToDefaults() {
    try {
      localStorage.removeItem('ocrSettings');
      console.log('OCR settings reset to defaults');
      return true;
    } catch (error) {
      console.error('Error resetting OCR settings:', error);
      return false;
    }
  }

  /**
   * Export settings as JSON
   * @returns {string} JSON string of current settings
   */
  exportSettings() {
    const settings = this.getSettings();
    return JSON.stringify(settings, null, 2);
  }

  /**
   * Import settings from JSON
   * @param {string} jsonString - JSON string of settings
   * @returns {boolean} Success status
   */
  importSettings(jsonString) {
    try {
      const settings = JSON.parse(jsonString);
      const merged = this.mergeWithDefaults(settings);
      return this.saveSettings(merged);
    } catch (error) {
      console.error('Error importing OCR settings:', error);
      return false;
    }
  }
}

// Export singleton instance
const ocrSettingsService = new OCRSettingsService();
export default ocrSettingsService;
