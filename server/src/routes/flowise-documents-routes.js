/**
 * Flowise Documents API Routes
 * Provides endpoints for querying the local flowise_documents database
 */

import express from 'express';
import { createClient } from '@supabase/supabase-js';
import multer from 'multer';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow document types that Flowise supports
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword', // .doc
      'text/plain',
      'text/markdown',
      'application/json',
      'application/octet-stream'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} not supported. Allowed types: ${allowedTypes.join(', ')}`));
    }
  }
});

// Initialize Supabase client
const getSupabaseClient = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase configuration');
  }
  
  return createClient(supabaseUrl, supabaseServiceKey);
};

/**
 * GET /api/flowise-documents
 * Get all documents from flowise_documents_with_stores view
 */
router.get('/', async (req, res) => {
  try {
    const supabase = getSupabaseClient();
    
    const { data: documents, error } = await supabase
      .from('flowise_documents_with_stores')
      .select('*')
      .order('uploaded_at', { ascending: false });

    if (error) {
      console.error('[Flowise Documents API] Error fetching documents:', error);
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to fetch documents',
        details: error.message 
      });
    }

    // Transform the data to match the UI expectations
    const transformedDocuments = documents.map(doc => ({
      id: doc.id,
      title: doc.document_name,
      store_name: doc.store_name,
      department: extractDepartmentFromStore(doc.store_name),
      status: doc.status.toLowerCase(),
      version: '1.0', // Could be extracted from metadata if available
      author: doc.document_metadata?.author || 'System',
      lastModified: doc.uploaded_at ? new Date(doc.uploaded_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      fileType: getFileTypeFromMime(doc.mime_type),
      size: formatFileSize(doc.file_size),
      description: doc.document_metadata?.description || `Document in ${doc.store_name}`,
      chunks: doc.total_chunks,
      characters: doc.total_characters,
      loader_type: doc.loader_type,
      splitter_name: doc.splitter_name,
      flowise_loader_id: doc.flowise_loader_id,
      flowise_file_id: doc.flowise_file_id,
      original_filename: doc.original_filename,
      document_metadata: doc.document_metadata,
      loader_config: doc.loader_config,
      processed_at: doc.processed_at,
      last_synced_at: doc.last_synced_at
    }));

    res.json({
      success: true,
      documents: transformedDocuments,
      total: transformedDocuments.length
    });

  } catch (error) {
    console.error('[Flowise Documents API] Unexpected error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

/**
 * GET /api/flowise-documents/stores
 * Get all document stores with document counts
 */
router.get('/stores', async (req, res) => {
  try {
    const supabase = getSupabaseClient();
    
    // Get stores with document counts
    const { data: stores, error: storesError } = await supabase
      .from('document_stores')
      .select('id, name, description, metadata, is_active')
      .eq('is_active', true)
      .order('name');

    if (storesError) {
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to fetch stores',
        details: storesError.message 
      });
    }

    // Get document counts for each store
    const { data: documentCounts, error: countsError } = await supabase
      .from('flowise_documents_with_stores')
      .select('store_name, id')
      .order('store_name');

    if (countsError) {
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to fetch document counts',
        details: countsError.message 
      });
    }

    // Count documents per store
    const countMap = {};
    documentCounts.forEach(doc => {
      countMap[doc.store_name] = (countMap[doc.store_name] || 0) + 1;
    });

    // Transform stores with counts
    const storesWithCounts = stores.map(store => ({
      id: store.id,
      name: store.name,
      description: store.description,
      document_count: countMap[store.name] || 0,
      flowise_id: store.metadata?.flowise_id,
      department: extractDepartmentFromStore(store.name),
      is_active: store.is_active
    }));

    res.json({
      success: true,
      stores: storesWithCounts,
      total: storesWithCounts.length
    });

  } catch (error) {
    console.error('[Flowise Documents API] Unexpected error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

/**
 * GET /api/flowise-documents/search
 * Search documents with filters
 */
router.get('/search', async (req, res) => {
  try {
    const { 
      query, 
      store_name, 
      status, 
      document_type, 
      discipline,
      limit = 50,
      offset = 0 
    } = req.query;

    const supabase = getSupabaseClient();
    
    let queryBuilder = supabase
      .from('flowise_documents_with_stores')
      .select('*');

    // Apply filters
    if (query) {
      queryBuilder = queryBuilder.or(`document_name.ilike.%${query}%,store_name.ilike.%${query}%`);
    }

    if (store_name) {
      queryBuilder = queryBuilder.eq('store_name', store_name);
    }

    if (status) {
      queryBuilder = queryBuilder.eq('status', status.toUpperCase());
    }

    if (document_type) {
      queryBuilder = queryBuilder.contains('document_metadata', { document_type });
    }

    if (discipline) {
      queryBuilder = queryBuilder.contains('document_metadata', { discipline });
    }

    // Apply pagination and ordering
    queryBuilder = queryBuilder
      .order('uploaded_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    const { data: documents, error, count } = await queryBuilder;

    if (error) {
      return res.status(500).json({ 
        success: false, 
        error: 'Search failed',
        details: error.message 
      });
    }

    // Transform the data
    const transformedDocuments = documents.map(doc => ({
      id: doc.id,
      title: doc.document_name,
      store_name: doc.store_name,
      department: extractDepartmentFromStore(doc.store_name),
      status: doc.status.toLowerCase(),
      chunks: doc.total_chunks,
      characters: doc.total_characters,
      fileType: getFileTypeFromMime(doc.mime_type),
      size: formatFileSize(doc.file_size),
      lastModified: doc.uploaded_at ? new Date(doc.uploaded_at).toISOString().split('T')[0] : null,
      document_metadata: doc.document_metadata
    }));

    res.json({
      success: true,
      documents: transformedDocuments,
      total: transformedDocuments.length,
      query: req.query
    });

  } catch (error) {
    console.error('[Flowise Documents API] Search error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Search failed',
      details: error.message 
    });
  }
});

/**
 * GET /api/flowise-documents/stats
 * Get document statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const supabase = getSupabaseClient();
    
    const { data: documents, error } = await supabase
      .from('flowise_documents')
      .select('status, total_chunks, total_characters, file_size, mime_type, document_metadata');

    if (error) {
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to fetch statistics',
        details: error.message 
      });
    }

    // Calculate statistics
    const stats = {
      total_documents: documents.length,
      total_chunks: documents.reduce((sum, doc) => sum + (doc.total_chunks || 0), 0),
      total_characters: documents.reduce((sum, doc) => sum + (doc.total_characters || 0), 0),
      total_file_size: documents.reduce((sum, doc) => sum + (doc.file_size || 0), 0),
      status_breakdown: {},
      file_type_breakdown: {},
      discipline_breakdown: {}
    };

    // Status breakdown
    documents.forEach(doc => {
      stats.status_breakdown[doc.status] = (stats.status_breakdown[doc.status] || 0) + 1;
    });

    // File type breakdown
    documents.forEach(doc => {
      if (doc.mime_type) {
        const fileType = getFileTypeFromMime(doc.mime_type);
        stats.file_type_breakdown[fileType] = (stats.file_type_breakdown[fileType] || 0) + 1;
      }
    });

    // Discipline breakdown
    documents.forEach(doc => {
      if (doc.document_metadata?.discipline) {
        const discipline = doc.document_metadata.discipline;
        stats.discipline_breakdown[discipline] = (stats.discipline_breakdown[discipline] || 0) + 1;
      }
    });

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('[Flowise Documents API] Stats error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get statistics',
      details: error.message 
    });
  }
});

// Helper functions
function extractDepartmentFromStore(storeName) {
  if (!storeName) return 'unknown';
  
  const name = storeName.toLowerCase();
  
  if (name.includes('contract')) return 'contracts';
  if (name.includes('safety')) return 'safety';
  if (name.includes('engineering')) return 'engineering';
  if (name.includes('construction')) return 'construction';
  if (name.includes('finance')) return 'finance';
  if (name.includes('hr') || name.includes('human')) return 'hr';
  if (name.includes('admin')) return 'admin';
  if (name.includes('procurement')) return 'procurement';
  if (name.includes('quality')) return 'quality';
  if (name.includes('it') || name.includes('information')) return 'it';
  if (name.includes('governance')) return 'governance';
  if (name.includes('legal')) return 'legal';
  if (name.includes('environmental')) return 'environmental';
  if (name.includes('logistics')) return 'logistics';
  
  return 'other';
}

function getFileTypeFromMime(mimeType) {
  if (!mimeType) return 'Unknown';
  
  if (mimeType.includes('pdf')) return 'PDF';
  if (mimeType.includes('word') || mimeType.includes('docx')) return 'DOCX';
  if (mimeType.includes('excel') || mimeType.includes('xlsx')) return 'XLSX';
  if (mimeType.includes('text')) return 'TXT';
  if (mimeType.includes('image')) return 'Image';
  
  return mimeType.split('/')[1]?.toUpperCase() || 'Unknown';
}

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * POST /api/flowise/inspection-upsert
 * Upload document specifically for inspection department
 */
router.post('/inspection-upsert', upload.single('pdf_file'), async (req, res) => {
  try {
    console.log('[Flowise Documents API] Inspection upsert request received');
    console.log('[Flowise Documents API] Request body keys:', Object.keys(req.body));
    console.log('[Flowise Documents API] Request file:', req.file ? {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    } : 'No file');
    
    const file = req.file;
    const { question, overrideConfig } = req.body;
    
    if (!file) {
      return res.status(400).json({
        success: false,
        error: 'No file provided',
        message: 'Please select a file to upload'
      });
    }

    // Parse overrideConfig if it's a string
    let config = {};
    if (overrideConfig) {
      try {
        config = typeof overrideConfig === 'string' ? JSON.parse(overrideConfig) : overrideConfig;
      } catch (e) {
        console.warn('[Flowise Documents API] Failed to parse overrideConfig:', e);
      }
    }

    // Log the parsed configuration
    console.log('[Flowise Documents API] Parsed config:', config);
    console.log('[Flowise Documents API] Question:', question);

    // For now, return a success response with file details
    res.json({
      success: true,
      message: 'Inspection document received successfully',
      department: 'inspection',
      file_details: {
        original_name: file.originalname,
        mime_type: file.mimetype,
        size: file.size,
        size_formatted: formatFileSize(file.size)
      },
      config: config,
      question: question,
      timestamp: new Date().toISOString(),
      next_steps: [
        'File validation completed',
        'Ready for vector store processing',
        'Document will be tagged with inspection department'
      ]
    });

  } catch (error) {
    console.error('[Flowise Documents API] Inspection upsert error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Inspection upsert failed',
      details: error.message 
    });
  }
});

/**
 * POST /api/flowise/inspection-url-upsert
 * Upload URL document specifically for inspection department
 */
router.post('/inspection-url-upsert', async (req, res) => {
  try {
    console.log('[Flowise Documents API] Inspection URL upsert request received');
    console.log('[Flowise Documents API] Request body keys:', Object.keys(req.body));
    
    const { url, title, description, question, overrideConfig } = req.body;
    
    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'No URL provided',
        message: 'Please provide a URL to process'
      });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (e) {
      return res.status(400).json({
        success: false,
        error: 'Invalid URL format',
        message: 'Please provide a valid URL (including http:// or https://)'
      });
    }

    // Parse overrideConfig if it's a string
    let config = {};
    if (overrideConfig) {
      try {
        config = typeof overrideConfig === 'string' ? JSON.parse(overrideConfig) : overrideConfig;
      } catch (e) {
        console.warn('[Flowise Documents API] Failed to parse overrideConfig:', e);
      }
    }

    // Log the parsed configuration
    console.log('[Flowise Documents API] Parsed config:', config);
    console.log('[Flowise Documents API] Question:', question);
    console.log('[Flowise Documents API] URL:', url);

    // For now, return a success response with URL details
    res.json({
      success: true,
      message: 'Inspection URL received successfully',
      department: 'inspection',
      url_details: {
        url: url,
        title: title || 'Inspection Document',
        description: description || 'Document uploaded via inspection URL upsert',
        domain: new URL(url).hostname
      },
      config: config,
      question: question,
      timestamp: new Date().toISOString(),
      next_steps: [
        'URL validation completed',
        'Ready to fetch and process content',
        'Document will be tagged with inspection department'
      ]
    });

  } catch (error) {
    console.error('[Flowise Documents API] Inspection URL upsert error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Inspection URL upsert failed',
      details: error.message 
    });
  }
});

export default router;
