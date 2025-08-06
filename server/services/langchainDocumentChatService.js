/**
 * LangChain Document Chat Service
 * Handles document-specific chatbot interactions for the 00435 Contracts Post-Award discipline
 */

import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

class LangChainDocumentChatService {
  constructor() {
    this.supabase = null;
    this.initialized = false;
    this.conversationMemory = new Map(); // In-memory conversation storage
  }

  async initialize() {
    if (this.initialized) return;

    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    this.initialized = true;
    console.log('✅ LangChain Document Chat Service initialized');
  }

  /**
   * Get user's accessible documents for the contracts discipline
   * @param {string} userId - User ID
   * @param {string} disciplineCode - Discipline code (e.g., '00435')
   * @returns {Array} Array of accessible documents
   */
  async getUserAccessibleDocuments(userId, disciplineCode = '00435') {
    if (!this.initialized) await this.initialize();

    try {
      // For now, get all documents in the discipline
      // TODO: Implement proper role-based access control
      const { data: documents, error } = await this.supabase
        .from('a_00900_doccontrol_documents')
        .select(`
          id,
          file_name,
          title,
          file_extension,
          discipline,
          page_number,
          organization_id,
          company_id,
          storage_url,
          metadata,
          langchain_metadata,
          created_at
        `)
        .eq('page_number', disciplineCode)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user documents:', error);
        return [];
      }

      console.log(`📄 Found ${documents?.length || 0} documents for user ${userId} in discipline ${disciplineCode}`);
      return documents || [];
    } catch (error) {
      console.error('Error in getUserAccessibleDocuments:', error);
      return [];
    }
  }

  /**
   * Search documents using vector similarity
   * @param {string} query - User's search query
   * @param {string} userId - User ID
   * @param {string} disciplineCode - Discipline code
   * @param {number} limit - Number of results to return
   * @returns {Array} Array of relevant documents with similarity scores
   */
  async searchDocuments(query, userId, disciplineCode = '00435', limit = 5) {
    if (!this.initialized) await this.initialize();

    try {
      // Get user's accessible documents first
      const accessibleDocs = await this.getUserAccessibleDocuments(userId, disciplineCode);
      
      if (accessibleDocs.length === 0) {
        return [];
      }

      // For now, do a simple text search in document metadata
      // TODO: Implement proper vector similarity search using embeddings
      const searchResults = accessibleDocs.filter(doc => {
        const searchText = `${doc.file_name} ${doc.title} ${JSON.stringify(doc.metadata)}`.toLowerCase();
        return searchText.includes(query.toLowerCase());
      }).slice(0, limit);

      console.log(`🔍 Found ${searchResults.length} documents matching query: "${query}"`);
      return searchResults;
    } catch (error) {
      console.error('Error in searchDocuments:', error);
      return [];
    }
  }

  /**
   * Generate AI response using Anthropic
   * @param {string} message - User's message
   * @param {Array} relevantDocs - Relevant documents for context
   * @param {string} conversationId - Conversation ID for memory
   * @returns {Object} AI response with citations
   */
  async generateResponse(message, relevantDocs = [], conversationId = null) {
    try {
      // Build context from relevant documents
      let context = '';
      const citations = [];

      if (relevantDocs.length > 0) {
        context = 'Based on the following contract documents:\n\n';
        relevantDocs.forEach((doc, index) => {
          context += `Document ${index + 1}: ${doc.title || doc.file_name}\n`;
          context += `Content: ${doc.langchain_metadata?.extracted_text || 'No content available'}\n\n`;
          
          citations.push({
            id: doc.id,
            title: doc.title || doc.file_name,
            file_name: doc.file_name,
            url: doc.storage_url,
            relevance: 'high' // TODO: Calculate actual relevance score
          });
        });
      }

      // Get conversation history if available
      const conversationHistory = conversationId ? this.getConversationHistory(conversationId) : [];

      // Try to use Anthropic for response generation
      let response;
      try {
        response = await this.generateAnthropicResponse(message, context, conversationHistory);
      } catch (error) {
        console.error('Anthropic API error:', error);
        // Fallback to simple response
        response = this.generateFallbackResponse(message, relevantDocs);
      }

      // Store conversation if ID provided
      if (conversationId) {
        this.addToConversationHistory(conversationId, {
          role: 'user',
          content: message,
          timestamp: new Date().toISOString()
        });
        this.addToConversationHistory(conversationId, {
          role: 'assistant',
          content: response,
          citations,
          timestamp: new Date().toISOString()
        });
      }

      return {
        response,
        citations,
        documentCount: relevantDocs.length,
        conversationId
      };
    } catch (error) {
      console.error('Error generating response:', error);
      return {
        response: 'I apologize, but I encountered an error while processing your request. Please try again.',
        citations: [],
        documentCount: 0,
        conversationId
      };
    }
  }

  /**
   * Generate response using Anthropic Claude
   */
  async generateAnthropicResponse(message, context, conversationHistory = []) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('Anthropic API key not configured');
    }

    const Anthropic = (await import('@anthropic-ai/sdk')).default;
    
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    // Build conversation messages
    const messages = [];
    
    // Add conversation history
    conversationHistory.slice(-10).forEach(msg => { // Keep last 10 messages
      messages.push({
        role: msg.role,
        content: msg.content
      });
    });

    // Add current message with context
    const prompt = context 
      ? `${context}\n\nUser question: ${message}\n\nPlease provide a helpful response based on the contract documents provided above. If the documents don't contain relevant information, please say so clearly.`
      : `User question about contracts: ${message}\n\nPlease provide a helpful response about contract management and post-award activities.`;

    messages.push({
      role: 'user',
      content: prompt
    });

    const response = await anthropic.messages.create({
      model: 'claude-3-haiku-20240307',
      max_tokens: 1000,
      messages: messages
    });

    return response.content[0].text;
  }

  /**
   * Generate fallback response when AI is unavailable
   */
  generateFallbackResponse(message, relevantDocs) {
    if (relevantDocs.length > 0) {
      const docList = relevantDocs.map(doc => `• ${doc.title || doc.file_name}`).join('\n');
      return `I found ${relevantDocs.length} relevant document(s) for your query:\n\n${docList}\n\nPlease review these documents for more information about: "${message}"`;
    } else {
      return `I couldn't find any documents directly related to your query: "${message}". You may want to try different keywords or check if the relevant documents have been uploaded to the system.`;
    }
  }

  /**
   * Conversation memory management
   */
  getConversationHistory(conversationId) {
    return this.conversationMemory.get(conversationId) || [];
  }

  addToConversationHistory(conversationId, message) {
    if (!this.conversationMemory.has(conversationId)) {
      this.conversationMemory.set(conversationId, []);
    }
    const history = this.conversationMemory.get(conversationId);
    history.push(message);
    
    // Keep only last 20 messages to prevent memory bloat
    if (history.length > 20) {
      history.splice(0, history.length - 20);
    }
  }

  clearConversationHistory(conversationId) {
    this.conversationMemory.delete(conversationId);
  }

  /**
   * Process chat message - main entry point
   * @param {Object} params - Chat parameters
   * @param {string} params.message - User's message
   * @param {string} params.userId - User ID
   * @param {string} params.disciplineCode - Discipline code
   * @param {string} params.conversationId - Conversation ID
   * @returns {Object} Chat response
   */
  async processMessage({ message, userId, disciplineCode = '00435', conversationId = null }) {
    if (!this.initialized) await this.initialize();

    console.log(`💬 Processing message for user ${userId} in discipline ${disciplineCode}: "${message}"`);

    try {
      // Generate conversation ID if not provided
      if (!conversationId) {
        conversationId = uuidv4();
      }

      // Search for relevant documents
      const relevantDocs = await this.searchDocuments(message, userId, disciplineCode);

      // Generate AI response
      const result = await this.generateResponse(message, relevantDocs, conversationId);

      console.log(`✅ Generated response with ${result.citations.length} citations`);
      return result;
    } catch (error) {
      console.error('Error processing message:', error);
      return {
        response: 'I apologize, but I encountered an error while processing your request. Please try again.',
        citations: [],
        documentCount: 0,
        conversationId
      };
    }
  }

  /**
   * Get conversation history for a user
   */
  async getConversationHistoryForUser(userId, conversationId) {
    return this.getConversationHistory(conversationId);
  }

  /**
   * Clear conversation for a user
   */
  async clearConversationForUser(userId, conversationId) {
    this.clearConversationHistory(conversationId);
    return { success: true };
  }
}

// Export singleton instance
const langchainDocumentChatService = new LangChainDocumentChatService();
export default langchainDocumentChatService;
