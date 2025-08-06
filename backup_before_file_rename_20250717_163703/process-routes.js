import express from 'express';
import { createClient } from '@supabase/supabase-js';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// LangChain loader type detection
const getLangChainLoaderType = (mimeType, fileExtension) => {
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
};

// Get default processing options based on file type
const getDefaultProcessingOptions = (fileType) => {
  const defaults = {
    extract_text: true,
    generate_embeddings: true,
    store_original: true
  };

  // File-type specific defaults
  if (fileType?.startsWith('video/')) {
    defaults.extract_audio = true;
    defaults.extract_frames = true;
    defaults.transcribe_audio = true;
    defaults.frame_extraction_interval = 5; // seconds
  } else if (fileType?.startsWith('audio/')) {
    defaults.transcribe_audio = true;
    defaults.audio_chunking = true;
  } else if (fileType === 'application/pdf') {
    defaults.ocr_enabled = true;
    defaults.extract_images = false;
  } else if (fileType?.includes('word') || fileType?.includes('docx')) {
    defaults.preserve_formatting = true;
    defaults.extract_comments = true;
    defaults.extract_metadata = true;
  } else if (fileType?.startsWith('image/')) {
    defaults.ocr_enabled = true;
    defaults.extract_exif = false;
  }

  return defaults;
};

// Validate unified metadata schema
const validateUnifiedMetadata = (metadata) => {
  const errors = [];
  
  if (!metadata.source || !['ui', 'agent', 'email'].includes(metadata.source)) {
    errors.push('Invalid or missing source');
  }
  
  if (!metadata.content_type) {
    errors.push('Missing content_type');
  }
  
  if (!metadata.original_filename) {
    errors.push('Missing original_filename');
  }
  
  if (!metadata.trace_id) {
    errors.push('Missing trace_id for LangSmith');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

// POST /api/process - File processing endpoint
router.post('/process', async (req, res) => {
  try {
    console.log('=== PROCESS ENDPOINT CALLED ===');
    console.log('Method:', req.method);
    console.log('Content-Type:', req.headers['content-type']);

    // Initialize Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    // Parse the multipart form data
    const form = formidable({
      maxFileSize: 100 * 1024 * 1024, // 100MB limit for video/audio
      keepExtensions: true,
    });

    const [fields, files] = await form.parse(req);

    console.log('=== PARSED FORM DATA ===');
    console.log('Fields:', Object.keys(fields));
    console.log('Files:', Object.keys(files));

    // Extract form data
    const companyId = Array.isArray(fields.companyId) ? fields.companyId[0] : fields.companyId;
    const organizationId = Array.isArray(fields.organizationId) ? fields.organizationId[0] : fields.organizationId;
    const projectId = Array.isArray(fields.projectId) ? fields.projectId[0] : fields.projectId;
    const discipline = Array.isArray(fields.discipline) ? fields.discipline[0] : fields.discipline;
    const department = Array.isArray(fields.department) ? fields.department[0] : fields.department;
    
    // Parse metadata
    let unifiedMetadata = {};
    try {
      if (fields.metadata) {
        const metadataStr = Array.isArray(fields.metadata) ? fields.metadata[0] : fields.metadata;
        unifiedMetadata = JSON.parse(metadataStr);
      }
    } catch (e) {
      console.warn('Failed to parse metadata:', e.message);
      return res.status(400).json({ error: 'Invalid metadata format' });
    }

    // Validate required fields
    if (!companyId || !projectId || !files.file) {
      return res.status(400).json({ 
        error: 'Missing required fields: companyId, projectId, or file' 
      });
    }

    const file = Array.isArray(files.file) ? files.file[0] : files.file;
    
    // Generate IDs for tracking
    const documentId = uuidv4();
    const traceId = unifiedMetadata.trace_id || uuidv4();
    
    // Read file content
    const fileContent = fs.readFileSync(file.filepath);
    const fileName = file.originalFilename || file.newFilename;
    const fileExtension = path.extname(fileName).toLowerCase();
    
    // Detect LangChain loader type
    const loaderType = getLangChainLoaderType(file.mimetype, fileExtension);
    
    // Get default processing options and merge with provided options
    const defaultOptions = getDefaultProcessingOptions(file.mimetype);
    const processingOptions = {
      ...defaultOptions,
      ...unifiedMetadata.processing_options
    };

    // Create enhanced unified metadata
    const enhancedMetadata = {
      // Base metadata
      id: documentId,
      source: unifiedMetadata.source || 'ui',
      timestamp: new Date().toISOString(),
      content_type: file.mimetype,
      original_filename: fileName,
      size_bytes: file.size,
      
      // Processing context
      processing_options: processingOptions,
      
      // LangChain integration
      langchain: {
        loader_type: loaderType,
        chunking_strategy: unifiedMetadata.langchain?.chunking_strategy || 'recursive_character_text_splitter',
        embedding_model: unifiedMetadata.langchain?.embedding_model || 'text-embedding-3-small',
        ...unifiedMetadata.langchain
      },
      
      // System tracking
      trace_id: traceId,
      status: 'pending',
      
      // Preserve original metadata
      ...unifiedMetadata
    };

    // Add media-specific metadata for video/audio files
    if (file.mimetype.startsWith('video/') || file.mimetype.startsWith('audio/')) {
      enhancedMetadata.media = {
        duration_seconds: null, // Will be populated during processing
        frame_rate: file.mimetype.startsWith('video/') ? null : undefined,
        audio_transcribed: processingOptions.transcribe_audio || false,
        keyframes_extracted: processingOptions.extract_frames || false,
        transcription_confidence: null,
        ...unifiedMetadata.media
      };
    }

    // Validate the enhanced metadata
    const validation = validateUnifiedMetadata(enhancedMetadata);
    if (!validation.valid) {
      return res.status(400).json({ 
        error: 'Metadata validation failed',
        details: validation.errors 
      });
    }

    // Generate storage path using existing structure
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    // Get organization and project names for path construction
    const [orgResult, projectResult] = await Promise.all([
      supabase.from('organisations').select('name').eq('id', organizationId).single(),
      supabase.from('projects').select('name').eq('id', projectId).single()
    ]);

    const orgName = orgResult.data?.name || 'unknown-org';
    const projectName = projectResult.data?.name || 'unknown-project';
    const disciplineCode = discipline || '00435';
    const documentType = enhancedMetadata.ui?.documentType || 'general';
    const projectPhase = enhancedMetadata.ui?.projectPhase || 'general';

    // Sanitize path components
    const sanitizedOrg = orgName.replace(/[^a-zA-Z0-9-_]/g, '');
    const sanitizedProject = projectName.replace(/[^a-zA-Z0-9-_]/g, '');
    const sanitizedDiscipline = disciplineCode.replace(/[^a-zA-Z0-9-_]/g, '');
    const sanitizedPhase = projectPhase.replace(/[^a-zA-Z0-9-_]/g, '');
    const sanitizedType = documentType.replace(/[^a-zA-Z0-9-_]/g, '');
    const sanitizedFilename = fileName.replace(/[^a-zA-Z0-9-_.]/g, '');

    const storagePath = `documents/${sanitizedOrg}/${sanitizedProject}/${sanitizedDiscipline}/${sanitizedPhase}/${sanitizedType}/${timestamp}-${sanitizedFilename}`;
    
    console.log('=== UNIFIED PROCESSING PATH ===');
    console.log('Generated path:', storagePath);
    console.log('LangChain loader:', loaderType);
    console.log('Processing options:', processingOptions);
    console.log('Trace ID:', traceId);
    
    // Upload file to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('documents')
      .upload(storagePath, fileContent, {
        contentType: file.mimetype,
        upsert: false
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      return res.status(500).json({ 
        error: 'Failed to upload file to storage',
        details: uploadError.message 
      });
    }

    // Get the public URL for the uploaded file
    const { data: urlData } = supabase.storage
      .from('documents')
      .getPublicUrl(storagePath);

    // Check if companyId exists in companies table, if not, find a default company or set to null
    let validCompanyId = null;
    
    // First, check if the provided companyId exists in companies table
    const { data: companyCheck } = await supabase
      .from('companies')
      .select('id')
      .eq('id', companyId)
      .single();
    
    if (companyCheck) {
      validCompanyId = companyId;
      console.log('Using provided company ID:', validCompanyId);
    } else {
      console.log('Provided company ID not found in companies table, looking for default company...');
      
      // Try to find any active company as a fallback
      const { data: defaultCompany } = await supabase
        .from('companies')
        .select('id')
        .eq('active', true)
        .limit(1)
        .single();
      
      if (defaultCompany) {
        validCompanyId = defaultCompany.id;
        console.log('Using default company ID:', validCompanyId);
      } else {
        console.log('No companies found, setting company_id to null');
        validCompanyId = null;
      }
    }

    // Prepare document record for database
    const documentRecord = {
      // Core document fields
      file_path: storagePath,
      file_name: enhancedMetadata.ui?.title || fileName,
      file_extension: fileExtension.replace('.', ''),
      discipline: department?.toLowerCase() || 'contracts',
      page_number: disciplineCode,
      status: 'draft',
      
      // Organization/company fields - only include company_id if we have a valid one
      organization_id: organizationId,
      ...(validCompanyId && { company_id: validCompanyId }),
      
      // Storage configuration
      storage_type: 'supabase_bucket',
      storage_path: storagePath,
      
      // Processing status
      is_embedded: false,
      embedding_details: {
        langchain_loader: loaderType,
        processing_options: processingOptions,
        trace_id: traceId
      },
      
      // Counters (will be updated after processing)
      total_chunks: 0,
      total_characters: 0,
      
      // Additional fields
      title: enhancedMetadata.ui?.title || fileName,
      original_filename: fileName,
      size: file.size,
      storage_url: urlData.publicUrl,
      category_id: null,
      metadata: enhancedMetadata
    };

    console.log('=== DOCUMENT RECORD DEBUG ===');
    console.log('Document record to insert:', JSON.stringify(documentRecord, null, 2));

    // Insert document record into database
    const { data: docData, error: docError } = await supabase
      .from('a_0900_doccontrol_documents')
      .insert([documentRecord])
      .select()
      .single();

    if (docError) {
      console.error('Database insert error:', docError);
      return res.status(500).json({ 
        error: 'Failed to update document manifest',
        details: docError
      });
    }

    // Create initial version record
    const versionRecord = {
      document_id: docData.id,
      version_number: 1,
      file_path: storagePath,
      changes_summary: 'Initial upload with LangChain processing'
    };

    const { error: versionError } = await supabase
      .from('a_0900_doccontrol_document_versions')
      .insert([versionRecord]);

    if (versionError) {
      console.warn('Failed to create version record:', versionError.message);
    }

    // Integrate actual LangChain processing
    console.log('=== LANGCHAIN PROCESSING INTEGRATION ===');
    console.log('Using loader:', loaderType);
    console.log('Processing options:', processingOptions);
    console.log('Trace ID:', traceId);

    // Import and initialize LangChain processing service
    let langchainProcessingService;
    try {
      const { default: LangChainProcessingService } = await import('../../services/langchainProcessingService.js');
      langchainProcessingService = LangChainProcessingService;
    } catch (importError) {
      console.warn('LangChain processing service not available:', importError.message);
      // Continue without LangChain processing
    }

    // Get user's LangChain settings for processing
    let userSettings = {};
    try {
      // TODO: Fetch user's actual LangChain settings from database
      // For now, use defaults
      userSettings = {
        llm_provider: 'openai',
        llm_model: 'gpt-4o-mini',
        embedding_provider: 'openai',
        embedding_model: 'text-embedding-3-small',
        text_chunk_size: 1000,
        text_chunk_overlap: 200,
        text_separators: ['\n\n', '\n', ' ', ''],
        enable_embeddings: true,
        enable_summarization: false,
        enable_keyword_extraction: false,
        enable_entity_extraction: false,
        langsmith_enabled: false,
        langsmith_project_name: 'simandou-ai-bundle'
      };
    } catch (settingsError) {
      console.warn('Could not load user LangChain settings:', settingsError.message);
    }

    // Start LangChain processing if service is available
    if (langchainProcessingService && processingOptions.generate_embeddings !== false) {
      try {
        console.log('🚀 Starting LangChain processing...');
        
        // Process document asynchronously
        const processingResult = await langchainProcessingService.processDocument({
          documentId: docData.id,
          filePath: storagePath,
          metadata: enhancedMetadata,
          userSettings
        });

        if (processingResult.success) {
          console.log('✅ LangChain processing completed successfully');
          
          // Update document with LangChain processing results
          const { error: updateError } = await supabase
            .from('a_0900_doccontrol_documents')
            .update({
              langchain_loader_type: loaderType,
              langchain_trace_id: traceId,
              langchain_processing_status: 'completed',
              langchain_processed_at: new Date().toISOString()
            })
            .eq('id', docData.id);

          if (updateError) {
            console.warn('Could not update document with LangChain results:', updateError.message);
          }
        } else {
          console.error('❌ LangChain processing failed:', processingResult.error);
          
          // Update document with failure status
          await supabase
            .from('a_0900_doccontrol_documents')
            .update({
              langchain_processing_status: 'failed',
              langchain_metadata: {
                ...enhancedMetadata,
                error: processingResult.error,
                failed_at: new Date().toISOString()
              }
            })
            .eq('id', docData.id);
        }
      } catch (processingError) {
        console.error('❌ LangChain processing error:', processingError);
        
        // Update document with error status
        await supabase
          .from('a_0900_doccontrol_documents')
          .update({
            langchain_processing_status: 'failed',
            langchain_metadata: {
              ...enhancedMetadata,
              error: processingError.message,
              failed_at: new Date().toISOString()
            }
          })
          .eq('id', docData.id);
      }
    } else {
      console.log('⏭️ Skipping LangChain processing (service unavailable or disabled)');
      
      // Update document with basic LangChain metadata
      await supabase
        .from('a_0900_doccontrol_documents')
        .update({
          langchain_loader_type: loaderType,
          langchain_trace_id: traceId,
          langchain_processing_status: 'skipped',
          langchain_metadata: enhancedMetadata
        })
        .eq('id', docData.id);
    }

    // Clean up temporary file
    try {
      fs.unlinkSync(file.filepath);
    } catch (e) {
      console.warn('Failed to clean up temp file:', e.message);
    }

    // Return success response with unified format
    return res.status(200).json({
      success: true,
      document_id: docData.id,
      processing_status: 'completed', // Will be 'pending' when actual processing is implemented
      trace_id: traceId,
      document: {
        id: docData.id,
        file_path: storagePath,
        storage_url: urlData.publicUrl,
        title: enhancedMetadata.ui?.title || fileName,
        company_id: companyId,
        organization_id: organizationId,
        langchain_loader: loaderType,
        processing_options: processingOptions
      },
      vector_store_refs: [], // Will be populated when vector storage is implemented
      message: 'File uploaded and queued for LangChain processing'
    });

  } catch (error) {
    console.error('Unified processing error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

export default router;
