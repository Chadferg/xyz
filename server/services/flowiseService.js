import fetch from 'node-fetch';
import FormData from 'form-data';
import { getSupabaseServerClient } from '../src/utils/supabase-server-client.js'; // Import the new server-side Supabase client

class FlowiseService {
  constructor() {
    this.baseUrl = process.env.FLOWISE_URL || 'https://flowise-l8hx.onrender.com';
    this.apiKey = process.env.FLOWISE_API_KEY;

    if (!this.baseUrl || !this.apiKey) {
      console.warn('Flowise URL or API Key not set in environment variables.');
    }

    // Cache for store mappings to avoid repeated database queries
    this.storeCache = new Map();
    this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Upload document to Flowise Document Store using the working template approach
   * @param {string} storeId - The document store ID
   * @param {Buffer} fileBuffer - The file buffer
   * @param {string} fileName - The original filename
   * @param {string} mimeType - The file MIME type
   * @param {object} options - Upload options
   * @param {object} options.metadata - Additional metadata for the document
   * @param {boolean} options.replaceExisting - Replace existing document with new chunks
   * @param {object} options.splitterConfig - Splitter configuration
   * @param {string} options.docId - Document ID (optional, will generate if not provided)
   * @returns {Promise<object>} Upload result with document ID
   */
  async uploadDocument(storeId, fileBuffer, fileName, mimeType, options = {}) {
    if (!storeId || !fileBuffer || !fileName) {
      throw new Error('Flowise storeId, fileBuffer, and fileName are required for upload.');
    }

    const url = `${this.baseUrl}/api/v1/document-store/upsert/${storeId}`;
    
    try {
      const formData = new FormData();
      
      // Add the file
      formData.append('files', fileBuffer, {
        filename: fileName,
        contentType: mimeType || 'application/octet-stream'
      });

      // Generate unique docId for each document to create separate dashboard entries
      const docId = options.docId || `doc_${Date.now()}_${Math.random().toString(16).substr(2, 8)}`;
      formData.append('docId', docId);

      // Add metadata if provided (as per official API specification)
      const metadata = options.metadata || {};
      formData.append('metadata', JSON.stringify(metadata));

      // Add replaceExisting flag (as per official API specification)
      formData.append('replaceExisting', (options.replaceExisting !== undefined ? options.replaceExisting : true).toString());

      // Create new doc store flag (as per official API specification)
      formData.append('createNewDocStore', 'false');

      // NOTE: loader, splitter, embedding, vectorStore, and recordManager configurations
      // are handled by the existing document store configuration, not passed in request body
      // as per official Flowise API documentation

      console.log(`[FlowiseService] Uploading ${fileName} to store: ${storeId}`);
      console.log(`[FlowiseService] Using docId: ${docId}`);
      console.log(`[FlowiseService] Metadata:`, metadata);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          ...formData.getHeaders()
        },
        body: formData
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Flowise upload error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      console.log(`[FlowiseService] Upload successful:`, result);
      return { ...result, docId };
    } catch (error) {
      console.error(`Error uploading document to Flowise store ${storeId}:`, error);
      throw error;
    }
  }

  /**
   * Get appropriate loader configuration based on file type
   * @param {string} fileName - The filename
   * @param {string} mimeType - The MIME type
   * @returns {object} Loader configuration
   */
  getLoaderConfig(fileName, mimeType) {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    // Map file types to Flowise loaders
    switch (extension) {
      case 'pdf':
        return {
          name: 'pdfFile',
          config: {
            splitPages: true,
            legacy: false
          }
        };
      case 'docx':
        return {
          name: 'docxFile',
          config: {}
        };
      case 'doc':
        return {
          name: 'docxFile', // Flowise uses docxFile for both .doc and .docx
          config: {}
        };
      case 'txt':
        return {
          name: 'textFile',
          config: {
            autodetectEncoding: true
          }
        };
      case 'csv':
        return {
          name: 'csvFile',
          config: {
            column: '',
            separator: ','
          }
        };
      case 'json':
        return {
          name: 'jsonFile',
          config: {
            pointers: []
          }
        };
      case 'xlsx':
      case 'xls':
        return {
          name: 'excelFile',
          config: {}
        };
      case 'pptx':
      case 'ppt':
        return {
          name: 'pptxFile',
          config: {}
        };
      default:
        // Fallback to unstructured file loader for unknown types
        return {
          name: 'unstructuredFile',
          config: {
            apiKey: '', // Add if using Unstructured API
            apiUrl: ''  // Add if using Unstructured API
          }
        };
    }
  }

  /**
   * Get template configuration from the upload templates document store
   * @param {string} pagePrefix - The page prefix (e.g., "00435" for contracts post award)
   * @returns {Promise<object>} Template configuration for the page
   */
  async getTemplateConfiguration(pagePrefix) {
    const templatesStoreId = '893b5d24-a6cc-4af2-b1fe-04fa07d265cb';
    
    try {
      // Query the templates store for configuration matching the page prefix
      const query = `template configuration for page ${pagePrefix}`;
      const result = await this.queryDocumentStore(templatesStoreId, query);
      
      if (result && result.docs && result.docs.length > 0) {
        // Extract configuration from the template document
        const templateDoc = result.docs[0];
        return this.parseTemplateConfiguration(templateDoc.pageContent, pagePrefix);
      }
      
      // Return default configuration if no template found
      return this.getDefaultConfiguration(pagePrefix);
    } catch (error) {
      console.warn(`Could not fetch template for ${pagePrefix}, using defaults:`, error);
      return this.getDefaultConfiguration(pagePrefix);
    }
  }

  /**
   * Parse template configuration from document content
   * @param {string} content - Template document content
   * @param {string} pagePrefix - Page prefix to match
   * @returns {object} Parsed configuration
   */
  parseTemplateConfiguration(content, pagePrefix) {
    try {
      // Look for JSON configuration in the content
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const config = JSON.parse(jsonMatch[0]);
        if (config[pagePrefix]) {
          return config[pagePrefix];
        }
      }
      
      // If no specific config found, return default
      return this.getDefaultConfiguration(pagePrefix);
    } catch (error) {
      console.warn(`Error parsing template configuration:`, error);
      return this.getDefaultConfiguration(pagePrefix);
    }
  }

  /**
   * Get default configuration for a page prefix
   * @param {string} pagePrefix - Page prefix
   * @returns {object} Default configuration
   */
  getDefaultConfiguration(pagePrefix) {
    const defaultConfigs = {
      '00435': { // Contracts Post Award
        chunkSize: 2000,
        chunkOverlap: 200,
        metadata: { discipline: 'contracts', type: 'post-award' }
      },
      '00425': { // Contracts Pre Award
        chunkSize: 2000,
        chunkOverlap: 200,
        metadata: { discipline: 'contracts', type: 'pre-award' }
      },
      '02400': { // Safety
        chunkSize: 1500,
        chunkOverlap: 150,
        metadata: { discipline: 'safety', priority: 'high' }
      },
      '02075': { // Inspection
        chunkSize: 1000,
        chunkOverlap: 100,
        metadata: { discipline: 'inspection', type: 'report' }
      }
    };

    return defaultConfigs[pagePrefix] || {
      chunkSize: 2000,
      chunkOverlap: 200,
      metadata: { discipline: 'general' }
    };
  }

  /**
   * Generate a unique document ID
   * @returns {string} Unique document ID
   */
  generateDocId() {
    return `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Generate a UUID v4 format that matches existing Flowise loader IDs
   * @returns {string} UUID v4 format
   */
  generateUUIDv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Get discipline-specific store configuration from Supabase
   * @param {string} pagePrefix - Page prefix (e.g., "00435")
   * @param {object} req - The Express request object
   * @returns {Promise<object>} Store configuration
   */
  async getDisciplineStoreConfig(pagePrefix, req) {
    const cacheKey = `store_config_${pagePrefix}`;
    const cached = this.storeCache.get(cacheKey);
    
    // Return cached result if still valid
    if (cached && (Date.now() - cached.timestamp) < this.cacheExpiry) {
      return cached.data;
    }

    try {
      const supabase = getSupabaseServerClient(req); // Get Supabase client for this request
      const { data: stores, error } = await supabase
        .from('document_stores')
        .select('*')
        .eq('discipline_code', pagePrefix)
        .eq('is_active', true)
        .eq('store_type', 'flowise')
        .limit(1);

      if (error) {
        throw new Error(`Database error: ${error.message}`);
      }

      if (!stores || stores.length === 0) {
        throw new Error(`No active Flowise store found for discipline ${pagePrefix}`);
      }

      const storeConfig = stores[0];
      
      // Cache the result
      this.storeCache.set(cacheKey, {
        data: storeConfig,
        timestamp: Date.now()
      });

      return storeConfig;
    } catch (error) {
      console.error(`Error fetching store config for ${pagePrefix}:`, error);
      throw error;
    }
  }

  /**
   * Get discipline-specific store ID with security validation
   * @param {string} pagePrefix - Page prefix (e.g., "00435")
   * @param {Array} userRoles - User's roles for access control
   * @param {object} req - The Express request object
   * @returns {Promise<string>} Discipline-specific store ID
   */
  async getDisciplineStoreId(pagePrefix, userRoles = [], req) {
    const storeConfig = await this.getDisciplineStoreConfig(pagePrefix, req);
    
    // Validate access if user roles are provided
    if (userRoles.length > 0 && !this.hasAccess(userRoles, storeConfig.access_roles)) {
      throw new Error(`Access denied to ${pagePrefix} documents. Required roles: ${storeConfig.access_roles.join(', ')}`);
    }
    
    console.log(`[FlowiseService] Using discipline-specific store for ${pagePrefix}: ${storeConfig.flowise_id}`);
    console.log(`[FlowiseService] Security level: ${storeConfig.security_level}`);
    console.log(`[FlowiseService] Store name: ${storeConfig.name}`);
    
    return storeConfig.flowise_id;
  }

  /**
   * Check if user has access to specific discipline documents
   * @param {Array} userRoles - User's roles
   * @param {Array} requiredRoles - Required roles for access
   * @returns {boolean} Whether user has access
   */
  hasAccess(userRoles, requiredRoles) {
    return requiredRoles.some(role => userRoles.includes(role));
  }

  /**
   * Get security level for a discipline
   * @param {string} pagePrefix - Page prefix
   * @param {object} req - The Express request object
   * @returns {Promise<string>} Security level (critical, high, medium)
   */
  async getSecurityLevel(pagePrefix, req) {
    try {
      const storeConfig = await this.getDisciplineStoreConfig(pagePrefix, req);
      return storeConfig.security_level || 'medium';
    } catch (error) {
      console.warn(`Could not get security level for ${pagePrefix}, defaulting to medium:`, error);
      return 'medium';
    }
  }

  /**
   * Get all available discipline stores from Supabase
   * @param {object} req - The Express request object
   * @returns {Promise<Array>} List of discipline stores with security info
   */
  async getDisciplineStores(req) {
    try {
      const supabase = getSupabaseServerClient(req); // Get Supabase client for this request
      const { data: stores, error } = await supabase
        .from('document_stores')
        .select('*')
        .eq('is_active', true)
        .eq('store_type', 'flowise')
        .order('discipline_code');

      if (error) {
        throw new Error(`Database error: ${error.message}`);
      }

      return stores;
    } catch (error) {
      console.error('Error fetching discipline stores:', error);
      throw error;
    }
  }

  /**
   * Upload document with page-specific template configuration and security-aware store selection
   * @param {string} pagePrefix - Page prefix (e.g., "00435")
   * @param {string} targetStoreId - Target document store ID (optional, will use discipline-specific if not provided)
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} fileName - Original filename
   * @param {string} mimeType - File MIME type
   * @param {object} additionalMetadata - Additional metadata
   * @param {Array} userRoles - User roles for access control
   * @param {object} req - The Express request object
   * @returns {Promise<object>} Upload result
   */
  async uploadWithTemplate(pagePrefix, targetStoreId, fileBuffer, fileName, mimeType, additionalMetadata = {}, userRoles = [], req) {
    try {
      // Use discipline-specific store if no target store provided
      const finalStoreId = targetStoreId || await this.getDisciplineStoreId(pagePrefix, userRoles, req);
      
      // Get template configuration for this page
      const templateConfig = await this.getTemplateConfiguration(pagePrefix);
      
      // Add security metadata
      const securityLevel = await this.getSecurityLevel(pagePrefix, req);
      
      // Prepare upload options with corrected structure
      const uploadOptions = {
        metadata: {
          ...templateConfig.metadata,
          ...additionalMetadata,
          pagePrefix,
          originalFileName: fileName,
          uploadedAt: new Date().toISOString(),
          securityLevel,
          disciplineStore: finalStoreId
        },
        replaceExisting: true,
        splitterConfig: {
          chunkSize: templateConfig.chunkSize || 2000,
          chunkOverlap: templateConfig.chunkOverlap || 200
        }
      };

      console.log(`[FlowiseService] Uploading with template for page ${pagePrefix}`);
      console.log(`[FlowiseService] Template config:`, templateConfig);
      console.log(`[FlowiseService] Security level: ${securityLevel}`);
      console.log(`[FlowiseService] Target store: ${finalStoreId}`);

      // Upload to the discipline-specific store with template configuration
      return await this.uploadDocument(finalStoreId, fileBuffer, fileName, mimeType, uploadOptions);
    } catch (error) {
      console.error(`Error uploading with template for page ${pagePrefix}:`, error);
      throw error;
    }
  }

  /**
   * Get Record Manager configuration for PostgreSQL/Supabase
   * @param {string} pagePrefix - Page prefix for grouping
   * @param {string} storeId - Document store ID
   * @returns {object} Record Manager configuration
   */
  getRecordManagerConfig(pagePrefix, storeId) {
    return {
      tableName: 'flowise_record_manager',
      namespace: `${pagePrefix}_${storeId}`,
      groupId: pagePrefix,
      connectionString: this.getPostgresConnectionString()
    };
  }

  /**
   * Get PostgreSQL connection string for Record Manager (Transaction Pooler)
   * @returns {string} PostgreSQL connection string
   */
  getPostgresConnectionString() {
    const recordManagerHost = process.env.RECORD_MANAGER_HOST || 'aws-0-eu-central-1.pooler.supabase.com';
    const recordManagerPort = process.env.RECORD_MANAGER_PORT || '6543';
    const recordManagerDatabase = process.env.RECORD_MANAGER_DATABASE || 'postgres';
    const recordManagerUser = process.env.RECORD_MANAGER_USER || 'postgres.mseizswoiwyewsidknta';
    const recordManagerPassword = process.env.RECORD_MANAGER_PASSWORD;
    
    if (!recordManagerPassword) {
      console.warn('RECORD_MANAGER_PASSWORD not configured for Record Manager');
      return null;
    }

    // Construct PostgreSQL connection string for Transaction pooler
    return `postgresql://${recordManagerUser}:${recordManagerPassword}@${recordManagerHost}:${recordManagerPort}/${recordManagerDatabase}`;
  }

  /**
   * Get all available document stores
   * @returns {Promise<Array>} List of document stores
   */
  async getDocumentStores() {
    const url = `${this.baseUrl}/api/v1/document-store/store`;
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Accept': '*/*'
        }
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Flowise API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const stores = await response.json();
      return stores;
    } catch (error) {
      console.error(`Error fetching Flowise document stores:`, error);
      throw error;
    }
  }

  async getDocumentChunks(storeId, loaderId, pageNo = 'all') {
    if (!storeId || !loaderId) {
      throw new Error('Flowise storeId and loaderId are required.');
    }

    const url = `${this.baseUrl}/api/v1/document-store/chunks/${storeId}/${loaderId}/${pageNo}`;
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Flowise API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      return data; // Contains 'chunks', 'count', 'file', 'currentPage', 'storeName', 'description'
    } catch (error) {
      console.error(`Error fetching Flowise document chunks from ${url}:`, error);
      throw error;
    }
  }

  async getOriginalDocument(storeId, loaderId) {
    if (!storeId || !loaderId) {
      throw new Error('Flowise storeId and loaderId are required to retrieve original document.');
    }

    // Assuming Flowise has an endpoint to download the original file
    const url = `${this.baseUrl}/api/v1/document-store/download/${storeId}/${loaderId}`;
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Flowise API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      // Return the response stream directly for binary data
      return response; 
    } catch (error) {
      console.error(`Error fetching original Flowise document from ${url}:`, error);
      throw error;
    }
  }

  async queryDocumentStore(storeId, query) {
    if (!storeId || !query) {
      throw new Error('Flowise storeId and query are required for retrieval.');
    }

    const url = `${this.baseUrl}/api/v1/document-store/vectorstore/query`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ storeId, query }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Flowise API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const data = await response.json();
      return data; // Contains 'timeTaken', 'docs'
    } catch (error) {
      console.error(`Error querying Flowise document store from ${url}:`, error);
      throw error;
    }
  }
}

export default new FlowiseService();
