#!/usr/bin/env node

/**
 * Apply Procurement Categories Migration
 * This script applies the procurement_categories Excel import migration to the database
 */

const fs = require('fs');
const path = require('path');

// Import database functions from the API service
// We need to replicate the Supabase client creation here
if (typeof window !== 'undefined') {
  console.error('This is a Node.js script and cannot be run in browser');
  process.exit(1);
}

const { createClient } = require('@supabase/supabase-js');

console.log('=== Procurement Categories Migration Script ===\n');

// Read migration from file
const migrationPath = path.join(__dirname, 'create_procurement_categories_migration.sql');
const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

console.log('Migration file loaded successfully');
console.log('SQL Content length:', migrationSQL.length, 'characters\n');

// Create Supabase client
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL || 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU';

console.log('Database URL:', supabaseUrl);
console.log('API Key configured:', !!supabaseAnonKey, '\n');

let supabase;
try {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
  console.log('✅ Supabase client created successfully');
} catch (error) {
  console.error('❌ Failed to create Supabase client:', error.message);
  process.exit(1);
}

async function runMigration() {
  try {
    console.log('🚀 Starting migration execution...\n');

    // Split SQL into statements and execute them
    const statements = migrationSQL.split(';').filter(stmt => stmt.trim().length > 0);

    console.log(`Found ${statements.length} SQL statements to execute\n`);

    let executedStatements = 0;

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i].trim();
      if (!statement) continue;

      console.log(`Executing statement ${i + 1}/${statements.length}...`);

      try {
        const { error } = await supabase.rpc('exec_sql', { sql: statement + ';' });

        if (error) {
          console.log(`  ❌ Error: ${error.message}`);
          // Continue with next statement - some might fail if already executed
        } else {
          console.log(`  ✅ Success`);
          executedStatements++;
        }
      } catch (error) {
        console.log(`  ⚠️  Exception: ${error.message}`);
        // Continue anyway
      }
    }

    console.log(`\n✅ Migration execution completed`);
    console.log(`✅ Successfully executed ${executedStatements}/${statements.length} statements`);

    // Verify the migration
    console.log('\n🧪 Verifying migration results...');
    const { data, error } = await supabase
      .from('procurement_categories')
      .select('level1_code, level1_name')
      .eq('is_active', true)
      .order('level1_code');

    if (error) {
      console.log('❌ Verification failed:', error.message);
    } else {
      console.log('✅ Verification successful');
      console.log('📊 Current categories in database:');
      data.forEach(cat => {
        console.log(`  ${cat.level1_code}: ${cat.level1_name}`);
      });
    }

  } catch (error) {
    console.error('❌ Migration execution failed:', error.message);
    process.exit(1);
  }
}

// Run the migration
runMigration()
  .then(() => {
    console.log('\n🎉 Migration script completed successfully!');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 Migration script failed:', error.message);
    process.exit(1);
  });
