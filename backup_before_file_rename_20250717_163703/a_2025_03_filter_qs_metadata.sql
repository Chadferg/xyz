SELECT
    v.id,
    v.content,
    v.metadata,
    0.0 AS similarity
FROM
    a_2025_qs_vector v
WHERE
    v.metadata ->> 'etc' IS NOT NULL AND v.metadata ->> 'state' = 'Agent'
LIMIT 10;
