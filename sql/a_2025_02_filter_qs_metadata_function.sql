CREATE OR REPLACE FUNCTION a_2025_02_filter_qs_metadata(match_count INT)
RETURNS TABLE (id INT, content TEXT, metadata JSONB, similarity NUMERIC)
AS $$
BEGIN
    RETURN QUERY
    SELECT
        v.id,
        v.content,
        v.metadata,
        0.0 AS similarity
    FROM
        a_02025_qs_vector v
    WHERE
        v.metadata ->> 'state' = 'Upsert'
    LIMIT match_count;
END;
$$ LANGUAGE plpgsql;
