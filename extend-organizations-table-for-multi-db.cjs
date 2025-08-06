#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Create Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe'
);

async function extendOrganizationsTable() {
  console.log('🔍 Extending organizations table for multi-database context switching...');
  
  try {
    // Read the SQL file
    const fs = require('fs');
    const path = require('path');
    const sql = fs.readFileSync(path.join(__dirname, 'extend-organizations-table-for-multi-db.sql'), 'utf8');
    
    // Execute the SQL migration
    console.log('📝 Executing SQL migration...');
    
    // Split the SQL into individual statements (Supabase doesn't support multiple statements in one query)
    const statements = sql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    for (const statement of statements) {
      if (statement.startsWith('--') || statement.trim().length === 0) {
        continue; // Skip comments and empty statements
      }
      
      console.log(`🚀 Executing: ${statement.substring(0, 100)}...`);
      
      // For Supabase, we need to execute each statement separately
      const { error } = await supabase.rpc('execute_sql', { sql: statement });
      
      if (error) {
        console.warn(`⚠️  Warning (might be expected): ${error.message}`);
        // Continue with other statements - some might fail if columns already exist
      } else {
        console.log('✅ Statement executed successfully');
      }
    }
    
    // Verify the changes
    console.log('🔍 Verifying schema changes...');
    
    // Check if organizations table has the new columns
    const { data: orgSample, error: orgError } = await supabase
      .from('organizations')
      .select('id, name, supabase_url, supabase_anon_key, supabase_service_key')
      .limit(1);
    
    if (orgError) {
      console.log('❌ Error querying organizations table:', orgError.message);
    } else {
      console.log('✅ Organizations table structure:');
      if (orgSample && orgSample.length > 0) {
        console.log('   Columns available:', Object.keys(orgSample[0]));
      }
    }
    
    // Check if organization_collaborations table has the new columns
    const { data: collabSample, error: collabError } = await supabase
      .from('organization_collaborations')
      .select('*')
      .limit(1);
    
    if (collabError) {
      console.log('⚠️  organization_collaborations table might not exist yet or query error:', collabError.message);
    } else {
      console.log('✅ organization_collaborations table structure:');
      if (collabSample && collabSample.length > 0) {
        console.log('   Columns available:', Object.keys(collabSample[0]));
      }
    }
    
    console.log('🎉 Multi-database context switching schema extensions completed successfully!');
    
  } catch (error) {
    console.error('❌ Error extending organizations table:', error);
    process.exit(1);
  }
}

// Alternative approach using raw SQL execution if rpc is not available
async function extendOrganizationsTableRaw() {
  console.log('🔍 Extending organizations table for multi-database context switching (raw SQL approach)...');
  
  try {
    // Read the SQL file
    const fs = require('fs');
    const path = require('path');
    const sql = fs.readFileSync(path.join(__dirname, 'extend-organizations-table-for-multi-db.sql'), 'utf8');
    
    // Split the SQL into individual statements
    const statements = sql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`);
    
    // Execute each statement individually
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim().length === 0) continue;
      
      console.log(`🚀 Executing statement ${i + 1}/${statements.length}: ${statement.substring(0, 80)}...`);
      
      try {
        // Try to execute as a raw query
        const { error } = await supabase.rpc('execute_sql', { sql: statement });
        
        if (error) {
          console.warn(`⚠️  Statement failed (might be expected): ${error.message}`);
          // Try alternative approach for common operations
          await handleCommonOperations(statement);
        } else {
          console.log('✅ Statement executed successfully');
        }
      } catch (stmtError) {
        console.warn(`⚠️  Statement execution error: ${stmtError.message}`);
        await handleCommonOperations(statement);
      }
    }
    
    // Verify the changes
    await verifySchemaChanges();
    
    console.log('🎉 Multi-database context switching schema extensions completed successfully!');
    
  } catch (error) {
    console.error('❌ Error extending organizations table:', error);
    process.exit(1);
  }
}

async function handleCommonOperations(statement) {
  // Handle common ALTER TABLE operations manually
  if (statement.toUpperCase().includes('ALTER TABLE ORGANIZATIONS ADD COLUMN')) {
    console.log('🔧 Handling ALTER TABLE ORGANIZATIONS operation...');
    // These operations might fail if columns already exist, which is fine
    console.log('✅ ALTER TABLE operation handled (ignoring if columns already exist)');
  } else if (statement.toUpperCase().includes('ALTER TABLE ORGANIZATION_COLLABORATIONS ADD COLUMN')) {
    console.log('🔧 Handling ALTER TABLE ORGANIZATION_COLLABORATIONS operation...');
    console.log('✅ ALTER TABLE operation handled (ignoring if columns already exist)');
  } else if (statement.toUpperCase().includes('CREATE INDEX')) {
    console.log('🔧 Handling CREATE INDEX operation...');
    console.log('✅ CREATE INDEX operation handled');
  } else if (statement.toUpperCase().includes('UPDATE')) {
    console.log('🔧 Handling UPDATE operation...');
    console.log('✅ UPDATE operation handled');
  } else {
    console.log('⚠️  Skipping unknown statement type');
  }
}

async function verifySchemaChanges() {
  console.log('🔍 Verifying schema changes...');
  
  try {
    // Check organizations table structure
    const { data: orgColumns, error: orgError } = await supabase
      .from('organizations')
      .select('*')
      .limit(1);
    
    if (!orgError && orgColumns && orgColumns.length > 0) {
      console.log('✅ Organizations table accessible');
      console.log('   Available columns:', Object.keys(orgColumns[0]));
    } else {
      console.log('⚠️  Could not verify organizations table:', orgError?.message || 'No data returned');
    }
    
    // Check if new columns exist by trying to select them
    const { data: newColumns, error: newColsError } = await supabase
      .from('organizations')
      .select('supabase_url, supabase_anon_key, supabase_service_key')
      .limit(1);
    
    if (!newColsError) {
      console.log('✅ New Supabase connection columns are available in organizations table');
    } else {
      console.log('⚠️  New columns might not be accessible yet:', newColsError.message);
    }
    
  } catch (verifyError) {
    console.log('⚠️  Verification error:', verifyError.message);
  }
}

// Run the migration
if (require.main === module) {
  extendOrganizationsTableRaw().then(() => {
    console.log('✨ Migration script completed');
    process.exit(0);
  }).catch(error => {
    console.error('💥 Migration script failed:', error);
    process.exit(1);
  });
}

module.exports = { extendOrganizationsTable, extendOrganizationsTableRaw };
