-- Universal Vector Search Function for All Disciplines
-- Run this SQL script in your Supabase SQL Editor

-- Create a universal function that handles all disciplines and tables
CREATE OR REPLACE FUNCTION public.universal_vector_search(
    query_embedding vector(1536),
    search_name_param text,
    discipline_param text DEFAULT NULL,
    match_count_param integer DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision,
    search_info jsonb
)
LANGUAGE plpgsql
AS $$
DECLARE
    search_criteria_record RECORD;
    sql_query_conditions TEXT := '';
    iter_key TEXT;
    value_text TEXT;
    base_select_clause TEXT;
    from_clause TEXT;
    where_clause TEXT := '';
    order_by_limit_clause TEXT;
    final_query TEXT;
    search_info_json jsonb;
BEGIN
    -- Get search criteria from the database
    SELECT sc.* INTO search_criteria_record
    FROM public.vector_search_criteria sc
    WHERE sc.search_name = search_name_param
      AND sc.is_active = true
      AND (discipline_param IS NULL OR sc.discipline = discipline_param)
    LIMIT 1;

    -- Check if search criteria was found
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Search criteria not found for search_name: %, discipline: %', 
            search_name_param, COALESCE(discipline_param, 'any');
    END IF;

    -- Build search info for response
    search_info_json := jsonb_build_object(
        'search_name', search_criteria_record.search_name,
        'discipline', search_criteria_record.discipline,
        'description', search_criteria_record.description,
        'table_name', search_criteria_record.table_name,
        'filter_applied', search_criteria_record.filter_criteria
    );

    -- Build WHERE conditions from filter criteria
    FOR iter_key IN SELECT jsonb_object_keys(search_criteria_record.filter_criteria) LOOP
        value_text := search_criteria_record.filter_criteria ->> iter_key;
        IF value_text IS NOT NULL AND value_text <> '' THEN
            IF sql_query_conditions <> '' THEN
                sql_query_conditions := sql_query_conditions || ' AND ';
            END IF;
            sql_query_conditions := sql_query_conditions ||
                format('(tbl.metadata->>%L = %L)', iter_key, value_text);
        END IF;
    END LOOP;

    -- Build the dynamic query
    base_select_clause := format(
        'SELECT tbl.id, tbl.content, tbl.metadata, 1 - (tbl.embedding <=> $1) AS similarity, $4::jsonb AS search_info'
    );
    
    from_clause := format('FROM public.%I AS tbl', search_criteria_record.table_name);

    IF sql_query_conditions <> '' THEN
        where_clause := 'WHERE ' || sql_query_conditions;
    END IF;

    order_by_limit_clause := 'ORDER BY similarity DESC LIMIT $2';

    final_query := base_select_clause || ' ' || from_clause || ' ' || where_clause || ' ' || order_by_limit_clause;

    -- Log the query for debugging (optional - comment out in production)
    RAISE NOTICE 'Executing query: %', final_query;
    RAISE NOTICE 'Parameters: embedding_dim=%, match_count=%, search_name=%, search_info=%', 
        array_length(query_embedding::real[], 1), match_count_param, search_name_param, search_info_json;

    -- Execute the dynamic query
    RETURN QUERY EXECUTE final_query
    USING query_embedding, match_count_param, search_name_param, search_info_json;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Vector search failed: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
END;
$$;

-- Create a simplified wrapper function for common use cases
CREATE OR REPLACE FUNCTION public.search_by_reference_id(
    query_embedding vector(1536),
    reference_id_param text,
    discipline_param text DEFAULT 'contracts_post_award',
    match_count_param integer DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision,
    search_info jsonb
)
LANGUAGE plpgsql
AS $$
DECLARE
    temp_search_name text;
BEGIN
    -- Create a temporary search criteria for this reference_id
    temp_search_name := 'temp_ref_' || reference_id_param;
    
    -- Insert or update temporary search criteria
    INSERT INTO public.vector_search_criteria (discipline, table_name, search_name, description, filter_criteria, is_active)
    VALUES (
        discipline_param,
        CASE 
            WHEN discipline_param = 'contracts_post_award' THEN 'a_00435_contracts_post_vector'
            WHEN discipline_param = 'civil_engineering' THEN 'a_00850_civil_engineering_vector'
            WHEN discipline_param = 'electrical_engineering' THEN 'a_00860_electrical_engineering_vector'
            WHEN discipline_param = 'mechanical_engineering' THEN 'a_00870_mechanical_engineering_vector'
            ELSE 'a_00435_contracts_post_vector' -- default
        END,
        temp_search_name,
        'Temporary search for reference_id: ' || reference_id_param,
        jsonb_build_object('reference_id', reference_id_param),
        true
    )
    ON CONFLICT (discipline, search_name) DO UPDATE SET
        filter_criteria = jsonb_build_object('reference_id', reference_id_param),
        updated_at = NOW();

    -- Use the universal search function
    RETURN QUERY 
    SELECT * FROM public.universal_vector_search(
        query_embedding, 
        temp_search_name, 
        discipline_param, 
        match_count_param
    );

    -- Clean up temporary search criteria (optional)
    DELETE FROM public.vector_search_criteria 
    WHERE search_name = temp_search_name AND discipline = discipline_param;
END;
$$;

-- Create helper function to list available searches
CREATE OR REPLACE FUNCTION public.list_available_searches(
    discipline_filter text DEFAULT NULL
)
RETURNS TABLE(
    discipline text,
    search_name text,
    description text,
    table_name text,
    filter_criteria jsonb,
    is_active boolean
)
LANGUAGE sql
AS $$
    SELECT 
        sc.discipline,
        sc.search_name,
        sc.description,
        sc.table_name,
        sc.filter_criteria,
        sc.is_active
    FROM public.vector_search_criteria sc
    WHERE (discipline_filter IS NULL OR sc.discipline = discipline_filter)
      AND sc.is_active = true
    ORDER BY sc.discipline, sc.search_name;
$$;

-- Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.universal_vector_search TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.search_by_reference_id TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.list_available_searches TO authenticated, anon;

-- Test the functions (uncomment to test)
/*
-- Test 1: List available searches
SELECT * FROM public.list_available_searches();

-- Test 2: List searches for specific discipline
SELECT * FROM public.list_available_searches('contracts_post_award');

-- Test 3: Universal search (you'll need to provide actual embedding)
-- SELECT * FROM public.universal_vector_search(
--     '[0.1,0.2,0.3,...]'::vector,  -- Your actual 1536-dim embedding
--     'vi_003_search',
--     'contracts_post_award',
--     5
-- );

-- Test 4: Search by reference ID (you'll need to provide actual embedding)
-- SELECT * FROM public.search_by_reference_id(
--     '[0.1,0.2,0.3,...]'::vector,  -- Your actual 1536-dim embedding
--     'VI-003',
--     'contracts_post_award',
--     5
-- );
*/

-- Show function information
SELECT 
    routine_name,
    routine_type,
    data_type,
    routine_definition
FROM information_schema.routines 
WHERE routine_schema = 'public' 
  AND routine_name IN ('universal_vector_search', 'search_by_reference_id', 'list_available_searches')
ORDER BY routine_name;
