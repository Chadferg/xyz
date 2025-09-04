#!/usr/bin/env node

/**
 * DATABASE INFO GATHERING SCRIPT
 * ==============================
 *
 * This script gathers all necessary information from the database
 * to create proper mock data that respects foreign key constraints.
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

async function gatherDatabaseInfo() {
  try {
    console.log('🔍 GATHERING DATABASE INFORMATION');
    console.log('==================================');

    console.log('🔧 Using hardcoded Supabase credentials...');

    // Use the same keys from environment config
    const SUPABASE_URL = "https://mseizswoiwyewsidknta.supabase.co";
    const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU";

    // Connect to Supabase
    const supabase = createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY
    );

    console.log(`🔌 Connected to Supabase`);

    let info = {};
    info.timestamp = new Date().toISOString();
    info.database = SUPABASE_URL;

    // =======================================================
    // CHECK USERS IN auth.users
    // =======================================================
    console.log('\n👤 CHECKING USERS...');
    try {
      const { data: users, error: userError } = await supabase.auth.admin.listUsers();

      if (userError) {
        console.log('❌ Could not access users via admin API:', userError.message);
        console.log('Trying regular query...');

        // Try via SQL (this may fail depending on permissions)
        const { data: sqlUsers, error: sqlError } = await supabase
          .from('auth.users')
          .select('*')
          .limit(1);

        if (sqlError) {
          console.log('❌ Could not access auth.users table:', sqlError.message);
          console.log('💡 TRY: Create mock user ID that exists or get permission to view auth.users');
          info.users = {
            error: 'Cannot access users table',
            suggestion: 'Create a mock user ID or get permission to view auth.users',
            required_sample_ids: ['9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6'] // Use this for now
          };
        } else {
          info.users = {
            accessible_via_sql: true,
            sample_user: sqlUsers?.[0] || null
          };
        }
      } else {
        info.users = {
          count: users.length,
          users_count: users.users?.length || 0,
          sample: users.users?.slice(0, 2) || []
        };
        console.log(`✅ Found ${users.users?.length || 0} users in auth.users`);
      }
    } catch (err) {
      console.log('❌ User query failed:', err.message);
      info.users = { error: err.message };
    }

    // =======================================================
    // CHECK FOREIGN KEY CONSTRAINTS
    // =======================================================
    console.log('\n🔗 CHECKING FOREIGN KEY CONSTRAINTS...');
    try {
      const { data: foreignKeys, error: fkError } = await supabase
        .rpc('get_foreign_key_constraints'); // This is a custom function I would need to create

      if (fkError) {
        console.log('❌ Could not get foreign key info via RPC');
        console.log('Using hardcoded knowledge based on schema...');

        info.foreignKeys = {
          from_schema: [
            {
              table: 'a_00900_doccontrol_documents',
              column: 'uploaded_by',
              references: 'auth.users(id)',
              required: true
            },
            {
              table: 'a_00900_doccontrol_versions',
              column: 'uploaded_by',
              references: 'auth.users(id)',
              required: true
            },
            {
              table: 'a_00900_doccontrol_documents',
              column: 'company_id',
              references: 'companies(id)',
              required: false
            },
            {
              table: 'a_00900_doccontrol_documents',
              column: 'organization_id',
              references: 'organizations(id)',
              required: false
            },
            {
              table: 'a_00900_doccontrol_documents',
              column: 'store_id',
              references: 'document_stores(id)',
              required: false
            },
            {
              table: 'a_00900_doccontrol_documents',
              column: 'category_id',
              references: 'document_categories(id)',
              required: false
            }
          ]
        };
      } else {
        info.foreignKeys = { constraints: foreignKeys };
      }
    } catch (err) {
      console.log('❌ Foreign key check failed:', err.message);
    }

    // =======================================================
    // CHECK COMPANIES
    // =======================================================
    console.log('\n🏢 CHECKING COMPANIES...');
    try {
      const { data: companies, error: compError } = await supabase
        .from('companies')
        .select('*')
        .limit(5);

      if (compError) {
        console.log('❌ Could not access companies table:', compError.message);
        info.companies = {
          exists: false,
          error: compError.message
        };
      } else {
        info.companies = {
          exists: true,
          count: companies?.length || 0,
          sample: companies?.[0] || null
        };
        console.log(`✅ Found ${companies?.length || 0} companies`);
      }
    } catch (err) {
      console.log('❌ Company check failed:', err.message);
      info.companies = { error: err.message };
    }

    // =======================================================
    // CHECK ORGANIZATIONS
    // =======================================================
    console.log('\n🏢 CHECKING ORGANIZATIONS...');
    try {
      const { data: organizations, error: orgError } = await supabase
        .from('organizations')
        .select('*')
        .limit(3);

      if (orgError) {
        console.log('❌ Could not access organizations table:', orgError.message);
        info.organizations = {
          exists: false,
          error: orgError.message
        };
      } else {
        info.organizations = {
          exists: true,
          count: organizations?.length || 0,
          sample: organizations?.[0] || null
        };
        console.log(`✅ Found ${organizations?.length || 0} organizations`);
      }
    } catch (err) {
      console.log('❌ Organization check failed:', err.message);
      info.organizations = { error: err.message };
    }

    // =======================================================
    // CHECK DOCUMENT STORES
    // =======================================================
    console.log('\n📁 CHECKING DOCUMENT STORES...');
    try {
      const { data: stores, error: storeError } = await supabase
        .from('document_stores')
        .select('*')
        .limit(3);

      if (storeError) {
        console.log('❌ Could not access document_stores table:', storeError.message);
        info.documentStores = {
          exists: false,
          error: storeError.message
        };
      } else {
        info.documentStores = {
          exists: true,
          count: stores?.length || 0,
          sample: stores?.[0] || null
        };
        console.log(`✅ Found ${stores?.length || 0} document stores`);
      }
    } catch (err) {
      console.log('❌ Store check failed:', err.message);
      info.documentStores = { error: err.message };
    }

    // =======================================================
    // CHECK DOCUMENT CATEGORIES
    // =======================================================
    console.log('\n📋 CHECKING DOCUMENT CATEGORIES...');
    try {
      const { data: categories, error: catError } = await supabase
        .from('document_categories')
        .select('*')
        .limit(3);

      if (catError) {
        console.log('❌ Could not access document_categories table:', catError.message);
        info.documentCategories = {
          exists: false,
          error: catError.message
        };
      } else {
        info.documentCategories = {
          exists: true,
          count: categories?.length || 0,
          sample: categories?.[0] || null
        };
        console.log(`✅ Found ${categories?.length || 0} document categories`);
      }
    } catch (err) {
      console.log('❌ Category check failed:', err.message);
      info.documentCategories = { error: err.message };
    }

    // =======================================================
    // SAVE INFO TO FILE
    // =======================================================
    const outputFile = 'database_info.json';
    fs.writeFileSync(outputFile, JSON.stringify(info, null, 2));
    console.log(`\n💾 Database info saved to: ${outputFile}`);

    // =======================================================
    // CREATE FIXES FOR MOCK DATA
    // =======================================================
    console.log('\n🔧 CREATING FIXES FOR MOCK DATA...');

    // If no users found, suggest using a valid user ID
    if (!info.users?.sample && info.users?.error) {
      console.log('🔥 CRITICAL: No users accessible for foreign key constraints');
      console.log('💡 REQUIRED FIX: Either:');
      console.log('   1. Create a user in auth.users with ID: 9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6');
      console.log('   2. OR Get permission to view auth.users table');
      console.log('   3. OR Remove foreign key constraint from uploaded_by column');
    }

    if (info.companies?.error) {
      console.log('⚠️  OPTIONAL: No companies found - will set company_id to NULL');
    }

    if (info.organizations?.error) {
      console.log('⚠️  OPTIONAL: No organizations found - will set organization_id to NULL');
    }

    if (info.documentStores?.error) {
      console.log('⚠️  OPTIONAL: No document stores found - will set store_id to NULL');
    }

    if (info.documentCategories?.error) {
      console.log('⚠️  OPTIONAL: No document categories found - will set category_id to NULL');
    }

    console.log('\n✅ Database information gathered successfully!');
    console.log('📋 Check database_info.json for complete details');
    console.log('🚀 Now fix the mock data SQL based on the gathered information');

  } catch (error) {
    console.error('❌ Script error:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('1. Check Supabase URL and keys');
    console.log('2. Verify network connectivity');
    console.log('3. Check database permissions');
  }
}

gatherDatabaseInfo().catch(console.error);
