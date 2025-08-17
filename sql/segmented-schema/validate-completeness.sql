-- Validate completeness of table segmentation
-- This script checks that all tables are properly categorized across segments

WITH all_tables AS (
  SELECT 
    c.relname AS table_name,
    n.nspname AS schema_name
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE c.relkind = 'r' -- regular tables
    AND n.nspname NOT IN ('pg_catalog', 'information_schema')
  ORDER BY c.relname
),

segment_a_000000_001000 AS (
  SELECT DISTINCT table_name, 'a_000000-001000' as segment
  FROM all_tables
  WHERE table_name ~ '^a_(0*[0-9]{1,3}|1000)_'
),

segment_a_001001_plus AS (
  SELECT DISTINCT table_name, 'a_001001-plus' as segment
  FROM all_tables
  WHERE table_name ~ '^a_(0*[1-9][0-9]{3,})_'
),

segment_a_other AS (
  SELECT DISTINCT table_name, 'a-other-series' as segment
  FROM all_tables
  WHERE table_name ~ '^a[^_]'
     OR (table_name ~ '^a_' AND NOT table_name ~ '^a_(0*[0-9]+)_')
),

segment_b_m AS (
  SELECT DISTINCT table_name, 'b-m-series' as segment
  FROM all_tables
  WHERE table_name ~ '^[b-mB-M]'
),

segment_n_z AS (
  SELECT DISTINCT table_name, 'n-z-series' as segment
  FROM all_tables
  WHERE table_name ~ '^[n-zN-Z]'
),

segment_underscore AS (
  SELECT DISTINCT table_name, 'underscore-series' as segment
  FROM all_tables
  WHERE table_name ~ '^_'
),

segment_system AS (
  SELECT DISTINCT table_name, 'system' as segment
  FROM all_tables
  WHERE table_name LIKE 'auth.%' 
     OR table_name LIKE 'pgsodium.%' 
     OR table_name LIKE 'net.%'
     OR table_name LIKE '%_relay_%'
     OR table_name LIKE '%_sso_%'
     OR table_name LIKE '%_mfa_%'
     OR table_name LIKE '%_sessions_%'
),

all_segments AS (
  SELECT * FROM segment_a_000000_001000
  UNION ALL
  SELECT * FROM segment_a_001001_plus
  UNION ALL
  SELECT * FROM segment_a_other
  UNION ALL
  SELECT * FROM segment_b_m
  UNION ALL
  SELECT * FROM segment_n_z
  UNION ALL
  SELECT * FROM segment_underscore
  UNION ALL
  SELECT * FROM segment_system
),

segment_summary AS (
  SELECT 
    segment,
    COUNT(*) as table_count,
    array_agg(table_name ORDER BY table_name) as tables
  FROM all_segments
  GROUP BY segment
),

uncategorized_tables AS (
  SELECT t.table_name
  FROM all_tables t
  LEFT JOIN all_segments s ON t.table_name = s.table_name
  WHERE s.table_name IS NULL
),

duplicate_tables AS (
  SELECT 
    table_name,
    COUNT(*) as segment_count,
    array_agg(segment) as segments
  FROM all_segments
  GROUP BY table_name
  HAVING COUNT(*) > 1
)

SELECT json_build_object(
  'validation_time', NOW(),
  'total_tables', (SELECT COUNT(*) FROM all_tables),
  'categorized_tables', (SELECT COUNT(*) FROM all_segments),
  'uncategorized_tables', (
    SELECT json_agg(table_name) FROM uncategorized_tables
  ),
  'duplicate_tables', (
    SELECT json_agg(json_build_object(
      'table_name', table_name,
      'segment_count', segment_count,
      'segments', segments
    )) FROM duplicate_tables
  ),
  'segment_breakdown', (
    SELECT json_agg(json_build_object(
      'segment', segment,
      'table_count', table_count,
      'sample_tables', tables[1:5] -- Show first 5 tables as sample
    ) ORDER BY segment)
    FROM segment_summary
  ),
  'completeness_percentage', ROUND(
    (SELECT COUNT(*)::numeric FROM all_segments) / 
    (SELECT COUNT(*)::numeric FROM all_tables) * 100, 2
  )
) AS validation_report;
