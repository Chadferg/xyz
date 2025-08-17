#!/usr/bin/env node

/**
 * Database Schema Investigation Script
 * Investigates existing Supabase database schema to understand current structure
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use service role for schema access

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase configuration. Please check .env file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function investigateSchema() {
  console.log('🔍 Starting Database Schema Investigation...\n');

  try {
    // Step 1: Test connection
    console.log('1️⃣ Testing Database Connection...');
    const { data: testData, error: testError } = await supabase
      .from('pg_tables')
      .select('tablename')
      .eq('schemaname', 'public')
      .limit(1);
    
    if (testError) {
      console.error('❌ Connection failed:', testError.message);
      return;
    }
    console.log('✅ Database connection successful\n');

    // Step 2: List all tables
    console.log('2️⃣ Listing All Tables...');
    const { data: tables, error: tablesError } = await supabase
      .from('pg_tables')
      .select('tablename')
      .eq('schemaname', 'public')
      .order('tablename');

    if (tablesError) {
      console.error('❌ Error fetching tables:', tablesError.message);
      return;
    }

    console.log('📋 Tables found:');
    tables.forEach(table => {
      console.log(`  - ${table.tablename}`);
    });
    console.log(`\n📊 Total tables: ${tables.length}\n`);

    // Step 3: Check specific tables we need
    const requiredTables = ['user_profiles', 'projects', 'travel_requests', 'travel_templates'];
    console.log('3️⃣ Checking Required Tables...');
    
    for (const tableName of requiredTables) {
      const exists = tables.some(t => t.tablename === tableName);
      console.log(`  ${exists ? '✅' : '❌'} ${tableName}: ${exists ? 'EXISTS' : 'MISSING'}`);
    }
    console.log('');

    // Step 4: Get detailed schema for existing tables
    for (const tableName of requiredTables) {
      const exists = tables.some(t => t.tablename === tableName);
      if (exists) {
        await analyzeTableSchema(tableName);
      }
    }

    // Step 5: Check for travel-related tables (in case they have different names)
    console.log('5️⃣ Searching for Travel-Related Tables...');
    const travelTables = tables.filter(t => 
      t.tablename.toLowerCase().includes('travel') || 
      t.tablename.toLowerCase().includes('booking') ||
      t.tablename.toLowerCase().includes('trip')
    );
    
    if (travelTables.length > 0) {
      console.log('🧳 Found travel-related tables:');
      travelTables.forEach(table => {
        console.log(`  - ${table.tablename}`);
      });
      
      // Analyze these tables too
      for (const table of travelTables) {
        await analyzeTableSchema(table.tablename);
      }
    } else {
      console.log('❌ No travel-related tables found');
    }
    console.log('');

    // Step 6: Check for existing data in key tables
    await checkExistingData();

  } catch (error) {
    console.error('❌ Investigation failed:', error.message);
    console.error('Full error:', error);
  }
}

async function analyzeTableSchema(tableName) {
  console.log(`\n📊 Analyzing Table: ${tableName}`);
  console.log('─'.repeat(50));

  try {
    // Get sample data to understand structure
    const { data: sample, error: sampleError } = await supabase
      .from(tableName)
      .select('*')
      .limit(1);

    if (!sampleError && sample && sample.length > 0) {
      console.log('🏗️ Columns (from sample data):');
      Object.keys(sample[0]).forEach(col => {
        const value = sample[0][col];
        const type = Array.isArray(value) ? 'array' : typeof value;
        const displayValue = Array.isArray(value) ? `[${value.length} items]` : 
                           typeof value === 'object' && value !== null ? 'object' : 
                           String(value).substring(0, 50);
        console.log(`  - ${col}: ${type} (sample: ${displayValue})`);
      });
      
      console.log('\n📝 Sample Data Structure:');
      console.log(JSON.stringify(sample[0], null, 2));
    } else {
      console.log('❌ No sample data available - table may be empty');
      if (sampleError) {
        console.log(`   Error: ${sampleError.message}`);
      }
    }

    // Count records
    const { count, error: countError } = await supabase
      .from(tableName)
      .select('*', { count: 'exact', head: true });

    if (!countError) {
      console.log(`\n📈 Record Count: ${count}`);
    } else {
      console.log(`⚠️ Could not get record count: ${countError.message}`);
    }

  } catch (error) {
    console.error(`❌ Error analyzing ${tableName}:`, error.message);
  }
}

async function checkExistingData() {
  console.log('6️⃣ Checking Existing Data...\n');

  // Check for mock user in user_profiles
  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  
  try {
    const { data: mockUser, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', mockUserId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.log(`⚠️ Error checking mock user: ${error.message}`);
    } else if (mockUser) {
      console.log('✅ Mock user exists in user_profiles:');
      console.log(JSON.stringify(mockUser, null, 2));
    } else {
      console.log('❌ Mock user not found in user_profiles');
    }
  } catch (error) {
    console.log(`❌ Could not check user_profiles table: ${error.message}`);
  }

  // Check projects table
  try {
    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select('id, name, project_type')
      .limit(5);

    if (!projectsError && projects && projects.length > 0) {
      console.log(`\n🏗️ Sample Projects (${projects.length} shown):`);
      projects.forEach(p => {
        console.log(`  - ${p.name} (${p.project_type}) [ID: ${p.id}]`);
      });
    } else if (projectsError) {
      console.log(`❌ Error checking projects: ${projectsError.message}`);
    } else {
      console.log('❌ No projects found in database');
    }
  } catch (error) {
    console.log(`❌ Could not check projects table: ${error.message}`);
  }

  console.log('\n🎯 Investigation Complete!');
  console.log('📋 Review the output above to understand the current database schema.');
}

// Run the investigation
investigateSchema().catch(console.error);
