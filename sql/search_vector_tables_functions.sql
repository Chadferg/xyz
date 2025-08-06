CREATE OR REPLACE FUNCTION search_a_00102_admin_vector(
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
    FROM a_00102_admin_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00300_construction_vector(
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
    FROM a_00300_construction_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00835_chemeng_vector(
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
    FROM a_00835_chemeng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00860_eleceng_vector(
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
    FROM a_00860_eleceng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00870_mecheng_vector(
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
    FROM a_00870_mecheng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2075_inspection_vector(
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
    FROM a_2075_inspection_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_test_vector(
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
    FROM test_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2400_safety_vector(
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
    FROM a_2400_safety_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02025_qs_vector(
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
    FROM a_02025_qs_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00200_commercial_vector(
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
    FROM a_00200_commercial_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00435_contracts_post_vector(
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
    FROM a_00435_contracts_post_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00825_architectural_vector(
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
    FROM a_00825_architectural_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00850_civileng_vector(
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
    FROM a_00850_civileng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00872_developer_vector(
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
    FROM a_00872_developer_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00875_sales_vector(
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
    FROM a_00875_sales_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00877_sundry_vector(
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
    FROM a_00877_sundry_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00880_boarddir_vector(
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
    FROM a_00880_boarddir_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00882_dirconst_vector(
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
    FROM a_00882_dirconst_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00883_dircontracts_vector(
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
    FROM a_00883_dircontracts_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00884_1_dirfinance_vector(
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
    FROM a_00884_1_dirfinance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00884_direng_vector(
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
    FROM a_00884_direng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00885_dirhse_vector(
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
    FROM a_00885_dirhse_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00886_dirlogistics_vector(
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
    FROM a_00886_dirlogistics_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00888_dirprocurement_vector(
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
    FROM a_00888_dirprocurement_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00890_dirprojects_vector(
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
    FROM a_00890_dirprojects_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00900_doccontrol_vector(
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
    FROM a_00900_doccontrol_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01000_environmental_vector(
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
    FROM a_01000_environmental_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01100_ethics_vector(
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
    FROM a_01100_ethics_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01200_finance_vector(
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
    FROM a_01200_finance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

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

CREATE OR REPLACE FUNCTION search_a_01400_health_vector(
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
    FROM a_01400_health_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01500_hr_vector(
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
    FROM a_01500_hr_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01600_localcontent_vector(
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
    FROM a_01600_localcontent_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01750_legal_vector(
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
    FROM a_01750_legal_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01700_logistics_vector(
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
    FROM a_01700_logistics_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01800_operations_vector(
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
    FROM a_01800_operations_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01850_otherparties_vector(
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
    FROM a_01850_otherparties_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_01900_procurement_vector(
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
    FROM a_01900_procurement_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02035_scheduling_vector(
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
    FROM a_02035_scheduling_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02050_it_vector(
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
    FROM a_02050_it_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02100_publicrel_vector(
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
    FROM a_02100_publicrel_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02200_qa_vector(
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
    FROM a_02200_qa_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02250_qc_vector(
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
    FROM a_02250_qc_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_02500_security_vector(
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
    FROM a_02500_security_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_03000_landscaping_vector(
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
    FROM a_03000_landscaping_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_00895_dirproject_vector(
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
    FROM a_00895_dirproject_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;
