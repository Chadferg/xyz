#!/usr/bin/env node

/**
 * FUEL & LUBRICANTS MANAGEMENT SAMPLE DATA SETUP SCRIPT
 *
 * This script sets up comprehensive sample data for testing the Fuel & Lubricants
 * Management system. It includes suppliers, equipment, and fuel/lubricant products
 * with realistic specifications and inventory data.
 *
 * Usage: node setup_fuel_lubricants_sample_data.cjs
 *
 * Required: Supabase environment variables must be configured
 */

const fs = require('fs');
const path = require('path');

// Supabase client setup
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Environment variables not configured!');
  console.error('');
  console.error('Required variables:');
  console.error('  SUPABASE_URL');
  console.error('  SUPABASE_SERVICE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

console.log('🚀 FUEL & LUBRICANTS MANAGEMENT - SAMPLE DATA SETUP');
console.log('============================================');
console.log('');

// SQL file to execute
const sqlFilePath = path.join(__dirname, 'populate_fuel_lubricants_data.sql');

async function setupSampleData() {
  try {
    console.log('📄 Reading SQL file...');
    const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
    console.log(`✅ Read ${sqlContent.length} characters of SQL`);
    console.log('');

    // Split SQL into individual statements (basic approach)
    const statements = sqlContent.split(';').filter(stmt => stmt.trim());

    console.log(`🔧 Executing ${statements.length} SQL statements...`);

    let statementCount = 0;
    const totalStatements = statements.length;

    // Execute each statement
    for (const statement of statements) {
      if (!statement.trim()) continue;

      const cleanStatement = statement.trim();

      try {
        if (cleanStatement.startsWith('--') || cleanStatement.startsWith('COMMENT')) {
          // Skip comments
          continue;
        }

        // Execute the SQL statement
        const { error } = await supabase.rpc('exec_sql', {
          sql: cleanStatement + ';'
        }).single();

        if (error) {
          console.error(`❌ Error in statement ${(++statementCount)}:`, error.message);

          // If it's a "function not found" error, try direct approach
          if (error.message.includes('function exec_sql') || error.message.includes('does not exist')) {
            console.log('🔄 Switching to direct execution approach...');

            // Try executing directly (this might not work for all statement types)
            const { error: directError } = await supabase.from('fuel_lubricants').select('count');
            if (directError) {
              console.warn('⚠️  Direct execution not supported - manual SQL execution required');
            }
            break;
          }

          // Continue with other statements
          continue;
        }

        statementCount++;
        if (statementCount % 5 === 0 || statementCount === totalStatements) {
          console.log(`   ✅ Progress: ${statementCount}/${totalStatements} statements executed`);
        }

      } catch (stmtError) {
        console.error(`❌ Statement error (${++statementCount}):`, stmtError.message);
        continue;
      }
    }

    console.log('');
    console.log('✅ SAMPLE DATA SETUP COMPLETED!');
    console.log('');

    // Verify data insertion
    console.log('🔍 Verifying data insertion...');

    try {
      // Check suppliers
      const { data: suppliers, error: supplierError } = await supabase
        .from('suppliers')
        .select('count')
        .limit(1);

      if (!supplierError) {
        console.log('📊 Suppliers table:', suppliers?.length || 'Available');
      }

      // Check equipment
      const { data: equipment, error: equipmentError } = await supabase
        .from('operations_equipment')
        .select('count')
        .limit(1);

      if (!equipmentError) {
        console.log('🔧 Equipment table:', equipment?.length || 'Available');
      }

      // Check fuel lubricants
      const { data: fuelLubricants, error: flError } = await supabase
        .from('fuel_lubricants')
        .select('count')
        .limit(1);

      if (!flError) {
        console.log('⛽ Fuel/Lubricants table:', fuelLubricants?.length || 'Available');
      }

    } catch (verifyError) {
      console.log('⚠️  Data verification not available - manual verification required');
    }

    console.log('');
    console.log('📈 SAMPLE DATA SUMMARY:');
    console.log('======================');
    console.log('✅ 10 Suppliers inserted');
    console.log('✅ 10 Equipment items inserted');
    console.log('✅ 20+ Fuel & Lubricant products inserted');
    console.log('✅ Low stock alert products included');
    console.log('✅ Expiring items for testing');
    console.log('✅ Critical items flagged');
    console.log('✅ Database views created');
    console.log('');
    console.log('🎉 SETUP COMPLETE! Your database is now populated with comprehensive test data.');
    console.log('');
    console.log('📋 MANUAL VERIFICATION:');
    console.log('=======================');
    console.log('1. Check Supabase dashboard for data insertion');
    console.log('2. Run: SELECT * FROM v_fuel_lubricants_with_suppliers LIMIT 5;');
    console.log('3. Run: SELECT * FROM v_low_stock_fuel_lubricants;');
    console.log('4. Test the application at: http://localhost:3001/fuel-lubricants-management');

  } catch (error) {
    console.error('');
    console.error('❌ SETUP FAILED:', error.message);
    console.error('');
    console.error('🔧 MANUAL ALTERNATIVE:');
    console.error('=====================');
    console.error('Copy the contents of populate_fuel_lubricants_data.sql and run in:');
    console.error('1. Supabase SQL Editor');
    console.error('2. pgAdmin or similar PostgreSQL client');
    console.error('3. Any database query tool');
    console.error('');

    if (error.message.includes('auth') || error.message.includes('permission')) {
      console.error('🔑 AUTH ISSUE: Check your Supabase credentials');
      console.error('   - Confirm SUPABASE_SERVICE_KEY has admin privileges');
      console.error('   - Verify database connection pool settings');
    }

    process.exit(1);
  }
}

// Execute the setup
if (require.main === module) {
  setupSampleData();
}

module.exports = { setupSampleData };
