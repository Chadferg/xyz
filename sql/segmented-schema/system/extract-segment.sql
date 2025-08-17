-- Extract schema for System/Auth tables
-- This script extracts table definitions for system tables (auth, pgsodium, net schemas)

WITH table_info AS (
  SELECT 
    c.oid,
    c.relname AS table_name,
    obj_description(c.oid) AS table_comment
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE c.relkind = 'r' -- regular tables
    AND n.nspname NOT IN ('pg_catalog', 'information_schema')
    AND (
      c.relname LIKE 'auth.%' 
      OR c.relname LIKE 'pgsodium.%' 
      OR c.relname LIKE 'net.%'
      OR c.relname LIKE '%_relay_%'
      OR c.relname LIKE '%_sso_%'
      OR c.relname LIKE '%_mfa_%'
      OR c.relname LIKE '%_sessions_%'
    )
),

column_info AS (
  SELECT
    t.oid,
    a.attname AS column_name,
    pg_catalog.format_type(a.atttypid, a.atttypmod) AS data_type,
    a.attnotnull AS not_null,
    col_description(a.attrelid, a.attnum) AS column_comment
  FROM pg_attribute a
  JOIN table_info t ON t.oid = a.attrelid
  WHERE a.attnum > 0 AND NOT a.attisdropped
),

constraint_info AS (
  SELECT
    conrelid::regclass::text AS table_name,
    conname AS constraint_name,
    pg_get_constraintdef(c.oid) AS constraint_def,
    contype AS constraint_type
  FROM pg_constraint c
  WHERE contype IN ('p', 'f', 'u') -- primary, foreign, unique
    AND conrelid::regclass::text IN (SELECT table_name FROM table_info)
),

index_info AS (
  SELECT
    t.relname AS table_name,
    c.relname AS index_name,
    pg_get_indexdef(i.indexrelid) AS index_def
  FROM pg_index i
  JOIN pg_class t ON t.oid = i.indrelid
  JOIN pg_class c ON c.oid = i.indexrelid
  WHERE NOT i.indisprimary
    AND t.relname IN (SELECT table_name FROM table_info)
),

rls_info AS (
  SELECT
    tablename AS table_name,
    policyname AS policy_name,
    cmd,
    permissive,
    roles,
    qual AS policy_condition
  FROM pg_policies
  WHERE tablename IN (SELECT table_name FROM table_info)
)

SELECT json_build_object(
  'segment', 'system',
  'extraction_time', NOW(),
  'tables', (
    SELECT json_agg(json_build_object(
      'table_name', t.table_name,
      'columns', (
        SELECT json_agg(json_build_object(
          'name', c.column_name,
          'type', c.data_type,
          'not_null', c.not_null,
          'comment', c.column_comment
        ))
        FROM column_info c WHERE c.oid = t.oid
      ),
      'primary_key', (
        SELECT json_agg(json_build_object(
          'name', con.constraint_name,
          'definition', con.constraint_def
        ))
        FROM constraint_info con 
        WHERE con.table_name = t.table_name 
          AND con.constraint_type = 'p'
      ),
      'foreign_keys', (
        SELECT json_agg(json_build_object(
          'name', con.constraint_name,
          'definition', con.constraint_def
        ))
        FROM constraint_info con 
        WHERE con.table_name = t.table_name 
          AND con.constraint_type = 'f'
      ),
      'indexes', (
        SELECT json_agg(json_build_object(
          'name', i.index_name,
          'definition', i.index_def
        ))
        FROM index_info i WHERE i.table_name = t.table_name
      ),
      'rls_policies', (
        SELECT json_agg(json_build_object(
          'name', r.policy_name,
          'command', r.cmd,
          'permissive', r.permissive,
          'roles', r.roles,
          'condition', r.policy_condition
        ))
        FROM rls_info r WHERE r.table_name = t.table_name
      ),
      'comment', t.table_comment
    ))
    FROM table_info t
  )
) AS schema_metadata;
