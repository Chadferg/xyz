import express from 'express';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { getApiByType, createOpenAIClient } from '../controllers/externalApiController.js';

// Import the PromptsService to get dynamic prompts from database
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Function to dynamically import PromptsService from client
async function getPromptsService() {
  try {
    // Import the client-side prompts service
    const PromptsService = (await import(path.join(__dirname, '../../client/src/common/js/services/promptsService.js'))).default;
    return PromptsService;
  } catch (error) {
    console.warn('Failed to load PromptsService, using fallback:', error.message);
    return {
      getContractsPromptByType: async (type) => {
        if (type === 'correspondence') {
          return "You are a professional contracts correspondence agent specializing in construction and engineering projects. Your role is to:\n\n1. Analyze incoming correspondence thoroughly\n2. Extract key information and document references\n3. Provide professional, formal responses\n4. Consider technical, commercial, and contractual implications\n5. Reference relevant documentation and contract clauses\n6. Maintain professional tone and structure\n\nProcess the following correspondence and provide a comprehensive analysis and appropriate response.";
        }
        return "You are a professional contracts correspondence agent specializing in construction and engineering projects...";
      }
    };
  }
}

const router = express.Router();

// Route for correspondence agent LLM calls
router.post('/chat/agent/message', async (req, res) => {
  console.log('🤖 [Correspondence Agent API] Received LLM request');
  console.log('Request body keys:', Object.keys(req.body));

  try {
    const { prompt, options = {} } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Prompt is required'
      });
    }

    console.log('📝 [Correspondence Agent API] Processing prompt:', prompt.substring(0, 100) + '...');
    console.log('⚙️ [Correspondence Agent API] Options:', options);

    // Get OpenAI API configuration from external_apis table
    const openAiConfig = await getApiByType('OpenAI', 'correspondence');

    if (!openAiConfig) {
      console.log('⚠️ [Correspondence Agent API] OpenAI configuration not found in external_apis table');
      return res.status(500).json({
        success: false,
        error: 'OpenAI API configuration not available. Please check external API settings.'
      });
    }

    console.log(`✅ [Correspondence Agent API] Using OpenAI configuration: ${openAiConfig.api_name} with model ${openAiConfig.metadata?.model}`);

    // Initialize ChatOpenAI model using configuration from external APIs table
    const model = createOpenAIClient(openAiConfig);

    console.log('🚀 [Correspondence Agent API] Sending request to OpenAI...');

    // Send the prompt to OpenAI
    const response = await model.invoke([
      new HumanMessage(prompt)
    ]);

    console.log('✅ [Correspondence Agent API] OpenAI response received');
    console.log('📊 [Correspondence Agent API] Response length:', response.content.length);

    res.json({
      success: true,
      response: response.content,
      model: options.model || "gpt-4-turbo-preview",
      usage: {
        prompt_tokens: Math.ceil(prompt.length / 4), // Rough estimation
        completion_tokens: Math.ceil(response.content.length / 4),
        total_tokens: Math.ceil((prompt.length + response.content.length) / 4)
      }
    });

  } catch (error) {
    console.error('❌ [Correspondence Agent API] Error:', error);

    // Handle specific OpenAI errors
    if (error.name === 'APIError') {
      return res.status(400).json({
        success: false,
        error: `OpenAI API Error: ${error.message}`,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }

    if (error.name === 'RateLimitError') {
      return res.status(429).json({
        success: false,
        error: 'OpenAI API rate limit exceeded. Please try again later.',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }

    res.status(500).json({
      success: false,
      error: error.message || 'LLM request failed',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Alternative route for more generic agent calls
router.post('/agents/correspondence/process', async (req, res) => {
  console.log('🤖 [Correspondence Agent API] Received correspondence processing request');

  try {
    const { correspondence, options = {} } = req.body;

    if (!correspondence) {
      return res.status(400).json({
        success: false,
        error: 'Correspondence text is required'
      });
    }

    console.log('📝 [Correspondence Agent API] Processing correspondence:', correspondence.substring(0, 200) + '...');

    // Get OpenAI API configuration from external_apis table
    const openAiConfig = await getApiByType('OpenAI', 'correspondence');

    if (!openAiConfig) {
      console.log('⚠️ [Correspondence Agent API] OpenAI configuration not found in external_apis table');
      return res.status(500).json({
        success: false,
        error: 'OpenAI API configuration not available. Please check external API settings.'
      });
    }

    console.log(`✅ [Correspondence Agent API] Using OpenAI configuration: ${openAiConfig.api_name} with model ${openAiConfig.metadata?.model}`);

    // Initialize ChatOpenAI model using configuration from external APIs table
    const model = createOpenAIClient(openAiConfig);

    // Load dynamic system message from Supabase prompts service
    console.log('📝 [Correspondence Agent API] Loading dynamic prompt from database...');

    const PromptsService = await getPromptsService();
    const systemMessage = await PromptsService.getContractsPromptByType('correspondence');

    console.log(`📝 [Correspondence Agent API] Using dynamic prompt: "${systemMessage.substring(0, 100)}..."`);

    const response = await model.invoke([
      new SystemMessage(systemMessage),
      new HumanMessage(`Please analyze and respond to this correspondence:\n\n${correspondence}`)
    ]);

    console.log('✅ [Correspondence Agent API] Correspondence analysis completed');

    res.json({
      success: true,
      analysis: response.content,
      correspondence_length: correspondence.length,
      response_length: response.content.length
    });

  } catch (error) {
    console.error('❌ [Correspondence Agent API] Error in correspondence processing:', error);

    res.status(500).json({
      success: false,
      error: error.message || 'Correspondence processing failed',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Test endpoint to verify the API is working
router.get('/test', async (req, res) => {
  try {
    // Test API configuration availability
    const openAiConfig = await getApiByType('OpenAI', 'correspondence');

    res.json({
      success: true,
      message: 'Correspondence agent API is running',
      endpoints: [
        'POST /api/chat/agent/message - Generic LLM calls',
        'POST /api/chat/agent/agents/correspondence/process - Correspondence processing',
        'GET /api/chat/agent/test - API test endpoint'
      ],
      openai_configured: !!openAiConfig,
      openai_api_name: openAiConfig?.api_name || null,
      openai_model: openAiConfig?.metadata?.model || null
    });
  } catch (error) {
    console.error('❌ [Test Endpoint] Error:', error);
    res.status(500).json({
      success: false,
      message: 'Correspondence agent API test failed',
      error: error.message,
      openai_configured: false
    });
  }
});

export default router;
