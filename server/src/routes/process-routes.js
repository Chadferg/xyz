import express from 'express';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { getSupabaseServerClient } from '../utils/supabase-server-client.js';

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
    // [Email Debug] Initial entry point log - this should always appear if endpoint is hit
    console.log('[Email Debug] === PROCESS ENDPOINT CALLED ===');
    console.log('[Email Debug] Method:', req.method);
    console.log('[Email Debug] Content-Type:', req.headers['content-type']);
    
    // Parse the multipart form data
    const form = formidable({
      maxFileSize: 100 * 1024 * 1024, // 100MB limit for video/audio
      keepExtensions: true,
    });

    const [fields, files] = await form.parse(req);

    // Initialize Supabase client for this request
    const supabase = getSupabaseServerClient(req);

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

    // Clean n8n email format (converts [["email@domain.com"]] to "email@domain.com")
    const cleanN8nEmailFormat = (emailField) => {
      console.log('[Email logs etc] 🧹 cleanN8nEmailFormat called with:', emailField, 'type:', typeof emailField); // [Email logs etc]
      if (!emailField) return null;
      
      try {
        // If it's a string that looks like JSON array format
        if (typeof emailField === 'string' && emailField.startsWith('[[') && emailField.endsWith(']]')) {
          console.log('[Email logs etc] 🎯 Detected n8n format, parsing...'); // [Email logs etc]
          const parsed = JSON.parse(emailField);
          console.log('[Email logs etc] 📋 Parsed result:', parsed); // [Email logs etc]
          if (Array.isArray(parsed) && Array.isArray(parsed[0]) && parsed[0].length > 0) {
            const cleanedEmail = parsed[0][0];
            console.log('[Email logs etc] ✅ Extracted email from n8n format:', cleanedEmail); // [Email logs etc]
            return cleanedEmail; // Extract the first email from [[email]]
          }
        }
        
        // If it's already a clean email string
        if (typeof emailField === 'string' && emailField.includes('@')) {
          console.log('[Email logs etc] ✅ Email already clean:', emailField); // [Email logs etc]
          return emailField;
        }
        
        console.log('[Email logs etc] ⚠️ Unrecognized email format, returning as-is:', emailField); // [Email logs etc]
        return emailField;
      } catch (error) {
        console.log('[Email logs etc] ❌ Error parsing email format:', error.message, 'returning as-is'); // [Email logs etc]
        return emailField; // Return as-is if parsing fails
      }
    };

    // Clean n8n email formats in metadata
    console.log('[Email logs etc] 🧹 Original metadata emails:'); // [Email logs etc]
    console.log('[Email logs etc] - sender_email:', unifiedMetadata.sender_email); // [Email logs etc]
    console.log('[Email logs etc] - recipient_email:', unifiedMetadata.recipient_email); // [Email logs etc]
    
    if (unifiedMetadata.sender_email) {
      const originalSender = unifiedMetadata.sender_email;
      unifiedMetadata.sender_email = cleanN8nEmailFormat(unifiedMetadata.sender_email);
      console.log('[Email logs etc] 🔄 Sender email cleaned:', originalSender, '→', unifiedMetadata.sender_email); // [Email logs etc]
    }
    if (unifiedMetadata.recipient_email) {
      const originalRecipient = unifiedMetadata.recipient_email;
      unifiedMetadata.recipient_email = cleanN8nEmailFormat(unifiedMetadata.recipient_email);
      console.log('[Email logs etc] 🔄 Recipient email cleaned:', originalRecipient, '→', unifiedMetadata.recipient_email); // [Email logs etc]
    }
    
    console.log('[Email logs etc] 🧹 Final cleaned metadata emails:'); // [Email logs etc]
    console.log('[Email logs etc] - sender_email:', unifiedMetadata.sender_email); // [Email logs etc]
    console.log('[Email logs etc] - recipient_email:', unifiedMetadata.recipient_email); // [Email logs etc]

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
      supabase.from('organizations').select('name').eq('id', organizationId).single(),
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
    
    // For emails, skip storage upload and process directly
    let uploadData = null;
    let storageUrl = null;
    
    if (unifiedMetadata.source !== 'email') {
      // Upload file to Supabase Storage (for non-email files)
      const { data: uploadResult, error: uploadError } = await supabase.storage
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
      uploadData = uploadResult;
      
      // Get the public URL for the uploaded file
      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(storagePath);
      storageUrl = urlData.publicUrl;
    } else {
      console.log('[Email logs etc] Skipping storage upload for email, processing directly'); // [Email logs etc]
      storageUrl = `memory://${storagePath}`; // Virtual URL for emails
    }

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
      storage_url: storageUrl,
      category_id: null,
      metadata: enhancedMetadata
    };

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

    let extractedEmailMetadata = {};
    let extractedUserId = null;
    let processingResult = null;
    let docData = null; // To hold the inserted document/email data

    if (unifiedMetadata.source === 'email') {
      console.log('[Email logs etc] === PROCESSING EMAIL SOURCE ==='); // [Email logs etc]

      // Start LangChain processing for email to get cleaned content and metadata
      if (langchainProcessingService && processingOptions.generate_embeddings !== false) {
        try {
          console.log('[Email logs etc] 🚀 Starting LangChain processing for email...'); // [Email logs etc]
          processingResult = await langchainProcessingService.processDocument({
            documentId,
            filePath: storagePath,
            metadata: {
              ...enhancedMetadata,
              email_content: fileContent.toString('utf8') // Pass email content directly
            },
            userSettings
          });

          if (processingResult.success) {
            console.log('[Email logs etc] ✅ LangChain processing completed successfully for email'); // [Email logs etc]
            extractedEmailMetadata = processingResult.extractedEmailMetadata || {};
            extractedUserId = processingResult.extractedUserId || null;
            console.log('[Email logs etc] Received extractedEmailMetadata from service:', extractedEmailMetadata); // [Email logs etc]
            console.log('[Email logs etc] Received extractedUserId from service:', extractedUserId); // [Email logs etc]
          } else {
            console.error('[Email logs etc] ❌ LangChain processing failed for email:', processingResult.error); // [Email logs etc]
            // Even if processing failed, preserve any extracted data
            if (processingResult.extractedEmailMetadata) {
              extractedEmailMetadata = processingResult.extractedEmailMetadata;
              console.log('[Email logs etc] 📧 Preserving extracted email metadata despite processing failure'); // [Email logs etc]
            }
            if (processingResult.extractedUserId) {
              extractedUserId = processingResult.extractedUserId;
              console.log('[Email logs etc] 👤 Preserving extracted user_id despite processing failure:', extractedUserId); // [Email logs etc]
            }
          }
        } catch (processingError) {
          console.error('[Email logs etc] ❌ LangChain processing error for email:', processingError); // [Email logs etc]
        }
      } else {
        console.log('[Email logs etc] ⏭️ Skipping LangChain processing for email (service unavailable or disabled)'); // [Email logs etc]
      }

      // Ensure all email fields are properly cleaned from n8n format
      const cleanedSenderEmail = extractedEmailMetadata.sender_email || cleanN8nEmailFormat(unifiedMetadata.sender_email) || null;
      const cleanedRecipientEmail = extractedEmailMetadata.recipient_email || cleanN8nEmailFormat(unifiedMetadata.recipient_email) || null;
      
      console.log('[Email logs etc] 🔧 Final email field cleaning:'); // [Email logs etc]
      console.log('[Email logs etc] - extractedEmailMetadata.sender_email:', extractedEmailMetadata.sender_email); // [Email logs etc]
      console.log('[Email logs etc] - extractedEmailMetadata.recipient_email:', extractedEmailMetadata.recipient_email); // [Email logs etc]
      console.log('[Email logs etc] - unifiedMetadata.sender_email (original):', unifiedMetadata.sender_email); // [Email logs etc]
      console.log('[Email logs etc] - unifiedMetadata.recipient_email (original):', unifiedMetadata.recipient_email); // [Email logs etc]
      console.log('[Email logs etc] - cleanedSenderEmail (final):', cleanedSenderEmail); // [Email logs etc]
      console.log('[Email logs etc] - cleanedRecipientEmail (final):', cleanedRecipientEmail); // [Email logs etc]

      // The LangChain service should have already created the email record
      // Let's check if it exists and wait a bit more if needed
      console.log('[Email logs etc] 🔄 Checking for LangChain-created email record for ID:', documentId); // [Email logs etc]
      
      // Wait a bit longer to ensure LangChain processing completes
      await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3 seconds
      
      // Check if LangChain service created the email record
      console.log('[Email logs etc] 🔍 Checking if LangChain service created email record for ID:', documentId); // [Email logs etc]
      const { data: existingEmail, error: fetchError } = await supabase
        .from('emails')
        .select('*')
        .eq('id', documentId)
        .single();
        
      if (fetchError && fetchError.code !== 'PGRST116') {
        console.warn('[Email logs etc] Error checking for existing email:', fetchError.message); // [Email logs etc]
      } else if (existingEmail) {
        docData = existingEmail; // Use the LangChain-created email
        console.log('[Email logs etc] ✅ Found LangChain-created email record with user_id:', docData.user_id); // [Email logs etc]
        console.log('[Email logs etc] ✅ LangChain populated recipient_name:', docData.recipient_name); // [Email logs etc]
        console.log('[Email logs etc] ✅ LangChain populated sender_name:', docData.sender_name); // [Email logs etc]
        console.log('[Email logs etc] ✅ Full email record:', JSON.stringify(docData, null, 2)); // [Email logs etc]
      } else {
        // LangChain service failed to create email record, create it manually with proper data
        console.log('[Email logs etc] ⚠️ LangChain service did not create email record, creating it manually...'); // [Email logs etc]
        
        // Prepare email record for the 'emails' table with cleaned data
        const emailRecord = {
          id: documentId, // Use the generated documentId as email ID
          user_id: extractedUserId || processingResult?.extractedUserId || null,
          account_id: unifiedMetadata.account_id || null,
          thread_id: unifiedMetadata.thread_id || null,
          message_id: unifiedMetadata.message_id || null,
          provider_thread_id: unifiedMetadata.provider_thread_id || null,
          subject: extractedEmailMetadata.subject || unifiedMetadata.subject || fileName,
          sender_email: cleanedSenderEmail,
          sender_name: extractedEmailMetadata.sender_name || unifiedMetadata.sender_name || null,
          recipient_email: cleanedRecipientEmail,
          recipient_name: extractedEmailMetadata.recipient_name || unifiedMetadata.recipient_name || null,
          cc_emails: unifiedMetadata.cc_emails || [],
          bcc_emails: unifiedMetadata.bcc_emails || [],
          reply_to_email: unifiedMetadata.reply_to_email || null,
          body_text: processingResult?.cleanedEmailContent || fileContent.toString('utf8'),
          body_html: unifiedMetadata.body_html || null,
          snippet: unifiedMetadata.snippet || null,
          sent_date: unifiedMetadata.sent_date || new Date().toISOString(),
          received_date: unifiedMetadata.received_date || new Date().toISOString(),
          is_read: unifiedMetadata.is_read || false,
          is_flagged: unifiedMetadata.is_flagged || false,
          is_important: unifiedMetadata.is_important || false,
          is_draft: unifiedMetadata.is_draft || false,
          is_sent: unifiedMetadata.is_sent || false,
          is_archived: unifiedMetadata.is_archived || false,
          is_deleted: unifiedMetadata.is_deleted || false,
          is_spam: unifiedMetadata.is_spam || false,
          has_attachments: unifiedMetadata.has_attachments || (file.size > 0 && file.originalFilename !== 'email.txt'),
          attachment_count: unifiedMetadata.attachment_count || (file.size > 0 && file.originalFilename !== 'email.txt' ? 1 : 0),
          priority: unifiedMetadata.priority || 'normal',
          labels: unifiedMetadata.labels || [],
          ai_summary: processingResult?.summary || null,
          ai_sentiment: unifiedMetadata.ai_sentiment || null,
          ai_priority_score: unifiedMetadata.ai_priority_score || null,
          ai_action_items: unifiedMetadata.ai_action_items || [],
          ai_entities: processingResult?.entities || [],
          ai_processed_at: processingResult?.langchain_processed_at || null,
          provider_data: unifiedMetadata.provider_data || {},
          search_vector: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        console.log('[Email logs etc] Email record to insert:', JSON.stringify(emailRecord, null, 2)); // [Email logs etc]

        // Insert email record into the 'emails' table
        const { data: insertedEmailData, error: emailInsertError } = await supabase
          .from('emails')
          .insert([emailRecord])
          .select()
          .single();

        if (emailInsertError) {
          console.error('[Email logs etc] Database insert error for email:', emailInsertError); // [Email logs etc]
          return res.status(500).json({ 
            error: 'Failed to insert email record',
            details: emailInsertError.message 
          });
        }
        docData = insertedEmailData; // Set docData to the inserted email record
        console.log('[Email logs etc] Successfully inserted email record. Inserted data:', docData); // [Email logs etc]
      }

      // Update the email record with LangChain processing status if it was skipped
      if (!processingResult) {
        console.log('[Email logs etc] LangChain processing skipped, updating email record with skipped status.'); // [Email logs etc]
        await supabase
          .from('emails')
          .update({
            ai_processed_at: new Date().toISOString(),
            ai_summary: null, // Clear if skipped
            ai_entities: [], // Clear if skipped
            // Add other fields that would be populated by LangChain if needed
          })
          .eq('id', docData.id);
      }

    } else {
      console.log('[Email logs etc] === PROCESSING NON-EMAIL SOURCE ==='); // [Email logs etc]
      // Existing logic for non-email documents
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
        storage_url: storageUrl,
        category_id: null,
        metadata: enhancedMetadata
      };

      console.log('[Email logs etc] Document record to insert:', JSON.stringify(documentRecord, null, 2)); // [Email logs etc]

      // Insert document record into database
      const { data: insertedDocData, error: docInsertError } = await supabase
        .from('a_00900_doccontrol_documents')
        .insert([documentRecord])
        .select()
        .single();

      if (docInsertError) {
        console.error('[Email logs etc] Database insert error:', docInsertError); // [Email logs etc]
        return res.status(500).json({ 
          error: 'Failed to update document manifest',
          details: docInsertError
        });
      }
      docData = insertedDocData; // Set docData to the inserted document record
      console.log('[Email logs etc] Successfully inserted document record. Inserted data:', docData); // [Email logs etc]

      // Start LangChain processing if service is available
      if (langchainProcessingService && processingOptions.generate_embeddings !== false) {
        try {
          console.log('[Email logs etc] 🚀 Starting LangChain processing...'); // [Email logs etc]
          
          // Process document asynchronously
          processingResult = await langchainProcessingService.processDocument({
            documentId: docData.id,
            filePath: storagePath,
            metadata: enhancedMetadata,
            userSettings
          });

          if (processingResult.success) {
            console.log('[Email logs etc] ✅ LangChain processing completed successfully'); // [Email logs etc]
            extractedEmailMetadata = processingResult.extractedEmailMetadata || {};
            extractedUserId = processingResult.extractedUserId || null;
            
            // Update document with LangChain processing results
            const { error: updateError } = await supabase
              .from('a_00900_doccontrol_documents')
              .update({
                langchain_loader_type: loaderType,
                langchain_trace_id: traceId,
                langchain_processing_status: 'completed',
                langchain_processed_at: new Date().toISOString()
              })
              .eq('id', docData.id);

            if (updateError) {
              console.warn('[Email logs etc] Could not update document with LangChain results:', updateError.message); // [Email logs etc]
            }
          } else {
            console.error('[Email logs etc] ❌ LangChain processing failed:', processingResult.error); // [Email logs etc]
            
            // Update document with failure status
            await supabase
              .from('a_00900_doccontrol_documents')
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
          console.error('[Email logs etc] ❌ LangChain processing error:', processingError); // [Email logs etc]
          
          // Update document with error status
          await supabase
            .from('a_00900_doccontrol_documents')
            .update({
              langchain_processing_status: 'failed',
              langchain_metadata: {
                ...enhancedMetadata,
                error: processingError.message,
                failed_at: new Date().toISOString()
              }
            })
            .eq('id', documentId);
        }
      } else {
        console.log('[Email logs etc] ⏭️ Skipping LangChain processing (service unavailable or disabled)'); // [Email logs etc]
        
        // Update document with basic LangChain metadata
        await supabase
          .from('a_00900_doccontrol_documents')
          .update({
            langchain_loader_type: loaderType,
            langchain_trace_id: traceId,
            langchain_processing_status: 'skipped',
            langchain_metadata: enhancedMetadata
          })
          .eq('id', documentId);
      }
    }

    // Create initial version record (for both emails and documents)
    const versionRecord = {
      document_id: docData.id, // Use the ID from the inserted record (email or document)
      version_number: 1,
      file_path: storagePath,
      changes_summary: 'Initial upload with LangChain processing'
    };

    console.log('[Email logs etc] Version record to insert:', JSON.stringify(versionRecord, null, 2)); // [Email logs etc]
    const { error: versionError } = await supabase
      .from('a_00900_doccontrol_document_versions')
      .insert([versionRecord]);

    if (versionError) {
      console.warn('[Email logs etc] Failed to create version record:', versionError.message); // [Email logs etc]
    } else {
      console.log('[Email logs etc] Successfully created version record.'); // [Email logs etc]
    }

    // Clean up temporary file
    try {
      fs.unlinkSync(file.filepath);
      console.log('[Email logs etc] Cleaned up temporary file.'); // [Email logs etc]
    } catch (e) {
      console.warn('[Email logs etc] Failed to clean up temp file:', e.message); // [Email logs etc]
    }

    // Return success response with unified format
    return res.status(200).json({
      success: true,
      document_id: docData.id,
      processing_status: processingResult?.langchain_processing_status || 'completed',
      trace_id: traceId,
      document: {
        id: docData.id,
        file_path: storagePath,
        storage_url: storageUrl,
        title: extractedEmailMetadata.subject || enhancedMetadata.ui?.title || fileName,
        company_id: companyId,
        organization_id: organizationId,
        user_id: extractedUserId,
        langchain_loader: loaderType,
        processing_options: processingOptions,
        email_metadata: extractedEmailMetadata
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
