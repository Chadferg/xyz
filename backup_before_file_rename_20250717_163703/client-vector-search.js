/**
 * Client-side JavaScript function to call the Supabase Vector Search Edge Function
 * This can be used in your frontend application or Node.js backend
 */

class VectorSearchClient {
  constructor(supabaseUrl, supabaseAnonKey) {
    this.supabaseUrl = supabaseUrl;
    this.supabaseAnonKey = supabaseAnonKey;
    this.functionUrl = `${supabaseUrl}/functions/v1/vector-search`;
  }

  /**
   * Perform a vector search using stored search criteria
   * @param {Object} params - Search parameters
   * @param {number[]} params.query_embedding - The embedding vector (1536 dimensions for OpenAI)
   * @param {string} params.search_name - Name of the search criteria stored in the database
   * @param {string} [params.table_name] - Optional table name filter
   * @param {number} [params.match_count=10] - Number of results to return
   * @param {Object} [params.custom_filter] - Additional filter criteria to merge with stored criteria
   * @returns {Promise<Object>} Search results
   */
  async search({ query_embedding, search_name, table_name, match_count = 10, custom_filter }) {
    try {
      const response = await fetch(this.functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.supabaseAnonKey}`,
          'apikey': this.supabaseAnonKey
        },
        body: JSON.stringify({
          query_embedding,
          search_name,
          table_name,
          match_count,
          custom_filter
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Search failed: ${errorData.error} - ${errorData.details || ''}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Vector search error:', error);
      throw error;
    }
  }

  /**
   * Search for VI-003 documents using the pre-configured search criteria
   * @param {number[]} query_embedding - The embedding vector
   * @param {number} [match_count=10] - Number of results to return
   * @returns {Promise<Object>} Search results
   */
  async searchVI003(query_embedding, match_count = 10) {
    return this.search({
      query_embedding,
      search_name: 'vi_003_search',
      match_count
    });
  }

  /**
   * Search for contracts post-award documents
   * @param {number[]} query_embedding - The embedding vector
   * @param {number} [match_count=10] - Number of results to return
   * @param {Object} [additional_filters] - Additional filter criteria
   * @returns {Promise<Object>} Search results
   */
  async searchContractsPostAward(query_embedding, match_count = 10, additional_filters = {}) {
    return this.search({
      query_embedding,
      search_name: 'contracts_post_award',
      match_count,
      custom_filter: additional_filters
    });
  }

  /**
   * Search for variation instruction documents
   * @param {number[]} query_embedding - The embedding vector
   * @param {number} [match_count=10] - Number of results to return
   * @returns {Promise<Object>} Search results
   */
  async searchVariationInstructions(query_embedding, match_count = 10) {
    return this.search({
      query_embedding,
      search_name: 'variation_instructions',
      match_count
    });
  }
}

// Example usage with the embedding from your JSON file
async function exampleUsage() {
  // Initialize the client
  const vectorSearch = new VectorSearchClient(
    'YOUR_SUPABASE_URL',
    'YOUR_SUPABASE_ANON_KEY'
  );

  // Load the embedding (you would get this from your embedding generation process)
  const queryEmbedding = [-0.0251, 0.0901, 0.0464, /* ... rest of your 1536-dimensional embedding ... */];

  try {
    // Search for VI-003 documents
    const vi003Results = await vectorSearch.searchVI003(queryEmbedding, 10);
    console.log('VI-003 Search Results:', vi003Results);

    // Search with custom filters
    const customResults = await vectorSearch.search({
      query_embedding: queryEmbedding,
      search_name: 'contracts_post_award',
      match_count: 5,
      custom_filter: {
        date_issued: '2023-07-15'
      }
    });
    console.log('Custom Search Results:', customResults);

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
