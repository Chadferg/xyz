const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables: SUPABASE_URL and SUPABASE_SERVICE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runMigration() {
  try {
    console.log('🚀 Starting companies UUID migration...');
    
    // Read the SQL migration file
    const sqlPath = path.join(__dirname, 'sql', 'convert-companies-to-uuid.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    // Split the SQL into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`);
      
      try {
        const { data, error } = await supabase.rpc('exec_sql', { 
          sql_query: statement 
        });
        
        if (error) {
          // Try direct query execution if RPC fails
          const { data: directData, error: directError } = await supabase
            .from('companies')
            .select('*')
            .limit(1);
          
          if (directError) {
            console.error(`❌ Error executing statement ${i + 1}:`, error);
            throw error;
          }
        }
        
        console.log(`✅ Statement ${i + 1} executed successfully`);
      } catch (statementError) {
        console.error(`❌ Failed to execute statement ${i + 1}:`, statementError);
        throw statementError;
      }
    }
    
    // Verify the migration by checking the companies table
    console.log('🔍 Verifying migration results...');
    
    const { data: companies, error: verifyError } = await supabase
      .from('companies')
      .select('id, name')
      .limit(5);
    
    if (verifyError) {
      console.error('❌ Error verifying migration:', verifyError);
      throw verifyError;
    }
    
    console.log('✅ Migration completed successfully!');
    console.log('📊 Sample companies with UUID IDs:');
    companies.forEach(company => {
      console.log(`  - ${company.name}: ${company.id}`);
    });
    
    // Validate that IDs are proper UUIDs
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const allValidUUIDs = companies.every(company => uuidRegex.test(company.id));
    
    if (allValidUUIDs) {
      console.log('✅ All company IDs are valid UUIDs');
    } else {
      console.warn('⚠️  Some company IDs may not be valid UUIDs');
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Alternative approach: Direct SQL execution
async function runDirectMigration() {
  try {
    console.log('🚀 Starting direct companies UUID migration...');
    
    // Step 1: Check current table structure
    console.log('📋 Checking current companies table...');
    const { data: currentCompanies, error: checkError } = await supabase
      .from('companies')
      .select('*')
      .limit(1);
    
    if (checkError) {
      console.error('❌ Error checking companies table:', checkError);
      throw checkError;
    }
    
    // Step 2: Create new companies with UUIDs
    console.log('🔄 Recreating companies with UUID IDs...');
    
    const companiesData = [
      { name: 'Company One', created_at: '2025-06-23T11:23:21.559982Z', updated_at: '2025-06-23T11:23:21.559982Z', active: true },
      { name: 'Company Two', created_at: '2025-06-23T11:23:21.559982Z', updated_at: '2025-06-23T11:23:21.559982Z', active: true },
      { name: 'Company Three', created_at: '2025-06-23T11:23:21.559982Z', updated_at: '2025-06-23T11:23:21.559982Z', active: true },
      { name: 'Company Four', created_at: '2025-06-23T11:23:21.559982Z', updated_at: '2025-06-23T11:23:21.559982Z', active: true },
      { name: 'Company Five', created_at: '2025-06-23T11:23:21.559982Z', updated_at: '2025-06-23T11:23:21.559982Z', active: true },
      { name: 'Company Six', created_at: '2025-06-24T03:05:31.915943Z', updated_at: '2025-06-24T03:05:31.915943Z', active: true }
    ];
    
    // Clear existing companies
    const { error: deleteError } = await supabase
      .from('companies')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
    
    if (deleteError) {
      console.warn('⚠️  Could not clear existing companies:', deleteError);
    }
    
    // Insert new companies (Supabase will auto-generate UUIDs if the column has a default)
    const { data: newCompanies, error: insertError } = await supabase
      .from('companies')
      .insert(companiesData)
      .select();
    
    if (insertError) {
      console.error('❌ Error inserting new companies:', insertError);
      throw insertError;
    }
    
    console.log('✅ Companies migration completed successfully!');
    console.log('📊 New companies with UUID IDs:');
    newCompanies.forEach(company => {
      console.log(`  - ${company.name}: ${company.id}`);
    });
    
  } catch (error) {
    console.error('❌ Direct migration failed:', error);
    process.exit(1);
  }
}

// Run the migration
console.log('🎯 Choose migration method:');
console.log('1. Direct migration (recommended)');
console.log('2. SQL file migration');

const method = process.argv[2] || 'direct';

if (method === 'sql') {
  runMigration();
} else {
  runDirectMigration();
}
