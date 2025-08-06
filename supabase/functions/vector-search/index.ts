import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface SearchRequest {
  query_embedding: number[]
  search_name: string
  table_name?: string
  match_count?: number
  custom_filter?: Record<string, any>
}

interface SearchCriteria {
  id: string
  table_name: string
  search_name: string
  description: string
  filter_criteria: Record<string, any>
  is_active: boolean
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { query_embedding, search_name, table_name, match_count = 10, custom_filter }: SearchRequest = await req.json()

    // Validate required parameters
    if (!query_embedding || !Array.isArray(query_embedding)) {
      return new Response(
        JSON.stringify({ error: 'query_embedding is required and must be an array' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!search_name) {
      return new Response(
        JSON.stringify({ error: 'search_name is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate embedding dimensions (assuming OpenAI embeddings)
    if (query_embedding.length !== 1536) {
      return new Response(
        JSON.stringify({ error: 'query_embedding must be 1536 dimensions for OpenAI embeddings' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get search criteria from database
    let searchCriteriaQuery = supabaseClient
      .from('vector_search_criteria')
      .select('*')
      .eq('search_name', search_name)
      .eq('is_active', true)

    // If table_name is provided, filter by it as well
    if (table_name) {
      searchCriteriaQuery = searchCriteriaQuery.eq('table_name', table_name)
    }

    const { data: searchCriteria, error: criteriaError } = await searchCriteriaQuery.single()

    if (criteriaError || !searchCriteria) {
      return new Response(
        JSON.stringify({ 
          error: 'Search criteria not found', 
          details: criteriaError?.message,
          search_name,
          table_name 
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const criteria: SearchCriteria = searchCriteria

    // Merge custom filter with stored criteria (custom filter takes precedence)
    const finalFilter = { ...criteria.filter_criteria, ...custom_filter }

    // Determine which search function to use based on table name
    let searchFunction: string
    switch (criteria.table_name) {
      case 'a_00435_contracts_post_vector':
        searchFunction = 'contracts_post_award_search_match_documents_with_json_filters'
        break
      default:
        // Generic function name pattern - you can extend this
        // Remove 'a_' prefix and convert to function name format
        const tablePart = criteria.table_name.replace(/^a_/, '').replace(/_vector$/, '')
        searchFunction = `${tablePart}_search_match_documents_with_json_filters`
    }

    // Execute the vector search using RPC
    const { data: searchResults, error: searchError } = await supabaseClient.rpc(
      searchFunction,
      {
        query_embedding: query_embedding,
        match_count: match_count,
        filter: finalFilter
      }
    )

    if (searchError) {
      console.error('Search error:', searchError)
      return new Response(
        JSON.stringify({ 
          error: 'Vector search failed', 
          details: searchError.message,
          function_used: searchFunction,
          filter_applied: finalFilter
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Return successful results
    return new Response(
      JSON.stringify({
        success: true,
        results: searchResults,
        metadata: {
          search_name: criteria.search_name,
          description: criteria.description,
          table_name: criteria.table_name,
          function_used: searchFunction,
          filter_applied: finalFilter,
          match_count: match_count,
          results_count: searchResults?.length || 0
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        details: error.message 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
