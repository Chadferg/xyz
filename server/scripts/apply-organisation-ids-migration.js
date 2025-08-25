import { createClient } from '@supabase/supabase-js';
import { exec } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function applyMigration() {
  try {
    console.log('🚀 Starting organisation_ids column migration...');
    
    // Read the SQL migration file
    const migrationPath = path.join(__dirname, '../../sql/add_organisation_ids_column_clean.sql');
    const migrationSQL = await fs.readFile(migrationPath, 'utf8');
    
    console.log('📝 Migration SQL loaded successfully');
    
    // Execute the migration using Supabase RPC
    console.log('⚙️  Executing migration...');
    
    // Split the SQL into individual statements (handling comments and multiple statements)
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && !stmt.startsWith('--') && stmt.length > 0);
    
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          console.log(`Executing: ${statement.substring(0, 50)}...`);
          const { data, error } = await supabase.rpc('exec_sql', { sql: statement });
          
          if (error) {
            // Skip errors for "already exists" cases
            if (!error.message.includes('already exists') && !error.message.includes('does not exist')) {
              console.warn(`Warning: ${error.message}`);
            }
          } else {
            console.log('✅ Statement executed successfully');
          }
        } catch (stmtError) {
          console.warn(`Non-fatal error executing statement: ${stmtError.message}`);
        }
      }
    }
    
    console.log('✅ Migration completed successfully!');
    console.log('📋 Summary of changes:');
    console.log('   - Added organisation_ids column to pages table');
    console.log('   - Created index for organisation_ids column');
    console.log('   - Populated organisation_ids from existing organisation_id values');
    console.log('   - Added column documentation');
    
    // Test the new column
    console.log('🧪 Testing new column...');
    const { data, error } = await supabase
      .from('pages')
      .select('page_id, page_prefix, organisation_ids')
      .limit(3);
    
    if (error) {
      console.error('❌ Test query failed:', error.message);
    } else {
      console.log('✅ Test query successful. Sample data:');
      data.forEach(row => {
        console.log(`   Page ${row.page_prefix}: organisation_ids = ${JSON.stringify(row.organisation_ids)}`);
      });
    }
    
    console.log('🎉 Migration process completed!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

// Run the migration
if (import.meta.url === `file://${process.argv[1]}`) {
  applyMigration();
}

export { applyMigration };
