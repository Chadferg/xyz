-- Create tracking table for SQL file organization system
CREATE TABLE sql_file_tracking (
  file_path VARCHAR PRIMARY KEY,
  supabase_table VARCHAR NOT NULL,
  last_validated TIMESTAMPTZ DEFAULT NOW(),
  schema_hash CHAR(64) NOT NULL
);

COMMENT ON TABLE sql_file_tracking IS 'Tracks SQL files and their corresponding Supabase table versions';
