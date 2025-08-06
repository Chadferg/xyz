CREATE OR REPLACE FUNCTION search_a_0102_admin_vector(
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
    FROM a_0102_admin_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0300_construction_vector(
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
    FROM a_0300_construction_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0835_chemeng_vector(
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
    FROM a_0835_chemeng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0860_eleceng_vector(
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
    FROM a_0860_eleceng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0870_mecheng_vector(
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
    FROM a_0870_mecheng_vector a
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

CREATE OR REPLACE FUNCTION search_a_2025_qs_vector(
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
    FROM a_2025_qs_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0200_commercial_vector(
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
    FROM a_0200_commercial_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0435_contracts_post_vector(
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
    FROM a_0435_contracts_post_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0825_architectural_vector(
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
    FROM a_0825_architectural_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0850_civileng_vector(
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
    FROM a_0850_civileng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0872_developer_vector(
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
    FROM a_0872_developer_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0875_sales_vector(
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
    FROM a_0875_sales_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0877_sundry_vector(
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
    FROM a_0877_sundry_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0880_boarddir_vector(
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
    FROM a_0880_boarddir_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0882_dirconst_vector(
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
    FROM a_0882_dirconst_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0883_dircontracts_vector(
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
    FROM a_0883_dircontracts_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0884_1_dirfinance_vector(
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
    FROM a_0884_1_dirfinance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0884_direng_vector(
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
    FROM a_0884_direng_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0885_dirhse_vector(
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
    FROM a_0885_dirhse_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0886_dirlogistics_vector(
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
    FROM a_0886_dirlogistics_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0888_dirprocurement_vector(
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
    FROM a_0888_dirprocurement_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0890_dirprojects_vector(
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
    FROM a_0890_dirprojects_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0900_doccontrol_vector(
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
    FROM a_0900_doccontrol_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1000_environmental_vector(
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
    FROM a_1000_environmental_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1100_ethics_vector(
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
    FROM a_1100_ethics_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1200_finance_vector(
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
    FROM a_1200_finance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1300_governance_vector(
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
    FROM a_1300_governance_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1400_health_vector(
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
    FROM a_1400_health_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1500_hr_vector(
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
    FROM a_1500_hr_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1600_localcontent_vector(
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
    FROM a_1600_localcontent_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1750_legal_vector(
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
    FROM a_1750_legal_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1700_logistics_vector(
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
    FROM a_1700_logistics_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1800_operations_vector(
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
    FROM a_1800_operations_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1850_otherparties_vector(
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
    FROM a_1850_otherparties_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_1900_procurement_vector(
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
    FROM a_1900_procurement_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2035_scheduling_vector(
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
    FROM a_2035_scheduling_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2050_it_vector(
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
    FROM a_2050_it_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2100_publicrel_vector(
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
    FROM a_2100_publicrel_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2200_qa_vector(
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
    FROM a_2200_qa_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2250_qc_vector(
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
    FROM a_2250_qc_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_2500_security_vector(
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
    FROM a_2500_security_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_3000_landscaping_vector(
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
    FROM a_3000_landscaping_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

CREATE OR REPLACE FUNCTION search_a_0895_dirproject_vector(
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
    FROM a_0895_dirproject_vector a
    ORDER BY a.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;
