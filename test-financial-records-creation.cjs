#!/usr/bin/env node

/**
 * FINANCIAL RECORDS CREATION TEST
 * Tests the financial_records table creation and data insertion
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

console.log('🔗 FINANCIAL RECORDS CREATION TEST');
console.log('=======================================\n');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ MISSING: SUPABASE_URL or SUPABASE_ANON_KEY');
  console.log('Please check your .env file\n');
  process.exit(1);
}

// Step 1: Test Supabase Client Connection
async function testSupabaseConnection() {
  console.log('🔍 Testing Supabase Connection...');

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Test by checking if we can create an RPC call (this will show us if Supabase functions are available)
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: 'SELECT 1 as test_connection'
    });

    if (error) {
      // If RPC fails, that's expected without custom functions, so let's test a different way
      console.log('⚠️  RPC may not be available, testing basic client functionality...');

      // Try a simple table query that should exist
      const { data: testData, error: testError } = await supabase
        .from('organizations')
        .select('count', { count: 'exact', head: true });

      if (testError) {
        console.log('❌ Basic Supabase test failed');
        console.log(`   Error: ${testError.message}`);
        return false;
      } else {
        console.log('✅ Supabase connection successful');
        return true;
      }
    } else {
      console.log('✅ Supabase connection and RPC successful');
      return true;
    }
  } catch (error) {
    console.log('❌ Supabase connection error');
    console.log('   Error:', error.message);
    return false;
  }
}

// Step 2: Create financial_records table using Supabase RPC
async function createFinancialRecordsTable() {
  console.log('\n📝 Creating financial_records table...');

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Use SQL RPC to create the table
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS financial_records (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          type VARCHAR(50) NOT NULL CHECK (type IN ('invoice', 'payment', 'expense', 'contract', 'budget', 'asset')),
          reference VARCHAR(100) UNIQUE NOT NULL,
          description TEXT NOT NULL,
          amount DECIMAL(15,2) NOT NULL,
          currency VARCHAR(3) DEFAULT 'ZAR',
          date DATE NOT NULL,
          due_date DATE,
          status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'overdue', 'cancelled')),
          vendor VARCHAR(255),
          project VARCHAR(255),
          category VARCHAR(100),
          created_by UUID,
          updated_by UUID,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          active BOOLEAN DEFAULT true,
          notes TEXT
        );
      `
    });

    if (error) {
      console.log('❌ Table creation failed');
      console.log(`   Error: ${error.message}`);
      return false;
    } else {
      console.log('✅ Table financial_records created successfully');
      return true;
    }
  } catch (error) {
    console.log('❌ Table creation error');
    console.log('   Error:', error.message);
    return false;
  }
}

// Step 3: Insert mock data
async function insertMockData() {
  console.log('\n📊 Inserting mock financial data...');

  const mockRecords = [
    {
      id: 'fin_inv_001',
      type: 'invoice',
      reference: 'INV-2025-001',
      description: 'Construction materials - Premium steel beams',
      amount: 125000.00,
      currency: 'ZAR',
      date: '2025-08-28',
      due_date: '2025-09-28',
      status: 'pending',
      vendor: 'SteelWorks Engineering (Pty) Ltd',
      project: 'Timbuktu Office Complex',
      category: 'Materials',
      active: true
    },
    {
      id: 'fin_pay_001',
      type: 'payment',
      reference: 'PAY-2025-001',
      description: 'Contractor payment - Week 2 earthworks',
      amount: 180000.00,
      currency: 'ZAR',
      date: '2025-08-30',
      status: 'paid',
      vendor: 'Foundation Masters',
      project: 'Pretoria Industrial Zone',
      category: 'Contractor Payments',
      active: true
    },
    {
      id: 'fin_con_001',
      type: 'contract',
      reference: 'CON-2025-001',
      description: 'Main construction contract - Commercial building',
      amount: 1800000.00,
      currency: 'ZAR',
      date: '2025-08-01',
      status: 'approved',
      vendor: 'BuildCorp Contractors (Pty) Ltd',
      project: 'Rosebank Commercial Development',
      category: 'Construction',
      active: true
    }
  ];

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data, error } = await supabase
      .from('financial_records')
      .insert(mockRecords);

    if (error) {
      console.log('❌ Mock data insertion failed');
      console.log(`   Error: ${error.message}`);
      return false;
    } else {
      console.log(`✅ Mock data inserted successfully (${mockRecords.length} records)`);
      return true;
    }
  } catch (error) {
    console.log('❌ Mock data insertion error');
    console.log('   Error:', error.message);
    return false;
  }
}

// Step 4: Verify data
async function verifyData() {
  console.log('\n🔍 Verifying inserted data...');

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data, error } = await supabase
      .from('financial_records')
      .select('*')
      .limit(5);

    if (error) {
      console.log('❌ Data verification failed');
      console.log(`   Error: ${error.message}`);
      return false;
    } else {
      console.log(`✅ Data verified successfully (${data.length} records retrieved)`);
      console.log('   Sample records:');
      data.forEach((record, idx) => {
        console.log(`     ${idx + 1}. ${record.reference} - ${record.description} (R${record.amount})`);
      });
      return true;
    }
  } catch (error) {
    console.log('❌ Data verification error');
    console.log('   Error:', error.message);
    return false;
  }
}

runTests().catch((error) => {
  console.error('💥 Test script failed:', error.message);
  console.log('\n🔧 TROUBLESHOOTING:');
  console.log('1. Check if your Supabase project is active');
  console.log('2. Verify your .env file has correct keys');
  console.log('3. Ensure your IP is allowed in Supabase settings');
  console.log('4. Try running manually in Supabase SQL editor');
  process.exit(1);
});

// Run all tests
async function runTests() {
  console.log('🚀 RUNNING FINANCIAL RECORDS CREATION TESTS...\n');

  let step1 = false, step2 = false, step3 = false, step4 = false;

  // Step 1: Connection Test
  step1 = await testSupabaseConnection();

  if (!step1) {
    console.log('\n❌ ABORTING: Cannot connect to Supabase');
    process.exit(1);
  }

  // Step 2: Create Table
  step2 = await createFinancialRecordsTable();

  // Step 3: Insert Data
  step3 = await insertMockData();

  // Step 4: Verify Data
  step4 = await verifyData();

  // Results
  console.log('\n🎯 TEST RESULTS SUMMARY');
  console.log('===========================');
  console.log(`• Connection Test: ${step1 ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`• Table Creation: ${step2 ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`• Data Insertion: ${step3 ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`• Data Verification: ${step4 ? '✅ PASS' : '❌ FAIL'}`);

  if (step1 && step2 && step3 && step4) {
    console.log('\n🎉 SUCCESS: Financial records database setup complete!');
    console.log('💡 Your React component should now display records.');
  } else {
    console.log('\n❌ FAILURE: Some tests failed.');
    console.log('💡 Check the errors above and try again.');
  }

  console.log('\n📝 NEXT STEPS:');
  console.log('1. Restart your React application');
  console.log('2. Navigate to the Financial Management page');
  console.log('3. Records should now display');
}
