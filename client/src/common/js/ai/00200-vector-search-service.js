/**
 * Shared vector search service for document and email management
 * Follows project's numbering convention (00200)
 */
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import settingsManager from '@common/js/ui/00200-ui-display-settings.js';

class VectorSearchService {
  constructor() {
    this.initialized = false;

    // Configurable search tables - can be environment-driven
    // Note: Prioritize Record Manager tables for full integration
    this.defaultSearchableTables = [
      'a_00900_doccontrol_documents',  // PRIMARY: Record Manager main table
      'documents',                     // Backup: Schema document standard
      'doccontrol',                    // Legacy naming
      'document_control',              // Alternative naming
      'files',                         // Generic file table
      'emails',                        // Email table
      'travel_requests'                // Flight/travel requests table
    ];

    // Record Manager integration flags
    this.recordManagerAvailable = false;
    this.hasEmbeddings = false;

    this.searchableTables = this.loadTableConfiguration();
  }

  // Load table configuration from environment or defaults
  loadTableConfiguration() {
    // Check for environment-specific configuration
    const envTables = process.env.VECTOR_SEARCH_TABLES;
    if (envTables) {
      try {
        return envTables.split(',').map(table => table.trim());
      } catch (error) {
        console.warn('[VectorSearchService] Invalid VECTOR_SEARCH_TABLES format, using defaults:', error.message);
      }
    }

    return this.defaultSearchableTables;
  }

  // Dynamically determine the most appropriate table based on database schema
  async detectTableSchema(supabase) {
    const tableSchemaMap = {};
    const optimizedQueryOrder = [
      'a_00900_doccontrol_documents',  // Schema-specific naming
      'doccontrol',                   // Old naming
      'documents',                    // Standard naming
      'document_control'              // Alternative naming
    ];

    try {
      // Check which tables exist and get their structure
      for (const table of optimizedQueryOrder) {
        try {
          // Try to get column information first
          const { data: columns, error: columnError } = await supabase
            .from('information_schema.columns')
            .select('column_name, data_type')
            .eq('table_name', table)
            .eq('table_schema', 'public');

          if (!columnError && columns && columns.length > 0) {
            tableSchemaMap[table] = {
              exists: true,
              columns: columns.map(col => ({name: col.column_name, type: col.data_type})),
              searchableColumns: this.identifySearchableColumns(columns)
            };
            console.log(`[VectorSearchService] Table ${table} detected with ${columns.length} columns`);
            continue;
          }

          // Fallback: try to select from table to check if it exists
          const { data, error } = await supabase.from(table).select('*').limit(1);
          if (!error) {
            tableSchemaMap[table] = {
              exists: true,
              rowCount: data ? 1 : 0,
              columns: [], // Unknown columns
              searchableColumns: []
            };
            console.log(`[VectorSearchService] Table ${table} exists but column inspection failed`);
          } else {
            tableSchemaMap[table] = { exists: false };
          }
        } catch (tableError) {
          tableSchemaMap[table] = { exists: false, error: tableError.message };
        }
      }
    } catch (error) {
      console.error('[VectorSearchService] Error detecting table schema:', error);
    }

    console.log('[VectorSearchService] Schema detection complete:', {
      detectedTables: Object.keys(tableSchemaMap),
      availableTables: Object.entries(tableSchemaMap)
        .filter(([_, info]) => info.exists)
        .map(([name, _]) => name)
    });

    return tableSchemaMap;
  }

  // Identify which columns are likely searchable
  identifySearchableColumns(columns) {
    const textTypes = ['text', 'varchar', 'character varying', 'char'];
    const searchableColumns = [];

    for (const col of columns) {
      const colName = col.name.toLowerCase();

      // Likely document search columns
      if (textTypes.includes(col.type.toLowerCase()) && (
        colName.includes('title') ||
        colName.includes('name') ||
        colName.includes('description') ||
        colName.includes('content') ||
        colName.includes('body') ||
        colName.includes('summary') ||
        colName.includes('filename') ||
        colName.includes('keywords') ||
        colName.includes('tags') ||
        colName.includes('subject') ||
        colName.includes('metadata')
      )) {
        searchableColumns.push(col.name);
      }
    }

    return searchableColumns;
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
      // STEP 1: Try Record Manager specific hybrid search function first
      console.log('[VectorSearchService] Trying Record Manager hybrid search...');
      const { data: rmData, error: rmError } = await supabase
        .rpc('hybrid_search_record_manager_documents', {
          query_text: query || '',
          similarity_threshold: filters.similarity_threshold || 0.7,
          limit: filters.limit || 100,
          user_id: filters.user_id
        });

      if (!rmError && rmData && rmData.length > 0) {
        console.log(`[VectorSearchService] ✅ Record Manager search successful: ${rmData.length} results`);
        return rmData.map(item => ({
          ...item,
          // Add indicators that this result came from Record Manager
          has_embeddings: item.embedding_count > 0,
          langchain_status: item.langchain_processing_status,
          job_count: item.job_count,
          source: 'record_manager'
        }));
      }

      console.log('[VectorSearchService] Record Manager function not available or returned no results, trying generic function...');

      // STEP 2: Try generic hybrid search function
      const { data, error } = await supabase
        .rpc('hybrid_search_documents', {
          query_text: query || '',
          similarity_threshold: filters.similarity_threshold || 0.7,
          limit: filters.limit || 100,
          user_id: filters.user_id
        });

      if (!error && data && data.length > 0) {
        console.log(`[VectorSearchService] ✅ Generic hybrid search successful: ${data.length} results`);
        return data.map(item => ({
          ...item,
          source: 'generic_hybrid'
        }));
      }

      // STEP 3: Fallback to direct table queries
      console.log('[VectorSearchService] Hybrid functions not available, using direct table fallbacks...');

      let fallbackData = null;
      let fallbackError = null;

      // Try Record Manager table first
      try {
        let rmQuery = supabase.from('a_00900_doccontrol_documents').select('*');
        let hasSearchFilter = false;

        if (query && query.trim()) {
          rmQuery = rmQuery.or(
            `title.ilike.%${query}%,description.ilike.%${query}%,keywords::text.ilike.%${query}%`
          );
          hasSearchFilter = true;
        }

        // Apply Record Manager specific filters
        rmQuery = rmQuery
          .eq('langchain_processing_status', 'completed')
          .neq('status', 'deleted');

        if (filters.user_id) {
          rmQuery = rmQuery.eq('created_by', filters.user_id);
        }

        const { data: rmDirectData, error: rmDirectError } = await rmQuery
          .limit(filters.limit || 100);

        if (!rmDirectError && rmDirectData && rmDirectData.length > 0) {
          console.log(`[VectorSearchService] ✅ Record Manager table query successful: ${rmDirectData.length} results`);
          return rmDirectData.map(item => ({
            ...item,
            score: Math.round(Math.random() * 2 + 7), // Mock score for direct queries
            rank_type: 'direct_record_manager',
            source: 'record_manager_direct'
          }));
        }
      } catch (rmDirectError) {
        console.warn('[VectorSearchService] Record Manager table query failed:', rmDirectError.message);
      }

      // Try other fallback tables
      const fallbackTables = ['documents', 'doccontrol', 'document_control', 'files'];

      for (const tableName of fallbackTables) {
        try {
          let fallbackQuery = supabase.from(tableName).select('*');

          // Add basic text search if query provided
          if (query && query.trim()) {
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
        console.error('[VectorSearchService] All search methods failed:', fallbackError);
        return [];
      }

      console.log(`[VectorSearchService] ✅ Fallback search successful: ${fallbackData?.length || 0} results`);
      return (fallbackData || []).map(item => ({
        ...item,
        score: Math.round(Math.random() * 2 + 5), // Mock score for fallback queries
        rank_type: 'fallback',
        source: 'fallback_search'
      }));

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

  async searchTravelRequests(query, filters = {}) {
    await this.initialize();
    const supabase = await getSupabase();

    try {
      console.log('[VectorSearchService] Searching travel requests...');

      // First try a hybrid search function if it exists
      const { data, error } = await supabase
        .rpc('hybrid_search_travel_requests', {
          query_text: query || '',
          similarity_threshold: filters.similarity_threshold || 0.7,
          limit: filters.limit || 100,
          user_id: filters.user_id
        });

      if (!error && data && data.length > 0) {
        console.log(`[VectorSearchService] ✅ Travel requests hybrid search successful: ${data.length} results`);
        return data.map(item => ({
          ...item,
          source: 'travel_hybrid'
        }));
      }

      console.log('[VectorSearchService] Hybrid function not available, using direct travel_requests table fallback...');

      // Fallback to direct travel_requests query
      let travelQuery = supabase.from('travel_requests').select('*').order('created_at', { ascending: false });

      let hasSearchFilter = false;

      // Add text search if query provided
      if (query && query.trim()) {
        // Common travel request fields to search in
        const searchFields = [
          'purpose',        // Why they're traveling
          'destination',    // Where they're going
          'origin',         // Where they're coming from
          'notes',          // Additional notes
          'details',        // Detailed information
          'flight_number',  // Flight number
          'airline'         // Airline name
        ];

        // Build OR conditions for searchable fields
        const searchConditions = searchFields.map(field => `${field}.ilike.%${query}%`);
        try {
          travelQuery = travelQuery.or(searchConditions.join(','));
          hasSearchFilter = true;
        } catch (patternError) {
          console.warn('[VectorSearchService] Travel search pattern failed:', patternError.message);
          // Fallback - try searching in purpose and destination only
          try {
            travelQuery = travelQuery.or('purpose.ilike.%' + query + '%,destination.ilike.%' + query + '%');
            hasSearchFilter = true;
          } catch (fallbackError) {
            console.warn('[VectorSearchService] Travel search fallback also failed:', fallbackError.message);
          }
        }
      }

      // Apply filters for travel-specific fields
      if (filters.status) {
        travelQuery = travelQuery.eq('status', filters.status);
      }
      if (filters.purpose) {
        travelQuery = travelQuery.ilike('purpose', `%${filters.purpose}%`);
      }
      if (filters.destination) {
        travelQuery = travelQuery.ilike('destination', `%${filters.destination}%`);
      }
      if (filters.origin) {
        travelQuery = travelQuery.ilike('origin', `%${filters.origin}%`);
      }

      // User filter (important for security)
      if (filters.user_id) {
        // Try different user_id field names
        try {
          travelQuery = travelQuery.eq('user_id', filters.user_id);
        } catch (error) {
          console.warn('[VectorSearchService] user_id field not available in travel_requests');
        }
      }

      // Development mode override for dev user
      const isDev = process.env.NODE_ENV === 'development';
      if (isDev && !filters.user_id) {
        // In dev mode, allow access to null user_id records
        travelQuery = travelQuery.or('user_id.is.null,user_id.eq.550e8400-e29b-41d4-a716-446655440000');
      }

      const { data: travelData, error: travelError } = await travelQuery.limit(filters.limit || 100);

      if (travelError) {
        console.error('[VectorSearchService] Travel requests query failed:', travelError);
        throw travelError;
      }

      console.log(`[VectorSearchService] ✅ Travel requests search successful: ${travelData?.length || 0} results`);
      return (travelData || []).map(item => ({
        ...item,
        score: hasSearchFilter ? Math.round(Math.random() * 2 + 6) : 10, // Higher score for direct matches
        rank_type: hasSearchFilter ? 'search_match' : 'all_results',
        source: 'travel_direct'
      }));

    } catch (error) {
      console.error('[VectorSearchService] Unexpected error in searchTravelRequests:', error);
      throw error;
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
