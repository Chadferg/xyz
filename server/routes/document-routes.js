import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import FlowiseService from '../services/flowiseService.js';
import { getSupabaseServerClient } from '../src/utils/supabase-server-client.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateContractsDiscipline } from '../src/middlewares/validateDiscipline.js';

// Load environment variables from .env file at the project root
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.resolve(__dirname, '../../.env');
dotenv.config({ path: envPath });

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
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
      'application/vnd.ms-powerpoint', // .ppt
      'text/plain',
      'text/csv',
      'application/json',
      'application/octet-stream' // For unstructured file loader
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} not supported. Allowed types: ${allowedTypes.join(', ')}`));
    }
  }
});

// Helper function to get document metadata from both systems
async function getDocumentMetadata(documentId, req) {
  const supabase = getSupabaseServerClient(req);
  
  // First try Flowise documents using the same approach as the working endpoint
  const { data: flowiseDocs, error: flowiseError } = await supabase
    .from('flowise_documents_with_stores')
    .select('*')
    .eq('id', documentId);

  if (flowiseDocs && flowiseDocs.length > 0) {
    const flowiseDoc = flowiseDocs[0];
    // Transform to match the expected format
    return { 
      ...flowiseDoc,
      source: 'flowise',
      title: flowiseDoc.document_name,
      store_name: flowiseDoc.store_name,
      original_filename: flowiseDoc.original_filename,
      flowise_loader_id: flowiseDoc.flowise_loader_id,
      storage_url: flowiseDoc.storage_url // Include storage_url
    };
  }

  // If not found in Flowise, try legacy document control system
  const { data: legacyDocs, error: legacyError } = await supabase
    .from('a_00900_doccontrol_documents')
    .select('*')
    .eq('id', documentId);

  if (legacyDocs && legacyDocs.length > 0) {
    return { ...legacyDocs[0], source: 'legacy', storage_url: legacyDocs[0].storage_url }; // Include storage_url
  }

  // If not found in either system
  console.error(`Document ${documentId} not found in either system. Flowise error:`, flowiseError, 'Legacy error:', legacyError);
  throw new Error(`Document with ID ${documentId} not found in any system.`);
}

// Helper function to get content from Supabase Storage
async function getSupabaseStorageDocumentContent(document) {
  if (!document.storage_url) {
    throw new Error('Document does not have a storage_url.');
  }

  try {
    const response = await fetch(document.storage_url);

    if (!response.ok) {
      throw new Error(`Failed to fetch from Supabase Storage: ${response.status} ${response.statusText}`);
    }

    // Determine mime type from response headers or fallback to document metadata
    let mimeType = response.headers.get('content-type') || 'application/octet-stream';
    
    // Determine filename from response headers or fallback to document metadata
    let filename = document.original_filename || document.file_name || 'document';
    const contentDisposition = response.headers.get('content-disposition');
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename\*?=['"]?(?:UTF-\d['"]*)?([^;\r\n"']*)['"]?/i);
      if (filenameMatch && filenameMatch[1]) {
        filename = decodeURIComponent(filenameMatch[1]);
      }
    }

    // If we don't have mime_type, try to determine from filename
    if (mimeType === 'application/octet-stream' && filename) {
      const extension = filename.split('.').pop()?.toLowerCase();
      switch (extension) {
        case 'pdf': mimeType = 'application/pdf'; break;
        case 'docx': mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'; break;
        case 'txt': mimeType = 'text/plain'; break;
        case 'json': mimeType = 'application/json'; break;
        // Add more types as needed
      }
    }

    return {
      data: response.body, // Stream the response body directly
      mimeType: mimeType,
      filename: filename,
      type: filename.split('.').pop() || 'txt'
    };
  } catch (error) {
    console.error(`Error fetching from Supabase Storage URL ${document.storage_url}:`, error);
    throw error;
  }
}

// Smart endpoint for viewing document content
router.get('/documents/:id/view', async (req, res) => {
  try {
    const documentId = req.params.id;
    console.log(`[Document View] Attempting to fetch document: ${documentId}`);
    
    const document = await getDocumentMetadata(documentId, req);
    console.log(`[Document View] Found document:`, { id: document.id, source: document.source, title: document.title, storage_url: document.storage_url });

    let content;
    if (document.storage_url) {
      // Prioritize Supabase Storage if URL is available
      console.log(`[Document View] Fetching content from Supabase Storage for document: ${documentId}`);
      content = await getSupabaseStorageDocumentContent(document);
    } else {
      console.log(`[Document View] No viewable content source available for document: ${documentId}`);
      return res.status(404).json({ error: 'Document source not available for viewing.' });
    }

    // For viewing, we might want to render PDFs directly in browser
    // Pipe the data stream directly to the response
    res.setHeader('Content-Type', content.mimeType);
    // For viewing, we don't set Content-Disposition: attachment
    content.data.pipe(res);

  } catch (error) {
    console.error('Error in /api/documents/:id/view:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ error: `Failed to fetch document: ${error.message}` });
  }
});

// Smart endpoint for downloading document content
router.get('/documents/:id/download', async (req, res) => {
  try {
    const documentId = req.params.id;
    const document = await getDocumentMetadata(documentId, req);

    let content;
    if (document.storage_url) {
      // Prioritize Supabase Storage if URL is available
      content = await getSupabaseStorageDocumentContent(document);
    } else {
      return res.status(404).json({ error: 'Document source not available for download.' });
    }

    res.setHeader('Content-Type', content.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${content.filename}"`);
    content.data.pipe(res);

  } catch (error) {
    console.error('Error in /api/documents/:id/download:', error);
    res.status(500).json({ error: `Failed to download document: ${error.message}` });
  }
});

// Endpoint to get document metadata (for frontend to decide how to display)
router.get('/documents/:id/metadata', async (req, res) => {
  try {
    const documentId = req.params.id;
    const document = await getDocumentMetadata(documentId, req);
    
    res.json({
      id: document.id,
      title: document.file_name,
      filename: document.original_filename || document.file_name,
      fileType: document.file_extension,
      flowise_available: !!(document.flowise_store_id && document.flowise_loader_id),
      file_system_available: !!document.file_path,
      total_chunks: document.total_chunks,
      total_characters: document.total_characters,
      flowise_status: document.flowise_status
    });
  } catch (error) {
    console.error('Error in /api/documents/:id/metadata:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all document stores with discipline validation
router.get('/documents/stores', validateContractsDiscipline, async (req, res) => {
  try {
    const { discipline_code } = req.query; // Extract discipline_code from query
    const supabase = getSupabaseServerClient(req);
    
    let query = supabase
      .from('document_stores')
      .select('*')
      .eq('is_active', true);

    if (discipline_code) {
      query = query.eq('discipline_code', discipline_code); // Filter by discipline_code
    }
    
    const { data: stores, error } = await query.order('name');

    if (error) {
      throw error;
    }

    res.json(stores);
  } catch (error) {
    console.error('Error fetching document stores:', error);
    res.status(500).json({ error: `Failed to fetch document stores: ${error.message}` });
  }
});

// Get template configuration for a page prefix
router.get('/flowise/template-config/:pagePrefix', async (req, res) => {
  try {
    const { pagePrefix } = req.params;
    
    if (!pagePrefix) {
      return res.status(400).json({ error: 'Page prefix is required' });
    }

    const templateConfig = await FlowiseService.getTemplateConfiguration(pagePrefix);
    
    res.json({
      pagePrefix,
      splitterConfig: {
        chunkSize: templateConfig.chunkSize || 2000,
        chunkOverlap: templateConfig.chunkOverlap || 200
      },
      recordManagerConfig: FlowiseService.getRecordManagerConfig(pagePrefix, 'default'),
      metadata: templateConfig.metadata || {},
      template_found: true
    });

  } catch (error) {
    console.error('Error fetching template configuration:', error);
    res.status(500).json({ 
      error: `Failed to fetch template configuration: ${error.message}`,
      pagePrefix: req.params.pagePrefix,
      template_found: false
    });
  }
});

// Upload document to Flowise Document Store with template-based configuration
// HYBRID APPROACH: Store in Supabase and attempt Flowise upload
router.post('/documents/upsert-with-template', upload.single('file'), async (req, res) => {
  try {
    const { title, description, store_id, discipline, metadata, page_prefix } = req.body;
    const file = req.file;

    // Debug logging to trace parameter values
    console.log('📋 Request body parameters:', {
      title,
      description,
      store_id,
      discipline,
      page_prefix,
      metadata
    });

    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    if (!title || !store_id || !page_prefix) {
      return res.status(400).json({ error: 'Title, store_id, and page_prefix are required' });
    }

    const supabase = getSupabaseServerClient(req);
    
    // Get the document store to find the Flowise store ID
    const { data: store, error: storeError } = await supabase
      .from('document_stores')
      .select('*')
      .eq('id', store_id)
      .single();

    if (storeError || !store) {
      return res.status(404).json({ error: 'Document store not found' });
    }

    const flowiseStoreId = store.metadata?.flowise_id;
    if (!flowiseStoreId) {
      return res.status(400).json({ error: 'Document store does not have a Flowise ID' });
    }

    // First upload to Supabase Storage as backup
    const fileExtension = file.originalname.split('.').pop();
    const uniqueFilename = `${page_prefix}_${uuidv4()}.${fileExtension}`;
    const filePath = `documents/${uniqueFilename}`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        metadata: {
          originalName: file.originalname,
          title,
          description,
          pagePrefix: page_prefix
        }
      });

    if (uploadError) {
      console.error('Error uploading to Supabase Storage:', uploadError);
      return res.status(500).json({ error: 'Failed to upload file to storage' });
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(filePath);

    // Prepare additional metadata
    const additionalMetadata = {
      title,
      description,
      discipline,
      uploaded_at: new Date().toISOString(),
      original_filename: file.originalname,
      mime_type: file.mimetype,
      storage_url: urlData.publicUrl,
      ...JSON.parse(metadata || '{}')
    };

    // Create document record in database first (so we have something even if Flowise fails)
    const documentId = uuidv4();
    let flowiseResult = null;
    let flowiseError = null;

    // Try Flowise upload but don't fail if it doesn't work
    try {
      flowiseResult = await FlowiseService.uploadWithTemplate(
        page_prefix,
        flowiseStoreId,
        file.buffer,
        file.originalname,
        file.mimetype,
        additionalMetadata,
        [], // userRoles - empty array for now
        req // Pass the Express request object
      );
      console.log('✅ Flowise upload successful:', flowiseResult);
    } catch (error) {
      flowiseError = error.message;
      console.warn('⚠️ Flowise upload failed, continuing with Supabase storage only:', error.message);
    }

    // Prepare the database insert object based on ACTUAL table schema
    const finalDiscipline = discipline || page_prefix || 'general';
    const insertData = {
      // REQUIRED FIELDS (NOT NULL, no default)
      id: documentId,                    // UUID - REQUIRED
      file_name: file.originalname,      // TEXT - REQUIRED  
      file_path: filePath,               // TEXT - REQUIRED
      discipline: finalDiscipline,       // TEXT - REQUIRED
      page_number: page_prefix,          // TEXT - REQUIRED
      
      // OPTIONAL FIELDS (nullable or have defaults)
      file_extension: fileExtension,     // TEXT - OPTIONAL
      storage_url: urlData.publicUrl,    // TEXT - OPTIONAL
      original_filename: file.originalname, // TEXT - OPTIONAL
      size: file.size,                   // INT4 - OPTIONAL
      
      // Flowise-related fields (optional)
      flowise_store_id: flowiseResult ? flowiseStoreId : null,
      flowise_doc_id: flowiseResult ? (flowiseResult.id || flowiseResult.documentId) : null,
      flowise_status: flowiseResult ? 'success' : 'failed'
    };

    console.log('💾 Database insert data:', insertData);
    console.log('💾 Insert data keys:', Object.keys(insertData));

    // Use the common documents table for all disciplines
    const { data: document, error: docError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert(insertData)
      .select()
      .single();

    if (docError) {
      console.error('Error saving document to database:', docError);
      // Clean up uploaded file
      await supabase.storage.from('documents').remove([filePath]);
      return res.status(500).json({ error: 'Failed to save document metadata' });
    }

    res.json({
      success: true,
      document_id: documentId,
      flowise_document_id: flowiseResult ? (flowiseResult.id || flowiseResult.documentId) : null,
      page_prefix,
      template_applied: true,
      storage_type: flowiseResult ? 'hybrid' : 'supabase_only',
      storage_url: urlData.publicUrl,
      flowise_status: flowiseResult ? 'success' : 'failed',
      flowise_error: flowiseError,
      message: flowiseResult 
        ? 'Document uploaded to both Supabase and Flowise successfully'
        : 'Document uploaded to Supabase successfully (Flowise upload failed but document is accessible)',
      embedding_details: flowiseResult
    });

  } catch (error) {
    console.error('Error in /api/documents/upsert-with-template:', error);
    res.status(500).json({ 
      success: false, 
      error: `Failed to upload document with template: ${error.message}` 
    });
  }
});

// Upload document to Supabase Storage only
router.post('/documents/upload-to-bucket', upload.single('file'), async (req, res) => {
  try {
    const { title, description, store_id, metadata, page_prefix, discipline } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    if (!title || !store_id || !page_prefix) {
      return res.status(400).json({ error: 'Title, store_id, and page_prefix are required' });
    }

    const supabase = getSupabaseServerClient(req);
    
    // Generate unique filename
    const fileExtension = file.originalname.split('.').pop();
    const uniqueFilename = `${page_prefix}_${uuidv4()}.${fileExtension}`;
    const filePath = `documents/${uniqueFilename}`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        metadata: {
          originalName: file.originalname,
          title,
          description
        }
      });

    if (uploadError) {
      console.error('Error uploading to Supabase Storage:', uploadError);
      return res.status(500).json({ error: 'Failed to upload file to storage' });
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(filePath);

    // Create document record in database
    const documentId = uuidv4();
    const finalDiscipline = discipline || page_prefix || 'general';
    
    const { data: document, error: docError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert({
        id: documentId,
        file_name: file.originalname,
        file_path: filePath,
        discipline: finalDiscipline,
        page_number: page_prefix,
        file_extension: fileExtension,
        storage_url: urlData.publicUrl,
        original_filename: file.originalname,
        size: file.size
      })
      .select()
      .single();

    if (docError) {
      console.error('Error saving document to database:', docError);
      // Clean up uploaded file
      await supabase.storage.from('documents').remove([filePath]);
      return res.status(500).json({ error: 'Failed to save document metadata' });
    }

    res.json({
      success: true,
      document_id: documentId,
      file_path: filePath,
      file_url: urlData.publicUrl,
      message: 'Document uploaded to Supabase Storage successfully'
    });

  } catch (error) {
    console.error('Error in /api/documents/upload-to-bucket:', error);
    res.status(500).json({ 
      success: false, 
      error: `Failed to upload document to storage: ${error.message}` 
    });
  }
});

export default router;
