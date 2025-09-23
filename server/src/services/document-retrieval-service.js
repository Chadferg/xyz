import fs from 'fs/promises';
import path from 'path';
import axios from 'axios';
import crypto from 'crypto';
import { getSupabase } from '../utils/supabase-server-client.js';

class DocumentRetrievalService {
  constructor() {
    this.activeDownloads = new Map();
    this.downloadQueue = [];
    this.isProcessingQueue = false;
  }

  /**
   * Initialize the document retrieval service
   */
  async initialize() {
    console.log('[DocumentRetrieval] Initializing document retrieval service...');

    // Start processing existing queue
    setTimeout(() => {
      this.processDownloadQueue();
    }, 1000);

    // Schedule regular queue processing
    setInterval(() => {
      this.processDownloadQueue();
    }, 30000); // Every 30 seconds

    console.log('[DocumentRetrieval] Document retrieval service initialized');
  }

  /**
   * Queue documents for download from a tender
   * @param {string} tenderId - The tender ID
   * @param {Array} documents - Array of document objects with URL and type
   * @param {Object} options - Additional options
   */
  async queueDocumentsForDownload(tenderId, documents, options = {}) {
    try {
      const supabase = getSupabase();

      console.log(`[DocumentRetrieval] Queueing ${documents.length} documents for tender ${tenderId}`);

      // Prepare download queue entries
      const queueEntries = documents.map((doc, index) => ({
        tender_id: tenderId,
        document_url: doc.url,
        document_type: doc.type || 'main',
        source_name: doc.source || options.source || 'unknown',
        priority: options.priority || 1,
        status: 'queued',
        queue_order: index,
        download_options: {
          user_agent: options.userAgent || 'ConstructAI-TenderBot/1.0',
          timeout: options.timeout || 30000,
          headers: options.headers || {},
          ...doc.options
        },
        expected_file_size: doc.expectedSize || null,
        retry_count: 0,
        scheduled_at: new Date(Date.now() + (index * 1000)).toISOString() // Stagger downloads
      }));

      // Insert into download queue
      const { data, error } = await supabase
        .from('document_download_queue')
        .insert(queueEntries)
        .select();

      if (error) throw error;

      console.log(`[DocumentRetrieval] Successfully queued ${data.length} documents`);

      // Trigger immediate queue processing
      setTimeout(() => {
        this.processDownloadQueue();
      }, 1000);

      return {
        success: true,
        queued: data.length,
        tender_id: tenderId
      };

    } catch (error) {
      console.error('[DocumentRetrieval] Error queuing documents:', error);
      throw error;
    }
  }

  /**
   * Process the download queue
   */
  async processDownloadQueue() {
    if (this.isProcessingQueue) return;

    try {
      this.isProcessingQueue = true;
      const supabase = getSupabase();

      // Get pending downloads, ordered by priority and creation time
      const { data: pendingDownloads, error } = await supabase
        .from('document_download_queue')
        .select('*')
        .in('status', ['queued', 'retry'])
        .order('priority', { ascending: true })
        .order('scheduled_at', { ascending: true })
        .limit(5); // Process in batches

      if (error) throw error;

      if (!pendingDownloads || pendingDownloads.length === 0) {
        this.isProcessingQueue = false;
        return;
      }

      console.log(`[DocumentRetrieval] Processing ${pendingDownloads.length} queued downloads`);

      // Process downloads concurrently but limit concurrency
      const downloadPromises = pendingDownloads.map(download =>
        this.processDownloadJob(download)
      );

      await Promise.allSettled(downloadPromises);

    } catch (error) {
      console.error('[DocumentRetrieval] Error processing download queue:', error);
    } finally {
      this.isProcessingQueue = false;
    }
  }

  /**
   * Process a single download job
   * @param {Object} downloadJob - The download job from the queue
   */
  async processDownloadJob(downloadJob) {
    const downloadId = downloadJob.id;
    const startTime = Date.now();

    try {
      // Mark as processing
      await this.updateDownloadStatus(downloadId, 'processing');

      console.log(`[DocumentRetrieval] Starting download for job ${downloadId}: ${downloadJob.document_url}`);

      // Check if document already exists
      const existingDoc = await this.findExistingDocument(downloadJob.document_url, downloadJob.tender_id);
      if (existingDoc) {
        console.log(`[DocumentRetrieval] Document already exists, skipping: ${downloadJob.document_url}`);
        await this.updateDownloadStatus(downloadId, 'completed', 'Document already exists');
        return;
      }

      // Perform the download
      const downloadResult = await this.downloadDocument(downloadJob);

      // Create document record
      const documentRecord = await this.createDocumentRecord(downloadJob, downloadResult);

      // Log processing history
      await this.logProcessingHistory({
        tender_id: downloadJob.tender_id,
        document_id: documentRecord.id,
        document_url: downloadJob.document_url,
        operation_type: 'download',
        status: 'success',
        processing_time_ms: Date.now() - startTime,
        file_size_processed: downloadResult.fileSize,
        metadata_collected: {
          mime_type: downloadResult.mimeType,
          source: downloadJob.source_name,
          download_date: new Date().toISOString()
        }
      });

      // Mark as completed
      await this.updateDownloadStatus(downloadId, 'completed', 'Download successful');

      console.log(`[DocumentRetrieval] Successfully downloaded document for job ${downloadId}`);

    } catch (error) {
      console.error(`[DocumentRetrieval] Error processing download job ${downloadId}:`, error);

      // Handle retry logic
      const shouldRetry = await this.handleDownloadError(downloadJob, error);
      if (!shouldRetry) {
        await this.updateDownloadStatus(downloadId, 'failed', error.message);
      }
    }
  }

  /**
   * Download a document from URL
   * @param {Object} downloadJob - The download job
   * @returns {Object} Download result with file buffer, size, and metadata
   */
  async downloadDocument(downloadJob) {
    const axiosConfig = {
      method: 'GET',
      url: downloadJob.document_url,
      timeout: downloadJob.download_options?.timeout || 30000,
      maxContentLength: 100 * 1024 * 1024, // 100MB max
      responseType: 'arraybuffer',
      headers: {
        'User-Agent': downloadJob.download_options?.user_agent || 'ConstructAI-TenderBot/1.0',
        ...downloadJob.download_options?.headers
      }
    };

    // Add any authentication headers
    if (downloadJob.download_options?.headers?.Authorization) {
      axiosConfig.headers.Authorization = downloadJob.download_options.headers.Authorization;
    }

    try {
      const response = await axios(axiosConfig);

      const buffer = Buffer.from(response.data);
      const checksum = crypto.createHash('md5').update(buffer).digest('hex');

      // Determine mime type
      const mimeType = response.headers['content-type'] ||
                      this.guessMimeType(downloadJob.document_url, buffer);

      // Extract filename from Content-Disposition header or URL
      const filename = this.extractFilename(
        response.headers['content-disposition'],
        downloadJob.document_url
      );

      return {
        buffer,
        fileSize: buffer.length,
        mimeType,
        checksum,
        filename,
        headers: response.headers
      };

    } catch (error) {
      if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        throw new Error(`Network error: ${error.code}`);
      } else if (error.response?.status === 404) {
        throw new Error('Document not found (404)');
      } else if (error.response?.status === 403) {
        throw new Error('Access denied (403)');
      } else if (error.response?.status === 429) {
        throw new Error('Rate limit exceeded (429)');
      } else {
        throw new Error(`Download failed: ${error.message}`);
      }
    }
  }

  /**
   * Upload document to storage and create database record
   * @param {Object} downloadJob - The download job
   * @param {Object} downloadResult - The download result
   */
  async createDocumentRecord(downloadJob, downloadResult) {
    try {
      const supabase = getSupabase();

      // Generate file path
      const filePath = await this.generateFilePath(
        downloadJob.tender_id,
        downloadJob.document_type,
        downloadResult.filename
      );

      // Get storage configuration
      const storageConfig = await this.getStorageConfig();
      const bucketName = storageConfig.bucket_name;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(filePath, downloadResult.buffer, {
          contentType: downloadResult.mimeType,
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(bucketName)
        .getPublicUrl(filePath);

      // Create document record
      const documentRecord = {
        tender_id: downloadJob.tender_id,
        document_type: downloadJob.document_type,
        document_name: this.generateDocumentName(downloadJob, downloadResult.filename),
        document_category: this.mapDocumentTypeToCategory(downloadJob.document_type),
        file_path: uploadData.path,
        file_url: publicUrl,
        file_size: downloadResult.fileSize,
        mime_type: downloadResult.mimeType,
        original_url: downloadJob.document_url,
        original_filename: downloadResult.filename,
        download_status: 'completed',
        checksum_hash: downloadResult.checksum,
        processing_status: 'completed',
        metadata: {
          source: downloadJob.source_name,
          downloaded_at: new Date().toISOString(),
          headers: downloadResult.headers,
          user_agent: downloadJob.download_options?.user_agent
        },
        created_by: downloadJob.created_by // Will be set by API
      };

      const { data, error } = await supabase
        .from('tender_documents')
        .insert(documentRecord)
        .select()
        .single();

      if (error) throw error;

      return data;

    } catch (error) {
      console.error('[DocumentRetrieval] Error creating document record:', error);
      throw error;
    }
  }

  /**
   * Update download job status
   * @param {string} downloadId - The download job ID
   * @param {string} status - New status
   * @param {string} errorMessage - Optional error message
   */
  async updateDownloadStatus(downloadId, status, errorMessage = null) {
    try {
      const supabase = getSupabase();

      const updateData = {
        status,
        updated_at: new Date().toISOString()
      };

      if (status === 'processing') {
        updateData.started_at = new Date().toISOString();
      } else if (['completed', 'failed'].includes(status)) {
        updateData.completed_at = new Date().toISOString();
      }

      if (errorMessage) {
        if (status === 'failed') {
          updateData.error_message = errorMessage;
        } else if (status === 'retry') {
          updateData.error_details = {
            ...updateData.error_details,
            last_error: errorMessage
          };
        }
      }

      const { error } = await supabase
        .from('document_download_queue')
        .update(updateData)
        .eq('id', downloadId);

      if (error) throw error;

    } catch (error) {
      console.error(`[DocumentRetrieval] Error updating download status for ${downloadId}:`, error);
    }
  }

  /**
   * Handle download errors and decide if retry is needed
   * @param {Object} downloadJob - The failed download job
   * @param {Error} error - The error that occurred
   * @returns {boolean} Whether to retry
   */
  async handleDownloadError(downloadJob, error) {
    const maxRetries = downloadJob.max_retries || 3;
    const currentRetries = (downloadJob.retry_count || 0) + 1;

    if (currentRetries >= maxRetries) {
      // No more retries
      return false;
    }

    // Calculate backoff delay (exponential backoff)
    const delayMinutes = Math.pow(2, currentRetries) * 5; // 5, 10, 20, 40 minutes

    const retryTime = new Date(Date.now() + (delayMinutes * 60 * 1000));

    try {
      const supabase = getSupabase();

      await supabase
        .from('document_download_queue')
        .update({
          status: 'retry',
          retry_count: currentRetries,
          error_message: error.message,
          scheduled_at: retryTime.toISOString()
        })
        .eq('id', downloadJob.id);

      console.log(`[DocumentRetrieval] Scheduled retry ${currentRetries}/${maxRetries} for job ${downloadJob.id} at ${retryTime.toISOString()}`);
      return true;

    } catch (updateError) {
      console.error('[DocumentRetrieval] Error scheduling retry:', updateError);
      return false;
    }
  }

  /**
   * Log processing history
   * @param {Object} historyData - The processing history data
   */
  async logProcessingHistory(historyData) {
    try {
      const supabase = getSupabase();

      await supabase
        .from('document_processing_history')
        .insert(historyData);

    } catch (error) {
      console.error('[DocumentRetrieval] Error logging processing history:', error);
    }
  }

  /**
   * Check if document already exists
   * @param {string} documentUrl - The document URL
   * @param {string} tenderId - The tender ID
   * @returns {Object|null} Existing document or null
   */
  async findExistingDocument(documentUrl, tenderId) {
    try {
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('tender_documents')
        .select('*')
        .eq('original_url', documentUrl)
        .eq('tender_id', tenderId)
        .eq('download_status', 'completed')
        .single();

      return error ? null : data;

    } catch (error) {
      return null;
    }
  }

  /**
   * Get storage configuration
   * @returns {Object} Storage configuration
   */
  async getStorageConfig() {
    try {
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('document_storage_config')
        .select('*')
        .eq('is_active', true)
        .single();

      if (error || !data) {
        // Return default configuration
        return {
          storage_provider: 'supabase_storage',
          bucket_name: 'tender-documents',
          folder_structure: 'by-tender'
        };
      }

      return data;

    } catch (error) {
      console.error('[DocumentRetrieval] Error getting storage config:', error);
      // Return default
      return {
        storage_provider: 'supabase_storage',
        bucket_name: 'tender-documents',
        folder_structure: 'by-tender'
      };
    }
  }

  // Utility functions

  /**
   * Generate file path based on tender ID and document type
   * @param {string} tenderId - The tender ID
   * @param {string} documentType - The document type
   * @param {string} filename - Original filename
   * @returns {string} Generated file path
   */
  async generateFilePath(tenderId, documentType, filename) {
    const storageConfig = await this.getStorageConfig();
    const timestamp = Date.now();
    const randomId = crypto.randomBytes(4).toString('hex');

    const sanitizedFilename = this.sanitizeFilename(filename);
    const extension = path.extname(sanitizedFilename) || this.guessExtension(documentType);

    const baseName = path.basename(sanitizedFilename, extension);
    const finalFilename = `${baseName}_${timestamp}_${randomId}${extension}`;

    // Folder structure based on configuration
    switch (storageConfig.folder_structure) {
      case 'by-tender':
        return `${tenderId}/${documentType}/${finalFilename}`;
      case 'by-type':
        return `${documentType}/${tenderId}/${finalFilename}`;
      case 'by-date': {
        const date = new Date().toISOString().split('T')[0];
        return `${date}/${tenderId}/${documentType}/${finalFilename}`;
      }
      default:
        return `${tenderId}_${documentType}_${finalFilename}`;
    }
  }

  /**
   * Generate document name for display
   * @param {Object} downloadJob - The download job
   * @param {string} filename - Original filename
   * @returns {string} Display name
   */
  generateDocumentName(downloadJob, filename) {
    const timestamp = new Date().toISOString().split('T')[0];
    const sanitizedFilename = this.sanitizeFilename(filename);

    // If filename is generic (like document.pdf), add context
    if (['document.pdf', 'download.pdf', 'file.pdf'].includes(sanitizedFilename.toLowerCase())) {
      return `${downloadJob.document_type}_${downloadJob.source_name}_${timestamp}.pdf`;
    }

    return sanitizedFilename;
  }

  /**
   * Map document type to category
   * @param {string} documentType - The document type
   * @returns {string} Category name
   */
  mapDocumentTypeToCategory(documentType) {
    const typeMap = {
      'main': 'Main Tender Document',
      'addendum': 'Addendum',
      'clarification': 'Clarification',
      'specification': 'Technical Specification',
      'contract': 'Contract Document',
      'technical': 'Technical Document',
      'financial': 'Financial Document',
      'evaluation': 'Evaluation Criteria',
      'award': 'Award Notice'
    };

    return typeMap[documentType] || 'General Document';
  }

  /**
   * Guess MIME type from URL and buffer
   * @param {string} url - The document URL
   * @param {Buffer} buffer - File buffer
   * @returns {string} MIME type
   */
  guessMimeType(url, buffer) {
    const extension = path.extname(url).toLowerCase();

    const mimeMap = {
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.xls': 'application/vnd.ms-excel',
      '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      '.zip': 'application/zip',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.tiff': 'image/tiff'
    };

    return mimeMap[extension] || 'application/octet-stream';
  }

  /**
   * Extract filename from Content-Disposition header or URL
   * @param {string} contentDisposition - Content-Disposition header
   * @param {string} url - The document URL
   * @returns {string} Filename
   */
  extractFilename(contentDisposition, url) {
    // Try Content-Disposition header first
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
      if (filenameMatch && filenameMatch[1]) {
        let filename = filenameMatch[1].replace(/['"]/g, '');
        // Decode URL encoding if present
        try {
          filename = decodeURIComponent(filename);
        } catch (e) {
          // Ignore decode errors
        }
        return filename;
      }
    }

    // Fallback to URL path
    const urlPath = new URL(url).pathname;
    const basename = path.basename(urlPath);

    if (basename && basename !== '/' && !basename.includes('?')) {
      return basename;
    }

    // Generic fallback
    return `document_${Date.now()}.pdf`;
  }

  /**
   * Sanitize filename for safe storage
   * @param {string} filename - Original filename
   * @returns {string} Sanitized filename
   */
  sanitizeFilename(filename) {
    if (!filename) return `document_${Date.now()}.pdf`;

    return filename
      .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace special chars with underscore
      .replace(/_+/g, '_') // Replace multiple underscores with single
      .replace(/^_+|_+$/g, ''); // Remove leading/trailing underscores
  }

  /**
   * Guess file extension from document type
   * @param {string} documentType - The document type
   * @returns {string} File extension
   */
  guessExtension(documentType) {
    const extensionMap = {
      'main': '.pdf',
      'addendum': '.pdf',
      'clarification': '.pdf',
      'specification': '.pdf',
      'contract': '.pdf',
      'technical': '.pdf',
      'financial': '.xlsx',
      'evaluation': '.pdf',
      'award': '.pdf'
    };

    return extensionMap[documentType] || '.pdf';
  }

  /**
   * Get download queue statistics
   * @returns {Object} Statistics
   */
  async getQueueStatistics() {
    try {
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('document_download_queue')
        .select('status')
        .in('status', ['queued', 'processing', 'retry', 'completed', 'failed']);

      if (error) throw error;

      const stats = {
        queued: 0,
        processing: 0,
        retry: 0,
        completed: 0,
        failed: 0,
        total: data?.length || 0
      };

      data?.forEach(item => {
        stats[item.status] = (stats[item.status] || 0) + 1;
      });

      return stats;

    } catch (error) {
      console.error('[DocumentRetrieval] Error getting queue statistics:', error);
      return { error: error.message };
    }
  }
}

export default DocumentRetrievalService;
