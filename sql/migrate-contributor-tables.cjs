// Migration script for contributor hub tables
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  // Load environment variables
  require('dotenv').config();

  // Initialize Supabase client
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    console.log('Starting contributor tables migration...');

    // Read the SQL schema file
    const sqlPath = path.join(__dirname, 'create-contributor-tables.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // Execute the SQL
    const { data, error } = await supabase.rpc('execute_sql', { sql });

    if (error) {
      throw error;
    }

    console.log('✅ Successfully created contributor tables');
    console.log('Migration completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:');
    console.error(error);
    process.exit(1);
  }
}

runMigration();
