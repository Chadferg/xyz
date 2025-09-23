import express from 'express';
import multer from 'multer';
// Import the new controller functions (assuming they are added to flowise.js)
// Added addChatbot, getChatbotByPageAndState
import { getAllChatbots, getChatbotsByPage, getChatbotByPageAndState, addChatbot, updateChatbotFlowId, deleteChatbot } from '../controllers/flowise.js'; // Added getAllChatbots, deleteChatbot
import { handleFlowiseChat } from '../controllers/flowiseController.js'; // Import the new controller function for Flowise chat
import langchainDocumentChatService from '../../services/langchainDocumentChatService.js'; // Import the new LangChain document chat service

const router = express.Router();

// Route to get ALL chatbot configurations (for the admin page)
// Path changed from '/' to '/chatbots' to match frontend request /api/chatbots
router.get('/chatbots', getAllChatbots);

// Route to get the specific flow_id for a given page and state
// Example: GET /api/chatbots/0102/workspace/construction
// This MUST come before the :page/:sector route to avoid conflicts
router.get('/chatbots/:page/:state/:sector', getChatbotByPageAndState); // Added /chatbots prefix, sector is now required

// Route to get all chatbot IDs for a SPECIFIC page
// Example: GET /api/chatbots/0300
router.get('/chatbots/:page', getChatbotsByPage); // Added /chatbots prefix, removed optional sector

// Route to update the flow_id for a specific page and state
// Example: PUT /api/chatbots/0300/workspace/construction
router.put('/chatbots/:page/:state/:sector', updateChatbotFlowId); // Added /chatbots prefix, sector is now required

// Route to delete a specific chatbot configuration
// Example: DELETE /api/chatbots/0300/workspace/construction
router.delete('/chatbots/:page/:state/:sector', deleteChatbot); // Added /chatbots prefix, sector is now required

// Route to add a new chatbot configuration
// Example: POST /api/chatbots with body { page, state, flow_id }
router.post('/chatbots', addChatbot);

// Note: The old '/get-chatbot-ids' route is removed as it's likely obsolete with the new DB-driven approach.

// Route for Flowise chat interaction
// Note: This assumes the client sends POST requests to /api/flowise/chat
router.post('/flowise/chat', handleFlowiseChat);

// ===== LANGCHAIN DOCUMENT CHAT ROUTES =====

// Route for LangChain document chat interaction
// POST /api/chat/document/message
router.post('/chat/document/message', async (req, res) => {
  try {
    const { message, userId, disciplineCode, conversationId } = req.body;

    if (!message || !userId) {
      return res.status(400).json({
        error: 'Missing required fields: message and userId'
      });
    }

    console.log(`📨 Document chat request from user ${userId}: "${message}"`);

    const result = await langchainDocumentChatService.processMessage({
      message,
      userId,
      disciplineCode: disciplineCode || '00435',
      conversationId
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error in document chat:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Route to get conversation history
// GET /api/chat/document/history/:conversationId
router.get('/chat/document/history/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required parameter: userId'
      });
    }

    const history = await langchainDocumentChatService.getConversationHistoryForUser(userId, conversationId);

    res.json({
      success: true,
      data: {
        conversationId,
        history
      }
    });
  } catch (error) {
    console.error('Error getting conversation history:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Route to clear conversation
// DELETE /api/chat/document/conversation/:conversationId
router.delete('/chat/document/conversation/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required field: userId'
      });
    }

    const result = await langchainDocumentChatService.clearConversationForUser(userId, conversationId);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error clearing conversation:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Route to get user's accessible documents
// GET /api/chat/document/accessible/:disciplineCode
router.get('/chat/document/accessible/:disciplineCode', async (req, res) => {
  try {
    const { disciplineCode } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required parameter: userId'
      });
    }

    const documents = await langchainDocumentChatService.getUserAccessibleDocuments(userId, disciplineCode);

    res.json({
      success: true,
      data: {
        disciplineCode,
        documentCount: documents.length,
        documents
      }
    });
  } catch (error) {
    console.error('Error getting accessible documents:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// ===== DRAWING MEASUREMENT CHAT MIDDLEWARE =====

// Configure multer for file uploads (PDF, DWG, images)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB per file
    files: 20 // Max 20 files
  },
  fileFilter: (req, file, cb) => {
    // Accept PDF, DWG, and common image formats
    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/gif',
      'image/webp',
      'application/acad', // DWG
      'image/vnd.dwg'     // DWG alternative
    ];

    if (allowedTypes.includes(file.mimetype) ||
        file.originalname.toLowerCase().endsWith('.dwg') ||
        file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}`), false);
    }
  }
});

// ===== DRAWING MEASUREMENT CHAT ROUTES =====

// Route for Drawing Measurement BOQ analysis with multipart support
// POST /api/chat/drawing/analyze
// Supports both JSON and FormData (multipart/form-data)
router.post('/chat/drawing/analyze', upload.any(), async (req, res) => {
  console.log('🎯 [Drawing Analysis API] ============ START Drawing BOQ Analysis Request ============');
  console.log('📅 [Drawing Analysis API] Timestamp:', new Date().toISOString());
  console.log('📡 [Drawing Analysis API] Request URL:', req.url);
  console.log('📧 [Drawing Analysis API] Request method:', req.method);
  console.log('📊 [Drawing Analysis API] Request headers:', JSON.stringify(req.headers, null, 2));

  try {
    // Extract JSON data from FormData
    let jsonData;
    try {
      jsonData = JSON.parse(req.body.jsonRequest);
    } catch (parseError) {
      console.log('❌ [Drawing Analysis API] Failed to parse jsonRequest:', req.body.jsonRequest);
      return res.status(400).json({
        error: 'Invalid JSON data in request'
      });
    }

    const { message, userId, disciplineCode, conversationId, analysisData } = jsonData;
     // Also check for uploaded files
     const files = req.files || [];

    console.log('📨 [Drawing Analysis API] Request data:', { message, userId, disciplineCode, conversationId });
    console.log('📊 [Drawing Analysis API] Analysis data present:', !!analysisData);
    console.log('📁 [Drawing Analysis API] Files received:', files.length);

    if (!userId || !analysisData) {
      console.log('❌ [Drawing Analysis API] Missing required fields');
      return res.status(400).json({
        error: 'Missing required fields: userId and analysisData'
      });
    }

    console.log('📐 [Drawing Analysis API] BOQ Analysis request for user:', userId);
    console.log('📐 [Drawing Analysis API] Discipline code:', disciplineCode || 'quantity-surveying');

    // Extract drawing file information from analysis data
    const drawingFiles = analysisData.drawings || [];
    const specFiles = analysisData.specifications || [];
    const projectInfo = analysisData.projectInfo || {};

    console.log('📄 [Drawing Analysis API] Drawing files count:', drawingFiles.length);
    console.log('📄 [Drawing Analysis API] Raw drawing data received:');
    drawingFiles.forEach((file, index) => {
      console.log(`  [${index}] Drawing file details:`, {
        name: file.name,
        size: file.size,
        type: file.type,
        path: file.path,
        filePath: file.filePath,
        url: file.url,
        dataUrl: file.dataUrl ? `${file.dataUrl.substring(0, 50)}...` : undefined,
        hasData: !!file.dataUrl || !!file.path || !!file.filePath || !!file.url,
        keys: Object.keys(file)
      });
    });

    console.log('📋 [Drawing Analysis API] Specification files:', specFiles.length);
    console.log('🏗️ [Drawing Analysis API] Project info:', projectInfo);
    console.log('📦 [Drawing Analysis API] Full analysisData structure:', JSON.stringify(analysisData, null, 2));

    // Merge uploaded files with drawing metadata
    let drawingFilesToProcess = drawingFiles;
    if (files && files.length > 0) {
      console.log('🔄 [Drawing Analysis API] Merging uploaded files with drawing metadata');
      drawingFilesToProcess = drawingFiles.map((drawing, index) => {
        if (index < files.length) {
          const uploadedFile = files[index];
          console.log(`   Merging file ${index}:`, {
            originalname: uploadedFile.originalname,
            mimetype: uploadedFile.mimetype,
            size: uploadedFile.size,
            hasBuffer: !!uploadedFile.buffer
          });
          return {
            ...drawing,
            buffer: uploadedFile.buffer,
            originalname: uploadedFile.originalname,
            mimetype: uploadedFile.mimetype,
            size: uploadedFile.size
          };
        }
        return drawing;
      });
      console.log(`✅ [Drawing Analysis API] Merged ${files.length} uploaded files with drawing metadata`);
    } else {
      console.log('⚠️ [Drawing Analysis API] No uploaded files received, using drawing metadata only');
    }

    // Import required LangChain components dynamically
    const { ChatOpenAI } = await import('@langchain/openai');
    const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');
    const fs = await import('fs/promises');
    const path = await import('path');
    const { convertFileToImage } = await import('../utils/documentConverter.js');

    // Get OpenAI API configuration from external_apis table
    console.log('🔧 [Drawing Analysis API] Retrieving OpenAI API configuration...');
    const { getApiByType, createOpenAIClient } = await import('../controllers/externalApiController.js');

    // Try to get Vision-enabled OpenAI config
    let openAiConfig = await getApiByType('OpenAI', 'vision');

    // Fallback to general OpenAI if vision-specific not found
    if (!openAiConfig) {
      console.log('⚠️ [Drawing Analysis API] Vision-specific config not found, trying general OpenAI config');
      openAiConfig = await getApiByType('OpenAI', 'drawing');
    }

    if (!openAiConfig) {
      console.log('❌ [Drawing Analysis API] OpenAI configuration not available');
      return res.status(500).json({
        error: 'OpenAI API configuration required for drawing analysis',
        message: 'Please configure OpenAI API in the External API Settings to enable Vision-based drawing analysis.'
      });
    }

    console.log(`✅ [Drawing Analysis API] Using OpenAI configuration: ${openAiConfig.api_name}`);

    let model = null;
    try {
      // Initialize ChatOpenAI model with Vision capabilities
      console.log('🚀 [Drawing Analysis API] Initializing Vision-enabled ChatOpenAI client...');
      model = createOpenAIClient(openAiConfig);
      console.log('✅ [Drawing Analysis API] Vision-enabled OpenAI client initialized');
    } catch (initError) {
      console.error('❌ [Drawing Analysis API] OpenAI client initialization failed:', initError);
      return res.status(500).json({
        error: 'OpenAI client initialization failed',
        message: initError.message
      });
    }

    // Process drawing files for Vision API
    console.log('🖼️ [Drawing Analysis API] Processing drawing files for Vision API...');

    const imageContents = [];

    // Process merged drawing files (which may contain uploaded file data)
    for (const drawing of drawingFilesToProcess) {
      try {
        console.log(`📄 [Drawing Analysis API] Processing drawing: ${drawing.name}`);
        console.log(`   Drawing object keys:`, Object.keys(drawing));
        console.log(`   Drawing buffer type:`, typeof drawing.buffer);
        console.log(`   Drawing has buffer:`, !!drawing.buffer);
        console.log(`   Drawing buffer length:`, drawing.buffer ? (typeof drawing.buffer === 'string' ? drawing.buffer.length : drawing.buffer.byteLength) : 'N/A');

        // Check if this drawing has an uploaded file buffer (from multer)
        if (drawing.buffer) {
          console.log(`📄 [Drawing Analysis API] Using uploaded file buffer for ${drawing.name}`);
          // Convert buffer directly to base64
          let base64Image;
          if (typeof drawing.buffer === 'string') {
            base64Image = drawing.buffer;
            console.log(`   Buffer is string, length: ${base64Image.length}`);
          } else if (Buffer.isBuffer(drawing.buffer)) {
            base64Image = drawing.buffer.toString('base64');
            console.log(`   Buffer is Buffer, converted length: ${base64Image.length}`);
          } else {
            console.log(`⚠️ [Drawing Analysis API] Unknown buffer type for ${drawing.name}, skipping`);
            continue;
          }
          
          // Determine MIME type from uploaded file
          let mimeType = drawing.mimetype || 'image/png';
          
          // Override with more specific types if needed
          if (drawing.name) {
            const lowerName = drawing.name.toLowerCase();
            if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) {
              mimeType = 'image/jpeg';
            } else if (lowerName.endsWith('.gif')) {
              mimeType = 'image/gif';
            } else if (lowerName.endsWith('.webp')) {
              mimeType = 'image/webp';
            }
          }

          imageContents.push({
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${base64Image}`,
              detail: 'high'
            }
          });
          console.log(`✅ [Drawing Analysis API] Successfully processed ${drawing.name} from uploaded buffer`);
          continue;
        }

        // Check if this drawing has a base64 buffer from JSON data
        if (drawing.buffer) {
          console.log(`📄 [Drawing Analysis API] Using base64 buffer for ${drawing.name}`);
          let base64Image = drawing.buffer;
          
          // If buffer is a string, it's already base64
          if (typeof drawing.buffer === 'string') {
            base64Image = drawing.buffer;
          } else if (Buffer.isBuffer(drawing.buffer)) {
            base64Image = drawing.buffer.toString('base64');
          }
          
          // Determine MIME type
          let mimeType = drawing.mimetype || 'image/png';
          if (drawing.type) {
            mimeType = drawing.type;
          } else if (drawing.name) {
            const lowerName = drawing.name.toLowerCase();
            if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) {
              mimeType = 'image/jpeg';
            } else if (lowerName.endsWith('.gif')) {
              mimeType = 'image/gif';
            } else if (lowerName.endsWith('.webp')) {
              mimeType = 'image/webp';
            }
          }

          imageContents.push({
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${base64Image}`,
              detail: 'high'
            }
          });
          console.log(`✅ [Drawing Analysis API] Successfully processed ${drawing.name} from base64 buffer`);
          continue;
        }

        // Handle different ways files might be stored/uploaded
        // Could be file path, base64 data, or blob URL
        let filePath = drawing.path || drawing.filePath || drawing.url;

        // Determine file extension type
        const fileExtension = path.extname(drawing.name || filePath || '').toLowerCase();
        const fileType = fileExtension.replace('.', '');

        let base64Image = null;

        // Handle different data sources in priority order
        if (drawing.dataUrl || (filePath && filePath.startsWith('data:'))) {
          // Already base64 data URL
          console.log(`📄 [Drawing Analysis API] Using existing base64 data for ${drawing.name}`);
          const dataUrl = drawing.dataUrl || filePath;
          const base64Match = dataUrl.match(/^data:(.+);base64,(.+)$/);
          if (base64Match) {
            const mimeTypeMatch = base64Match[1];
            base64Image = base64Match[2];
            imageContents.push({
              type: 'image_url',
              image_url: {
                url: `data:${mimeTypeMatch};base64,${base64Image}`,
                detail: 'high'
              }
            });
            console.log(`✅ [Drawing Analysis API] Successfully processed ${drawing.name} from base64 data`);
          } else {
            console.log(`⚠️ [Drawing Analysis API] Invalid data URL format for ${drawing.name}, skipping`);
          }
          continue; // Skip to next file
        }

        if (!filePath) {
          console.log(`⚠️ [Drawing Analysis API] No file path found for drawing: ${drawing.name}, skipping`);
          continue;
        }

        try {
          // Convert document to image if needed (PDF, DWG, etc.)
          base64Image = await convertFileToImage(filePath, fileType);

          // Determine MIME type for Vision API
          let mimeType = 'image/png'; // default for converted images
          const lowerExtension = fileExtension.toLowerCase();

          if (['.jpg', '.jpeg'].includes(lowerExtension)) {
            mimeType = 'image/jpeg';
          } else if (lowerExtension === '.gif') {
            mimeType = 'image/gif';
          } else if (lowerExtension === '.webp') {
            mimeType = 'image/webp';
          }
          // PDF and DWG conversions default to PNG

          // Create vision-compatible image content
          const imageContent = {
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${base64Image}`,
              detail: 'high' // Use high detail for construction drawings
            }
          };

          imageContents.push(imageContent);
          console.log(`✅ [Drawing Analysis API] Successfully processed ${drawing.name} (${fileType.toUpperCase()}→Image)`);

        } catch (conversionError) {
          console.error(`❌ [Drawing Analysis API] File conversion failed for ${drawing.name}:`, conversionError.message);
          // Continue with other files rather than failing completely
          continue;
        }

      } catch (fileError) {
        console.error(`❌ [Drawing Analysis API] Error processing drawing file ${drawing.name}:`, fileError);
        // Continue with other files rather than failing completely
        continue;
      }
    }

    // DEBUG: Log detailed file processing information
    console.log('🔍 [Drawing Analysis API] File processing debug info:');
    console.log('   Drawing files array:', drawingFiles);
    console.log('   Uploaded files array:', files);
    console.log('   Drawing files to process:', drawingFilesToProcess);
    console.log('   Image contents generated:', imageContents.length);

    if (imageContents.length === 0) {
      console.log('❌ [Drawing Analysis API] No drawing files could be processed');
      // Enhanced error message with more specific details
      const errorMessage = {
        error: 'No valid drawing files found',
        message: 'Please ensure drawing files are properly uploaded and accessible for analysis.',
        debug: {
          drawingFilesReceived: drawingFiles.length,
          uploadedFilesReceived: files.length,
          drawingFilesToProcess: drawingFilesToProcess.length,
          fileProcessingErrors: 'Check server logs for file conversion errors'
        }
      };
      console.log('❌ [Drawing Analysis API] Enhanced error response:', JSON.stringify(errorMessage, null, 2));
      return res.status(400).json(errorMessage);
    }

    console.log(`✅ [Drawing Analysis API] Processed ${imageContents.length} drawing files for Vision analysis`);

    // Vision-enabled Quantity Surveying prompt
    const systemMessage = `You are an expert Quantity Surveyor AI assistant with advanced visual analysis capabilities for construction drawings. You can analyze actual drawing images to perform accurate BOQ (Bill of Quantities) measurements.

Your expertise includes:
- Visual analysis of architectural drawings, plans, sections, and elevations
- Accurate measurement of quantities from visual drawing content
- Cost estimation and pricing based on visual elements
- Material take-offs and calculations from drawing analysis
- Construction cost analysis using visual data
- Value engineering based on drawing layouts
- Professional quantity surveying best practices

When analyzing drawings with Vision capabilities, you should:
1. Examine the visual content of each drawing image provided
2. Identify and measure all quantifiable elements (walls, floors, ceilings, doors, windows, structural elements, etc.)
3. Calculate accurate quantities with appropriate units based on visual scale and dimensions
4. Provide detailed measurement breakdowns organized by drawing and area
5. Include relevant specifications integration where visible in drawings
6. Suggest cost implications based on measured quantities
7. Account for construction methods visible in the drawings

IMPORTANT: Structure your response as a professional quantity surveyor's measurement report with:
- Drawing-by-drawing analysis summary
- Clear measurement sections with visual element identification
- Accurate calculations based on visual analysis
- Unit consistency (m², m³, m, No., kg, etc.)
- Breakdown by room/area/floor where applicable
- Professional quantity surveying language and formatting
- Clear identification of measurement standards used

Analyze each image thoroughly, noting any measurement scales, dimensions, and construction details visible in the drawings. If measurements require scale interpretation, state your assumptions clearly.`;

    // Prepare the context information
    const contextInfo = `
Project Information:
- Name: ${projectInfo.name || 'Not specified'}
- Location: ${projectInfo.location || 'Not specified'}
- Type: ${projectInfo.type || 'Not specified'}
- Client: ${projectInfo.client || 'Not specified'}
- Description: ${projectInfo.description || 'Not specified'}

Files Available for Analysis:
${drawingFiles.map((file, index) => `• Drawing ${index + 1}: ${file.name} (${file.size ? (file.size / 1024 / 1024).toFixed(2) : 'Unknown'} MB)`).join('\n')}

${specFiles.length > 0 ? `Specifications:\n${specFiles.map((file, index) => `• Spec ${index + 1}: ${file.name}`).join('\n')}` : 'No specifications provided'}

Measurement Prompt: ${analysisData.measurementPrompt || 'Quantity surveying BOQ'}
Currency: ${analysisData.currency || 'ZAR'}
Additional Instructions: ${analysisData.additionalInstructions || 'None provided'}
    `.trim();

    console.log('🤖 [Drawing Analysis API] Sending BOQ analysis request to ChatOpenAI Vision API...');

    try {
      // Create message content combining text and images
      const messageContent = [
        {
          type: 'text',
          text: `${message}\n\n${contextInfo}`
        },
        ...imageContents // Add all processed drawing images
      ];

      // Make the Vision analysis request
      const response = await model.invoke([
        new SystemMessage(systemMessage),
        new HumanMessage({
          content: messageContent
        })
      ]);

      console.log('✅ [Drawing Analysis API] BOQ Analysis completed successfully');
      console.log(`📊 [Drawing Analysis API] Response received - ${response.content.length} characters`);

      res.json({
        success: true,
        data: {
          response: response.content,
          citations: [], // TODO: Add drawing file citations when available
          conversationId: conversationId || `conv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          aiSource: 'openai',
          note: 'Analysis completed using OpenAI GPT-4o Vision for comprehensive drawing analysis.'
        }
      });
    } catch (invokeError) {
      console.error('❌ [Drawing Analysis API] OpenAI Vision API invocation failed:', invokeError.message);
      console.error('❌ [Drawing Analysis API] Error details:', invokeError);

      // Enhanced error handling for Vision API specific failures
      let errorCategory = 'unknown';
      let userFriendlyMessage = 'Analysis failed due to API error';
      let shouldRetry = false;

      if (invokeError.message) {
        const errorMsg = invokeError.message.toLowerCase();

        if (errorMsg.includes('rate limit') || errorMsg.includes('429')) {
          errorCategory = 'rate_limit';
          userFriendlyMessage = 'OpenAI API rate limit exceeded. Please try again in a few minutes.';
          shouldRetry = true;
        } else if (errorMsg.includes('token') && (errorMsg.includes('limit') || errorMsg.includes('exceeded'))) {
          errorCategory = 'token_limit';
          userFriendlyMessage = 'Content too large for analysis. Try with fewer or smaller drawings.';
        } else if (errorMsg.includes('invalid') && errorMsg.includes('image')) {
          errorCategory = 'invalid_image';
          userFriendlyMessage = 'One or more drawing files are not valid images. Please check file formats.';
        } else if (errorMsg.includes('network') || errorMsg.includes('timeout')) {
          errorCategory = 'network';
          userFriendlyMessage = 'Network error occurred. Please check your connection and try again.';
          shouldRetry = true;
        } else if (errorMsg.includes('authentication') || errorMsg.includes('401') || errorMsg.includes('403')) {
          errorCategory = 'auth';
          userFriendlyMessage = 'OpenAI API authentication failed. Please check API configuration.';
        } else if (errorMsg.includes('unsupported') && errorMsg.includes('format')) {
          errorCategory = 'format';
          userFriendlyMessage = 'Unsupported file format. Please use PNG, JPEG, or other standard image formats.';
        } else if (errorMsg.includes('size') && errorMsg.includes('too large')) {
          errorCategory = 'image_size';
          userFriendlyMessage = 'Drawing files are too large. Please resize or compress images before upload.';
        }
      }

      console.log(`🔍 [Drawing Analysis API] Error category: ${errorCategory}, Retry: ${shouldRetry}`);

      // For temporary errors, suggest retry; for permanent errors, fallback
      if (shouldRetry || ['network', 'rate_limit'].includes(errorCategory)) {
        return res.status(429).json({
          error: 'Temporary API error',
          message: userFriendlyMessage,
          details: {
            category: errorCategory,
            retry: shouldRetry,
            originalError: invokeError.message
          }
        });
      } else {
        // Fallback to the professional BOQ analysis for permanent errors
        console.log('🔄 [Drawing Analysis API] Falling back to structured response');

        const fallbackResponse = generateDrawingAnalysisFallback(drawingFiles, specFiles, projectInfo, message);
        return res.json({
          success: true,
          data: {
            response: fallbackResponse,
            citations: [],
            conversationId: conversationId || `conv-${Date.now()}`,
            aiSource: 'fallback',
            note: `${userFriendlyMessage} Using professional structured analysis.`,
            errorDetails: {
              category: errorCategory,
              apiError: invokeError.message
            }
          }
        });
      }
    }

  } catch (error) {
    console.error('❌ [Drawing Analysis API] Error in BOQ analysis:', error.message);
    console.error('❌ [Drawing Analysis API] Full error:', error);

    res.status(500).json({
      success: false,
      error: error.message || 'BOQ analysis failed',
      details: error.stack
    });
  }
});

// Route for Drawing regular chat messages
// POST /api/chat/drawing/message
router.post('/chat/drawing/message', async (req, res) => {
  try {
    const { message, userId, disciplineCode, conversationId } = req.body;

    if (!message || !userId) {
      return res.status(400).json({
        error: 'Missing required fields: message and userId'
      });
    }

    console.log(`📨 Drawing chat request from user ${userId}: "${message}"`);

    // Create a simple response for regular drawing measurement questions
    // In a full implementation, this would integrate with LangChain RAG or other services
    const responseMessage = await generateDrawingChatResponse(message, disciplineCode || 'quantity-surveying');

    const result = {
      response: responseMessage,
      citations: [],
      conversationId: conversationId || `drawing-conv-${Date.now()}`
    };

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error in drawing chat:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Route to get drawing conversation history
// GET /api/chat/drawing/history/:conversationId
router.get('/chat/drawing/history/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required parameter: userId'
      });
    }

    // TODO: Implement persistent conversation history storage
    // For now, return empty history
    const history = [];

    res.json({
      success: true,
      data: {
        conversationId,
        history
      }
    });
  } catch (error) {
    console.error('Error getting drawing conversation history:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Route to clear drawing conversation
// DELETE /api/chat/drawing/conversation/:conversationId
router.delete('/chat/drawing/conversation/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required field: userId'
      });
    }

    // TODO: Implement persistent conversation clearing
    // For now, just acknowledge the request

    res.json({
      success: true,
      data: {
        conversationId,
        cleared: true,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error clearing drawing conversation:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Route to get user's accessible drawings
// GET /api/chat/drawing/accessible/:disciplineCode
router.get('/chat/drawing/accessible/:disciplineCode', async (req, res) => {
  try {
    const { disciplineCode } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        error: 'Missing required parameter: userId'
      });
    }

    // TODO: Implement actual accessible drawings query
    // For now, return mock data based on uploaded files context
    const mockDrawings = [
      {
        id: 'drawing-001',
        name: 'Ground Floor Plan',
        type: 'architectural',
        size: 2457600, // 2.4MB
        lastModified: new Date().toISOString()
      },
      {
        id: 'drawing-002',
        name: 'First Floor Plan',
        type: 'architectural',
        size: 1835008, // 1.8MB
        lastModified: new Date().toISOString()
      }
    ];

    // Filter by discipline if needed
    const accessibleDrawings = disciplineCode === 'quantity-surveying'
      ? mockDrawings.filter(d => d.type === 'architectural')
      : mockDrawings;

    res.json({
      success: true,
      data: {
        disciplineCode,
        drawingCount: accessibleDrawings.length,
        drawings: accessibleDrawings
      }
    });
  } catch (error) {
    console.error('Error getting accessible drawings:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// ===== DRAWING ANALYSIS HELPER FUNCTIONS =====

// Helper function to generate BOQ analysis fallback response
function generateDrawingAnalysisFallback(drawingFiles, specFiles, projectInfo, message) {
  console.log('🔧 [Drawing Analysis API] Generating fallback BOQ analysis...');

  return `# Bill of Quantities (BOQ) Analysis Report

## Project Information
**Project Name:** ${projectInfo.name || 'Not specified'}
**Location:** ${projectInfo.location || 'Not specified'}
**Type:** ${projectInfo.type || 'Not specified'}
**Client:** ${projectInfo.client || 'Not specified'}
**Analysis Date:** ${new Date().toLocaleDateString()}

## Files Analyzed
${drawingFiles.map((file, index) => `**Drawing ${index + 1}:** ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`).join('\n')}

${specFiles.length > 0 ? `### Specifications:
${specFiles.map((file, index) => `- ${file.name}`).join('\n')}` : '### Specifications: No specifications provided'}

## Quantity Surveying Analysis

### Preliminary Notes
⚠️ **Note:** This analysis is based on file information provided. For accurate BOQ measurements, actual drawing content and specifications need to be analyzed. The analysis below provides a framework for professional quantity surveying.

### Estimated Measurements (Based on File Context)

${drawingFiles.length > 0 ? generateBasicMeasurements(drawingFiles, projectInfo) : 'No drawings provided for measurement analysis.'}

## Recommendations

### Next Steps
1. **Upload Actual Drawings:** Include PDF or DWG files with measurable content
2. **Configure OpenAI API:** Ensure OpenAI API is configured for advanced analysis
3. **Provide Specifications:** Upload detailed specifications for accurate costing
4. **Set Measurement Standards:** Specify required measurement standards and units

### Professional Services Required
For accurate Bill of Quantities, consider engaging a certified Quantity Surveyor who can:
- Take off measurements directly from drawings
- Apply correct measurement rules and standards
- Include appropriate prelims and contingencies
- Provide detailed cost analysis

## Analysis Status
**Status:** ✅ Framework Completed | ⚠️ OpenAI API Required for Full Analysis
**API Note:** Configure OpenAI API in external_apis table for comprehensive analysis`;

  function generateBasicMeasurements(files, projectInfo) {
    try {
      const fileCount = files.length;
      const totalSize = files.reduce((sum, file) => sum + (file.size || 0), 0);
      const avgSize = totalSize / files.length;

      return `
### File Statistics
- **Total Files:** ${fileCount}
- **Total Size:** ${(totalSize / 1024 / 1024).toFixed(2)} MB
- **Average Size:** ${(avgSize / 1024 / 1024).toFixed(2)} MB

### Estimated Scope (Based on File Names)
${files.filter(file => file && file.name).map(file => {
  const name = file.name.toLowerCase();
  if (name.includes('floor') || name.includes('plan')) {
    return `- **Floor Plan:** ${file.name} - Architectural floor layout measurements required`;
  } else if (name.includes('section') || name.includes('elevation')) {
    return `- **Section/Elevation:** ${file.name} - Detailed sectional measurements needed`;
  } else if (name.includes('structural')) {
    return `- **Structural:** ${file.name} - Structural elements quantification required`;
  } else {
    return `- **General Drawing:** ${file.name} - Comprehensive measurement analysis needed`;
  }
}).join('\n')}

### Preliminary Quantity Estimates
Based on typical construction projects of similar scale:

- **Floor Area:** TBD (requires floor plan analysis)
- **Wall Length:** TBD (requires detailed wall measurements)
- **Door/Windows Schedule:** TBD (requires fitting schedules)
- **Concrete Volume:** TBD (requires structural drawings)
- **Finishes Area:** TBD (requires specification details)`;
    } catch (error) {
      console.error('❌ [Drawing Analysis API] Error in generateBasicMeasurements:', error);
      return `
### Analysis Error
Unable to generate preliminary quantity estimates due to data processing error.
Please ensure drawing files are properly uploaded and try again.`;
    }
  }
}

// Helper function to generate drawing chat responses
function generateDrawingChatResponse(message, disciplineCode) {
  console.log('💬 [Drawing Chat] Generating response for:', message.substring(0, 100) + '...');
  const lowerMessage = message.toLowerCase();

  // Basic pattern matching for common questions
  if (lowerMessage.includes('scale') || lowerMessage.includes('measurement')) {
    return `Regarding measurement questions: I can help you understand measurement standards and practices. For accurate scale determinations and measurements, please upload your actual drawing files for analysis.

Quantity Surveying Standards include:
• SMM7 (Standard Method of Measurement)
• NRM (New Rules of Measurement)
• CESMM (Civil Engineering Standard Method)

Would you like me to explain any of these measurement standards?`;

  } else if (lowerMessage.includes('area') || lowerMessage.includes('square')) {
    return `For area calculations: I can provide guidance on area measurement methodologies once you have active drawings loaded.

Standard area measurement practices:
• Gross Internal Floor Area (GIFA)
• Net Internal Area (NIA)
• Gross External Area (GEA)

Please upload your architectural drawings and I'll help you calculate specific areas.`;

  } else if (lowerMessage.includes('cost') || lowerMessage.includes('price') || lowerMessage.includes('estimate')) {
    return `For cost estimation: I specialize in quantity surveying and BOQ analysis.

To provide accurate cost estimates, I need:
• Detailed bill of quantities
• Current market rates
• Project specifications
• Location-based cost adjustments

Would you like to start a BOQ analysis with your drawing files?`;

  } else if (lowerMessage.includes('boq') || lowerMessage.includes('bill') || lowerMessage.includes('quantity')) {
    return `BOQ Analysis: I'm designed specifically for Bill of Quantities measurement and analysis.

To perform a comprehensive BOQ measurement, please:
1. Upload your architectural drawings (PDF/DWG files)
2. Include any specifications or bills of quantities
3. Provide project details

Then I can perform detailed quantity take-offs and provide professional measurement reports.

Would you like to start the BOQ analysis process now?`;

  } else {
    return `I can help you with drawing measurement and quantity surveying tasks. As a specialized BOQ (Bill of Quantities) analysis assistant, I can:

• **Take off measurements** from architectural drawings
• **Calculate areas, volumes, and quantities**
• **Generate professional BOQ reports**
• **Provide cost estimation guidance**
• **Explain measurement standards and practices**

To get started, please upload your drawing files and specify what type of analysis you need:
- Floor area calculations
- Wall measurements
- Door/window schedules
- Concrete quantities
- Full BOQ analysis

How can I help you with your drawings today?`;
  }
}

export default router;
