#!/usr/bin/env node

/**
 * SIMPLE DATABASE CONNECTION TEST
 * Tests authentication and basic connectivity to Supabase
 */

const { Pool } = require('pg');
require('dotenv').config();

console.log('🔍 DATABASE CONNECTION TEST');
console.log('============================\n');

// Parse connection string to check components
const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('❌ DATABASE_URL not found in .env file');
  console.log('💡 Please ensure .env file exists with DATABASE_URL\n');
  process.exit(1);
}

console.log('Connection URL details:');
console.log(`Host: ${dbUrl.match(/postgresql:\/\/([^@]+)/)[1]}`);
console.log(`Port: ${dbUrl.match(/:(\d+)\//)[1]}`);
console.log(`Database: ${dbUrl.match(/\/([^?]+)/)[1]}`);
console.log(`SSL: ${dbUrl.includes('ssl=') ? 'Custom' : 'Default'}\n`);

// Test different connection configurations
const configs = [
  {
    name: 'Direct Connection',
    config: {
      connectionString: dbUrl,
      ssl: false
    }
  },
  {
    name: 'SSL Required (Supabase default)',
    config: {
      connectionString: dbUrl,
      ssl: { rejectUnauthorized: false }
    }
  },
  {
    name: 'Pooled Connection (current .env)',
    config: {
      connectionString: dbUrl,
      ssl: dbUrl.includes('supabase') ? { rejectUnauthorized: false } : undefined,
    }
  }
];

async function testConnection(config, name) {
  console.log(`🧪 Testing ${name}...`);

  const pool = new Pool(config.config);

  try {
    const result = await pool.query('SELECT 1 as test, version()');
    console.log(`✅ ${name}: SUCCESS`);
    console.log(`   PostgreSQL Version: ${result.rows[0].version.split(' ')[0]} ${result.rows[0].version.split(' ')[1]}`);
    await pool.end();
    return true;
  } catch (error) {
    console.log(`❌ ${name}: FAILED`);
    console.log(`   Error: ${error.message}`);
    await pool.end();
    return false;
  }
}

async function runDatabaseTests() {
  let success = false;

  for (const config of configs) {
    const result = await testConnection(config, config.name);
    if (result && !success) {
      success = true;
      console.log(`\n✨ WORKING CONFIGURATION FOUND: ${config.name}\n`);

      // Update .env if needed
      if (config.name === 'Direct Connection' || config.name === 'SSL Required (Supabase default)') {
        console.log('💡 Consider updating your .env file DATABASE_URL to match this configuration');
      }
    }
    console.log('');
  }

  if (!success) {
    console.log('🔧 TROUBLESHOOTING STEPS:');
    console.log('1. Check your Supabase project is active');
    console.log('2. Verify DATABASE_URL in .env is correct');
    console.log('3. Regenerate database password in Supabase dashboard');
    console.log('4. Check network connectivity to supabase.com');
    console.log('5. Verify your IP is not blocked by Supabase');
    console.log('');

    // Try alternative Supabase URL format
    console.log('🔄 Trying alternative connection methods...\n');

    const altUrl = dbUrl.replace('aws-0-eu-central-1.pooler.supabase.com', 'db.mseizswoiwyewsidknta.supabase.co');
    const altConfig = {
      connectionString: altUrl,
      ssl: { rejectUnauthorized: false }
    };

    console.log('🧪 Testing Alternative URL...');
    const altPool = new Pool(altConfig);

    try {
      const result = await altPool.query('SELECT 1 as test');
      console.log('✅ Alternative URL: SUCCESS');
      console.log('💡 UPDATE .env DATABASE_URL to:', altUrl);
      await altPool.end();
    } catch (altError) {
      console.log('❌ Alternative URL: FAILED');
      console.log(`   Error: ${altError.message}`);
      await altPool.end();
    }
  }

  console.log('\n🎯 TEST COMPLETE');
}

// Handle script interruption gracefully
process.on('SIGINT', () => {
  console.log('\n🔄 Test interrupted by user');
  process.exit(0);
});

// Run tests
runDatabaseTests().catch((error) => {
  console.error('💥 Test script failed:', error.message);
  process.exit(1);
});
