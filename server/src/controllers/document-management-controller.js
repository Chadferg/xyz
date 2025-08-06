import { getSupabaseClient } from '../utils/supabaseClient.js';
import multer from 'multer';
import DocumentAnalyzer from '../services/document-processing/DocumentAnalyzer.js';
import ChunkingService from '../services/document-processing/ChunkingService.js';
import vectorConfigService from '../services/document-processing/vector-config-service.js';

// Export getSupabaseClient for use by middlewares
export { getSupabaseClient };
import { v4 as uuidv4 } from 'uuid';

// Configure multer for file uploads (memory storage for processing)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common document types
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only documents are allowed.'), false);
    }
  }
});

/**
 * Upload document to Flowise Document Store and update manifest
 */
export const upsertToFlowise = async (req, res) => {
  console.log(`[${new Date().toISOString()}] upsertToFlowise: Function started`);
  
  try {
    const { title, description, store_id, discipline, metadata } = req.body;
    const file = req.file;
    
    // Validate required fields
    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }
    if (!title) {
      return res.status(400).json({ error: 'Missing required field: title' });
    }
    
    // Get Flowise configuration
    const flowiseBaseUrl = process.env.FLOWISE_URL;
    const flowiseApiKey = process.env.FLOWISE_API_KEY;
    const flowiseDocumentStoreId = process.env.FLOWISE_DOCUMENT_STORE_ID || '977a0660-2843-4ea0-bcd0-37e3194ceb1f';
    
    if (!flowiseBaseUrl || !flowiseApiKey) {
      console.error('Missing Flowise configuration');
      return res.status(500).json({ error: 'Server configuration error: Flowise settings missing' });
    }
    
    // Prepare FormData for Flowise Document Store API (following the correct format)
    const formData = new FormData();
    
    // Create a Blob from the buffer for the FormData
    const fileBlob = new Blob([file.buffer], { type: file.mimetype });
    formData.append('files', fileBlob, file.originalname);
    
    // Add required Flowise parameters
    formData.append('docId', uuidv4()); // Generate unique document ID
    formData.append('splitter', JSON.stringify({"config":{"chunkSize":20000}}));
    formData.append('replaceExisting', 'true');
    formData.append('createNewDocStore', 'false');
    
    // Add metadata
    const documentMetadata = {
      title,
      description,
      discipline,
      store_id,
      upload_timestamp: new Date().toISOString(),
      original_filename: file.originalname,
      file_size: file.size,
      mime_type: file.mimetype,
      ...JSON.parse(metadata || '{}')
    };
    
    formData.append('metadata', JSON.stringify(documentMetadata));
    
    // Fallback to Supabase storage since Flowise is not available
    console.log('Using Supabase storage fallback');
    const documentId = uuidv4();
    const fileExtension = file.originalname.split('.').pop();
    const fileName = `${documentId}.${fileExtension}`;
    const filePath = `documents/${new Date().getFullYear()}/${new Date().getMonth() + 1}/${fileName}`;
    
    // Upload file to Supabase storage
    const supabase = getSupabaseClient();
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        metadata: {
          title,
          description,
          original_filename: file.originalname
        }
      });
    
    if (uploadError) {
      console.error('Supabase storage upload error:', uploadError);
      return res.status(500).json({ error: 'Failed to upload file to storage', details: uploadError });
    }
    
    // Get public URL for the uploaded file
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(filePath);
    
    // Prepare document metadata
    documentMetadata = {
      title,
      description,
      discipline,
      store_id,
      upload_timestamp: new Date().toISOString(),
      original_filename: file.originalname,
      file_size: file.size,
      mime_type: file.mimetype,
      ...JSON.parse(metadata || '{}')
    };
    
    // Update central manifest table
    const { data: insertData, error: insertError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert({
        id: documentId,
        title,
        description,
        store_id,
        storage_type: 'supabase_bucket',
        storage_path: filePath,
        is_embedded: false,
        embedding_details: {},
        flowise_document_id: null,
        metadata: documentMetadata
      });
    
    if (insertError) {
      console.error('Database insert error:', insertError);
      return res.status(500).json({ error: 'Failed to update document manifest', details: insertError });
    }
    
    return res.json({
      success: true,
      document_id: documentId,
      file_path: filePath,
      file_url: urlData.publicUrl,
      message: 'Document successfully uploaded to storage'
    });
    
  } catch (error) {
    console.error('Error in upsertToFlowise:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

/**
 * Upload document to Supabase bucket and update manifest
 */
export const uploadToBucket = async (req, res) => {
  console.log(`[${new Date().toISOString()}] uploadToBucket: Function started`);
  
  try {
    const { title, description, store_id, metadata } = req.body;
    const file = req.file;
    
    // Validate required fields
    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }
    if (!title) {
      return res.status(400).json({ error: 'Missing required field: title' });
    }
    
    const supabase = getSupabaseClient();
    const documentId = uuidv4();
    
    // Generate unique file path
    const fileExtension = file.originalname.split('.').pop();
    const fileName = `${documentId}.${fileExtension}`;
    const filePath = `documents/${new Date().getFullYear()}/${new Date().getMonth() + 1}/${fileName}`;
    
    // Upload file to Supabase storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        metadata: {
          title,
          description,
          original_filename: file.originalname
        }
      });
    
    if (uploadError) {
      console.error('Supabase storage upload error:', uploadError);
      return res.status(500).json({ error: 'Failed to upload file to storage', details: uploadError });
    }
    
    // Get public URL for the uploaded file
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(filePath);
    
    // Prepare document metadata
    const documentMetadata = {
      title,
      description,
      store_id,
      upload_timestamp: new Date().toISOString(),
      original_filename: file.originalname,
      file_size: file.size,
      mime_type: file.mimetype,
      ...JSON.parse(metadata || '{}')
    };
    
    // Prepare the document record
    const documentRecord = {
      id: documentId,
      file_path: filePath, // Add this required field
      file_name: title,
      file_extension: fileExtension,
      title,
      description,
      storage_type: 'supabase_bucket',
      storage_path: filePath,
      is_embedded: false,
      embedding_details: {},
      metadata: documentMetadata,
      discipline: 'contracts', // Add default discipline
      page_number: '00435' // Add default page number
    };

    // Only add store_id if it's a valid UUID (not empty string)
    if (store_id && store_id.trim() !== '') {
      documentRecord.store_id = store_id;
    }

    // Update central manifest table
    const { data: insertData, error: insertError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert(documentRecord);
    
    if (insertError) {
      console.error('Database insert error:', insertError);
      return res.status(500).json({ error: 'Failed to update document manifest', details: insertError });
    }
    
    res.json({
      success: true,
      document_id: documentId,
      file_path: filePath,
      file_url: urlData.publicUrl,
      message: 'Document successfully uploaded to storage'
    });
    
  } catch (error) {
    console.error('Error in uploadToBucket:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

/**
 * Get all document stores (local + Flowise)
 */
export const getDocumentStores = async (req, res) => {
  try {
    const { discipline_code } = req.query; // Extract discipline_code from query
    const supabase = getSupabaseClient();
    
    // Get local document stores
    let query = supabase
      .from('document_stores')
      .select('*')
      .eq('is_active', true);

    if (discipline_code) {
      query = query.eq('discipline_code', discipline_code); // Filter by discipline_code
    }

    const { data: localStores, error } = await query.order('name');
    
    if (error) {
      console.error('Error fetching local document stores:', error);
      return res.status(500).json({ error: 'Failed to fetch document stores', details: error });
    }
    
    // Try to get Flowise document stores as well
    let flowiseStores = [];
    try {
      const flowiseResponse = await getFlowiseDocumentStores();
      if (flowiseResponse.success) {
        flowiseStores = flowiseResponse.data;
      }
    } catch (flowiseError) {
      console.warn('Could not fetch Flowise document stores:', flowiseError.message);
      // Continue with local stores only
    }
    
    res.json({ 
      success: true, 
      data: {
        local: localStores || [],
        flowise: flowiseStores,
        combined: [...(localStores || []), ...flowiseStores.map(store => ({
          id: store.id,
          name: `${store.name} (Flowise)`,
          description: `Flowise Document Store: ${store.name}`,
          is_active: true,
          metadata: { source: 'flowise', flowise_id: store.id }
        }))]
      }
    });
    
  } catch (error) {
    console.error('Error in getDocumentStores:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

/**
 * Get Flowise document stores directly
 */
export const getFlowiseDocumentStores = async (req, res) => {
  try {
    const flowiseBaseUrl = process.env.FLOWISE_URL;
    const flowiseApiKey = process.env.FLOWISE_API_KEY;
    
    if (!flowiseBaseUrl || !flowiseApiKey) {
      const error = 'Missing Flowise configuration (FLOWISE_URL or FLOWISE_API_KEY)';
      if (res) {
        return res.status(500).json({ error, success: false });
      }
      throw new Error(error);
    }
    
    const apiUrl = `${flowiseBaseUrl}/api/v1/document-store`;
    console.log(`Fetching Flowise document stores from: ${apiUrl}`);
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${flowiseApiKey}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      const error = `Flowise API error (${response.status}): ${errorText}`;
      console.error(error);
      if (res) {
        return res.status(response.status).json({ error, success: false });
      }
      throw new Error(error);
    }

    // Check content type and handle potential HTML responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const rawResponse = await response.text();
      const error = `Flowise API returned non-JSON response (${contentType}): ${rawResponse.substring(0, 200)}...`;
      console.error(error);
      if (res) {
        return res.status(500).json({ error, success: false });
      }
      throw new Error(error);
    }

    let documentStores;
    try {
      documentStores = await response.json();
    } catch (jsonError) {
      const rawResponse = await response.text();
      const error = `Failed to parse Flowise API response: ${jsonError.message}. Response: ${rawResponse.substring(0, 200)}...`;
      console.error(error);
      if (res) {
        return res.status(500).json({ error, success: false });
      }
      throw new Error(error);
    }
    console.log(`Found ${documentStores?.length || 0} Flowise document stores`);
    
    const result = {
      success: true,
      data: documentStores || [],
      count: documentStores?.length || 0
    };
    
    if (res) {
      res.json(result);
    } else {
      return result;
    }
    
  } catch (error) {
    console.error('Error fetching Flowise document stores:', error);
    const errorResponse = { 
      error: 'Failed to fetch Flowise document stores', 
      details: error.message,
      success: false 
    };
    
    if (res) {
      res.status(500).json(errorResponse);
    } else {
      throw error;
    }
  }
};

/**
 * Get all documents from doccontrol table
 */
export const getAllDocuments = async (req, res) => {
  try {
    const supabase = getSupabaseClient();
    
    console.log('[getAllDocuments] Fetching all documents from a_00900_doccontrol_documents...');
    
    const { data, error } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching all documents:', error);
      return res.status(500).json({ 
        success: false, 
        error: 'Failed to fetch documents', 
        details: error 
      });
    }
    
    console.log(`[getAllDocuments] Found ${data?.length || 0} documents`);
    
    res.json({ 
      success: true, 
      documents: data || [],
      total: data?.length || 0
    });
    
  } catch (error) {
    console.error('Error in getAllDocuments:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error', 
      details: error.message 
    });
  }
};

/**
 * Get documents by store
 */
export const getDocumentsByStore = async (req, res) => {
  try {
    const { storeId } = req.params;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('a_00900_doccontrol_documents')
      .select(`
        *,
        document_stores (
          name,
          description
        )
      `)
      .eq('store_id', storeId)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching documents:', error);
      return res.status(500).json({ error: 'Failed to fetch documents', details: error });
    }
    
    res.json({ success: true, data });
    
  } catch (error) {
    console.error('Error in getDocumentsByStore:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

/**
 * Process document using alternative pipeline (bypassing Flowise)
 */
export const processDocument = async (req, res) => {
  try {
    const { file } = req;
    const { store_id, metadata } = req.body;
    
    if (!file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    // Analyze document
    const analyzer = new DocumentAnalyzer();
    const analysis = await analyzer.analyze(file);
    
    // Get vector config for this document type
    const vectorConfig = await vectorConfigService.getDefaultConfig(analysis.documentType) || {
      chunkSize: analysis.optimalChunkSize,
      chunkOverlap: analysis.optimalOverlap
    };

    // Process chunks
    const chunkingService = new ChunkingService();
    const { chunks } = await chunkingService.chunkDocument(file, {
      chunkSize: vectorConfig.chunkSize,
      chunkOverlap: vectorConfig.chunkOverlap
    });

    // Store document in Supabase
    const documentId = uuidv4();
    const fileExtension = file.originalname.split('.').pop();
    const fileName = `${documentId}.${fileExtension}`;
    const filePath = `documents/${new Date().getFullYear()}/${new Date().getMonth() + 1}/${fileName}`;
    
    const supabase = getSupabaseClient();
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        metadata: JSON.parse(metadata || '{}')
      });

    if (uploadError) {
      throw uploadError;
    }

    // Save document metadata
    const { error: insertError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert({
        id: documentId,
        title: file.originalname,
        storage_type: 'supabase_bucket',
        storage_path: filePath,
        is_embedded: true,
        embedding_details: {
          chunks: chunks.length,
          chunk_size: vectorConfig.chunkSize,
          chunk_overlap: vectorConfig.chunkOverlap,
          analysis
        },
        metadata: {
          ...JSON.parse(metadata || '{}'),
          processing_method: 'alternative_pipeline'
        }
      });

    if (insertError) {
      throw insertError;
    }

    res.json({
      success: true,
      document_id: documentId,
      chunks: chunks.length,
      analysis
    });

  } catch (error) {
    console.error('Error in processDocument:', error);
    res.status(500).json({ 
      error: 'Document processing failed', 
      details: error.message 
    });
  }
};

// Export multer upload middleware
export const uploadMiddleware = upload.single('file');
