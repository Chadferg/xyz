SELECT
    v.id,
    v.content,
    v.metadata,
    0.0 AS similarity
FROM
    a_2025_qs_vector v
WHERE
    v.metadata ->> 'state' = 'Upsert'
LIMIT 10;
