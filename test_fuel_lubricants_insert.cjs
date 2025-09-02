#!/usr/bin/env node

/**
 * TEST FUEL & LUBRICANTS INSERT FUNCTIONALITY
 *
 * This script tests whether we can insert data into Supabase tables
 * and identifies any permission, authentication, or constraint issues
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Environment variables missing');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testAnyCurrently() {
  console.log('🔍 TESTING CURRENT FUEL & LUBRICANTS DATA STATUS');
  console.log('================================================');

  try {
    // Check current fuel lubricants data
    console.log('\n1️⃣ Checking current Fuel/Lubricants data...');
    const { data: fuelData, error: fuelError } = await supabase
      .from('fuel_lubricants')
      .select('id, name, category, current_stock_quantity, supplier_name')
      .limit(10);

    if (fuelError) {
      console.log(`   ❌ Fuel/lubricants read error: ${fuelError.message}`);
    } else {
      console.log(`   ✅ Found ${fuelData?.length || 0} fuel/lubricant records`);
      if (fuelData && fuelData.length > 0) {
        console.log('   📋 Sample data:');
        fuelData.forEach((item, i) => {
          console.log(`       ${i+1}. ${item.name} (${item.category}) - ${item.current_stock_quantity} units, Supplier: ${item.supplier_name || 'None'}`);
        });
      }
    }

    // Check current suppliers data
    console.log('\n2️⃣ Checking suppliers data...');
    const { data: supplierData, error: supplierError } = await supabase
      .from('suppliers')
      .select('id, name, supplier_type')
      .eq('supplier_type', 'fuel_lubricant')
      .limit(10);

    if (supplierError) {
      console.log(`   ❌ Suppliers read error: ${supplierError.message}`);
    } else {
      console.log(`   ✅ Found ${supplierData?.length || 0} fuel/lubricant suppliers`);
      if (supplierData && supplierData.length > 0) {
        console.log('   🏢 Sample suppliers:');
        supplierData.forEach((supplier, i) => {
          console.log(`       ${i+1}. [${supplier.id}] ${supplier.name} (${supplier.supplier_type})`);
        });
      }
    }

    // Check current equipment data
    console.log('\n3️⃣ Checking equipment data...');
    const { data: equipmentData, error: equipmentError } = await supabase
      .from('operations_equipment')
      .select('id, name, type')
      .limit(10);

    if (equipmentError) {
      console.log(`   ❌ Equipment read error: ${equipmentError.message}`);
    } else {
      console.log(`   ✅ Found ${equipmentData?.length || 0} equipment records`);
      if (equipmentData && equipmentData.length > 0) {
        console.log('   🔧 Sample equipment:');
        equipmentData.forEach((equipment, i) => {
          console.log(`       ${i+1}. [${equipment.id}] ${equipment.name} (${equipment.type})`);
        });
      }
    }

    // Test if we can insert a simple supplier
    console.log('\n4️⃣ Testing supplier insertion capability...');

    const testSupplier = {
      name: 'TEST SUPPLIER - DELETE AFTER TESTING',
      contact_person: 'Test User',
      email: 'test@delete.me',
      phone: '+27-999-9999',
      supplier_type: 'fuel_lubricant',
      address: 'TEST ADDRESS - DELETE ME',
      approval_status: 'pending',
      compliance_status: 'pending',
      rating: 1.0,
      goods_services: 'TEST PRODUCTS - DELETE AFTER TESTING'
    };

    const { data: insertResult, error: insertError } = await supabase
      .from('suppliers')
      .insert(testSupplier)
      .select('id, name')
      .single();

    if (insertError) {
      console.log(`   ❌ Supplier insert failed: ${insertError.message}`);
      console.log(`   🔍 This suggests: ${getErrorDiagnosis(insertError.message)}`);
    } else {
      console.log(`   ✅ Supplier insert successful: ${insertResult.name} (ID: ${insertResult.id})`);
      console.log('   🔄 Cleaning up test record...');

      // Clean up the test record
      await supabase
        .from('suppliers')
        .delete()
        .eq('id', insertResult.id);

      console.log('   ✅ Test record removed');
    }

    // Test inserting a fuel lubricant product
    if (supplierData && supplierData.length > 0) {
      console.log('\n5️⃣ Testing fuel/lubricant insertion capability...');

      const testFuelItem = {
        name: 'TEST FUEL PRODUCT - DELETE ME',
        product_code: 'TEST-DEL-ME',
        category: 'engine_oil',
        subtype: 'TEST PRODUCT',
        supplier_id: supplierData[0].id,
        supplier_name: supplierData[0].name,
        supplier_contact: 'Test Contact',
        supplier_email: 'test@delete.me',
        viscosity: 'TEST',
        viscosity_class: 'TEST',
        grade: 'TEST',
        specification_standard: 'TEST',
        current_stock_quantity: 1,
        minimum_stock_level: 1,
        maximum_stock_level: 10,
        unit_of_measure: 'L',
        purchase_price: 1.0,
        selling_price: 2.0,
        quality_status: 'pending_review',
        approval_status: 'pending',
        specifications: { 'test': 'true', 'delete_me': 'yes' },
        active: true
      };

      const { data: fuelInsertResult, error: fuelInsertError } = await supabase
        .from('fuel_lubricants')
        .insert(testFuelItem)
        .select('id, name')
        .single();

      if (fuelInsertError) {
        console.log(`   ❌ Fuel/lubricant insert failed: ${fuelInsertError.message}`);
        console.log(`   🔍 This suggests: ${getFuelErrorDiagnosis(fuelInsertError.message)}`);
      } else {
        console.log(`   ✅ Fuel/lubricant insert successful: ${fuelInsertResult.name} (ID: ${fuelInsertResult.id})`);
        console.log('   🔄 Cleaning up test record...');

        // Clean up the test record
        await supabase
          .from('fuel_lubricants')
          .delete()
          .eq('id', fuelInsertResult.id);

        console.log('   ✅ Test record removed');
      }
    } else {
      console.log(`   ⚠️ Skipping fuel/lubricant insert test - no suppliers available`);
    }

  } catch (error) {
    console.error(`❌ COMPREHENSIVE TEST FAILED: ${error.message}`);

    if (error.message.includes('auth')) {
      console.log('\n🔑 AUTHENTICATION ISSUE DETECTED');
      console.log('   - Check SUPABASE_URL and SUPABASE_SERVICE_KEY in .env file');
      console.log('   - Verify the keys have proper permissions');
    }

    if (error.message.includes('table') || error.message.includes('relation')) {
      console.log('\n📊 TABLES ISSUE DETECTED');
      console.log('   - Required tables may not exist');
      console.log('   - Run create-fuel-lubricants-table.sql');
    }
  }
}

// Diagnostic functions
function getErrorDiagnosis(errorMessage) {
  if (errorMessage.includes('constraint') || errorMessage.includes('violates check')) {
    return 'Constraint violation - check compliance_status, approval_status values';
  }
  if (errorMessage.includes('permission')) {
    return 'Permission denied - check RLS policies';
  }
  if (errorMessage.includes('duplicated')) {
    return 'Duplicate entry - check unique constraints';
  }
  if (errorMessage.includes('foreign key')) {
    return 'Foreign key violation - referenced record doesn\'t exist';
  }
  if (errorMessage.includes('null value') || errorMessage.includes('not-null')) {
    return 'Required field missing - check all NOT NULL columns';
  }
  return 'General database issue - check logs and permissions';
}

function getFuelErrorDiagnosis(errorMessage) {
  if (errorMessage.includes('constraint') || errorMessage.includes('violates')) {
    return 'Check fuel_lubricants table constraints and required fields';
  }
  if (errorMessage.includes('foreign key')) {
    return 'Missing supplier_id reference - ensure supplier exists';
  }
  if (errorMessage.includes('active')) {
    return 'The fuel_lubricants table may have different structure than expected';
  }
  return 'Fuel/lubricant table issue - check schema and permissions';
}

// Run the test
if (require.main === module) {
  console.log('🧪 TESTING FUEL & LUBRICANTS INSERT CAPABILITY');
  console.log('===========================================');
  console.log('');

  testAnyCurrently()
    .then(() => {
      console.log('\n🎯 TEST SUMMARY');
      console.log('===============');
      console.log('\n🔗 Next Steps:');
      console.log('   1. Open http://localhost:3001/fuel-lubricants-management');
      console.log('   2. Check browser console (F12) for detailed logs');
      console.log('   3. If still failing, check Supabase RLS policies');

      console.log('\n📋 If tests fail, try these fixes:');
      console.log('   • Fix supplier constraints (compliance_status values)');
      console.log('   • Check foreign key references');
      console.log('   • Verify RLS policies allow inserts');
      console.log('   • Ensure all required fields are provided');
    })
    .catch(error => {
      console.error('\n💥 TEST FAILED:', error);
    });
}

module.exports = { testAnyCurrently };
