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

export default router;
