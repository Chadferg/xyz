CREATE OR REPLACE FUNCTION public.contracts_post_award_search_match_documents_with_json_filters(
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
    -- Loop through each key in the 'filter' jsonb object (using new argument name)
    FOR iter_key IN SELECT jsonb_object_keys(filter) LOOP -- Use argument 'filter'
        value_text := filter ->> iter_key; -- Use argument 'filter'
        IF value_text IS NOT NULL AND value_text <> '' THEN
            IF sql_query_conditions <> '' THEN
                sql_query_conditions := sql_query_conditions || ' AND ';
            END IF;
            sql_query_conditions := sql_query_conditions ||
                format('(tbl.metadata->>%L = %L)', iter_key, value_text);
        END IF;
    END LOOP;

    -- Use arguments 'query_embedding' and 'match_count' for $1 and $2
    base_select_clause := 'SELECT tbl.id, tbl.content, tbl.metadata, 1 - (tbl.embedding <=> $1) AS similarity';
    from_clause := 'FROM public.a_00435_contracts_post_vector AS tbl';

    IF sql_query_conditions <> '' THEN
        where_clause := 'WHERE ' || sql_query_conditions;
    END IF;

    order_by_limit_clause := 'ORDER BY similarity DESC LIMIT $2';

    final_query := base_select_clause || ' ' || from_clause || ' ' || where_clause || ' ' || order_by_limit_clause;

    -- RAISE NOTICE 'Executing SQL: %', final_query;
    -- RAISE NOTICE 'query_embedding: %', query_embedding::text; -- Use argument 'query_embedding'
    -- RAISE NOTICE 'match_count: %', match_count;           -- Use argument 'match_count'
    -- RAISE NOTICE 'filter: %', filter::text;                 -- Use argument 'filter'

    RETURN QUERY EXECUTE final_query
    USING query_embedding, match_count; -- Use arguments 'query_embedding', 'match_count'

END;
$$;
