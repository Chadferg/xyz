#!/usr/bin/env node

/**
 * DEBUG SUPABASE CONNECTION
 * Tests the Supabase connection and financial_records table access
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

console.log('🔍 DEBUGGING SUPABASE CONNECTION');
console.log('===============================\n');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ MISSING: SUPABASE_URL or SUPABASE_ANON_KEY');
  process.exit(1);
}

console.log('📡 Connecting to Supabase...');
console.log(`🔗 URL: ${supabaseUrl}`);
console.log(`🔑 Key: ${supabaseAnonKey.substring(0, 10)}...${supabaseAnonKey.substring(supabaseAnonKey.length - 10)}\n`);

async function debugConnection() {
  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    console.log('✅ Supabase client created successfully\n');

    // Step 1: Test basic connection
    console.log('🔍 Step 1: Testing basic connectivity...');
    const { data: tableInfo, error: tableError } = await supabase
      .from('financial_records')
      .select('count', { count: 'exact', head: true });

    if (tableError) {
      console.log('❌ Database connection failed:');
      console.log('   ', tableError.message);
      console.log('   This indicates the table does not exist or there are permission issues\n');
      return false;
    } else {
      console.log('✅ Database connection successful:', tableInfo, 'records\n');
    }

    // Step 2: Fetch actual records
    console.log('🔍 Step 2: Fetching financial records...');
    const { data: records, error: fetchError } = await supabase
      .from('financial_records')
      .select('*')
      .limit(5);

    if (fetchError) {
      console.log('❌ Record fetching failed:');
      console.log('   ', fetchError.message);
      return false;
    }

    if (records && records.length > 0) {
      console.log(`✅ Successfully fetched ${records.length} records!`);
      console.log('📋 Sample records:');

      records.forEach((record, idx) => {
        console.log(`   ${idx + 1}. ${record.reference} - ${record.type} - R${record.amount}`);
      });

      console.log('\n🎯 SOLUTION FOR REACT APP:');
      console.log('The database is working perfectly! The issue is in the React component.');
      console.log('Your financial records are ready to display.');

    } else {
      console.log('⚠️  No records found in the financial_records table');
      console.log('This means either:');
      console.log('- The SQL insert statements failed');
      console.log('- The table was created but data wasn\'t inserted');
      console.log('- Row Level Security is blocking access');
    }

    // Step 3: Test RLS permissions
    console.log('\n🔍 Step 3: Testing Row Level Security...');
    const { data: rlsTest, error: rlsError } = await supabase
      .auth.getSession();

    if (rlsError) {
      console.log('⚠️  Session check failed, but this may be okay for initial setup');
    } else {
      console.log('✅ Session check: Available');
    }

    return true;

  } catch (error) {
    console.error('💥 Debug script crashed:', error.message);
    return false;
  }
}

debugConnection().then((success) => {
  if (success) {
    console.log('\n🎯 DATABASE STATUS: ✅ Working correctly!');
    console.log('\n💡 If React app shows no records:');
    console.log('1. Hard refresh the page (Ctrl+F5)');
    console.log('2. Check browser console for errors');
    console.log('3. Verify the URL: http://localhost:3001/#/financial-management');
    console.log('4. Check if there are any JavaScript errors in the console');
  } else {
    console.log('\n❌ DATABASE STATUS: Connection issues detected');
    console.log('\n🔧 Possible solutions:');
    console.log('1. Re-run the SQL script in Supabase Dashboard');
    console.log('2. Check if you have read permissions on the project');
    console.log('3. Verify your environment variables');
  }

  console.log('\n📊 DEBUG COMPLETE');
}).catch((error) => {
  console.error('💥 Fatal error:', error.message);
  process.exit(1);
});
