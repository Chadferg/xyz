#!/usr/bin/env node

/**
 * SIMPLE TEST FOR CONTRACTS POST DATA TABLE
 * Tests basic connectivity and data retrieval from a_00435_contracts_post_data
 */

const { Pool } = require('pg');

// Load .env file
require('dotenv').config();

// Database connection setup
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('supabase') ? { rejectUnauthorized: false } : undefined,
});

async function testContractsTable() {
  console.log('🧪 TESTING CONTRACTS POST DATA TABLE CONNECTION');
  console.log('==============================================\n');

  try {
    console.log('🔍 Testing basic connection...');
    await pool.query('SELECT 1 as test');
    console.log('✅ Basic connection: SUCCESS\n');

    console.log('🔍 Checking if a_00435_contracts_post_data table exists...');
    const tableExists = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'a_00435_contracts_post_data'
      );
    `);
    
    if (tableExists.rows[0].exists) {
      console.log('✅ Table exists: SUCCESS\n');
      
      console.log('🔍 Getting table row count...');
      const countResult = await pool.query('SELECT COUNT(*) as count FROM public.a_00435_contracts_post_data');
      console.log(`📊 Total records: ${countResult.rows[0].count}\n`);

      if (countResult.rows[0].count > 0) {
        console.log('🔍 Retrieving sample records...');
        const sampleResult = await pool.query(`
          SELECT 
            id,
            document_number,
            contract_title,
            contractor_name,
            contract_status,
            created_at
          FROM public.a_00435_contracts_post_data 
          ORDER BY created_at DESC 
          LIMIT 5
        `);

        console.log('📋 SAMPLE RECORDS:');
        sampleResult.rows.forEach((row, index) => {
          console.log(`   ${index + 1}. ${row.document_number} - ${row.contract_title}`);
          console.log(`      Contractor: ${row.contractor_name || 'Not specified'}`);
          console.log(`      Status: ${row.contract_status}`);
          console.log(`      Created: ${row.created_at}\n`);
        });
      } else {
        console.log('📋 No records found in table (empty table)');
      }

      console.log('🔍 Testing table structure...');
      const columnsResult = await pool.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'a_00435_contracts_post_data'
        ORDER BY ordinal_position
        LIMIT 10
      `);

      console.log('🏗️ TABLE STRUCTURE (first 10 columns):');
      columnsResult.rows.forEach(col => {
        console.log(`   - ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
      });

    } else {
      console.log('❌ Table does not exist');
      console.log('💡 The a_00435_contracts_post_data table needs to be created first');
    }

  } catch (error) {
    console.error('❌ Database operation failed:');
    console.error('Error:', error.message);
    console.error('Code:', error.code);
    
    if (error.message.includes('SASL')) {
      console.log('\n💡 SASL authentication error detected');
      console.log('   This indicates a connection authentication issue');
    } else if (error.message.includes('ENOTFOUND')) {
      console.log('\n💡 DNS resolution error detected');
      console.log('   Cannot resolve database hostname');
    } else if (error.code === '42P01') {
      console.log('\n💡 Table does not exist');
    }
    
  } finally {
    await pool.end();
  }
}

async function main() {
  console.log(`🔗 Using DATABASE_URL: ${process.env.DATABASE_URL.replace(/:[^@]*@/, ':****@')}\n`);
  
  await testContractsTable();
  
  process.exit(0);
}

// Run the test
main().catch((error) => {
  console.error('💥 Test failed:', error.message);
  process.exit(1);
});
