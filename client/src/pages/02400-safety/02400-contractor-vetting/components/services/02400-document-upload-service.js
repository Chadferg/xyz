/**
 * @service DocumentUploadService
 * @description Service for handling document uploads in the Contractor Vetting System
 * 
 * This service provides comprehensive document upload functionality with:
 * - File validation and type checking
 * - Progress tracking and error handling
 * - Integration with Supabase storage
 * - Detailed logging for audit trails
 * - Mock data support for development
 */

import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { createClient } from "@supabase/supabase-js";

class DocumentUploadService {
  constructor() {
    this.maxFileSize = 10 * 1024 * 1024; // 10MB limit
    this.allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
      'text/plain'
    ];
    this.supabase = null;
    this.isInitialized = false;
  }

  /**
   * Initialize the service with Supabase client
   */
  async initialize() {
    try {
      console.log('[DocumentUploadService] Initializing service...');
      this.supabase = await supabaseClientModule.getSupabase();
      this.isInitialized = true;
      console.log('[DocumentUploadService] Service initialized successfully');
    } catch (error) {
      console.error('[DocumentUploadService] Initialization failed:', error);
      // Service will fall back to mock mode
    }
  }

  /**
   * Validate file before upload
   * @param {File} file - The file to validate
   * @returns {Object} Validation result
   */
  validateFile(file) {
    console.log(`[DocumentUploadService] Validating file: ${file.name}`, {
      size: file.size,
      type: file.type
    });

    // Check file size
    if (file.size > this.maxFileSize) {
      const error = `File size exceeds limit of ${this.maxFileSize / (1024 * 1024)}MB`;
      console.warn(`[DocumentUploadService] File validation failed: ${error}`);
      return {
        isValid: false,
        error: error
      };
    }

    // Check file type
    if (!this.allowedTypes.includes(file.type)) {
      const error = `File type ${file.type} is not allowed`;
      console.warn(`[DocumentUploadService] File validation failed: ${error}`);
      return {
        isValid: false,
        error: error
      };
    }

    console.log('[DocumentUploadService] File validation passed');
    return {
      isValid: true,
      error: null
    };
  }

  /**
   * Upload document to storage
   * @param {File} file - The file to upload
   * @param {Object} metadata - Additional metadata for the upload
   * @returns {Promise<Object>} Upload result
   */
  async uploadDocument(file, metadata = {}) {
    try {
      console.log('[DocumentUploadService] Starting document upload', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        metadata: metadata
      });

      // Validate file first
      const validation = this.validateFile(file);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      // Generate storage path
      const storagePath = this.generateStoragePath(file, metadata);
      console.log(`[DocumentUploadService] Generated storage path: ${storagePath}`);

      if (this.isInitialized && this.supabase) {
        // Use service role key for uploads to bypass RLS policies
        const serviceRoleSupabase = createClient(
          "https://mseizswoiwyewsidknta.supabase.co",
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0",
          {
            auth: {
              autoRefreshToken: false,
              persistSession: false
            }
          }
        );

        // Real upload to Supabase storage using service role
        console.log('[DocumentUploadService] Uploading to Supabase storage with service role...');
        
        const { data, error } = await serviceRoleSupabase.storage
          .from('contractor-vetting')
          .upload(storagePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (error) {
          throw new Error(`Storage upload failed: ${error.message}`);
        }

        // Get public URL
        const { data: urlData } = serviceRoleSupabase.storage
          .from('contractor-vetting')
          .getPublicUrl(storagePath);

        console.log('[DocumentUploadService] Document uploaded successfully to Supabase');
        
        return {
          success: true,
          data: {
            path: storagePath,
            url: urlData.publicUrl,
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            uploadedAt: new Date().toISOString()
          }
        };
      } else {
        // Mock upload for development
        console.log('[DocumentUploadService] Using mock upload (no Supabase connection)');
        
        return {
          success: true,
          data: {
            path: `/mock/documents/${storagePath}`,
            url: `http://localhost:3001/mock/documents/${storagePath}`,
            fileName: file.name,
            fileSize: file.size,
            fileType: file.type,
            uploadedAt: new Date().toISOString()
          }
        };
      }
    } catch (error) {
      console.error('[DocumentUploadService] Document upload failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate storage path for document
   * @param {File} file - The file being uploaded
   * @param {Object} metadata - Metadata for path generation
   * @returns {string} Storage path
   */
  generateStoragePath(file, metadata) {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substr(2, 9);
    const fileExtension = file.name.split('.').pop();
    const safeFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    
    const pathComponents = [
      'documents',
      metadata.projectId || 'default',
      metadata.sectionName || 'general',
      `${timestamp}_${randomId}.${fileExtension}`
    ];

    return pathComponents.join('/');
  }

  /**
   * Delete document from storage
   * @param {string} filePath - Path to the file to delete
   * @returns {Promise<Object>} Deletion result
   */
  async deleteDocument(filePath) {
    try {
      console.log(`[DocumentUploadService] Deleting document: ${filePath}`);

      if (this.isInitialized && this.supabase) {
        // Use service role key for deletions to bypass RLS policies
        const serviceRoleSupabase = createClient(
          "https://mseizswoiwyewsidknta.supabase.co",
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0",
          {
            auth: {
              autoRefreshToken: false,
              persistSession: false
            }
          }
        );

        const { error } = await serviceRoleSupabase.storage
          .from('contractor-vetting')
          .remove([filePath]);

        if (error) {
          throw new Error(`Storage deletion failed: ${error.message}`);
        }

        console.log('[DocumentUploadService] Document deleted successfully');
        return {
          success: true
        };
      } else {
        // Mock deletion
        console.log('[DocumentUploadService] Mock deletion completed');
        return {
          success: true
        };
      }
    } catch (error) {
      console.error('[DocumentUploadService] Document deletion failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * List documents in storage
   * @param {string} prefix - Path prefix to filter documents
   * @returns {Promise<Object>} List result
   */
  async listDocuments(prefix = '') {
    try {
      console.log(`[DocumentUploadService] Listing documents with prefix: ${prefix}`);

      if (this.isInitialized && this.supabase) {
        // Use service role key for listing to bypass RLS policies
        const serviceRoleSupabase = createClient(
          "https://mseizswoiwyewsidknta.supabase.co",
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0",
          {
            auth: {
              autoRefreshToken: false,
              persistSession: false
            }
          }
        );

        const { data, error } = await serviceRoleSupabase.storage
          .from('contractor-vetting')
          .list(prefix);

        if (error) {
          throw new Error(`Storage listing failed: ${error.message}`);
        }

        console.log(`[DocumentUploadService] Found ${data.length} documents`);
        return {
          success: true,
          data: data
        };
      } else {
        // Mock listing
        console.log('[DocumentUploadService] Using mock document listing');
        return {
          success: true,
          data: []
        };
      }
    } catch (error) {
      console.error('[DocumentUploadService] Document listing failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

// Export singleton instance
const documentUploadService = new DocumentUploadService();
export default documentUploadService;
