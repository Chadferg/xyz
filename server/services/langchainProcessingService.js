/**
 * LangChain Processing Service
 * Handles document processing, embedding generation, and vector storage
 */

import { v4 as uuidv4 } from 'uuid';
import { createClient } from '@supabase/supabase-js';
import langchainRecordManager from './langchainRecordManager.js';

class LangChainProcessingService {
  constructor(supabaseClient = null) {
    this.supabase = supabaseClient;
    this.initialized = false;
    if (supabaseClient) {
      console.log('✅ LangChain Processing Service initialized with provided Supabase client');
      this.initialized = true;
    }
  }

  /**
   * Clean n8n email format (converts [["email@domain.com"]] to "email@domain.com")
   * @param {any} emailField - The email field that might be in n8n format
   * @returns {string|null} The cleaned email address or null
   */
  static cleanN8nEmailFormat(emailField) {
    console.log('[Email logs etc] 🧹 LangChain cleanN8nEmailFormat called with:', emailField, 'type:', typeof emailField); // [Email logs etc]
    if (!emailField) return null;
    
    try {
      // If it's a string that looks like JSON array format
      if (typeof emailField === 'string' && emailField.startsWith('[[') && emailField.endsWith(']]')) {
        console.log('[Email logs etc] 🎯 LangChain detected n8n format, parsing...'); // [Email logs etc]
        const parsed = JSON.parse(emailField);
        console.log('[Email logs etc] 📋 LangChain parsed result:', parsed); // [Email logs etc]
        if (Array.isArray(parsed) && Array.isArray(parsed[0]) && parsed[0].length > 0) {
          const cleanedEmail = parsed[0][0];
          console.log('[Email logs etc] ✅ LangChain extracted email from n8n format:', cleanedEmail); // [Email logs etc]
          return cleanedEmail; // Extract the first email from [[email]]
        }
      }
      
      // If it's already a clean email string
      if (typeof emailField === 'string' && emailField.includes('@')) {
        console.log('[Email logs etc] ✅ LangChain email already clean:', emailField); // [Email logs etc]
        return emailField;
      }
      
      console.log('[Email logs etc] ⚠️ LangChain unrecognized email format, returning as-is:', emailField); // [Email logs etc]
      return emailField;
    } catch (error) {
      console.log('[Email logs etc] ❌ LangChain error parsing email format:', error.message, 'returning as-is'); // [Email logs etc]
      return emailField; // Return as-is if parsing fails
    }
  }

  /**
   * Cleans forwarded email content by removing forwarding headers and extracting the original message.
   * @param {string} emailText - The raw email text, potentially including forwarding headers.
   * @returns {string} The cleaned original email content.
   */
  static cleanForwardedEmail(emailText) {
    console.log('[Email logs etc] Raw email text (first 500 chars):', emailText.substring(0, 500)); // [Email logs etc]
    
    // Split the email into lines for processing
    const lines = emailText.split('\n');
    const cleanedLines = [];
    let foundActualContent = false;
    let skipForwardingHeaders = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmedLine = line.trim();

      // Detect common forwarding header patterns
      if (
        trimmedLine.startsWith('---------- Forwarded message') ||
        trimmedLine.match(/^From: .+ <.+>$/) ||
        trimmedLine.match(/^Date: .+$/) ||
        trimmedLine.match(/^Subject: .+$/) ||
        trimmedLine.match(/^To: .+ <.+>$/) ||
        trimmedLine.match(/^On .+ at .+, .+ wrote:$/) ||
        trimmedLine.match(/^-{5,}/) || // Multiple dashes
        (trimmedLine.startsWith('From:') && !foundActualContent) ||
        (trimmedLine.startsWith('Sent:') && !foundActualContent) ||
        (trimmedLine.startsWith('To:') && !foundActualContent) ||
        (trimmedLine.startsWith('Cc:') && !foundActualContent) ||
        (trimmedLine.startsWith('Bcc:') && !foundActualContent)
      ) {
        skipForwardingHeaders = true;
        continue;
      }

      // Skip empty lines immediately after forwarding headers
      if (skipForwardingHeaders && trimmedLine === '') {
        continue;
      }

      // If we encounter actual content, stop skipping
      if (trimmedLine.length > 0 && !skipForwardingHeaders) {
        foundActualContent = true;
      }

      // Once we find actual content, include all subsequent lines
      if (foundActualContent || (trimmedLine.length > 0 && !skipForwardingHeaders)) {
        cleanedLines.push(line);
        foundActualContent = true;
        skipForwardingHeaders = false;
      }
    }

    const cleanedText = cleanedLines.join('\n').trim();
    console.log('[Email logs etc] Cleaned email text (first 500 chars):', cleanedText.substring(0, 500)); // [Email logs etc]
    return cleanedText || emailText; // Return original if cleaning results in empty text
  }

  /**
   * Extracts key metadata (subject, sender, recipient) from cleaned email text.
   * This is a simplified parser and might need enhancement for complex email formats.
   * @param {string} cleanedEmailText - The email text after removing forwarding headers.
   * @returns {Object} An object containing extracted subject, sender_email, sender_name, recipient_email, recipient_name.
   */
  static extractEmailMetadata(cleanedEmailText) {
    console.log('[Email logs etc] Starting extractEmailMetadata for text (first 500 chars):', cleanedEmailText.substring(0, 500)); // [Email logs etc]
    const metadata = {
      subject: null,
      sender_email: null,
      sender_name: null,
      recipient_email: null,
      recipient_name: null,
    };

    // Extract Subject
    const subjectMatch = cleanedEmailText.match(/^Subject: (.+)/m);
    if (subjectMatch) {
      metadata.subject = subjectMatch[1].trim();
      console.log('[Email logs etc] Subject match:', subjectMatch[0]); // [Email logs etc]
    }

    // Extract From (Sender)
    const fromMatch = cleanedEmailText.match(/^From: (.+?)( <(.+?)>)?$/m);
    if (fromMatch) {
      metadata.sender_name = fromMatch[1].trim();
      metadata.sender_email = fromMatch[3] ? fromMatch[3].trim() : fromMatch[1].trim(); // Use email if available, otherwise name
      if (metadata.sender_email.includes('<') && metadata.sender_email.includes('>')) {
        const emailOnlyMatch = metadata.sender_email.match(/<(.+)>/);
        if (emailOnlyMatch) {
          metadata.sender_email = emailOnlyMatch[1].trim();
        }
      }
      console.log('[Email logs etc] From match:', fromMatch[0]); // [Email logs etc]
    }

    // Extract To (Recipient) - simplified for single recipient
    const toMatch = cleanedEmailText.match(/^To: (.+?)( <(.+?)>)?$/m);
    if (toMatch) {
      metadata.recipient_name = toMatch[1].trim();
      metadata.recipient_email = toMatch[3] ? toMatch[3].trim() : toMatch[1].trim(); // Use email if available, otherwise name
      if (metadata.recipient_email.includes('<') && metadata.recipient_email.includes('>')) {
        const emailOnlyMatch = metadata.recipient_email.match(/<(.+)>/);
        if (emailOnlyMatch) {
          metadata.recipient_email = emailOnlyMatch[1].trim();
        }
      }
      console.log('[Email logs etc] To match:', toMatch[0]); // [Email logs etc]
    }
    console.log('[Email logs etc] Final extracted metadata:', metadata); // [Email logs etc]
    return metadata;
  }

  async initialize() {
    if (this.initialized) return;

    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY
    );

    this.initialized = true;
    console.log('✅ LangChain Processing Service initialized');
  }

  /**
   * Process a document with LangChain
   * @param {Object} params - Processing parameters
   * @param {string} params.documentId - Document ID
   * @param {string} params.filePath - Path to the file
   * @param {Object} params.metadata - Document metadata
   * @param {Object} params.userSettings - User's LangChain settings
   */
  async processDocument({ documentId, filePath, metadata, userSettings }) {
    if (!this.initialized) await this.initialize();

    console.log(`🔄 Starting LangChain processing for document: ${documentId}`);

    try {
      // Update document status to processing
      await this.updateDocumentStatus(documentId, 'processing');

      let cleanedEmailContent = null;
      let extractedEmailMetadata = {};
      let extractedUserId = null;

      if (metadata.source === 'email') {
        console.log(`📧 Detected email source. Using provided email content for cleaning`);
        
        // For emails, use the provided content from the processing job config
        let rawEmailText = null;
        if (metadata.email_content) {
          rawEmailText = metadata.email_content;
          console.log('[Email logs etc] Using email content from metadata'); // [Email logs etc]
        } else {
          // Fallback: try to get from storage if available
          console.log(`[Email logs etc] Trying to fetch from storage: ${filePath}`); // [Email logs etc]
          const { data, error: downloadError } = await this.supabase.storage
            .from('documents')
            .download(filePath);

          if (downloadError) {
            console.error('[Email logs etc] Storage download failed, but this is expected for emails'); // [Email logs etc]
            throw new Error(`Email content not provided in metadata and storage download failed: ${downloadError.message}`);
          }
          rawEmailText = await data.text();
        }

        cleanedEmailContent = LangChainProcessingService.cleanForwardedEmail(rawEmailText);
        console.log('✅ Email content cleaned.');

        // Extract email metadata from the cleaned content
        extractedEmailMetadata = LangChainProcessingService.extractEmailMetadata(cleanedEmailContent);
        console.log('[Email logs etc] Extracted email metadata:', extractedEmailMetadata); // [Email logs etc]

        // Attempt to find user_id based on recipient_email first, then sender_email
        console.log(`[Email logs etc] 🔍 EXTRACTED EMAIL ADDRESSES:`); // [Email logs etc]
        console.log(`[Email logs etc] - recipient_email: "${extractedEmailMetadata.recipient_email}" (type: ${typeof extractedEmailMetadata.recipient_email})`); // [Email logs etc]
        console.log(`[Email logs etc] - sender_email: "${extractedEmailMetadata.sender_email}" (type: ${typeof extractedEmailMetadata.sender_email})`); // [Email logs etc]
        console.log(`[Email logs etc] - Full extracted metadata:`, JSON.stringify(extractedEmailMetadata, null, 2)); // [Email logs etc]
        
        let emailToLookup = null;
        let lookupType = null;
        
        if (extractedEmailMetadata.recipient_email && extractedEmailMetadata.recipient_email.includes('@')) {
          emailToLookup = extractedEmailMetadata.recipient_email;
          lookupType = 'RECIPIENT';
          console.log(`[Email logs etc] ✅ Attempting to find user_id for RECIPIENT email: "${emailToLookup}"`); // [Email logs etc]
        } else if (extractedEmailMetadata.sender_email && extractedEmailMetadata.sender_email.includes('@')) {
          emailToLookup = extractedEmailMetadata.sender_email;
          lookupType = 'SENDER';
          console.log(`[Email logs etc] ✅ Attempting to find user_id for SENDER email: "${emailToLookup}"`); // [Email logs etc]
        } else {
          console.log('[Email logs etc] ❌ No valid email found in metadata to lookup user_id.'); // [Email logs etc]
          console.log(`[Email logs etc] Available metadata keys: ${Object.keys(extractedEmailMetadata)}`); // [Email logs etc]
          console.log(`[Email logs etc] Recipient email check:`, extractedEmailMetadata.recipient_email, 'includes @:', extractedEmailMetadata.recipient_email?.includes('@')); // [Email logs etc]
          console.log(`[Email logs etc] Sender email check:`, extractedEmailMetadata.sender_email, 'includes @:', extractedEmailMetadata.sender_email?.includes('@')); // [Email logs etc]
        }

        if (emailToLookup) {
          console.log(`[Email logs etc] 🔍 DATABASE LOOKUP for ${lookupType} email: "${emailToLookup}"`); // [Email logs etc]
          console.log(`[Email logs etc] Query: SELECT user_id, email, role, employer FROM user_management WHERE email = '${emailToLookup}'`); // [Email logs etc]
          
          const { data: userData, error: userError } = await this.supabase
            .from('user_management')
            .select('user_id, email, first_name, last_name, display_name, full_name, job_title, department, employer, contractor_company, role, active, status')
            .eq('email', emailToLookup)
            .single();

          console.log(`[Email logs etc] 📊 Database query result:`, { userData, userError }); // [Email logs etc]

          if (userError && userError.code !== 'PGRST116') { // PGRST116 is 'No rows found'
            console.warn(`[Email logs etc] ❌ Database error fetching user data for email ${emailToLookup}:`, userError); // [Email logs etc]
          } else if (userData && userData.user_id) {
            extractedUserId = userData.user_id;
            
            // Build name from enhanced user data with proper priority
            // Priority: display_name > full_name > first+last > first > last > job_title > employer > derived from email
            let derivedName = null;
            
            if (userData.display_name) {
              derivedName = userData.display_name;
              console.log(`[Email logs etc] 📝 Using display_name: ${derivedName}`); // [Email logs etc]
            } else if (userData.full_name) {
              derivedName = userData.full_name;
              console.log(`[Email logs etc] 📝 Using full_name: ${derivedName}`); // [Email logs etc]
            } else if (userData.first_name && userData.last_name) {
              derivedName = `${userData.first_name} ${userData.last_name}`;
              console.log(`[Email logs etc] 📝 Using first_name + last_name: ${derivedName}`); // [Email logs etc]
            } else if (userData.first_name) {
              derivedName = userData.first_name;
              console.log(`[Email logs etc] 📝 Using first_name: ${derivedName}`); // [Email logs etc]
            } else if (userData.last_name) {
              derivedName = userData.last_name;
              console.log(`[Email logs etc] 📝 Using last_name: ${derivedName}`); // [Email logs etc]
            } else if (userData.job_title) {
              derivedName = userData.job_title;
              console.log(`[Email logs etc] 📝 Using job_title: ${derivedName}`); // [Email logs etc]
            } else if (userData.employer) {
              derivedName = userData.employer;
              console.log(`[Email logs etc] 📝 Using employer: ${derivedName}`); // [Email logs etc]
            } else if (userData.email) {
              // Extract name from email (e.g., "chad.ferguson@domain.com" -> "Chad Ferguson")
              const emailPart = userData.email.split('@')[0];
              if (emailPart.includes('.')) {
                const nameParts = emailPart.split('.');
                derivedName = nameParts.map(part => 
                  part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
                ).join(' ');
              } else {
                derivedName = emailPart.charAt(0).toUpperCase() + emailPart.slice(1).toLowerCase();
              }
              console.log(`[Email logs etc] 📝 Derived name from email: ${derivedName}`); // [Email logs etc]
            }
            
            console.log(`[Email logs etc] ✅ SUCCESS! Found enhanced user data for ${lookupType} email: ${emailToLookup}`); // [Email logs etc]
            console.log(`[Email logs etc] - user_id: ${extractedUserId}`); // [Email logs etc]
            console.log(`[Email logs etc] - derived_name: ${derivedName}`); // [Email logs etc]
            console.log(`[Email logs etc] - display_name: ${userData.display_name}`); // [Email logs etc]
            console.log(`[Email logs etc] - full_name: ${userData.full_name}`); // [Email logs etc]
            console.log(`[Email logs etc] - first_name: ${userData.first_name}`); // [Email logs etc]
            console.log(`[Email logs etc] - last_name: ${userData.last_name}`); // [Email logs etc]
            console.log(`[Email logs etc] - job_title: ${userData.job_title}`); // [Email logs etc]
            console.log(`[Email logs etc] - department: ${userData.department}`); // [Email logs etc]
            console.log(`[Email logs etc] - employer: ${userData.employer}`); // [Email logs etc]
            console.log(`[Email logs etc] - contractor_company: ${userData.contractor_company}`); // [Email logs etc]
            console.log(`[Email logs etc] - role: ${userData.role}`); // [Email logs etc]
            console.log(`[Email logs etc] - active: ${userData.active}`); // [Email logs etc]
            console.log(`[Email logs etc] - status: ${userData.status}`); // [Email logs etc]
            
            // Update extracted metadata with user information
            if (lookupType === 'RECIPIENT') {
              extractedEmailMetadata.recipient_name = derivedName;
              console.log(`[Email logs etc] ✅ Updated recipient_name: ${derivedName}`); // [Email logs etc]
            } else if (lookupType === 'SENDER') {
              extractedEmailMetadata.sender_name = derivedName;
              console.log(`[Email logs etc] ✅ Updated sender_name: ${derivedName}`); // [Email logs etc]
            }
          } else {
            console.log(`[Email logs etc] ❌ No user found for ${lookupType} email: ${emailToLookup} (userData: ${JSON.stringify(userData)})`); // [Email logs etc]
          }
        } else {
          console.log(`[Email logs etc] ❌ SKIPPING database lookup - no valid email address found`); // [Email logs etc]
        }
        
        console.log(`[Email logs etc] 🎯 FINAL EXTRACTED USER_ID: ${extractedUserId}`); // [Email logs etc]
        
        // Store the processed email data in the emails table
        if (extractedEmailMetadata.subject || extractedEmailMetadata.sender_email) {
          console.log(`[Email logs etc] Storing processed email data in 'emails' table`); // [Email logs etc]
          
          // Clean any n8n format emails from the original metadata (fallback for edge cases)
          const cleanedSenderEmailFromMetadata = LangChainProcessingService.cleanN8nEmailFormat(metadata.sender_email);
          const cleanedRecipientEmailFromMetadata = LangChainProcessingService.cleanN8nEmailFormat(metadata.recipient_email);
          
          console.log('[Email logs etc] 🔧 LangChain final email cleaning:'); // [Email logs etc]
          console.log('[Email logs etc] - extractedEmailMetadata.sender_email:', extractedEmailMetadata.sender_email); // [Email logs etc]
          console.log('[Email logs etc] - extractedEmailMetadata.recipient_email:', extractedEmailMetadata.recipient_email); // [Email logs etc]
          console.log('[Email logs etc] - metadata.sender_email (original):', metadata.sender_email); // [Email logs etc]
          console.log('[Email logs etc] - metadata.recipient_email (original):', metadata.recipient_email); // [Email logs etc]
          console.log('[Email logs etc] - cleanedSenderEmailFromMetadata:', cleanedSenderEmailFromMetadata); // [Email logs etc]
          console.log('[Email logs etc] - cleanedRecipientEmailFromMetadata:', cleanedRecipientEmailFromMetadata); // [Email logs etc]
          
          const emailData = {
            id: documentId, // Use the documentId passed from process-routes.js
            user_id: extractedUserId,
            subject: extractedEmailMetadata.subject,
            sender_email: extractedEmailMetadata.sender_email || cleanedSenderEmailFromMetadata,
            sender_name: extractedEmailMetadata.sender_name,
            recipient_email: extractedEmailMetadata.recipient_email || cleanedRecipientEmailFromMetadata,
            recipient_name: extractedEmailMetadata.recipient_name,
            body_text: cleanedEmailContent,
            received_date: new Date().toISOString(),
            sent_date: new Date().toISOString(), // Could be extracted if available in email headers
            is_read: false,
            is_flagged: false,
            is_important: false,
            is_draft: false,
            is_sent: false,
            is_archived: false,
            is_deleted: false,
            is_spam: false,
            has_attachments: false,
            attachment_count: 0,
            priority: 'normal'
          };
          
          console.log('[Email logs etc] 🔧 Final emailData to store:'); // [Email logs etc]
          console.log('[Email logs etc] - sender_email:', emailData.sender_email); // [Email logs etc]
          console.log('[Email logs etc] - recipient_email:', emailData.recipient_email); // [Email logs etc]

          const { data: insertedEmail, error: insertError } = await this.supabase
            .from('emails')
            .insert([emailData])
            .select()
            .single();

          if (insertError) {
            console.warn(`[Email logs etc] Error storing email data:`, insertError.message); // [Email logs etc]
          } else {
            console.log(`[Email logs etc] Successfully stored email with ID: ${insertedEmail.id}`); // [Email logs etc]
          }
        }
      }

      console.log(`[Email logs etc] Final extractedUserId before job creation: ${extractedUserId}`); // [Email logs etc]
      // Create processing job
      const jobId = await this.createProcessingJob({
        documentId,
        jobType: 'document_processing',
        config: {
          filePath,
          metadata,
          userSettings,
          cleanedEmailContent, // Store cleaned content in job config for traceability
          extractedEmailMetadata, // Store extracted email metadata
          extractedUserId // Store extracted user ID
        }
      });

      // Determine processing steps based on file type and user settings
      const processingSteps = this.determineProcessingSteps(metadata, userSettings);

      // Execute processing steps
      for (const step of processingSteps) {
        // Pass cleaned email content to text extraction step if available
        if (step.type === 'text_extraction' && cleanedEmailContent) {
          step.config.preCleanedText = cleanedEmailContent;
        }
        await this.executeProcessingStep(documentId, jobId, step);
      }

      // Update document status to completed
      await this.updateDocumentStatus(documentId, 'completed');
      await this.completeProcessingJob(jobId);

      console.log(`✅ LangChain processing completed for document: ${documentId}`);

      return {
        success: true,
        documentId,
        jobId,
        processingSteps: processingSteps.length,
        extractedEmailMetadata, // Return extracted email metadata
        extractedUserId, // Return extracted user ID
        emailStoredByLangChain: metadata.source === 'email' // Flag to indicate email was stored by LangChain
      };

    } catch (error) {
      console.error(`❌ LangChain processing failed for document ${documentId}:`, error);
      
      await this.updateDocumentStatus(documentId, 'failed', error.message);
      
      return {
        success: false,
        documentId,
        error: error.message,
        extractedEmailMetadata: extractedEmailMetadata || {}, // Return extracted data even on failure
        extractedUserId: extractedUserId || null, // Return extracted user_id even on failure
        emailStoredByLangChain: metadata.source === 'email' // Flag for email storage
      };
    }
  }

  /**
   * Determine processing steps based on file type and user settings
   */
  determineProcessingSteps(metadata, userSettings) {
    const steps = [];
    const fileType = metadata.content_type;
    const processingOptions = metadata.processing_options || {};

    // Text extraction step
    if (processingOptions.extract_text !== false) {
      steps.push({
        type: 'text_extraction',
        loader: metadata.langchain?.loader_type || 'UnstructuredFileLoader',
        config: {
          preserveFormatting: processingOptions.preserve_formatting,
          ocrEnabled: processingOptions.ocr_enabled,
          extractComments: processingOptions.extract_comments
        }
      });
    }

    // Video/Audio processing
    if (fileType?.startsWith('video/') || fileType?.startsWith('audio/')) {
      if (processingOptions.extract_audio) {
        steps.push({
          type: 'audio_extraction',
          config: {
            outputFormat: 'wav'
          }
        });
      }

      if (processingOptions.transcribe_audio) {
        steps.push({
          type: 'audio_transcription',
          config: {
            model: 'whisper',
            language: 'auto'
          }
        });
      }

      if (processingOptions.extract_frames && fileType?.startsWith('video/')) {
        steps.push({
          type: 'frame_extraction',
          config: {
            interval: processingOptions.frame_extraction_interval || 5,
            format: 'jpg'
          }
        });
      }
    }

    // Text chunking step
    if (processingOptions.generate_embeddings !== false) {
      steps.push({
        type: 'text_chunking',
        config: {
          chunkSize: userSettings?.text_chunk_size || 1000,
          chunkOverlap: userSettings?.text_chunk_overlap || 200,
          separators: userSettings?.text_separators || ['\n\n', '\n', ' ', '']
        }
      });

      // Embedding generation step
      steps.push({
        type: 'embedding_generation',
        config: {
          provider: userSettings?.embedding_provider || 'huggingface',
          model: userSettings?.embedding_model || 'all-MiniLM-L6-v2',
          batchSize: userSettings?.embedding_batch_size || 100
        }
      });
    }

    // Additional processing steps
    if (processingOptions.enable_summarization) {
      steps.push({
        type: 'summarization',
        config: {
          provider: userSettings?.llm_provider || 'anthropic',
          model: userSettings?.llm_model || 'claude-3-haiku-20240307'
        }
      });
    }

    if (processingOptions.enable_keyword_extraction) {
      steps.push({
        type: 'keyword_extraction',
        config: {
          maxKeywords: 20
        }
      });
    }

    if (processingOptions.enable_entity_extraction) {
      steps.push({
        type: 'entity_extraction',
        config: {
          entityTypes: ['PERSON', 'ORG', 'GPE', 'MONEY', 'DATE']
        }
      });
    }

    return steps;
  }

  /**
   * Execute a processing step
   */
  async executeProcessingStep(documentId, jobId, step) {
    console.log(`🔄 Executing step: ${step.type} for document: ${documentId}`);

    try {
      switch (step.type) {
        case 'text_extraction':
          return await this.executeTextExtraction(documentId, step);
        
        case 'audio_extraction':
          return await this.executeAudioExtraction(documentId, step);
        
        case 'audio_transcription':
          return await this.executeAudioTranscription(documentId, step);
        
        case 'frame_extraction':
          return await this.executeFrameExtraction(documentId, step);
        
        case 'text_chunking':
          return await this.executeTextChunking(documentId, step);
        
        case 'embedding_generation':
          return await this.executeEmbeddingGeneration(documentId, step);
        
        case 'summarization':
          return await this.executeSummarization(documentId, step);
        
        case 'keyword_extraction':
          return await this.executeKeywordExtraction(documentId, step);
        
        case 'entity_extraction':
          return await this.executeEntityExtraction(documentId, step);
        
        default:
          console.warn(`⚠️ Unknown processing step: ${step.type}`);
          return { success: false, error: `Unknown step type: ${step.type}` };
      }
    } catch (error) {
      console.error(`❌ Error executing step ${step.type}:`, error);
      throw error;
    }
  }

  /**
   * Execute text extraction using LangChain loaders
   */
  async executeTextExtraction(documentId, step) {
    console.log(`📄 Text extraction with ${step.loader}`);
    
    let extractedText;
    if (step.config.preCleanedText) {
      console.log('Using pre-cleaned email content for text extraction.');
      extractedText = step.config.preCleanedText;
    } else {
      // TODO: Implement actual LangChain text extraction from file path
      // This would use the appropriate LangChain loader based on step.loader
      console.log('Simulating text extraction from file.');
      extractedText = `Simulated extracted text for document ${documentId}`;
    }
    
    // Store extracted text
    await this.storeExtractedText(documentId, extractedText);
    
    return {
      success: true,
      textLength: extractedText.length,
      loader: step.loader
    };
  }

  /**
   * Execute audio extraction from video files
   */
  async executeAudioExtraction(documentId, step) {
    // TODO: Implement ffmpeg audio extraction
    console.log(`🎵 Audio extraction for document ${documentId}`);
    
    return {
      success: true,
      audioPath: `temp/audio_${documentId}.wav`
    };
  }

  /**
   * Execute audio transcription using Whisper
   */
  async executeAudioTranscription(documentId, step) {
    // TODO: Implement Whisper transcription
    console.log(`🎤 Audio transcription for document ${documentId}`);
    
    const transcription = `Simulated transcription for document ${documentId}`;
    
    await this.storeExtractedText(documentId, transcription);
    
    return {
      success: true,
      transcription,
      confidence: 0.95
    };
  }

  /**
   * Execute frame extraction from video files
   */
  async executeFrameExtraction(documentId, step) {
    // TODO: Implement OpenCV frame extraction
    console.log(`🎬 Frame extraction for document ${documentId}`);
    
    return {
      success: true,
      frameCount: 10,
      framePaths: [`temp/frame_${documentId}_1.jpg`]
    };
  }

  /**
   * Execute text chunking
   */
  async executeTextChunking(documentId, step) {
    console.log(`✂️ Text chunking for document ${documentId}`);
    
    // Get extracted text
    const extractedText = await this.getExtractedText(documentId);
    
    if (!extractedText) {
      throw new Error('No extracted text found for chunking');
    }

    // TODO: Implement actual text chunking using LangChain text splitters
    // For now, simulate chunking
    const chunks = this.simulateTextChunking(extractedText, step.config);
    
    // Store chunks
    await this.storeTextChunks(documentId, chunks);
    
    return {
      success: true,
      chunkCount: chunks.length,
      totalCharacters: extractedText.length
    };
  }

  /**
   * Execute embedding generation
   */
  async executeEmbeddingGeneration(documentId, step) {
    console.log(`🔗 Embedding generation for document ${documentId}`);
    
    // Get text chunks
    const chunks = await this.getTextChunks(documentId);
    
    if (!chunks || chunks.length === 0) {
      throw new Error('No text chunks found for embedding generation');
    }

    // Try real embedding generation first, fallback to simulation if needed
    let embeddings;
    try {
      embeddings = await this.generateEmbeddings(chunks, step.config);
    } catch (error) {
      console.error('Failed to generate embeddings:', error);
      embeddings = await this.simulateEmbeddingGeneration(chunks, step.config);
    }
    
    // Store embeddings
    await this.storeEmbeddings(documentId, embeddings);
    
    return {
      success: true,
      embeddingCount: embeddings.length,
      model: step.config.model,
      provider: step.config.provider
    };
  }

  /**
   * Execute summarization using Anthropic
   */
  async executeSummarization(documentId, step) {
    console.log(`📝 Summarization for document ${documentId}`);
    
    try {
      // Get extracted text
      const extractedText = await this.getExtractedText(documentId);
      
      if (!extractedText) {
        throw new Error('No extracted text found for summarization');
      }

      // Use Anthropic for summarization
      const summary = await this.generateSummaryWithAnthropic(extractedText, step.config);
      
      await this.storeSummary(documentId, summary);
      
      return {
        success: true,
        summary,
        model: step.config.model || 'claude-3-haiku-20240307'
      };
    } catch (error) {
      console.error('Error generating summary:', error);
      
      // Fallback to simulated summary
      const summary = `Simulated summary for document ${documentId}`;
      await this.storeSummary(documentId, summary);
      
      return {
        success: true,
        summary,
        model: 'simulated',
        fallback: true
      };
    }
  }

  /**
   * Execute keyword extraction
   */
  async executeKeywordExtraction(documentId, step) {
    console.log(`🔑 Keyword extraction for document ${documentId}`);
    
    // TODO: Implement keyword extraction
    const keywords = ['contract', 'agreement', 'terms', 'conditions'];
    
    await this.storeKeywords(documentId, keywords);
    
    return {
      success: true,
      keywords,
      count: keywords.length
    };
  }

  /**
   * Execute entity extraction
   */
  async executeEntityExtraction(documentId, step) {
    console.log(`🏷️ Entity extraction for document ${documentId}`);
    
    // TODO: Implement NER entity extraction
    const entities = [
      { text: 'John Doe', label: 'PERSON', confidence: 0.99 },
      { text: 'Acme Corp', label: 'ORG', confidence: 0.95 }
    ];
    
    await this.storeEntities(documentId, entities);
    
    return {
      success: true,
      entities,
      count: entities.length
    };
  }

  /**
   * Helper methods for database operations
   */

  async updateDocumentStatus(documentId, status, errorMessage = null) {
    // For emails, we update the emails table instead of documents table
    const updateData = {
      ai_processed_at: new Date().toISOString()
    };

    if (errorMessage) {
      updateData.ai_summary = `Processing failed: ${errorMessage}`;
    }

    // Try emails table first (for email processing)
    const { error: emailError } = await this.supabase
      .from('emails')
      .update(updateData)
      .eq('id', documentId);

    if (emailError && emailError.code === 'PGRST116') {
      // If not found in emails, try documents table
      const docUpdateData = {
        langchain_processing_status: status,
        langchain_processed_at: new Date().toISOString()
      };

      if (errorMessage) {
        docUpdateData.langchain_metadata = {
          error: errorMessage,
          processed_at: new Date().toISOString()
        };
      }

      const { error: docError } = await this.supabase
        .from('a_00900_doccontrol_documents')
        .update(docUpdateData)
        .eq('id', documentId);

      if (docError) {
        console.error('Error updating document status:', docError);
        throw docError;
      }
    } else if (emailError) {
      console.error('Error updating email status:', emailError);
      throw emailError;
    }
  }

  async createProcessingJob({ documentId, jobType, config }) {
    const jobData = {
      document_id: documentId,
      job_type: jobType,
      status: 'processing',
      job_config: config,
      trace_id: config.metadata?.trace_id,
      started_at: new Date().toISOString()
    };

    const { data, error } = await this.supabase
      .from('a_00900_doccontrol_langchain_jobs')
      .insert([jobData])
      .select()
      .single();

    if (error) {
      console.error('Error creating processing job:', error);
      throw error;
    }

    return data.id;
  }

  async completeProcessingJob(jobId) {
    const { error } = await this.supabase
      .from('a_00900_doccontrol_langchain_jobs')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', jobId);

    if (error) {
      console.error('Error completing processing job:', error);
      throw error;
    }
  }

  async storeExtractedText(documentId, text) {
    // Store in document metadata for now
    const { error } = await this.supabase
      .from('a_00900_doccontrol_documents')
      .update({
        langchain_metadata: {
          extracted_text: text,
          text_length: text.length,
          extracted_at: new Date().toISOString()
        }
      })
      .eq('id', documentId);

    if (error) {
      console.error('Error storing extracted text:', error);
      throw error;
    }
  }

  async getExtractedText(documentId) {
    const { data, error } = await this.supabase
      .from('a_00900_doccontrol_documents')
      .select('langchain_metadata')
      .eq('id', documentId)
      .single();

    if (error) {
      console.error('Error getting extracted text:', error);
      return null;
    }

    return data?.langchain_metadata?.extracted_text;
  }

  async storeTextChunks(documentId, chunks) {
    // Update document with chunk count
    const { error: docError } = await this.supabase
      .from('a_00900_doccontrol_documents')
      .update({
        langchain_chunk_count: chunks.length
      })
      .eq('id', documentId);

    if (docError) {
      console.error('Error updating document chunk count:', docError);
    }

    // Store chunks for embedding generation
    // For now, store in memory or temporary storage
    this.tempChunks = this.tempChunks || {};
    this.tempChunks[documentId] = chunks;
  }

  async getTextChunks(documentId) {
    // Get from temporary storage
    return this.tempChunks?.[documentId] || [];
  }

  async storeEmbeddings(documentId, embeddings) {
    // Store embeddings in the embeddings table
    const embeddingRecords = embeddings.map((embedding, index) => ({
      document_id: documentId,
      chunk_index: index,
      chunk_text: embedding.text,
      chunk_metadata: embedding.metadata || {},
      embedding: embedding.vector, // This would be the actual vector
      embedding_model: embedding.model,
      embedding_provider: embedding.provider
    }));

    const { error } = await this.supabase
      .from('a_00900_doccontrol_document_embeddings')
      .insert(embeddingRecords);

    if (error) {
      console.error('Error storing embeddings:', error);
      throw error;
    }

    // Update document with embedding info
    const { error: docError } = await this.supabase
      .from('a_00900_doccontrol_documents')
      .update({
        is_embedded: true,
        langchain_embedding_model: embeddings[0]?.model,
        langchain_embedding_provider: embeddings[0]?.provider
      })
      .eq('id', documentId);

    if (docError) {
      console.error('Error updating document embedding status:', docError);
    }
  }

  async storeSummary(documentId, summary) {
    const { error } = await this.supabase
      .from('a_00900_doccontrol_documents')
      .update({
        langchain_metadata: {
          summary,
          summary_generated_at: new Date().toISOString()
        }
      })
      .eq('id', documentId);

    if (error) {
      console.error('Error storing summary:', error);
      throw error;
    }
  }

  async storeKeywords(documentId, keywords) {
    const { error } = await this.supabase
      .from('a_00900_doccontrol_documents')
      .update({
        langchain_metadata: {
          keywords,
          keywords_extracted_at: new Date().toISOString()
        }
      })
      .eq('id', documentId);

    if (error) {
      console.error('Error storing keywords:', error);
      throw error;
    }
  }

  async storeEntities(documentId, entities) {
    const { error } = await this.supabase
      .from('a_00900_doccontrol_documents')
      .update({
        langchain_metadata: {
          entities,
          entities_extracted_at: new Date().toISOString()
        }
      })
      .eq('id', documentId);

    if (error) {
      console.error('Error storing entities:', error);
      throw error;
    }
  }

  /**
   * Simulation methods (to be replaced with actual implementations)
   */

  simulateTextChunking(text, config) {
    const chunkSize = config.chunkSize || 1000;
    const overlap = config.chunkOverlap || 200;
    const chunks = [];

    for (let i = 0; i < text.length; i += chunkSize - overlap) {
      const chunk = text.slice(i, i + chunkSize);
      chunks.push({
        text: chunk,
        index: chunks.length,
        metadata: {
          start: i,
          end: i + chunk.length,
          length: chunk.length
        }
      });
    }

    return chunks;
  }

  async generateEmbeddings(chunks, config) {
    // Note: Anthropic doesn't provide embeddings API, so we'll use a different approach
    // For now, we'll use Hugging Face transformers or fall back to simulation
    
    try {
      // Try using Hugging Face transformers for embeddings
      const { pipeline } = await import('@xenova/transformers');
      
      const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
      
      const embeddings = [];
      for (const chunk of chunks) {
        const embedding = await embedder(chunk.text, { pooling: 'mean', normalize: true });
        embeddings.push({
          text: chunk.text,
          vector: Array.from(embedding.data),
          metadata: chunk.metadata,
          model: 'all-MiniLM-L6-v2',
          provider: 'huggingface'
        });
      }
      
      return embeddings;
    } catch (error) {
      console.error('Error generating embeddings with Hugging Face:', error);
      console.log('Falling back to simulated embeddings');
      return await this.simulateEmbeddingGeneration(chunks, config);
    }
  }

  async simulateEmbeddingGeneration(chunks, config) {
    // Fallback to simulation if real generation fails
    console.warn('⚠️ Using simulated embeddings - implement proper provider integration');
    return chunks.map(chunk => ({
      text: chunk.text,
      vector: new Array(1536).fill(0).map(() => Math.random()),
      metadata: chunk.metadata,
      model: config.model,
      provider: config.provider
    }));
  }

  /**
   * Generate summary using Anthropic Claude
   */
  async generateSummaryWithAnthropic(text, config) {
    try {
      const Anthropic = (await import('@anthropic-ai/sdk')).default;
      
      const anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });

      const prompt = `Please provide a concise summary of the following document:

${text}

Summary:`;

      const response = await anthropic.messages.create({
        model: config.model || 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      return response.content[0].text;
    } catch (error) {
      console.error('Error generating summary with Anthropic:', error);
      throw error;
    }
  }
}

// Create and export singleton instance with proper initialization
class LangChainProcessingServiceSingleton extends LangChainProcessingService {
  constructor() {
    // Initialize with a dummy client, will be replaced in initialize()
    super(null);
    this.supabase = null;
    this.initialized = false;
  }
}

const langchainProcessingService = new LangChainProcessingServiceSingleton();
export default langchainProcessingService;
