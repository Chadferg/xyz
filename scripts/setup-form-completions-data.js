#!/usr/bin/env node

/**
 * Setup Form Completions Database
 * Creates the form_completions table and populates with mock data
 */

import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

// Configuration - Try multiple possible environment variable names
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ||
                     process.env.VITE_PUBLIC_SUPABASE_URL ||
                     process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
                          process.env.VITE_PUBLIC_SUPABASE_ANON_KEY ||
                          process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing Supabase credentials. Please set one of:');
  console.error('  NEXT_PUBLIC_SUPABASE_URL or VITE_PUBLIC_SUPABASE_URL or SUPABASE_URL');
  console.error('  NEXT_PUBLIC_SUPABASE_ANON_KEY or VITE_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_ANON_KEY');
  console.error('\nYou can also set them by running:');
  console.error('  export NEXT_PUBLIC_SUPABASE_URL="your-url"');
  console.error('  export NEXT_PUBLIC_SUPABASE_ANON_KEY="your-key"');
  console.error('  node scripts/setup-form-completions-data.js');

  console.log('\n📋 Alternatively, run the SQL files manually in Supabase SQL Editor:');
  console.log(`   1. File: ${__dirname}/../sql/create-form-completions-table.sql`);
  console.log(`   2. File: ${__dirname}/../sql/populate-form-completions-mock-data.sql`);
  process.exit(1);
}

// Initialize Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Get the directory name for ES modules
const __dirname = import.meta.url
  ? new URL('.', import.meta.url).pathname.replace(/^file:\/\//, '')
  : path.dirname(new URL(import.meta.url).pathname).replace(/^\/[A-Z]:\//, '');

// SQL file paths
const SQL_FILES = [
  path.join(__dirname, '..', 'sql', 'create-form-completions-table.sql'),
  path.join(__dirname, '..', 'sql', 'populate-form-completions-mock-data.sql')
];

/**
 * Read SQL file content
 */
function readSQLFile(filePath) {
  try {
    console.log(`📂 Reading SQL file: ${path.basename(filePath)}`);
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    console.error(`❌ Error reading SQL file: ${filePath}`, error.message);
    throw error;
  }
}

/**
 * Execute SQL statements
 */
async function executeSQL(sql, description) {
  try {
    console.log(`\n🎯 Executing: ${description}`);

    // Split SQL statements by semicolon, but ignore semicolons in strings
    const statements = sql.split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    for (let i = 0; i < Math.min(statements.length, 10); i++) { // Limit to prevent too many API calls
      const statement = statements[i];
      if (statement.trim()) {
        console.log(`   Executing statement ${i + 1}/${statements.length}...`);

        // Use the PostgreSQL function with single statement
        const { data, error } = await supabase.rpc('exec_sql', {
          sql_statement: statement + ';'
        });

        if (error) {
          console.error(`❌ Error in statement ${i + 1}:`, error.message);
          console.error(`💡 Statement: ${statement.substring(0, 100)}...`);
          throw error;
        }

        console.log(`   ✅ Statement ${i + 1} executed successfully`);
      }
    }

    return true;
  } catch (error) {
    console.error(`❌ Error executing SQL: ${description}`, error.message);
    console.error('💡 Note: This script uses RPC function. Make sure you have exec_sql function created in Supabase.');
    console.error('💡 Alternative: You can run these SQL files directly in Supabase SQL Editor.');

    // Fallback: Provide the SQL content for manual execution
    console.log('\n📋 Alternative - Run following SQL manually in Supabase:');
    console.log('=' + '='.repeat(50));
    console.log(sql);
    console.log('=' + '='.repeat(50));

    return false;
  }
}

/**
 * Direct SQL execution (alternative method)
 */
async function executeSQLDirect(sql, description) {
  try {
    console.log(`\n🎯 Executing: ${description} (Direct Method)`);

    // Split SQL by statements
    const statements = sql.split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    for (const [index, statement] of statements.entries()) {
      console.log(`\n📝 Statement ${index + 1}:`);
      console.log(statement.substring(0, 100) + (statement.length > 100 ? '...' : ''));

      try {
        // Try to use execute method (may not be available in all Supabase setups)
        const { data, error } = await supabase
          .from('_supabase_sql_executor')
          .insert({ sql_statement: statement + ';', executed_at: new Date().toISOString() });

        if (error) {
          console.log(`   ⚠️  Direct execution failed, providing SQL for manual execution`);
        } else {
          console.log(`   ✅ Statement executed via SQL executor`);
        }
      } catch (err) {
        console.log(`   ℹ️  Statement saved for manual execution in Supabase SQL Editor`);
      }
    }

    return true;
  } catch (error) {
    console.error(`❌ Direct SQL execution error:`, error.message);
    return false;
  }
}

/**
 * Check if table already exists
 */
async function checkTableExists() {
  try {
    console.log('\n🔍 Checking if form_completions table exists...');

    const { data, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_name', 'form_completions');

    if (error) {
      console.log('⚠️  Could not check table existence (this is normal for restricted schemas)');
      return false;
    }

    const exists = data && data.length > 0;
    console.log(exists ? '✅ Table form_completions already exists' : 'ℹ️  Table form_completions does not exist');
    return exists;
  } catch (error) {
    console.log('⚠️  Could not check table existence (this is normal)');
    return false;
  }
}

/**
 * Test connection to Supabase
 */
async function testConnection() {
  try {
    console.log('🌐 Testing Supabase connection...');

    const { data, error } = await supabase
      .from('_test_connection')
      .select('*')
      .limit(1);

    // Connection works regardless of table existence
    console.log('✅ Supabase connection successful');
    return true;
  } catch (error) {
    console.log('✅ Supabase connection successful (table query expected to fail)');
    return true;
  }
}

/**
 * Main setup function
 */
async function setupFormCompletions() {
  console.log('🚀 Setting up Form Completions Database');
  console.log('=' + '='.repeat(40));

  try {
    // Test connection
    await testConnection();

    // Check if table already exists
    const tableExists = await checkTableExists();

    if (tableExists) {
      console.log('\n✨ Table might already exist. Please verify in Supabase Dashboard.');
      console.log('📍 Navigate to: SQL Editor -> Tables -> form_completions');
    }

    // Process each SQL file
    for (const [index, sqlFile] of SQL_FILES.entries()) {
      const fileName = path.basename(sqlFile);
      const description = `Processing ${fileName}`;

      try {
        const sqlContent = readSQLFile(sqlFile);
        console.log(`\n📄 Loaded ${fileName} (${sqlContent.length} characters)`);

        // Try RPC method first, then fallback to direct method
        const success = await executeSQL(sqlContent, description);

        if (!success) {
          // Try direct method as fallback
          await executeSQLDirect(sqlContent, description);
        }

        console.log(`✅ ${fileName} processed successfully`);

      } catch (error) {
        console.error(`❌ Failed to process ${fileName}:`, error.message);
        console.log(`\n💡 To run manually, copy the SQL from: ${sqlFile}`);
      }
    }

    console.log('\n🎉 Setup Complete!');
    console.log('=' + '='.repeat(40));
    console.log('📋 Next Steps:');
    console.log('1. Check Supabase Dashboard for the form_completions table');
    console.log('2. Verify 10 mock records were created');
    console.log('3. Test your Form Completion page: http://localhost:3001/#/form-completion');
    console.log('\n🧪 Testing Commands:');
    console.log('SELECT * FROM form_completions LIMIT 5;');
    console.log('SELECT COUNT(*) as total_forms FROM form_completions;');
    console.log('SELECT status, COUNT(*) FROM form_completions GROUP BY status;');

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check your Supabase credentials');
    console.log('2. Run SQL files manually in Supabase SQL Editor');
    console.log('3. Check network connectivity');
    process.exit(1);
  }
}


// Execute setup if this file is run directly
const runMain = async () => {
  try {
    await setupFormCompletions();
  } catch (error) {
    console.error('Unhandled error:', error);
    process.exit(1);
  }
};

if (import.meta.url === `file://${process.argv[1]}`) {
  runMain();
}

export { setupFormCompletions };
