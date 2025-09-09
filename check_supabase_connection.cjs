#!/usr/bin/env node

/**
 * SUPABASE CONNECTION TEST WITH MULTIPLE STRATEGIES
 */

const { Pool } = require('pg');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

console.log('🔍 SUPABASE CONNECTION DIAGNOSTIC');
console.log('==================================\n');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
const databaseUrl = process.env.DATABASE_URL;

// Check for required environment variables
console.log('📋 Environment Variables Check:');
console.log(`SUPABASE_URL: ${supabaseUrl ? '✅ Present' : '❌ Missing'}`);
console.log(`SUPABASE_ANON_KEY: ${supabaseAnonKey ? '✅ Present' : '❌ Missing'}`);
console.log(`SUPABASE_SERVICE_KEY: ${supabaseServiceKey ? '✅ Present' : '❌ Missing'}`);
console.log(`DATABASE_URL: ${databaseUrl ? '✅ Present' : '❌ Missing'}\n`);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ MISSING: SUPABASE_URL or SUPABASE_ANON_KEY');
  console.log('💡 Please check your .env file\n');
  process.exit(1);
}

// Strategy 1: Test Supabase JavaScript Client
async function testSupabaseClient() {
  console.log('🧪 Strategy 1: Supabase JavaScript Client');

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Simple query to test connectivity
    const { data, error } = await supabase
      .from('organizations')
      .select('count', { count: 'exact', head: true });

    if (error) {
      console.log('❌ Supabase Client: FAILED');
      console.log(`   Error: ${error.message}`);
      return false;
    } else {
      console.log('✅ Supabase Client: SUCCESS');
      console.log(`   Found ${data || 0} organizations table`);
      return true;
    }
  } catch (error) {
    console.log('❌ Supabase Client: FAILED');
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Strategy 2: Direct PostgreSQL Connection with different options
async function testDirectPostgres() {
  console.log('🧪 Strategy 2: Direct PostgreSQL Connection');

  // Extract components from DATABASE_URL
  const urlMatch = databaseUrl.match(/postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
  if (!urlMatch) {
    console.log('❌ Direct Postgres: URL parsing failed');
    return false;
  }

  const [, user, password, host, port, database] = urlMatch;

  const configs_to_test = [
    {
      name: 'Basic SSL',
      config: {
        host,
        port: parseInt(port),
        user,
        password,
        database,
        ssl: {
          rejectUnauthorized: false
        }
      }
    },
    {
      name: 'No SSL',
      config: {
        host,
        port: parseInt(port),
        user,
        password,
        database,
        ssl: false
      }
    },
    {
      name: 'Require SSL',
      config: {
        host,
        port: parseInt(port),
        user,
        password,
        database,
        ssl: 'require'
      }
    }
  ];

  for (const { name, config } of configs_to_test) {
    console.log(`   Testing ${name}...`);

    const pool = new Pool(config);

    try {
      const result = await pool.query('SELECT version()');
      console.log(`   ✅ ${name}: SUCCESS`);
      console.log(`   PostgreSQL: ${result.rows[0].version.split(' ')[1]}`);
      await pool.end();

      // Update DATABASE_URL if this worked
      if (name === 'Basic SSL') {
        const workingUrl = `postgresql://${user}:${password}@${host}:${port}/${database}?sslmode=require`;
        console.log(`   💡 Suggested DATABASE_URL: ${workingUrl}`);
      }

      return true;

    } catch (error) {
      console.log(`   ❌ ${name}: ${error.message}`);
      await pool.end();
    }
  }

  console.log('❌ Direct Postgres: All configurations failed');
  return false;
}

// Strategy 3: Use Session-based connection
async function testSessionConnection() {
  console.log('🧪 Strategy 3: Session-based PostgreSQL Connection');

  if (!supabaseServiceKey) {
    console.log('❌ Session Connection: SUPABASE_SERVICE_KEY not found');
    return false;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Try to get a raw connection string from Supabase (if available)
    const session = await supabase.auth.getSession();

    // Extract connection details for manual connection
    const sessionUrl = supabase.supabaseUrl.replace('https://', '').replace('.supabase.co', '');
    const directUrl = `postgresql://postgres:${supabaseServiceKey}@db.${sessionUrl}.supabase.co:5432/postgres`;

    console.log(`   🔗 Attempting direct connection: ${directUrl.replace(supabaseServiceKey, '[SERVICE_KEY]')}`);

    const pool = new Pool({
      connectionString: directUrl,
      ssl: { rejectUnauthorized: false }
    });

    const result = await pool.query('SELECT 1');
    console.log('✅ Session Connection: SUCCESS');
    await pool.end();
    return true;

  } catch (error) {
    console.log('❌ Session Connection: FAILED');
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Strategy 4: Connection URL variations
async function testUrlVariations() {
  console.log('🧪 Strategy 4: URL Variations');

  const variations = [
    {
      name: 'Original DATABASE_URL',
      url: databaseUrl
    },
    {
      name: 'SSL Mode Require',
      url: databaseUrl.replace('&sslmode=require', '') + (databaseUrl.includes('?') ? '&sslmode=require' : '?sslmode=require')
    },
    {
      name: 'No SSL Query Params',
      url: databaseUrl.split('?')[0]
    }
  ];

  for (const { name, url } of variations) {
    console.log(`   Testing ${name}...`);

    const pool = new Pool({
      connectionString: url,
      ssl: url.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined
    });

    try {
      const result = await pool.query('SELECT 1');
      console.log(`   ✅ ${name}: SUCCESS`);
      await pool.end();

      if (name !== 'Original DATABASE_URL') {
        console.log(`   💡 RECOMMENDED DATABASE_URL UPDATE:`);
        console.log(`   ${url}`);
      }

      return true;

    } catch (error) {
      console.log(`   ❌ ${name}: ${error.message}`);
      await pool.end();
    }
  }

  console.log('❌ URL Variations: All failed');
  return false;
}

async function runAllTests() {
  console.log('🚀 RUNNING CONNECTION STRATEGIES...');
  console.log('');

  const strategies = [
    testSupabaseClient,
    testDirectPostgres,
    testSessionConnection,
    testUrlVariations
  ];

  let workingStrategy = '';

  for (const strategy of strategies) {
    try {
      const success = await strategy();
      if (success && !workingStrategy) {
        workingStrategy = strategy.name;
      }
      console.log('');
    } catch (error) {
      console.log(`💥 Strategy ${strategy.name} threw error: ${error.message}`);
      console.log('');
    }
  }

  // Results
  console.log('🎯 CONNECTION DIAGNOSTIC RESULTS');
  console.log('================================');

  if (workingStrategy) {
    console.log(`✅ SUCCESS: Found working strategy - ${workingStrategy}`);
    console.log('');
    console.log('🔧 NEXT STEPS:');
    console.log('1. Update .env DATABASE_URL if suggested above');
    console.log('2. Restart your application');
    console.log('3. Run document metadata extraction SQL');
    console.log('4. Test agent functionality');
  } else {
    console.log('❌ FAILURE: All connection strategies failed');
    console.log('');
    console.log('🔧 TROUBLESHOOTING:');
    console.log('1. Check Supabase dashboard - project may be paused/suspended');
    console.log('2. Verify API keys are correct');
    console.log('3. Check network connectivity');
    console.log('4. Regenerate Database password in Supabase settings');
    console.log('5. Ensure your IP is not blocked');
  }
}

// Run tests
runAllTests().catch((error) => {
  console.error('💥 Diagnostic failed:', error.message);
  process.exit(1);
});
