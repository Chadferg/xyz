/**
 * LangChain Settings Service
 * 
 * Manages LangChain configuration settings including:
 * - Loading and saving user settings
 * - Providing default configurations
 * - Integration with processing components
 */

class LangChainSettingsService {
  constructor() {
    this.settings = null;
    this.isInitialized = false;
  }

  // Default settings
  getDefaultSettings() {
    return {
      llm: {
        provider: 'openai',
        model: 'gpt-4o-mini',
        apiKey: '',
        baseUrl: 'https://api.openai.com/v1',
        temperature: 0.1,
        maxTokens: 4096,
        timeout: 30000
      },
      embeddings: {
        provider: 'openai',
        model: 'text-embedding-3-small',
        apiKey: '',
        baseUrl: 'https://api.openai.com/v1',
        dimensions: 1536,
        batchSize: 100
      },
      textSplitting: {
        chunkSize: 1000,
        chunkOverlap: 200,
        separators: ['\n\n', '\n', ' ', ''],
        keepSeparator: true,
        lengthFunction: 'len'
      },
      processing: {
        enableEmbeddings: true,
        enableSummarization: false,
        enableKeywordExtraction: true,
        enableEntityExtraction: false,
        batchProcessing: true,
        maxConcurrentJobs: 3,
        retryAttempts: 3,
        retryDelay: 1000
      },
      langsmith: {
        enabled: false,
        apiKey: '',
        projectName: 'simandou-ai-bundle',
        endpoint: 'https://api.smith.langchain.com',
        tracingEnabled: true,
        evaluationEnabled: false
      },
      vectorStore: {
        provider: 'supabase',
        connectionString: '',
        tableName: 'documents',
        metadataColumns: ['source', 'discipline', 'document_type'],
        similarityThreshold: 0.7,
        maxResults: 10
      }
    };
  }

  // Initialize the service
  async initialize() {
    try {
      await this.loadSettings();
      this.isInitialized = true;
      console.log('LangChain Settings Service initialized');
    } catch (error) {
      console.error('Error initializing LangChain Settings Service:', error);
      // Fall back to defaults
      this.settings = this.getDefaultSettings();
      this.isInitialized = true;
    }
  }

  // Load settings from storage
  async loadSettings() {
    try {
      // Try localStorage first
      const localSettings = localStorage.getItem('langchain-settings');
      if (localSettings) {
        this.settings = { ...this.getDefaultSettings(), ...JSON.parse(localSettings) };
        return;
      }

      // TODO: Load from Supabase user settings
      // const { data, error } = await supabase
      //   .from('user_langchain_settings')
      //   .select('settings')
      //   .eq('user_id', user.id)
      //   .single();
      
      // if (data && !error) {
      //   this.settings = { ...this.getDefaultSettings(), ...data.settings };
      //   return;
      // }

      // Fall back to defaults
      this.settings = this.getDefaultSettings();
    } catch (error) {
      console.error('Error loading LangChain settings:', error);
      this.settings = this.getDefaultSettings();
    }
  }

  // Save settings to storage
  async saveSettings(newSettings) {
    try {
      this.settings = { ...this.settings, ...newSettings };

      // Save to localStorage
      localStorage.setItem('langchain-settings', JSON.stringify(this.settings));

      // TODO: Save to Supabase
      // await supabase.from('user_langchain_settings').upsert({
      //   user_id: user.id,
      //   settings: this.settings,
      //   updated_at: new Date().toISOString()
      // });

      console.log('LangChain settings saved successfully');
      return { success: true };
    } catch (error) {
      const errorMessage = error.name === 'QuotaExceededError' ?
        'Storage quota exceeded. Please clear some browser data or use a smaller settings configuration.' :
        `Failed to save settings: ${error.message}`;

      console.error('Error saving LangChain settings:', error);
      console.error('Error details:', {
        name: error.name,
        message: error.message,
        code: error.code
      });

      // Try to clear some space if quota exceeded
      if (error.name === 'QuotaExceededError') {
        try {
          // Remove old cache items first
          const keysToRemove = ['old-cache-1', 'old-cache-2', 'temp-data'];
          keysToRemove.forEach(key => localStorage.removeItem(key));
          // Try again
          localStorage.setItem('langchain-settings', JSON.stringify(this.settings));
          console.log('Settings saved after clearing space');
          return { success: true };
        } catch (retryError) {
          console.error('Failed to save even after clearing space:', retryError);
        }
      }

      return { success: false, error: errorMessage };
    }
  }

  // Get current settings
  getSettings() {
    if (!this.isInitialized) {
      console.warn('LangChain Settings Service not initialized, returning defaults');
      return this.getDefaultSettings();
    }
    return this.settings || this.getDefaultSettings();
  }

  // Get settings for a specific category
  getCategorySettings(category) {
    const settings = this.getSettings();
    return settings[category] || {};
  }

  // Get LLM configuration for processing
  getLLMConfig() {
    const llmSettings = this.getCategorySettings('llm');
    return {
      provider: llmSettings.provider,
      model: llmSettings.model,
      apiKey: llmSettings.apiKey,
      baseUrl: llmSettings.baseUrl,
      temperature: llmSettings.temperature,
      maxTokens: llmSettings.maxTokens,
      timeout: llmSettings.timeout
    };
  }

  // Get embedding configuration for processing
  getEmbeddingConfig() {
    const embeddingSettings = this.getCategorySettings('embeddings');
    return {
      provider: embeddingSettings.provider,
      model: embeddingSettings.model,
      apiKey: embeddingSettings.apiKey,
      baseUrl: embeddingSettings.baseUrl,
      dimensions: embeddingSettings.dimensions,
      batchSize: embeddingSettings.batchSize
    };
  }

  // Get text splitting configuration
  getTextSplittingConfig() {
    const textSplittingSettings = this.getCategorySettings('textSplitting');
    return {
      chunkSize: textSplittingSettings.chunkSize,
      chunkOverlap: textSplittingSettings.chunkOverlap,
      separators: textSplittingSettings.separators,
      keepSeparator: textSplittingSettings.keepSeparator,
      lengthFunction: textSplittingSettings.lengthFunction
    };
  }

  // Get processing defaults
  getProcessingDefaults() {
    const processingSettings = this.getCategorySettings('processing');
    return {
      enableEmbeddings: processingSettings.enableEmbeddings,
      enableSummarization: processingSettings.enableSummarization,
      enableKeywordExtraction: processingSettings.enableKeywordExtraction,
      enableEntityExtraction: processingSettings.enableEntityExtraction,
      batchProcessing: processingSettings.batchProcessing,
      maxConcurrentJobs: processingSettings.maxConcurrentJobs,
      retryAttempts: processingSettings.retryAttempts,
      retryDelay: processingSettings.retryDelay
    };
  }

  // Get LangSmith configuration
  getLangSmithConfig() {
    const langsmithSettings = this.getCategorySettings('langsmith');
    return {
      enabled: langsmithSettings.enabled,
      apiKey: langsmithSettings.apiKey,
      projectName: langsmithSettings.projectName,
      endpoint: langsmithSettings.endpoint,
      tracingEnabled: langsmithSettings.tracingEnabled,
      evaluationEnabled: langsmithSettings.evaluationEnabled
    };
  }

  // Get vector store configuration
  getVectorStoreConfig() {
    const vectorStoreSettings = this.getCategorySettings('vectorStore');
    return {
      provider: vectorStoreSettings.provider,
      connectionString: vectorStoreSettings.connectionString,
      tableName: vectorStoreSettings.tableName,
      metadataColumns: vectorStoreSettings.metadataColumns,
      similarityThreshold: vectorStoreSettings.similarityThreshold,
      maxResults: vectorStoreSettings.maxResults
    };
  }

  // Generate LangChain metadata for file processing
  generateLangChainMetadata(fileType, customOptions = {}) {
    const llmConfig = this.getLLMConfig();
    const embeddingConfig = this.getEmbeddingConfig();
    const textSplittingConfig = this.getTextSplittingConfig();
    const processingDefaults = this.getProcessingDefaults();
    const langsmithConfig = this.getLangSmithConfig();

    // Determine the appropriate LangChain loader
    const loaderType = this.getLangChainLoaderType(fileType);

    // Merge processing defaults with custom options
    const processingOptions = {
      ...processingDefaults,
      ...customOptions
    };

    return {
      langchain: {
        loader_type: loaderType,
        chunking_strategy: 'recursive_character_text_splitter',
        embedding_model: embeddingConfig.model,
        embedding_provider: embeddingConfig.provider,
        chunk_size: textSplittingConfig.chunkSize,
        chunk_overlap: textSplittingConfig.chunkOverlap,
        separators: textSplittingConfig.separators,
        llm_model: llmConfig.model,
        llm_provider: llmConfig.provider,
        temperature: llmConfig.temperature,
        max_tokens: llmConfig.maxTokens
      },
      processing_options: processingOptions,
      langsmith: langsmithConfig.enabled ? {
        project_name: langsmithConfig.projectName,
        tracing_enabled: langsmithConfig.tracingEnabled,
        evaluation_enabled: langsmithConfig.evaluationEnabled
      } : null
    };
  }

  // Get the appropriate LangChain loader type for a file
  getLangChainLoaderType(mimeType) {
    const loaderMap = {
      'application/pdf': 'PyPDFLoader',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Docx2txtLoader',
      'text/csv': 'CSVLoader',
      'text/plain': 'TextLoader',
      'application/json': 'JSONLoader',
      'text/html': 'UnstructuredHTMLLoader',
      'application/msword': 'Docx2txtLoader',
      'application/vnd.ms-excel': 'CSVLoader',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'CSVLoader'
    };
    
    return loaderMap[mimeType] || 'UnstructuredFileLoader';
  }

  // Test connection to a provider
  async testConnection(type, settings) {
    try {
      const response = await fetch('/api/langchain/test-connection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ type, settings })
      });

      const result = await response.json();
      return result;
    } catch (error) {
      return {
        success: false,
        message: `Connection test failed: ${error.message}`
      };
    }
  }

  // Update a specific setting category
  async updateCategorySettings(category, newSettings) {
    const currentSettings = this.getSettings();
    const updatedSettings = {
      ...currentSettings,
      [category]: {
        ...currentSettings[category],
        ...newSettings
      }
    };

    return await this.saveSettings(updatedSettings);
  }

  // Reset settings to defaults
  async resetToDefaults() {
    const defaultSettings = this.getDefaultSettings();
    return await this.saveSettings(defaultSettings);
  }

  // Check if settings are properly configured
  isConfigured() {
    const settings = this.getSettings();
    const llmConfig = settings.llm;
    const embeddingConfig = settings.embeddings;

    // Check if at least one provider is configured with API key (if required)
    const llmConfigured = llmConfig.provider === 'local' || llmConfig.apiKey;
    const embeddingConfigured = embeddingConfig.provider === 'local' || embeddingConfig.apiKey;

    return llmConfigured && embeddingConfigured;
  }

  // Get configuration status for UI display
  getConfigurationStatus() {
    const settings = this.getSettings();
    const status = {
      llm: {
        configured: settings.llm.provider === 'local' || !!settings.llm.apiKey,
        provider: settings.llm.provider,
        model: settings.llm.model
      },
      embeddings: {
        configured: settings.embeddings.provider === 'local' || !!settings.embeddings.apiKey,
        provider: settings.embeddings.provider,
        model: settings.embeddings.model
      },
      langsmith: {
        configured: !settings.langsmith.enabled || !!settings.langsmith.apiKey,
        enabled: settings.langsmith.enabled
      }
    };

    status.overall = status.llm.configured && status.embeddings.configured && status.langsmith.configured;

    return status;
  }
}

// Create and export a singleton instance
const langchainSettingsService = new LangChainSettingsService();

export default langchainSettingsService;
