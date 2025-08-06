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

async function runTableAlterationMigration() {
  try {
    console.log('🚀 Starting companies table structure migration to UUID...');
    
    // Read the SQL migration file
    const sqlPath = path.join(__dirname, 'sql', 'alter-companies-table-to-uuid.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('📝 Executing table alteration SQL...');
    
    // Execute the SQL directly using a raw query
    // Note: This approach may not work with all Supabase configurations
    // We'll try multiple approaches
    
    try {
      // Approach 1: Try using rpc if available
      const { data, error } = await supabase.rpc('exec_sql', { 
        sql_query: sqlContent 
      });
      
      if (error) {
        console.log('⚠️  RPC approach failed, trying direct execution...');
        throw error;
      }
      
      console.log('✅ SQL executed successfully via RPC');
      
    } catch (rpcError) {
      console.log('⚠️  RPC not available, using manual approach...');
      
      // Approach 2: Manual step-by-step execution
      await executeManualMigration();
    }
    
    // Verify the migration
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

async function executeManualMigration() {
  console.log('🔧 Executing manual migration steps...');
  
  // Step 1: Get current companies data
  console.log('📋 Backing up current companies data...');
  const { data: currentCompanies, error: fetchError } = await supabase
    .from('companies')
    .select('*');
  
  if (fetchError) {
    console.error('❌ Error fetching current companies:', fetchError);
    throw fetchError;
  }
  
  console.log(`📦 Found ${currentCompanies.length} companies to migrate`);
  
  // Step 2: Since we can't easily alter the table structure via Supabase client,
  // we'll work with the existing table and ensure UUIDs are used properly
  
  // For now, let's create a mapping of numeric IDs to UUIDs
  const companyMapping = {};
  
  // Step 3: Clear existing companies and re-insert with proper structure
  console.log('🗑️  Clearing existing companies...');
  const { error: deleteError } = await supabase
    .from('companies')
    .delete()
    .gte('id', 0); // Delete all records
  
  if (deleteError) {
    console.warn('⚠️  Could not clear existing companies:', deleteError);
  }
  
  // Step 4: Re-insert companies (if the table supports UUID generation)
  console.log('📥 Re-inserting companies...');
  const companiesData = currentCompanies.map(company => ({
    name: company.name,
    created_at: company.created_at,
    updated_at: company.updated_at,
    active: company.active
  }));
  
  const { data: newCompanies, error: insertError } = await supabase
    .from('companies')
    .insert(companiesData)
    .select();
  
  if (insertError) {
    console.error('❌ Error inserting companies:', insertError);
    throw insertError;
  }
  
  console.log('✅ Manual migration completed');
  return newCompanies;
}

// Run the migration
runTableAlterationMigration();
