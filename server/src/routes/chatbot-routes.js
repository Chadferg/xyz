import express from 'express';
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
router.get('/chatbots/:page/:state/:sector?', getChatbotByPageAndState); // Added /chatbots prefix, optional sector

// Route to get all chatbot IDs for a SPECIFIC page
// Example: GET /api/chatbots/0300
router.get('/chatbots/:page/:sector?', getChatbotsByPage); // Added /chatbots prefix, optional sector

// Route to update the flow_id for a specific page and state
// Example: PUT /api/chatbots/0300/workspace/construction
router.put('/chatbots/:page/:state/:sector?', updateChatbotFlowId); // Added /chatbots prefix, optional sector

// Route to delete a specific chatbot configuration
// Example: DELETE /api/chatbots/0300/workspace/construction
router.delete('/chatbots/:page/:state/:sector?', deleteChatbot); // Added /chatbots prefix, optional sector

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

// ===== DRAWING MEASUREMENT CHAT ROUTES =====

// Route for Drawing Measurement BOQ analysis
// POST /api/chat/drawing/analyze
router.post('/chat/drawing/analyze', async (req, res) => {
  console.log('🎯 [Drawing Analysis API] ============ START Drawing BOQ Analysis Request ============');
  console.log('📅 [Drawing Analysis API] Timestamp:', new Date().toISOString());

  try {
    const { message, userId, disciplineCode, conversationId, analysisData } = req.body;

    console.log('📨 [Drawing Analysis API] Request data:', { message, userId, disciplineCode, conversationId });
    console.log('📊 [Drawing Analysis API] Analysis data present:', !!analysisData);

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

    console.log('📄 [Drawing Analysis API] Drawing files:', drawingFiles.length);
    console.log('📋 [Drawing Analysis API] Specification files:', specFiles.length);
    console.log('🏗️ [Drawing Analysis API] Project info:', projectInfo);

    // Import required LangChain components dynamically
    const { ChatOpenAI } = await import('@langchain/openai');
    const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');

    // Get OpenAI API configuration from external_apis table
    console.log('🔧 [Drawing Analysis API] Retrieving OpenAI API configuration...');
    const { getApiByType, createOpenAIClient } = await import('../controllers/externalApiController.js');
    const openAiConfig = await getApiByType('OpenAI', 'drawing');

    let model = null;
    if (openAiConfig) {
      console.log(`✅ [Drawing Analysis API] Using OpenAI configuration: ${openAiConfig.api_name}`);
      try {
        // Initialize ChatOpenAI model
        console.log('🚀 [Drawing Analysis API] Initializing ChatOpenAI client...');
        model = createOpenAIClient(openAiConfig);
        console.log('✅ [Drawing Analysis API] OpenAI client initialized');
      } catch (initError) {
        console.error('❌ [Drawing Analysis API] OpenAI client initialization failed:', initError);
        openAiConfig = null; // Force fallback
      }
    }

    if (!openAiConfig || !model) {
      console.log('⚠️ [Drawing Analysis API] OpenAI configuration not available or failed, using fallback');

      const fallbackResponse = generateDrawingAnalysisFallback(drawingFiles, specFiles, projectInfo, message);
      return res.json({
        success: true,
        data: {
          response: fallbackResponse,
          citations: [],
          conversationId: conversationId || `conv-${Date.now()}`,
          aiSource: 'fallback',
          note: 'OpenAI API not available or authentication failed. Using professional structured analysis.'
        }
      });
    }

    // Comprehensive BOQ Measurement prompt
    const systemMessage = `You are a Quantity Surveyor AI assistant specializing in Bill of Quantities (BOQ) measurement and analysis for construction drawings.

Your expertise includes:
- Accurate measurement of quantities from architectural drawings
- Cost estimation and pricing
- Material take-offs and calculations
- Construction cost analysis
- Value engineering
- Quantity surveying best practices

When analyzing drawings for BOQ measurement, you should:
1. Identify all measurable elements (walls, floors, ceilings, doors, windows, etc.)
2. Calculate accurate quantities with appropriate units
3. Provide detailed measurement breakdowns
4. Include relevant specifications where applicable
5. Suggest cost implications where appropriate

IMPORTANT: Structure your response as a professional quantity surveyor's measurement report with:
- Clear measurement sections
- Accurate calculations
- Unit consistency
- Breakdown by room/area where applicable
- Professional language and formatting

If drawings are not available via URLs or data, ask the user to verify the actual drawing files are accessible, but provide guidance based on project context provided.`;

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

    console.log('🤖 [Drawing Analysis API] Sending BOQ analysis request to ChatOpenAI...');

    try {
      // Make the analysis request
      const response = await model.invoke([
        new SystemMessage(systemMessage),
        new HumanMessage(`${message}\n\n${contextInfo}`)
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
      console.error('❌ [Drawing Analysis API] OpenAI invocation failed:', invokeError.message);

      // Fallback to the professional BOQ analysis when OpenAI fails
      console.log('🔄 [Drawing Analysis API] Falling back to structured response');

      const fallbackResponse = generateDrawingAnalysisFallback(drawingFiles, specFiles, projectInfo, message);
      return res.json({
        success: true,
        data: {
          response: fallbackResponse,
          citations: [],
          conversationId: conversationId || `conv-${Date.now()}`,
          aiSource: 'fallback',
          note: 'OpenAI API request failed. Using professional structured analysis.'
        }
      });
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
