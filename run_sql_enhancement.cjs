#!/usr/bin/env node

/**
 * RUN SQL ENHANCEMENT SCRIPTS VIA JAVASCRIPT
 * Uses the working Supabase connection from check_supabase_connection.cjs
 */

const { Pool } = require('pg');
const fs = require('fs').promises;
require('dotenv').config();

console.log('🚀 RUNNING SQL ENHANCEMENT SCRIPTS');
console.log('==================================\n');

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('❌ MISSING: DATABASE_URL in .env file');
  process.exit(1);
}

// Extract connection details from DATABASE_URL
function parseDatabaseUrl(url) {
  const match = url.match(/postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)$/);
  if (!match) {
    throw new Error('Invalid DATABASE_URL format');
  }
  
  const [, user, password, host, port, databaseAndParams] = match;
  const [database, params] = databaseAndParams.split('?');
  
  // Always use SSL for Supabase connections
  const useSsl = host.includes('supabase.com') || host.includes('supabase.co');
  
  return {
    user,
    password,
    host,
    port: parseInt(port),
    database,
    ssl: useSsl ? { rejectUnauthorized: false } : false
  };
}

// Create PostgreSQL pool with proper SSL configuration
function createPool() {
  try {
    const config = parseDatabaseUrl(databaseUrl);
    console.log(`🔗 Connecting to: ${config.host}:${config.port}/${config.database}`);
    console.log(`🔐 SSL Mode: ${config.ssl ? 'Enabled' : 'Disabled'}`);
    
    return new Pool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      ssl: config.ssl
    });
  } catch (error) {
    console.error('❌ Failed to parse DATABASE_URL:', error.message);
    process.exit(1);
  }
}

const pool = createPool();

async function executeSqlFile(filePath) {
  console.log(`📄 Executing: ${filePath}`);
  
  try {
    const sqlContent = await fs.readFile(filePath, 'utf8');
    console.log(`   SQL content loaded (${sqlContent.length} characters)`);
    
    // Split by semicolon and execute each statement
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    console.log(`   Found ${statements.length} SQL statements`);
    
    const client = await pool.connect();
    
    try {
      for (let i = 0; i < statements.length; i++) {
        const statement = statements[i];
        if (statement.trim().length === 0) continue;
        
        if (statement.toUpperCase().startsWith('SELECT')) {
          console.log(`   📊 Executing SELECT statement ${i + 1}/${statements.length}`);
          const result = await client.query(statement);
          if (result.rows.length > 0) {
            console.log(`      Rows returned: ${result.rows.length}`);
            // Show first few rows for verification
            result.rows.slice(0, 3).forEach((row, idx) => {
              console.log(`      Row ${idx + 1}:`, JSON.stringify(row));
            });
            if (result.rows.length > 3) {
              console.log(`      ... and ${result.rows.length - 3} more rows`);
            }
          }
        } else if (statement.trim().length > 0) {
          console.log(`    Executing statement ${i + 1}/${statements.length}`);
          await client.query(statement);
        }
      }
      
      console.log(`   ✅ Successfully executed ${filePath}\n`);
      return true;
      
    } finally {
      client.release();
    }
    
  } catch (error) {
    console.error(`    Failed to execute ${filePath}:`, error.message);
    return false;
  }
}

async function runEnhancementScripts() {
  try {
    // Test connection first
    console.log('🔍 Testing database connection...');
    const client = await pool.connect();
    const result = await client.query('SELECT version()');
    console.log('✅ Database connection successful');
    console.log(`   PostgreSQL: ${result.rows[0].version.split(' ')[1]}`);
    client.release();
    console.log('');
    
    // Execute scripts in order
    const scripts = [
      'sql/fix_form_templates_columns.sql',
      'sql/updated_enhancement.sql'
    ];
    
    for (const script of scripts) {
      const success = await executeSqlFile(script);
      if (!success) {
        console.error(`❌ Stopping execution due to failure in ${script}`);
        process.exit(1);
      }
    }
    
    console.log('🎉 ALL SQL ENHANCEMENT SCRIPTS COMPLETED SUCCESSFULLY!');
    console.log('');
    console.log('📋 Next steps:');
    console.log('1. Verify the enhanced schema with: sql/audit_existing_schema.sql');
    console.log('2. Test the workflow with: sql/test_template_workflow.sql');
    console.log('3. Check the updated documentation in docs/');
    
  } catch (error) {
    console.error('💥 Enhancement process failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run the enhancement
runEnhancementScripts();
