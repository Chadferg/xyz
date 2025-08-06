-- Create the specific search function for a_00435_contracts_post_vector table
-- This matches the table name prefix and will work with Flowise

CREATE OR REPLACE FUNCTION public.a_00435_contracts_post_vector_search_match_documents_with_json_filters(
    query_embedding vector (1536),
    match_count integer,
    filter jsonb DEFAULT '{}'::jsonb
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
DECLARE
    sql_query_conditions TEXT := '';
    iter_key TEXT;
    value_text TEXT;
    base_select_clause TEXT;
    from_clause TEXT;
    where_clause TEXT := '';
    order_by_limit_clause TEXT;
    final_query TEXT;
BEGIN
    -- Loop through each key in the 'filter' jsonb object
    FOR iter_key IN SELECT jsonb_object_keys(filter) LOOP
        value_text := filter ->> iter_key;
        IF value_text IS NOT NULL AND value_text <> '' THEN
            IF sql_query_conditions <> '' THEN
                sql_query_conditions := sql_query_conditions || ' AND ';
            END IF;
            sql_query_conditions := sql_query_conditions ||
                format('(tbl.metadata->>%L = %L)', iter_key, value_text);
        END IF;
    END LOOP;

    -- Build the query for the specific table a_00435_contracts_post_vector
    base_select_clause := 'SELECT tbl.id, tbl.content, tbl.metadata, 1 - (tbl.embedding <=> $1) AS similarity';
    from_clause := 'FROM public.a_00435_contracts_post_vector AS tbl';

    IF sql_query_conditions <> '' THEN
        where_clause := 'WHERE ' || sql_query_conditions;
    END IF;

    order_by_limit_clause := 'ORDER BY similarity DESC LIMIT $2';

    final_query := base_select_clause || ' ' || from_clause || ' ' || where_clause || ' ' || order_by_limit_clause;

    -- Debug logging (comment out in production)
    RAISE NOTICE 'Executing SQL: %', final_query;
    RAISE NOTICE 'query_embedding dimensions: %', array_length(query_embedding::real[], 1);
    RAISE NOTICE 'match_count: %', match_count;
    RAISE NOTICE 'filter: %', filter::text;

    RETURN QUERY EXECUTE final_query
    USING query_embedding, match_count;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Vector search failed: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
END;
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION public.a_00435_contracts_post_vector_search_match_documents_with_json_filters TO authenticated, anon;

-- Test the function (uncomment to test with actual embedding)
/*
SELECT * FROM public.a_00435_contracts_post_vector_search_match_documents_with_json_filters(
    '[0.1,0.2,0.3,...]'::vector,  -- Replace with actual 1536-dim embedding
    5,
    '{"reference_id": "VI-003"}'::jsonb
);
*/

-- Show function information
SELECT 
    routine_name,
    routine_type,
    data_type
FROM information_schema.routines 
WHERE routine_schema = 'public' 
  AND routine_name = 'a_00435_contracts_post_vector_search_match_documents_with_json_filters';

-- Verify the table exists
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'a_00435_contracts_post_vector'
ORDER BY ordinal_position;
