#!/usr/bin/env node

/**
 * Simple Database Schema Check
 * Directly tests which tables exist by trying to query them
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration. Please check .env file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  console.log('🔍 Direct Table Access Check...\n');

  const tablesToCheck = [
    'user_profiles',
    'projects', 
    'travel_requests',
    'travel_templates'
  ];

  for (const tableName of tablesToCheck) {
    await checkTable(tableName);
  }

  // Check for mock user
  console.log('\n6️⃣ Checking Mock User...');
  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  
  try {
    const { data: mockUser, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', mockUserId)
      .single();

    if (error && error.code !== 'PGRST116') { 
      console.log(`⚠️ Error checking mock user: ${error.message}`);
    } else if (mockUser) {
      console.log('✅ Mock user exists in user_profiles:');
      console.log(JSON.stringify(mockUser, null, 2));
    } else {
      console.log('❌ Mock user not found in user_profiles');
    }
  } catch (error) {
    console.log(`❌ Could not check user_profiles for mock user: ${error.message}`);
  }

  console.log('\n🎯 Schema Check Complete!');
}

async function checkTable(tableName) {
  console.log(`\n📊 Checking Table: ${tableName}`);
  console.log('─'.repeat(40));

  try {
    // Try to get count first (lightweight operation)
    const { count, error: countError } = await supabase
      .from(tableName)
      .select('*', { count: 'exact', head: true });

    if (countError) {
      if (countError.message.includes('does not exist') || countError.code === '42P01') {
        console.log(`❌ Table does not exist`);
        return;
      } else {
        console.log(`⚠️ Table exists but error getting count: ${countError.message}`);
      }
    } else {
      console.log(`✅ Table exists - Record count: ${count}`);
    }

    // If table exists, try to get a sample record
    const { data: sample, error: sampleError } = await supabase
      .from(tableName)
      .select('*')
      .limit(1);

    if (!sampleError && sample && sample.length > 0) {
      console.log('\n🏗️ Sample record structure:');
      Object.keys(sample[0]).forEach(col => {
        const value = sample[0][col];
        const type = Array.isArray(value) ? 'array' : typeof value;
        const displayValue = Array.isArray(value) ? `[${value.length} items]` : 
                           typeof value === 'object' && value !== null ? 'object' : 
                           String(value).substring(0, 30);
        console.log(`  - ${col}: ${type} = ${displayValue}`);
      });
      
      console.log('\n📝 Full sample record:');
      console.log(JSON.stringify(sample[0], null, 2));
    } else if (!sampleError) {
      console.log('📝 Table is empty (no sample data)');
    } else {
      console.log(`⚠️ Error getting sample: ${sampleError.message}`);
    }

  } catch (error) {
    console.log(`❌ Error checking table: ${error.message}`);
  }
}

// Run the check
checkSchema().catch(console.error);
