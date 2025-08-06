const { exec } = require('child_process');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config();

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function runMigration() {
  try {
    console.log('Starting email fields migration...');
    
    // Read the SQL file
    const sql = require('fs').readFileSync('sql/add_email_fields_migration.sql', 'utf8');

    // Execute the migration
    const { data, error } = await supabase.rpc('execute_sql', {
      query: sql
    });

    if (error) {
      throw error;
    }

    console.log('Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  }
}

runMigration();
