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
        
        // Try multiple fallback table names in order of preference
        const fallbackTables = ['doccontrol', 'documents', 'document_control', 'files'];
        let fallbackData = null;
        let fallbackError = null;
        
        for (const tableName of fallbackTables) {
          try {
            let fallbackQuery = supabase.from(tableName).select('*');
            
            // Add basic text search if query provided
            if (query && query.trim()) {
              // Try different common column combinations
              const searchPatterns = [
                `title.ilike.%${query}%,description.ilike.%${query}%,content.ilike.%${query}%`,
                `name.ilike.%${query}%,description.ilike.%${query}%`,
                `title.ilike.%${query}%,name.ilike.%${query}%`,
                `filename.ilike.%${query}%,title.ilike.%${query}%`
              ];
              
              // Try the first pattern that doesn't throw an error
              for (const pattern of searchPatterns) {
                try {
                  fallbackQuery = fallbackQuery.or(pattern);
                  break;
                } catch (patternError) {
                  console.warn(`[VectorSearchService] Search pattern failed for ${tableName}:`, pattern);
                  continue;
                }
              }
            }
            
            // Apply filters if provided
            if (filters.user_id) {
              try {
                fallbackQuery = fallbackQuery.eq('user_id', filters.user_id);
              } catch (filterError) {
                console.warn(`[VectorSearchService] user_id filter not available for ${tableName}`);
              }
            }
            
            const { data, error } = await fallbackQuery.limit(filters.limit || 100);
            
            if (!error && data) {
              fallbackData = data;
              console.log(`[VectorSearchService] Successfully used fallback table: ${tableName}`);
              break;
            } else if (error) {
              console.warn(`[VectorSearchService] Fallback table ${tableName} failed:`, error.message);
              fallbackError = error;
            }
          } catch (tableError) {
            console.warn(`[VectorSearchService] Table ${tableName} not accessible:`, tableError.message);
            continue;
          }
        }
        
        if (fallbackError && !fallbackData) {
          console.error('[VectorSearchService] All fallback queries failed:', fallbackError);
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
