#!/usr/bin/env node

/**
 * Apply Level 1 Procurement Categories Update
 * This script applies the updated procurement_categories level1 names from PDF data
 */

const fs = require('fs');
const path = require('path');

const { createClient } = require('@supabase/supabase-js');

console.log('=== Level 1 Procurement Categories Update Script ===\n');

// Use the SQL file we created
const migrationPath = path.join(__dirname, 'update_procurement_categories_level1.sql');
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
    console.log('🚀 Starting Level 1 categories update...\n');

    // Execute the full SQL as a single transaction
    console.log('Executing Level 1 categories update...');

    const { error } = await supabase.rpc('exec_sql', { sql: migrationSQL });

    if (error) {
      console.error('❌ Migration failed:', error.message);
      console.error('Full error details:', JSON.stringify(error, null, 2));
      process.exit(1);
    } else {
      console.log('✅ Level 1 categories update executed successfully');
    }

    // Verify the results
    console.log('\n🧪 Verifying level1 categories update...');
    const { data, error: verifyError } = await supabase
      .from('procurement_categories')
      .select('level1_code, level1_name')
      .eq('is_active', true)
      .order('display_order');

    if (verifyError) {
      console.log('❌ Verification failed:', verifyError.message);
    } else {
      console.log('✅ Verification successful');
      console.log('📊 Current Level 1 categories in database:');
      data.forEach((cat, index) => {
        console.log(`  ${cat.level1_code}: ${cat.level1_name}`);
        if (index > 10) { // Show first 10 only for brevity
          console.log(`  ... and ${data.length - 10} more categories`);
          return false; // Break loop
        }
      });
      console.log(`\n📈 Total Level 1 categories: ${data.length}`);
    }

  } catch (error) {
    console.error('❌ Migration execution failed:', error.message);
    process.exit(1);
  }
}

// Run the migration
runMigration()
  .then(() => {
    console.log('\n🎉 Level 1 categories update completed successfully!');
    console.log('\nNext steps:');
    console.log('- Check the application to verify the new Level 1 categories are displayed');
    console.log('- Test any procurement workflows that depend on these categories');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n💥 Level 1 categories update failed:', error.message);
    process.exit(1);
  });
