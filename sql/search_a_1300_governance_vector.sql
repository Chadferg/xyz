CREATE OR REPLACE FUNCTION search_a_01300_governance_vector(
    filter jsonb,
    match_count int,
    query_embedding vector
)
RETURNS TABLE (
    id uuid,
    content text,
    metadata jsonb,
    similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        a.id,
        a.content,
        a.metadata,
        1 - (a.embedding <=> query_embedding) AS similarity
    FROM a_01300_governance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;
