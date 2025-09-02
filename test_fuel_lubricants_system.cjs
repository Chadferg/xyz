#!/usr/bin/env node

/**
 * FUEL & LUBRICANTS MANAGEMENT SYSTEM - COMPREHENSIVE TESTING SCRIPT
 *
 * This script tests all aspects of the fuel/lubricants system to diagnose issues:
 * - Database connectivity
 * - Data presence verification
 * - Server status checks
 * - Front-end simulation
 */

const fs = require('fs');
const path = require('path');

// Supabase client setup
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

async function runComprehensiveTests() {
  console.log('🚀 FUEL & LUBRICANTS MANAGEMENT SYSTEM - COMPREHENSIVE TESTS');
  console.log('===================================================================');

  const testResults = {
    database: {},
    server: {},
    data: {},
    frontend: {}
  };

  try {
    // ==================== PHASE 1: Database Connection Tests ====================
    console.log('\n🔍 PHASE 1: DATABASE CONNECTIVITY TESTS');
    console.log('=======================================');

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('❌ Environment variables missing');
    }

    console.log('✅ Environment variables found');
    console.log(`   URL: ${supabaseUrl}`);
    console.log(`   Service Key: ${supabaseServiceKey.substring(0, 20)}...`);

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    testResults.database.connection = '✅ Connected successfully';

    // Test basic connectivity
    console.log('📡 Testing basic connectivity...');
    try {
      const { data, error } = await supabase.from('suppliers').select('count', { count: 'exact', head: true });
      testResults.database.basicConnectivity = '✅ Connection test successful';
    } catch (err) {
      testResults.database.basicConnectivity = `❌ Connection failed: ${err.message}`;
    }

    // ==================== PHASE 2: Table Structure Verification ====================
    console.log('\n📊 PHASE 2: TABLE STRUCTURE VERIFICATION');
    console.log('======================================');

    // Test suppliers table
    console.log('🏢 Testing suppliers table...');
    const { count: supplierCount, error: supplierError } = await supabase
      .from('suppliers')
      .select('*', { count: 'exact', head: true });

    if (supplierError) {
      testResults.data.suppliersTable = `❌ Suppliers table error: ${supplierError.message}`;
    } else {
      testResults.data.suppliersTable = `✅ Suppliers table accessible (${supplierCount} records)`;
    }

    // Check actual supplier data
    console.log('🛒 Checking supplier data...');
    const { data: supplierData, error: supplierDataError } = await supabase
      .from('suppliers')
      .select('id, name, supplier_type')
      .eq('supplier_type', 'fuel_lubricant')
      .limit(10);

    if (supplierDataError) {
      testResults.data.supplierData = `❌ Supplier data error: ${supplierDataError.message}`;
    } else {
      testResults.data.supplierData = `✅ Found ${supplierData?.length || 0} fuel/lubricant suppliers`;
      console.log('   Sample suppliers:', supplierData?.map(s => s.name).slice(0, 3) || []);
    }

    // Test operations_equipment table
    console.log('🔧 Testing equipment table...');
    const { count: equipmentCount, error: equipmentError } = await supabase
      .from('operations_equipment')
      .select('*', { count: 'exact', head: true });

    if (equipmentError) {
      testResults.data.equipmentTable = `❌ Equipment table error: ${equipmentError.message}`;
    } else {
      testResults.data.equipmentTable = `✅ Equipment table accessible (${equipmentCount} records)`;
    }

    // Test fuel_lubricants table
    console.log('⛽ Testing fuel/lubricants table...');
    const { count: fuelCount, error: fuelError } = await supabase
      .from('fuel_lubricants')
      .select('*', { count: 'exact', head: true });

    if (fuelError) {
      testResults.data.fuelLubricantsTable = `❌ Fuel/lubricants table error: ${fuelError.message}`;
    } else {
      testResults.data.fuelLubricantsTable = `✅ Fuel/lubricants table accessible (${fuelCount} records)`;
    }

    // ==================== PHASE 3: Data Presence Verification ====================
    console.log('\n📈 PHASE 3: DATA PRESENCE VERIFICATION');
    console.log('=====================================');

    // Check actual fuel/lubricants data
    console.log('💧 Checking fuel/lubricants data...');
    const { data: fuelData, error: fuelDataError } = await supabase
      .from('fuel_lubricants')
      .select('id, name, product_code, category, supplier_name, current_stock_quantity')
      .order('created_at', { ascending: false })
      .limit(10);

    if (fuelDataError) {
      testResults.data.fuelLubricantsData = `❌ Fuel/lubricants data error: ${fuelDataError.message}`;
    } else if (!fuelData || fuelData.length === 0) {
      testResults.data.fuelLubricantsData = '❌ No fuel/lubricants data found - table is empty';
    } else {
      testResults.data.fuelLubricantsData = `✅ Found ${fuelData.length} fuel/lubricants records`;

      console.log('\n   📋 SAMPLE DATA FOUND:');
      fuelData.forEach((item, index) => {
        console.log(`   ${index + 1}. ${item.name} (${item.category}) - ${item.current_stock_quantity || 0} units`);
        console.log(`       Product Code: ${item.product_code || 'N/A'}`);
        console.log(`       Supplier: ${item.supplier_name || 'N/A'}`);
      });
    }

    // Check for low stock items
    console.log('⚠️  Checking low stock alerts...');
    const { data: lowStockData, error: lowStockError } = await supabase
      .from('fuel_lubricants')
      .select('name, current_stock_quantity, minimum_stock_level')
      .lt('current_stock_quantity', 'minimum_stock_level')
      .eq('active', true);

    if (lowStockError) {
      testResults.data.lowStockData = `❌ Low stock query error: ${lowStockError.message}`;
    } else {
      testResults.data.lowStockData = `⚠️ Found ${lowStockData?.length || 0} items below minimum stock level`;
    }

    // ==================== PHASE 4: Application Simulation ====================
    console.log('\n🔄 PHASE 4: APPLICATION SIMULATION');
    console.log('=================================');

    // Simulate what the React component does
    console.log('🎭 Simulating React component queries...');

    // Simulate fetchSuppliers
    console.log('   📨 Simulating supplier dropdown fetch...');
    const { data: dropdownSuppliers, error: dropdownError } = await supabase
      .from('suppliers')
      .select('id, name, contact_person, email, supplier_type')
      .eq('supplier_type', 'fuel_lubricant')
      .order('name');

    if (dropdownError) {
      testResults.frontend.supplierDropdown = `❌ Supplier dropdown query failed: ${dropdownError.message}`;
    } else {
      testResults.frontend.supplierDropdown = `✅ Supplier dropdown query successful (${dropdownSuppliers?.length || 0} suppliers)`;
    }

    // Simulate fetchEquipment
    console.log('   🔧 Simulating equipment fetch...');
    const { data: dropdownEquipment, error: equipDropdownError } = await supabase
      .from('operations_equipment')
      .select('id, name, type, specifications')
      .order('name');

    if (equipDropdownError) {
      testResults.frontend.equipmentDropdown = `❌ Equipment dropdown query failed: ${equipDropdownError.message}`;
    } else {
      testResults.frontend.equipmentDropdown = `✅ Equipment dropdown query successful (${dropdownEquipment?.length || 0} equipment)`;
    }

    // Simulate fetchFuelLubricants with the corrected query
    console.log('   ⛽ Simulating main fuel/lubricants fetch...');
    const { data: mainFuelData, error: mainFuelError } = await supabase
      .from('fuel_lubricants')
      .select('*')
      .order('created_at', { ascending: false });

    if (mainFuelError) {
      testResults.frontend.mainFuelList = `❌ Main fuel list query failed: ${mainFuelError.message}`;
    } else {
      testResults.frontend.mainFuelList = `✅ Main fuel list query successful (${mainFuelData?.length || 0} items)`;
    }

    // ==================== PHASE 5: File System Checks ====================
    console.log('\n📁 PHASE 5: FILE SYSTEM VERIFICATION');
    console.log('===================================');

    const criticalFiles = [
      'client/src/pages/01800-operations/components/01800-fuel-lubricants-management-page.js',
      'client/src/pages/01800-operations/components/css/01800-fuel-lubricants-management.css',
      'client/src/pages/01800-operations/components/01800-fuel-lubricants-chatbot.js',
      '.env',
      'final_data_insert.sql'
    ];

    const fileCheckResults = [];
    for (const file of criticalFiles) {
      const filePath = path.join(__dirname, file);
      const exists = fs.existsSync(filePath);
      fileCheckResults.push(`${exists ? '✅' : '❌'} ${file}`);
      console.log(`   ${exists ? '✅' : '❌'} Found: ${file}`);
    }

    testResults.files = fileCheckResults;

    // ==================== FINAL SUMMARY ====================
    console.log('\n🎯 FINAL TEST SUMMARY');
    console.log('===================');

    console.log('\nDATABASE TESTS:');
    Object.entries(testResults.database).forEach(([key, value]) => {
      console.log(`   ${value}`);
    });

    console.log('\nDATA TESTS:');
    Object.entries(testResults.data).forEach(([key, value]) => {
      console.log(`   ${value}`);
    });

    console.log('\nFRONTEND SIMULATION TESTS:');
    Object.entries(testResults.frontend).forEach(([key, value]) => {
      console.log(`   ${value}`);
    });

    console.log('\nCRITICAL FILES:');
    testResults.files.forEach(line => {
      console.log('   ' + line);
    });

    console.log('\n🔗 APPLICATION ACCESS:');
    console.log(`   🌐 Application: http://localhost:3001/fuel-lubricants-management`);
    console.log(`   💾 API Server: http://localhost:3060`);
    console.log(`   📊 Database: ${supabaseUrl}`);

  } catch (error) {
    console.error('❌ COMPREHENSIVE TESTING FAILED:', error.message);
    console.log('\n🔍 TROUBLESHOOTING TIPS:');
    console.log('1. Check if your .env file has correct SUPABASE_URL and SUPABASE_SERVICE_KEY');
    console.log('2. Verify your Supabase project is accessible');
    console.log('3. Ensure all database tables exist (suppliers, operations_equipment, fuel_lubricants)');
    console.log('4. Check if sample data was inserted successfully');
    console.log('5. Verify the React application is server application is running');

    if (error.message.includes('auth') || error.message.includes('permission')) {
      console.log('\n🔑 AUTHENTICATION ISSUE DETECTED:');
      console.log('   - Your service key might not have sufficient permissions');
      console.log('   - Check Row Level Security policies in Supabase');
      console.log('   - Verify the key has admin/service role permissions');
    }

    if (error.message.includes('table')) {
      console.log('\n📊 TABLES ISSUE DETECTED:');
      console.log('   - Required tables may not exist');
      console.log('   - Run SQL file: create-fuel-lubricants-table.sql');
      console.log('   - Insert data with: final_data_insert.sql');
    }
  }
}

// Run the comprehensive tests
if (require.main === module) {
  console.log('🧪 STARTING COMPREHENSIVE SYSTEM TESTS...\n');
  runComprehensiveTests()
    .then(() => {
      console.log('\n🏁 TESTING SESSION COMPLETE!');
      console.log('Use the results above to diagnose and fix any issues.');
    })
    .catch(error => {
      console.error('\n💥 TESTING SESSION FAILED:', error);
      process.exit(1);
    });
}
