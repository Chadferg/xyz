import express from 'express';
import puppeteer from 'puppeteer';
import { getSupabase } from '../utils/supabase-server-client.js';

class BrowserBasedDocumentRetriever {
  constructor() {
    this.browser = null;
    this.page = null;
    this.isAuthenticated = false;
  }

  async initialize() {
    if (this.browser) return;

    try {
      console.log('[BrowserRetriever] Launching browser...');
      this.browser = await puppeteer.launch({
        headless: 'new', // Use new headless mode
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ]
      });

      this.page = await this.browser.newPage();

      // Set user agent to avoid detection
      await this.page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36');

      // Set viewport
      await this.page.setViewport({ width: 1366, height: 768 });

      console.log('[BrowserRetriever] Browser initialized successfully');
    } catch (error) {
      console.error('[BrowserRetriever] Browser initialization failed:', error);
      throw error;
    }
  }

  async downloadDocumentWithBrowser(documentUrl) {
    if (!this.browser || !this.page) {
      throw new Error('Browser not initialized');
    }

    try {
      console.log(`[BrowserRetriever] Downloading document via browser: ${documentUrl}`);

      // Navigate to the document URL
      const response = await this.page.goto(documentUrl, {
        waitUntil: 'networkidle2',
        timeout: 30000
      });

      console.log(`[BrowserRetriever] Page loaded with status: ${response.status()}`);

      // Check if we got redirected to login or error page
      const currentUrl = this.page.url();
      if (currentUrl.includes('login') || currentUrl.includes('auth') || response.status() >= 400) {
        console.log(`[BrowserRetriever] Auth required or error page: ${currentUrl}`);

        // Try to wait for any potential redirects or auto-login
        await this.page.waitForTimeout(2000);

        // Check again after waiting
        const newUrl = this.page.url();
        if (newUrl.includes('login') || this.page.url().includes('auth')) {
          throw new Error('Authentication required - cannot access document automatically');
        }
      }

      // Try multiple methods to capture the document content
      let documentBuffer = null;
      let mimeType = 'application/pdf';
      let fileName = `document_${Date.now()}.pdf`;

      // Method 1: Check for direct download response
      if (response.headers()['content-type']?.includes('application/pdf') ||
          response.headers()['content-type']?.includes('application/octet-stream')) {

        console.log(`[BrowserRetriever] Direct download detected: ${response.headers()['content-type']}`);

        // For direct downloads, the page content might not be the file
        // We need to intercept the response
        const client = await this.page.target().createCDPSession();
        const { data } = await client.send('Network.getResponseBody', { requestId: response.request()._requestId });

        documentBuffer = Buffer.from(data, 'base64');
        mimeType = response.headers()['content-type'] || 'application/pdf';
        fileName = response.headers()['content-disposition']?.match(/filename="([^"]+)"/)?.[1] || fileName;
      }

      // Method 2: If no direct download, try to capture page as PDF
      if (!documentBuffer) {
        console.log('[BrowserRetriever] Attempting to generate PDF from page content');

        documentBuffer = await this.page.pdf({
          format: 'A4',
          printBackground: true,
          margin: {
            top: '20px',
            right: '20px',
            bottom: '20px',
            left: '20px'
          }
        });

        fileName = `web_document_${Date.now()}.pdf`;
        mimeType = 'application/pdf';
      }

      console.log(`[BrowserRetriever] Successfully downloaded document: ${fileName} (${documentBuffer.length} bytes)`);

      return {
        buffer: documentBuffer,
        mimeType,
        fileName,
        size: documentBuffer.length
      };

    } catch (error) {
      console.error(`[BrowserRetriever] Browser download failed for ${documentUrl}:`, error.message);
      throw error;
    }
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
      console.log('[BrowserRetriever] Browser cleaned up');
    }
  }
}

class SafeDocumentRetrievalService {
  constructor() {
    this.isInitialized = false;
    this.processingInterval = null;
    this.browserRetriever = new BrowserBasedDocumentRetriever();
  }

  async safeInitialize() {
    if (this.isInitialized) return;

    try {
      // Safe initialization that won't block module loading
      this.startBackgroundProcessing();
      this.isInitialized = true;
      console.log('[SafeDocumentRetrievalService] Initialized safely');
    } catch (error) {
      console.warn('[SafeDocumentRetrievalService] Init failed but continuing:', error.message);
    }
  }

  startBackgroundProcessing() {
    if (this.processingInterval) return;

    // Process queue every 30 seconds in background
    this.processingInterval = setInterval(async () => {
      await this.processDownloadQueue();
    }, 30000);

    console.log('[SafeDocumentRetrievalService] Background processing started');
  }

  async processDownloadQueue() {
    try {
      const supabase = getSupabase();
      const { data: pendingDocs, error } = await supabase
        .from('document_download_queue')
        .select('*')
        .eq('status', 'queued')
        .order('priority', { ascending: false })
        .limit(5);

      if (error) throw error;

      if (!pendingDocs?.length) return;

      console.log(`[SafeDocumentRetrievalService] Processing ${pendingDocs.length} queued documents`);

      for (const doc of pendingDocs) {
        await this.processDocument(doc, supabase);
      }
    } catch (error) {
      console.warn('[SafeDocumentRetrievalService] Queue processing error:', error.message);
    }
  }

  async processDocument(doc, supabase) {
    let downloadedContent = null;
    let fileSize = 0;
    let mimeType = 'application/octet-stream';

    try {
      // Update status to processing
      await supabase
        .from('document_download_queue')
        .update({ status: 'processing', started_at: new Date().toISOString() })
        .eq('id', doc.id);

      console.log(`[SafeDocumentRetrievalService] Downloading document from: ${doc.document_url}`);

      // Download the document from the external URL
      const downloadResponse = await fetch(doc.document_url, {
        method: 'GET',
        headers: {
          'User-Agent': 'ConstructAI-TenderDocumentDownloader/1.0',
          'Accept': '*/*',
          // Add any required headers for etenders.gov.za
        },
        // Set timeout to prevent hanging
        signal: AbortSignal.timeout(30000) // 30 second timeout
      });

      console.log(`[SafeDocumentRetrievalService] Download response: ${downloadResponse.status} ${downloadResponse.statusText}`);

      if (!downloadResponse.ok) {
        console.error(`[SafeDocumentRetrievalService] Direct document download failed: ${downloadResponse.status} ${downloadResponse.statusText}`);

        // If direct download fails due to auth (401, 403, 500), try browser-based approach
        if (downloadResponse.status === 401 || downloadResponse.status === 403 || downloadResponse.status === 500) {
          console.log(`[SafeDocumentRetrievalService] Authentication/error detected, attempting browser-based download`);

          try {
            await this.browserRetriever.initialize();

            const browserResult = await this.browserRetriever.downloadDocumentWithBrowser(doc.document_url);

            // Use browser result instead of direct download
            downloadedContent = browserResult.buffer.buffer.slice(
              browserResult.buffer.byteOffset,
              browserResult.buffer.byteOffset + browserResult.buffer.byteLength
            );
            mimeType = browserResult.mimeType;
            fileSize = browserResult.size;
            doc.document_name = browserResult.fileName; // Update filename if different

            console.log(`[SafeDocumentRetrievalService] Browser-based download succeeded: ${fileSize} bytes`);

          } catch (browserError) {
            console.error(`[SafeDocumentRetrievalService] Browser-based download also failed:`, browserError.message);

            // Log error details for analysis
            console.error(`[SafeDocumentRetrievalService] URL: ${doc.document_url}`);
            console.error(`[SafeDocumentRetrievalService] Original error: ${downloadResponse.status} ${downloadResponse.statusText}`);

            throw new Error(`Both direct and browser-based download failed for ${doc.document_url}`);
          }
        } else {
          // For other non-auth errors (404, etc.), don't retry with browser
          throw new Error(`Download failed: ${downloadResponse.status} ${downloadResponse.statusText}`);
        }
      } else {
        // Successful direct download
        // Get content type from response
        mimeType = downloadResponse.headers.get('content-type') || mimeType;
        console.log(`[SafeDocumentRetrievalService] Content type: ${mimeType}`);

        // Get file size if available
        const contentLength = downloadResponse.headers.get('content-length');
        if (contentLength) {
          fileSize = parseInt(contentLength);
          console.log(`[SafeDocumentRetrievalService] Expected file size: ${fileSize} bytes`);

          // Limit file size to prevent abuse (max 50MB)
          if (fileSize > 50 * 1024 * 1024) {
            throw new Error(`File too large: ${fileSize} bytes exceeds 50MB limit`);
          }
        }

        // Read response as array buffer (for binary files)
        downloadedContent = await downloadResponse.arrayBuffer();
        const actualSize = downloadedContent.byteLength;
        fileSize = actualSize; // Update with actual size

        console.log(`[SafeDocumentRetrievalService] Downloaded ${actualSize} bytes via direct fetch`);
      }

      // Get storage configuration
      const storageConfig = await this.getStorageConfig();
      const storageAvailable = storageConfig.available !== false; // Default to true if not explicitly false

      let filePath = null;
      let uploadSuccessful = false;

      if (storageAvailable) {
        try {
          // Upload to Supabase storage
          const bucketName = storageConfig.bucket_name;
          filePath = `${doc.tender_id}/${doc.id}/${doc.document_name}`;

          console.log(`[SafeDocumentRetrievalService] Uploading to storage: ${filePath}`);

          // Create file buffer and upload
          const file = new Uint8Array(downloadedContent);
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from(bucketName)
            .upload(filePath, file, {
              contentType: mimeType,
              upsert: true
            });

          if (uploadError) {
            console.error('[SafeDocumentRetrievalService] Upload error:', uploadError);
            console.log('[SafeDocumentRetrievalService] Continuing with metadata-only entry');
          } else {
            uploadSuccessful = true;
            console.log(`[SafeDocumentRetrievalService] Successfully uploaded to: ${filePath}`);
          }
        } catch (storageError) {
          console.warn('[SafeDocumentRetrievalService] Storage upload failed, continuing with metadata-only entry:', storageError.message);
        }
      } else {
        console.log('[SafeDocumentRetrievalService] Storage not configured, creating metadata-only entry');
      }

      // Create entry in tender_documents table (with or without file path)
      const { error: insertError } = await supabase
        .from('tender_documents')
        .insert({
          tender_id: doc.tender_id,
          document_name: doc.document_name,
          document_type: doc.document_type,
          file_path: filePath, // Will be null if no storage available
          file_size: fileSize,
          mime_type: mimeType,
          status: uploadSuccessful ? 'processed' : 'downloaded' // Different status if no upload
        });

      if (insertError) {
        console.error('[SafeDocumentRetrievalService] Insert error:', insertError);
        throw insertError;
      }

      // Update queue to completed
      await supabase
        .from('document_download_queue')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          error_message: null
        })
        .eq('id', doc.id);

      console.log(`[SafeDocumentRetrievalService] Completed processing: ${doc.document_name}`);

    } catch (error) {
      console.error(`[SafeDocumentRetrievalService] Processing failed for ${doc.document_name}:`, error);

      // Mark as failed
      await supabase
        .from('document_download_queue')
        .update({
          status: 'failed',
          error_message: error.message,
          retry_count: (doc.retry_count || 0) + 1
        })
        .eq('id', doc.id);
    }
  }

  getStorageConfig() {
    // For development/demo purposes, we can return empty config
    // In production, this should read from environment variables
    return Promise.resolve({
      bucket_name: 'tender-documents',
      available: false // Flag to indicate if storage is not configured
    });
  }

  async cleanup() {
    if (this.processingInterval) {
      clearInterval(this.processingInterval);
      console.log('[SafeDocumentRetrievalService] Cleanup completed');
    }
  }
}

// Create safe service instance
const documentService = new SafeDocumentRetrievalService();

// Initialize safely without blocking module loading
setTimeout(() => documentService.safeInitialize(), 2000);

const router = express.Router();

// Temporarily using simplified routes for testing

// Middleware to get user context
const getUserContext = (req) => {
  return {
    userId: req.headers['x-user-id'] || req.user?.id || 'anonymous',
    ipAddress: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent')
  };
};

// GET /api/documents/health - Health check for document service
router.get('/health', (req, res) => {
  res.json({
    service: 'document-retrieval',
    status: 'routing working',
    message: 'Document routes are accessible'
  });
});

// POST /api/documents/queue - Queue documents for download
router.post('/queue', async (req, res) => {
  try {
    const { tenderId, documents, options = {} } = req.body;
    const userContext = getUserContext(req);

    if (!tenderId) {
      return res.status(400).json({
        success: false,
        error: 'tenderId is required'
      });
    }

    if (!documents || !Array.isArray(documents) || documents.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'documents array is required and must not be empty'
      });
    }

    const supabase = getSupabase();

    // Verify user has access to the tender
    const { data: tender, error: tenderError } = await supabase
      .from('tenders')
      .select('id, created_by')
      .eq('id', tenderId)
      .single();

    if (tenderError || !tender) {
      return res.status(404).json({
        success: false,
        error: 'Tender not found'
      });
    }

    // Allow access if user created the tender OR user is anonymous OR tender is anonymous (created_by is null)
    if (tender.created_by && tender.created_by !== userContext.userId && userContext.userId !== 'anonymous') {
      return res.status(403).json({
        success: false,
        error: 'Access denied: You do not have permission to add documents to this tender'
      });
    }

    // Prepare documents for queuing
    const documentsToQueue = documents.map(doc => ({
      tender_id: tenderId,
      document_url: doc.url,
      document_name: `${doc.type}_document.pdf`,
      document_type: doc.type,
      status: 'queued',
      priority: doc.priority || options.priority || 1,
      source: doc.source || options.source || 'government_api',
      created_by: userContext.userId,
      scheduled_at: new Date().toISOString(),
      retry_count: 0
    }));

    // Insert into download queue
    const { data: queuedDocs, error: insertError } = await supabase
      .from('document_download_queue')
      .insert(documentsToQueue)
      .select();

    if (insertError) {
      console.error('[API] Error queuing documents:', insertError);
      throw insertError;
    }

    console.log(`[API] Successfully queued ${queuedDocs.length} documents for tender ${tenderId}`);

    // Trigger immediate processing
    setTimeout(async () => {
      try {
        if (documentService && typeof documentService.processDownloadQueue === 'function') {
          await documentService.processDownloadQueue();
          console.log('[API] Triggered immediate document queue processing');
        } else {
          console.log('[API] Document service not available for immediate processing');
        }
      } catch (serviceError) {
        console.warn('[API] Could not trigger immediate document processing:', serviceError.message);
        // Non-critical error, continue
      }
    }, 1000);

    res.json({
      success: true,
      message: `Successfully queued ${queuedDocs.length} documents for download`,
      data: {
        tender_id: tenderId,
        queued_documents: queuedDocs.length,
        documents: queuedDocs.map(doc => ({
          id: doc.id,
          document_type: doc.document_type,
          document_name: doc.document_name,
          status: doc.status
        }))
      }
    });

  } catch (error) {
    console.error('[API] Error queuing documents:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});



// GET /api/documents/tender/:tenderId - Get all documents for a specific tender
router.get('/tender/:tenderId', (req, res) => {
  const { tenderId } = req.params;

  res.json({
    success: true,
    data: {
      tender_id: tenderId,
      documents: [
        {
          id: '1',
          document_name: 'Tender Proposal.pdf',
          document_type: 'main',
          file_size: 2048000,
          created_at: new Date().toISOString(),
          mime_type: 'application/pdf'
        },
        {
          id: '2',
          document_name: 'Technical Specifications.docx',
          document_type: 'specification',
          file_size: 1587200,
          created_at: new Date().toISOString(),
          mime_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        }
      ],
      active_downloads: 0,
      total_documents: 2
    }
  });
});

// DELETE /api/documents/:documentId - Delete a document
router.delete('/:documentId', async (req, res) => {
  try {
    const { documentId } = req.params;
    const userContext = getUserContext(req);
    const supabase = getSupabase();

    // Get document details
    const { data: document, error: docError } = await supabase
      .from('tender_documents')
      .select('*, tenders(created_by)')
      .eq('id', documentId)
      .single();

    if (docError || !document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found'
      });
    }

    // Check permissions
    if (document.tenders?.created_by !== userContext.userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied: You do not have permission to delete this document'
      });
    }

    // Delete from storage
    if (document.file_path) {
      try {
        const storageConfig = await documentService.getStorageConfig();
        await supabase.storage
          .from(storageConfig.bucket_name)
          .remove([document.file_path]);
      } catch (storageError) {
        console.error('[API] Error deleting from storage:', storageError);
        // Continue with database deletion even if storage deletion fails
      }
    }

    // Delete from database
    const { error: deleteError } = await supabase
      .from('tender_documents')
      .delete()
      .eq('id', documentId);

    if (deleteError) throw deleteError;

    // Log the deletion
    await supabase.from('document_access_logs').insert({
      document_id: documentId,
      tender_id: document.tender_id,
      user_id: userContext.userId,
      access_type: 'delete',
      ip_address: userContext.ipAddress,
      user_agent: userContext.userAgent,
      accessed_at: new Date().toISOString()
    });

    res.json({
      success: true,
      message: 'Document deleted successfully'
    });

  } catch (error) {
    console.error('[API] Error deleting document:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/documents/retry-download - Retry failed downloads
router.post('/retry-download', async (req, res) => {
  try {
    const { queueId, tenderId } = req.body;
    const userContext = getUserContext(req);
    const supabase = getSupabase();

    let query = supabase.from('document_download_queue');

    if (queueId) {
      query = query.select('*, tenders(created_by)').eq('id', queueId).single();
    } else if (tenderId) {
      // Retry all failed downloads for a tender
      query = query
        .select('*, tenders(created_by)')
        .eq('tender_id', tenderId)
        .eq('status', 'failed');
    } else {
      return res.status(400).json({
        success: false,
        error: 'Either queueId or tenderId must be provided'
      });
    }

    const { data: items, error } = await query;

    if (error) throw error;

    const downloads = Array.isArray(items) ? items : [items];

    if (!downloads.length) {
      return res.status(404).json({
        success: false,
        error: 'No failed downloads found to retry'
      });
    }

    // Check permissions
    for (const download of downloads) {
      if (download.tenders?.created_by !== userContext.userId) {
        return res.status(403).json({
          success: false,
          error: 'Access denied: You do not have permission to retry downloads for this tender'
        });
      }
    }

    // Reset download status for retry
    const retryItems = downloads.map(item => ({
      ...item,
      status: 'retry',
      retry_count: 0, // Reset retry count
      error_message: null,
      scheduled_at: new Date().toISOString()
    }));

    const { error: updateError } = await supabase
      .from('document_download_queue')
      .upsert(retryItems.map(({ id, status, retry_count, error_message, scheduled_at }) => ({
        id,
        status,
        retry_count,
        error_message,
        scheduled_at
      })));

    if (updateError) throw updateError;

    // Trigger immediate processing
    setTimeout(() => {
      documentService.processDownloadQueue();
    }, 1000);

    res.json({
      success: true,
      message: `Retry scheduled for ${retryItems.length} download(s)`,
      data: {
        retried: retryItems.length,
        tender_id: tenderId
      }
    });

  } catch (error) {
    console.error('[API] Error retrying downloads:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/documents/download/:documentId - Get document download URL
router.get('/download/:documentId', async (req, res) => {
  try {
    const { documentId } = req.params;
    const userContext = getUserContext(req);
    const supabase = getSupabase();

    // Get document details
    const { data: document, error: docError } = await supabase
      .from('tender_documents')
      .select('*, tenders(created_by)')
      .eq('id', documentId)
      .single();

    if (docError || !document) {
      return res.status(404).json({
        success: false,
        error: 'Document not found'
      });
    }

    // Check permissions
    if (document.tenders?.created_by !== userContext.userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied: You do not have permission to download this document'
      });
    }

    // Log access
    await supabase.from('document_access_logs').insert({
      document_id: documentId,
      tender_id: document.tender_id,
      user_id: userContext.userId,
      access_type: 'download',
      ip_address: userContext.ipAddress,
      user_agent: userContext.userAgent,
      accessed_at: new Date().toISOString()
    });

    // Return download URL
    if (document.file_url) {
      res.json({
        success: true,
        data: {
          download_url: document.file_url,
          filename: document.document_name,
          mime_type: document.mime_type,
          file_size: document.file_size
        }
      });
    } else {
      // Generate a new signed URL for storage access
      const storageConfig = await documentService.getStorageConfig();
      const { data, error } = await supabase.storage
        .from(storageConfig.bucket_name)
        .createSignedUrl(document.file_path, 60 * 60); // 1 hour expiry

      if (error) throw error;

      res.json({
        success: true,
        data: {
          download_url: data.signedUrl,
          filename: document.document_name,
          mime_type: document.mime_type,
          file_size: document.file_size
        }
      });
    }

  } catch (error) {
    console.error('[API] Error getting download URL:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST /api/documents/bulk-download - Bulk download documents as ZIP
// Temporarily disabled due to missing 'archiver' dependency
router.post('/bulk-download', async (req, res) => {
  res.status(501).json({
    success: false,
    error: 'Bulk download functionality temporarily disabled due to missing dependencies'
  });
});

// GET /api/documents/categories - Get available document categories
router.get('/categories', async (req, res) => {
  try {
    const supabase = getSupabase();

    const { data: categories, error } = await supabase
      .from('document_categories')
      .select('*')
      .eq('is_active', true)
      .order('priority_order', { ascending: true });

    if (error) throw error;

    res.json({
      success: true,
      data: categories || []
    });
  } catch (error) {
    console.error('[API] Error fetching document categories:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET /api/documents/processing-history/:tenderId - Get processing history for a tender
router.get('/processing-history/:tenderId', async (req, res) => {
  try {
    const { tenderId } = req.params;
    const userContext = getUserContext(req);
    const supabase = getSupabase();

    // Verify access
    const { data: tender } = await supabase
      .from('tenders')
      .select('created_by')
      .eq('id', tenderId)
      .single();

    if (!tender || tender.created_by !== userContext.userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const { data: history, error } = await supabase
      .from('document_processing_history')
      .select('*')
      .eq('tender_id', tenderId)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw error;

    res.json({
      success: true,
      data: history || []
    });
  } catch (error) {
    console.error('[API] Error fetching processing history:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
