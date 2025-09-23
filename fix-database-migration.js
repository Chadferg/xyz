#!/usr/bin/env node

/**
 * Database Migration Fix Script
 * Adds missing columns to document_download_queue table
 */

import { readFileSync } from 'fs';
import { getSupabase } from './server/src/utils/supabase-server-client.js';

async function runMigration() {
  console.log('🔧 Applying database migration...');

  try {
    // Read the migration SQL file
    const migrationSQL = readFileSync('sql/fix_document_download_queue_created_by.sql', 'utf8');

    // Get Supabase client
    const supabase = getSupabase();

    console.log('📡 Connecting to database...');

    // Execute the migration (Supabase doesn't support raw SQL directly like this,
    // so we'll need to run it in their SQL editor instead)
    console.log('⚠️  Migration SQL prepared:');
    console.log('='.repeat(50));
    console.log(migrationSQL);
    console.log('='.repeat(50));

    console.log('');
    console.log('📋 INSTRUCTIONS:');
    console.log('1. Open your Supabase project dashboard');
    console.log('2. Go to SQL Editor');
    console.log('3. Copy and paste the SQL above');
    console.log('4. Run the query');
    console.log('');

    console.log('✅ Once you run the SQL above in Supabase, the missing columns will be added.');
    console.log('✅ Then you can test the tender import functionality without schema errors.');

  } catch (error) {
    console.error('❌ Migration preparation failed:', error.message);
    console.log('');
    console.log('🔍 Error details:');
    console.log('- Make sure the SQL file exists: sql/fix_document_download_queue_created_by.sql');
    console.log('- Check your database connection settings');
  }
}

// Run the migration if this script is executed directly
if (process.argv[1] === import.meta.url.slice(7) || process.argv[1].endsWith('fix-database-migration.js')) {
  runMigration();
}

export { runMigration };
