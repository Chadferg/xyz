// Migration script for agent-modal assignments
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  require('dotenv').config();

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    console.log('Starting agent-modal assignments migration...');

    // Read the SQL schema file
    const sqlPath = path.join(__dirname, 'create-agent-modal-assignments.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // Execute the SQL
    const { data, error } = await supabase.rpc('execute_sql', { sql });

    if (error) {
      throw error;
    }

    console.log('✅ Successfully created agent-modal assignments tables');
    console.log('Migration completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:');
    console.error(error);
    process.exit(1);
  }
}

runMigration();
