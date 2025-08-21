/**
 * Shared vector search service for document and email management
 * Follows project's numbering convention (00200)
 */
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import settingsManager from '@common/js/ui/00200-ui-display-settings.js';

class VectorSearchService {
  constructor() {
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      await settingsManager.initialize();
      this.initialized = true;
    } catch (err) {
      console.error('[VectorSearchService] Initialization error:', err);
      throw err;
    }
  }

  async searchDocuments(query, filters = {}) {
    await this.initialize();
    const supabase = await getSupabase();
    
    try {
      // First try hybrid search function if it exists
      const { data, error } = await supabase
        .rpc('hybrid_search_documents', {
          query_text: query || '',
          similarity_threshold: filters.similarity_threshold || 0.7,
          limit: filters.limit || 100,
          user_id: filters.user_id
        });
      
      if (error) {
        // Check if it's a function not found error specifically
        if (error.message && error.message.includes('Could not find the function')) {
          console.warn('[VectorSearchService] hybrid_search_documents function not found, using fallback');
        } else {
          console.warn('[VectorSearchService] hybrid_search_documents failed:', error.message);
        }
        
        // Fallback to basic document query
        let fallbackQuery = supabase.from('doccontrol').select('*');
        
        // Add basic text search if query provided
        if (query && query.trim()) {
          fallbackQuery = fallbackQuery.or(`title.ilike.%${query}%,description.ilike.%${query}%,content.ilike.%${query}%`);
        }
        
        // Apply filters
        if (filters.user_id) {
          fallbackQuery = fallbackQuery.eq('user_id', filters.user_id);
        }
        
        const { data: fallbackData, error: fallbackError } = await fallbackQuery
          .limit(filters.limit || 100);
        
        if (fallbackError) {
          console.error('[VectorSearchService] Fallback query failed:', fallbackError);
          return [];
        }
        
        return fallbackData || [];
      }
      
      return data || [];
    } catch (error) {
      console.error('[VectorSearchService] Unexpected error in searchDocuments:', error);
      return [];
    }
  }

  async searchEmails(query, filters = {}) {
    await this.initialize();
    const supabase = await getSupabase();
    
    try {
      // First try hybrid search function if it exists
      const { data, error } = await supabase
        .rpc('hybrid_search_emails', {
          query_text: query || '',
          similarity_threshold: filters.similarity_threshold || 0.7,
          limit: filters.limit || 100,
          user_id: filters.user_id
        });
      
      if (error) {
        // Check if it's a function not found error specifically
        if (error.message && error.message.includes('Could not find the function')) {
          console.warn('[VectorSearchService] hybrid_search_emails function not found, using fallback');
        } else {
          console.warn('[VectorSearchService] hybrid_search_emails failed:', error.message);
        }
        
        // Fallback to basic email query
        let fallbackQuery = supabase.from('emails').select('*');
        
        // Add basic text search if query provided
        if (query && query.trim()) {
          fallbackQuery = fallbackQuery.or(`subject.ilike.%${query}%,body.ilike.%${query}%,sender.ilike.%${query}%`);
        }
        
        // Apply filters
        if (filters.user_id) {
          fallbackQuery = fallbackQuery.eq('user_id', filters.user_id);
        }
        
        const { data: fallbackData, error: fallbackError } = await fallbackQuery
          .limit(filters.limit || 100);
        
        if (fallbackError) {
          console.error('[VectorSearchService] Email fallback failed:', fallbackError);
          return [];
        }
        
        return fallbackData || [];
      }
      
      return data || [];
    } catch (error) {
      console.error('[VectorSearchService] Unexpected error in searchEmails:', error);
      return [];
    }
  }

  // Common utility methods
  normalizeResults(results) {
    return results.map(item => ({
      ...item,
      score: Math.round(item.score * 100)
    }));
  }
}

const vectorSearchService = new VectorSearchService();
export default vectorSearchService;
