#!/usr/bin/env node

// Migration Executor - Direct Table Operations
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';

// Load environment variables
config({ path: '.env' });

// Get Supabase credentials from environment
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('Please ensure SUPABASE_URL and SUPABASE_SERVICE_KEY are set in your .env file');
  process.exit(1);
}

// Create Supabase client with service key for admin access
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

console.log('🚀 Connecting to Supabase...');
console.log('🔗 URL:', supabaseUrl);

async function createDisciplinesTable() {
  console.log('\n🏗️  Creating enhanced disciplines table...');
  
  // First, try to create the table structure
  const { error: tableError } = await supabase
    .from('disciplines')
    .select('id')
    .limit(1);

  if (tableError && tableError.code === '42P01') {
    // Table doesn't exist, we need to create it
    console.log('Table does not exist, need to create it via SQL migration');
    return false;
  }

  console.log('✅ Disciplines table already exists or is accessible');
  return true;
}

async function migrateData() {
  console.log('\n🔄 Migrating data from pages to disciplines...');
  
  try {
    // Read the migration SQL file
    const migrationFile = path.join('sql', 'migrate_pages_to_disciplines_fixed.sql');
    if (!fs.existsSync(migrationFile)) {
      console.error(`❌ Migration file not found: ${migrationFile}`);
      return false;
    }

    const sqlContent = fs.readFileSync(migrationFile, 'utf8');
    console.log('📝 Migration SQL content loaded');
    
    // For now, let's just log what would be executed
    console.log('📋 Migration would execute:');
    console.log(sqlContent);
    
    // In a real implementation, we would need to execute this SQL
    // Since exec_sql RPC is not available, we'll need to run this manually
    console.log('⚠️  Please execute the following SQL manually in your Supabase SQL editor:');
    console.log('--- START SQL ---');
    console.log(sqlContent);
    console.log('--- END SQL ---');
    
    return true;
  } catch (error) {
    console.error('❌ Data migration failed:', error.message);
    return false;
  }
}

async function main() {
  try {
    console.log('🔧 Starting Database Migration...');
    
    // Test database connection
    console.log('🔍 Testing database connection...');
    const { data, error } = await supabase.from('pages').select('count').limit(1);
    
    if (error) {
      console.error('❌ Database connection failed:', error.message);
      process.exit(1);
    }
    
    console.log('✅ Database connection successful');

    // Try to create the disciplines table
    console.log('\n🏗️  Step 1: Ensuring disciplines table exists...');
    const tableExists = await createDisciplinesTable();
    
    if (!tableExists) {
      console.log('⚠️  Disciplines table needs to be created via SQL migration');
      console.log('📋 Please run the following SQL in your Supabase SQL editor:');
      console.log('--- START SQL ---');
      const schemaFile = path.join('sql', 'create_enhanced_disciplines_table_fixed.sql');
      if (fs.existsSync(schemaFile)) {
        const schemaSQL = fs.readFileSync(schemaFile, 'utf8');
        console.log(schemaSQL);
      }
      console.log('--- END SQL ---');
    }

    // Execute the data migration
    console.log('\n🔄 Step 2: Migrating data from pages to disciplines table...');
    const migrationSuccess = await migrateData();
    
    if (!migrationSuccess) {
      console.log('⚠️  Data migration needs to be executed manually');
    }

    console.log('\n🎉 Database migration preparation completed!');
    console.log('✅ Please execute the SQL statements shown above in your Supabase SQL editor.');
    console.log('✅ Then restart the application to use the new disciplines table.');

  } catch (error) {
    console.error('❌ Migration preparation failed:', error.message);
    process.exit(1);
  }
}

// Check if this script is being run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { createDisciplinesTable, migrateData, main };
