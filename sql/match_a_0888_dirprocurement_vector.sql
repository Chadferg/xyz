CREATE OR REPLACE FUNCTION public.match_a_00888_dirprocurement_vector(
    query_embedding vector,
    filter jsonb DEFAULT '{}',
    match_count int DEFAULT 10
)
RETURNS TABLE(
    id uuid,
    content text,
    metadata jsonb,
    similarity double precision
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN query
    SELECT
        v.id,
        v.content,
        v.metadata,
        v.embedding <-> query_embedding AS similarity
    FROM
        public.a_00888_dirprocurement_vector v
    WHERE
        v.metadata @> filter
    ORDER BY
        similarity
    LIMIT match_count;
END;
$$;
