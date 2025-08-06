/**
 * Complete Client-Side Vector Search Library
 * This provides user-accessible vector search functionality without requiring SQL Editor access
 */

class VectorSearchClient {
  constructor(supabaseUrl, supabaseAnonKey) {
    this.supabaseUrl = supabaseUrl;
    this.supabaseAnonKey = supabaseAnonKey;
    this.rpcUrl = `${supabaseUrl}/rest/v1/rpc`;
  }

  /**
   * Call Supabase RPC function directly
   * @param {string} functionName - Name of the PostgreSQL function
   * @param {Object} params - Function parameters
   * @returns {Promise<Object>} Function result
   */
  async callRPC(functionName, params) {
    try {
      const response = await fetch(this.rpcUrl + '/' + functionName, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.supabaseAnonKey}`,
          'apikey': this.supabaseAnonKey
        },
        body: JSON.stringify(params)
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`RPC call failed: ${response.status} - ${errorData}`);
      }

      return await response.json();
    } catch (error) {
      console.error('RPC call error:', error);
      throw error;
    }
  }

  /**
   * Universal vector search using the SQL function
   * @param {Object} params - Search parameters
   * @param {number[]} params.query_embedding - The embedding vector (1536 dimensions)
   * @param {string} params.search_name - Name of the search criteria
   * @param {string} [params.discipline] - Optional discipline filter
   * @param {number} [params.match_count=10] - Number of results to return
   * @returns {Promise<Array>} Search results
   */
  async universalSearch({ query_embedding, search_name, discipline, match_count = 10 }) {
    return this.callRPC('universal_vector_search', {
      query_embedding,
      search_name_param: search_name,
      discipline_param: discipline,
      match_count_param: match_count
    });
  }

  /**
   * Search by reference ID (e.g., VI-003)
   * @param {number[]} query_embedding - The embedding vector
   * @param {string} reference_id - Reference ID to search for
   * @param {string} [discipline='contracts_post_award'] - Discipline
   * @param {number} [match_count=10] - Number of results
   * @returns {Promise<Array>} Search results
   */
  async searchByReferenceId(query_embedding, reference_id, discipline = 'contracts_post_award', match_count = 10) {
    return this.callRPC('search_by_reference_id', {
      query_embedding,
      reference_id_param: reference_id,
      discipline_param: discipline,
      match_count_param: match_count
    });
  }

  /**
   * List available search configurations
   * @param {string} [discipline] - Optional discipline filter
   * @returns {Promise<Array>} Available search configurations
   */
  async listAvailableSearches(discipline = null) {
    return this.callRPC('list_available_searches', {
      discipline_filter: discipline
    });
  }

  /**
   * Search for VI-003 documents (convenience method)
   * @param {number[]} query_embedding - The embedding vector
   * @param {number} [match_count=10] - Number of results
   * @returns {Promise<Array>} Search results
   */
  async searchVI003(query_embedding, match_count = 10) {
    return this.universalSearch({
      query_embedding,
      search_name: 'vi_003_search',
      discipline: 'contracts_post_award',
      match_count
    });
  }

  /**
   * Search for variation instructions (convenience method)
   * @param {number[]} query_embedding - The embedding vector
   * @param {number} [match_count=10] - Number of results
   * @returns {Promise<Array>} Search results
   */
  async searchVariationInstructions(query_embedding, match_count = 10) {
    return this.universalSearch({
      query_embedding,
      search_name: 'variation_instructions',
      discipline: 'contracts_post_award',
      match_count
    });
  }

  /**
   * Search for urgent documents (convenience method)
   * @param {number[]} query_embedding - The embedding vector
   * @param {number} [match_count=10] - Number of results
   * @returns {Promise<Array>} Search results
   */
  async searchUrgentDocuments(query_embedding, match_count = 10) {
    return this.universalSearch({
      query_embedding,
      search_name: 'urgent_variations',
      discipline: 'contracts_post_award',
      match_count
    });
  }

  /**
   * Search civil engineering documents
   * @param {number[]} query_embedding - The embedding vector
   * @param {string} search_type - 'foundation_specs', 'structural_drawings', 'concrete_specs'
   * @param {number} [match_count=10] - Number of results
   * @returns {Promise<Array>} Search results
   */
  async searchCivilEngineering(query_embedding, search_type, match_count = 10) {
    return this.universalSearch({
      query_embedding,
      search_name: search_type,
      discipline: 'civil_engineering',
      match_count
    });
  }

  /**
   * Search electrical engineering documents
   * @param {number[]} query_embedding - The embedding vector
   * @param {string} search_type - 'power_systems', 'control_panels', 'lighting_design'
   * @param {number} [match_count=10] - Number of results
   * @returns {Promise<Array>} Search results
   */
  async searchElectricalEngineering(query_embedding, search_type, match_count = 10) {
    return this.universalSearch({
      query_embedding,
      search_name: search_type,
      discipline: 'electrical_engineering',
      match_count
    });
  }

  /**
   * Search mechanical engineering documents
   * @param {number[]} query_embedding - The embedding vector
   * @param {string} search_type - 'pump_specs', 'hvac_systems', 'piping_drawings'
   * @param {number} [match_count=10] - Number of results
   * @returns {Promise<Array>} Search results
   */
  async searchMechanicalEngineering(query_embedding, search_type, match_count = 10) {
    return this.universalSearch({
      query_embedding,
      search_name: search_type,
      discipline: 'mechanical_engineering',
      match_count
    });
  }

  /**
   * Get search statistics
   * @returns {Promise<Object>} Search statistics
   */
  async getSearchStatistics() {
    try {
      const searches = await this.listAvailableSearches();
      const stats = {
        total_searches: searches.length,
        disciplines: {},
        tables: new Set()
      };

      searches.forEach(search => {
        if (!stats.disciplines[search.discipline]) {
          stats.disciplines[search.discipline] = 0;
        }
        stats.disciplines[search.discipline]++;
        stats.tables.add(search.table_name);
      });

      stats.unique_tables = stats.tables.size;
      stats.tables = Array.from(stats.tables);

      return stats;
    } catch (error) {
      console.error('Error getting search statistics:', error);
      throw error;
    }
  }
}

// Example usage with your actual embedding data
async function exampleUsage() {
  // Initialize the client with your Supabase credentials
  const vectorSearch = new VectorSearchClient(
    'YOUR_SUPABASE_URL',
    'YOUR_SUPABASE_ANON_KEY'
  );

  // Load your embedding (you would load this from your JSON file)
  // This is just a placeholder - replace with your actual 1536-dimensional embedding
  const queryEmbedding = new Array(1536).fill(0.1); // Placeholder embedding

  try {
    // Example 1: List available searches
    console.log('Available searches:');
    const searches = await vectorSearch.listAvailableSearches();
    console.log(searches);

    // Example 2: Search for VI-003 documents
    console.log('Searching for VI-003 documents:');
    const vi003Results = await vectorSearch.searchVI003(queryEmbedding, 5);
    console.log(vi003Results);

    // Example 3: Search by reference ID
    console.log('Searching by reference ID:');
    const refResults = await vectorSearch.searchByReferenceId(queryEmbedding, 'VI-003');
    console.log(refResults);

    // Example 4: Search civil engineering documents
    console.log('Searching civil engineering foundation specs:');
    const civilResults = await vectorSearch.searchCivilEngineering(queryEmbedding, 'foundation_specs');
    console.log(civilResults);

    // Example 5: Get search statistics
    console.log('Search statistics:');
    const stats = await vectorSearch.getSearchStatistics();
    console.log(stats);

  } catch (error) {
    console.error('Search failed:', error);
  }
}

// For Node.js environments
if (typeof module !== 'undefined' && module.exports) {
  module.exports = VectorSearchClient;
}

// For browser environments
if (typeof window !== 'undefined') {
  window.VectorSearchClient = VectorSearchClient;
}
