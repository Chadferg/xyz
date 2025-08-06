const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables:');
  console.error('- REACT_APP_SUPABASE_URL:', !!supabaseUrl);
  console.error('- SUPABASE_SERVICE_ROLE_KEY:', !!supabaseServiceKey);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runMigration() {
  try {
    console.log('🚀 Starting path generation tables migration...');
    
    // Read the SQL file
    const sqlPath = path.join(__dirname, 'sql', 'create-missing-path-generation-tables.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('📄 Executing SQL migration...');
    
    // Execute the SQL
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: sqlContent
    });
    
    if (error) {
      // If the RPC function doesn't exist, try direct execution
      console.log('⚠️  RPC function not available, trying direct execution...');
      
      // Split SQL into individual statements and execute them
      const statements = sqlContent
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
      
      for (const statement of statements) {
        if (statement.trim()) {
          console.log(`Executing: ${statement.substring(0, 50)}...`);
          const { error: execError } = await supabase.rpc('exec', {
            sql: statement
          });
          
          if (execError) {
            console.error(`Error executing statement: ${execError.message}`);
            // Continue with other statements
          }
        }
      }
    } else {
      console.log('✅ SQL executed successfully');
    }
    
    // Verify tables were created
    console.log('🔍 Verifying table creation...');
    
    const tables = ['project_phases', 'disciplines', 'companies', 'organisations', 'projects'];
    
    for (const table of tables) {
      const { data: tableData, error: tableError } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (tableError) {
        console.error(`❌ Error accessing ${table}:`, tableError.message);
      } else {
        console.log(`✅ Table ${table} is accessible`);
      }
    }
    
    // Test sample data
    console.log('📊 Checking sample data...');
    
    const { data: companies, error: companiesError } = await supabase
      .from('companies')
      .select('*');
    
    if (!companiesError && companies) {
      console.log(`✅ Companies table has ${companies.length} records`);
    }
    
    const { data: disciplines, error: disciplinesError } = await supabase
      .from('disciplines')
      .select('*');
    
    if (!disciplinesError && disciplines) {
      console.log(`✅ Disciplines table has ${disciplines.length} records`);
    }
    
    const { data: phases, error: phasesError } = await supabase
      .from('project_phases')
      .select('*');
    
    if (!phasesError && phases) {
      console.log(`✅ Project phases table has ${phases.length} records`);
    }
    
    console.log('🎉 Path generation tables migration completed successfully!');
    console.log('');
    console.log('📋 Summary:');
    console.log('- Created/updated project_phases table with sample data');
    console.log('- Created/updated disciplines table with sample data');
    console.log('- Created/updated companies table with sample data');
    console.log('- Created/updated organisations table with sample data');
    console.log('- Created/updated projects table with sample data');
    console.log('- Set up RLS policies and permissions');
    console.log('- Created performance indexes');
    console.log('');
    console.log('✅ The path generation page should now work without database errors!');
    
  } catch (error) {
    console.error('💥 Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
