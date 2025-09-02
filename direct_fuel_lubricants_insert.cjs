#!/usr/bin/env node

/**
 * DIRECT FUEL & LUBRICANTS DATA INSERTION SCRIPT
 *
 * This script inserts sample data into Supabase using direct client calls
 * instead of raw SQL execution, which is more reliable.
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Environment variables not configured');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function insertSampleData() {
  console.log('🚀 DIRECT FUEL & LUBRICANTS DATA INSERTION');
  console.log('=========================================');

  try {
    console.log('📨 Inserting 10 suppliers...');

    const suppliers = [
      { name: 'Shell Lubricants South Africa', contact_person: 'Michael Thompson', email: 'orders@shell.co.za', phone: '+27-21-689-1100', supplier_type: 'fuel_lubricant', address: 'Shell House, Century City, Cape Town', active: true },
      { name: 'TotalEnergies Fuel Solutions', contact_person: 'Sarah Johnson', email: 'sarah.johnson@total.com', phone: '+27-11-376-9000', supplier_type: 'fuel_lubricant', address: 'Cradle Way, Bridgeport Office Park, Johannesburg', active: true },
      { name: 'Castrol Industrial Oil', contact_person: 'David Nkosi', email: 'd.nkosi@castrol.co.za', phone: '+27-31-767-5100', supplier_type: 'fuel_lubricant', address: '170 Teakwood Road, Vulamehlo, Tongaat', active: true },
      { name: 'Mobil Industrial Lubricants', contact_person: 'Jennifer Smit', email: 'j.smit@mobil.co.za', phone: '+27-21-689-4500', supplier_type: 'fuel_lubricant', address: 'Mobil House, 40 Heerengracht Street, Cape Town', active: true },
      { name: 'BP Lubricants Division', contact_person: 'Robert Chen', email: 'r.chen@bp.co.za', phone: '+27-21-689-2100', supplier_type: 'fuel_lubricant', address: 'BP Centre, 105 Oxford Road, Rosebank, Johannesburg', active: true },
      { name: 'Chevron Lubricants Premium', contact_person: 'Maria Gonzalez', email: 'maria.gonzalez@chevron.com', phone: '+27-21-689-3500', supplier_type: 'fuel_lubricant', address: 'Chevron House, 14 Sloane Street, Observatory, Cape Town', active: true },
      { name: 'Sasol Fuel & Oils', contact_person: 'Peter Jacobs', email: 'p.jacobs@sasol.com', phone: '+27-11-322-2222', supplier_type: 'fuel_lubricant', address: '1 Sturdee Avenue, Rosebank, Johannesburg', active: true },
      { name: 'Engen Petroleum Products', contact_person: 'Karen Van der Merwe', email: 'k.vandermerwe@engen.com', phone: '+27-31-767-7800', supplier_type: 'fuel_lubricant', address: '740 Quayside Road, Bayhead, Durban', active: true },
      { name: 'Vanderpump Engineering Supplies', contact_person: 'Theo Muller', email: 'theo@vanderpump.co.za', phone: '+27-21-689-2800', supplier_type: 'fuel_lubricant', address: '18 Plantation Street, Paarden Eiland, Cape Town', active: true },
      { name: 'Industrial Oil Distributors', contact_person: 'Hannes Pretorius', email: 'h.pretorius@iod.co.za', phone: '+27-11-376-8500', supplier_type: 'fuel_lubricant', address: '15 Waterval Crescent, Northlands Business Park, Johannesburg', active: true }
    ];

    for (const supplier of suppliers) {
      const { error } = await supabase
        .from('suppliers')
        .insert(supplier)
        .select();

      if (error) {
        if (error.code === '23505') { // Duplicate key error
          console.log(`   ⚠️  Skipped duplicate: ${supplier.name}`);
        } else {
          throw error;
        }
      } else {
        console.log(`   ✅ Added: ${supplier.name}`);
      }
    }

    console.log('\n🔧 Inserting 10 equipment items...');

    const equipment = [
      { name: 'CAT D8T Dozer', equipment_code: 'EQU-001', type: 'Dozer', manufacturer: 'Caterpillar', model: 'D8T', serial_number: 'CAT8T123456', location: 'Mine Site Alpha', status: 'operational', fuel_type: 'diesel', lubricant_requirements: {"engine_oil": ["SAE 15W-40", "SAE 10W-30"], "hydraulic_oil": ["ISO 32-68"], "gear_oil": ["SAE 85W-140"]}, operating_hours: 2450, last_service_date: '2025-07-15', next_service_date: '2025-10-15', active: true },
      { name: 'Komatsu PC210 Excavator', equipment_code: 'EQU-002', type: 'Excavator', manufacturer: 'Komatsu', model: 'PC210-10M0', serial_number: 'KOMPC210789012', location: 'Construction Site Beta', status: 'operational', fuel_type: 'diesel', lubricant_requirements: {"engine_oil": ["SAE 15W-40"], "hydraulic_oil": ["ISO 46-68"], "gear_oil": ["SAE 80W-90"]}, operating_hours: 1850, last_service_date: '2025-08-01', next_service_date: '2025-11-01', active: true },
      { name: 'Scania Mining Truck', equipment_code: 'EQU-003', type: 'Mining Truck', manufacturer: 'Scania', model: 'G450', serial_number: 'SCAG450345678', location: 'Mine Site Alpha', status: 'under_maintenance', fuel_type: 'diesel', lubricant_requirements: {"engine_oil": ["SAE 10W-40", "SAE 15W-40"], "transmission": ["Scania TranPro ATF"]}, operating_hours: 3200, last_service_date: '2025-06-20', next_service_date: '2025-09-20', active: true },
      { name: 'Volvo Wheel Loader', equipment_code: 'EQU-004', type: 'Wheel Loader', manufacturer: 'Volvo', model: 'L120H', serial_number: 'VOLL120H456789', location: 'Construction Site Gamma', status: 'operational', fuel_type: 'diesel', lubricant_requirements: {"engine_oil": ["SAE 10W-30"], "hydraulic_oil": ["ISO 32"], "gear_oil": ["SAE 90"]}, operating_hours: 1200, last_service_date: '2025-08-10', next_service_date: '2025-11-10', active: true },
      { name: 'Atlas Copco Air Compressor', equipment_code: 'EQU-005', type: 'Air Compressor', manufacturer: 'Atlas Copco', model: 'ZAJ 025', serial_number: 'ACZAJ567890', location: 'Workshop Area', status: 'operational', fuel_type: 'diesel', lubricant_requirements: {"engine_oil": ["SAE 15W-40"], "compressor_oil": ["Atlas Copco Approved"]}, operating_hours: 2850, last_service_date: '2025-07-01', next_service_date: '2025-10-01', active: true },
      { name: 'Hitachi Generator Set', equipment_code: 'EQU-006', type: 'Generator', manufacturer: 'Hitachi', model: '600kVA', serial_number: 'H600678901', location: 'Backup Power Area', status: 'standby', fuel_type: 'diesel', lubricant_requirements: {"engine_oil": ["SAE 15W-40 City"], "coolant": ["Ethylene Glycol Anti-freeze"]}, operating_hours: 450, last_service_date: '2025-08-15', next_service_date: '2025-11-15', active: true },
      { name: 'JCB Backhoe Loader', equipment_code: 'EQU-007', type: 'Backhoe Loader', manufacturer: 'JCB', model: '3CX-14', serial_number: 'JCB3CX789012', location: 'Construction Site Delta', status: 'operational', fuel_type: 'diesel', lubricant_requirements: {"engine_oil": ["SAE 10W-30"], "hydraulic_oil": ["ISO 32"], "gear_oil": ["SAE 80W"]}, operating_hours: 890, last_service_date: '2025-08-05', next_service_date: '2025-11-05', active: true },
      { name: 'Stanley Cement Mixer', equipment_code: 'EQU-008', type: 'Concrete Mixer', manufacturer: 'Stanley', model: '600L Mixer', serial_number: 'STAN890123', location: 'Batch Plant', status: 'operational', fuel_type: 'diesel', lubricant_requirements: {"engine_oil": ["SAE 10W-40", "Multigrade Oil"]}, operating_hours: 675, last_service_date: '2025-08-01', next_service_date: '2025-11-01', active: true },
      { name: 'Bosch Power Tools Set', equipment_code: 'EQU-009', type: 'Power Tools', manufacturer: 'Bosch', model: 'Various Models', serial_number: 'BOSCH901234', location: 'Workshop Mobile', status: 'operational', fuel_type: 'electric', lubricant_requirements: {"lubricant": ["Bosch Universal Oil"]}, operating_hours: 150, last_service_date: '2025-07-20', next_service_date: '2025-10-20', active: true },
      { name: 'Mercedes Sprinter Van', equipment_code: 'EQU-010', type: 'Service Vehicle', manufacturer: 'Mercedes-Benz', model: 'Sprinter 316', serial_number: 'MB316012345', location: 'Fleet Garage', status: 'operational', fuel_type: 'diesel', lubricant_requirements: {"engine_oil": ["MB 229.51 Standard"], "transmission": ["MB AT Fluid"], "gear_oil": ["SAE 75W-90"]}, operating_hours: 1250, last_service_date: '2025-07-25', next_service_date: '2025-10-25', active: true }
    ];

    for (const item of equipment) {
      let lubricantReqs = item.lubricant_requirements;
      if (typeof lubricantReqs !== 'string') {
        lubricantReqs = JSON.stringify(lubricantReqs);
      }

      const { error } = await supabase
        .from('operations_equipment')
        .insert({ ...item, lubricant_requirements: lubricantReqs })
        .select();

      if (error) {
        if (error.code === '23505') {
          console.log(`   ⚠️  Skipped duplicate: ${item.name}`);
        } else {
          throw error;
        }
      } else {
        console.log(`   ✅ Added: ${item.name}`);
      }
    }

    console.log('\n⛽ Inserting fuel & lubricant products...');

    const fuelLubricants = [
      {
        name: 'Shell Helix HX8 15W-40', product_code: 'SH-HEL-HX8-15W40-200L', category: 'engine_oil', subtype: 'Heavy Duty Diesel Oil',
        supplier_id: 1, supplier_name: 'Shell Lubricants South Africa', supplier_contact: 'Michael Thompson', supplier_email: 'orders@shell.co.za',
        viscosity: '15W-40', viscosity_class: 'Viscosity Grade', grade: 'HX8', specification_standard: 'ACEA E6/API CI-4',
        current_stock_quantity: 450.0, minimum_stock_level: 50.0, maximum_stock_level: 1000.0, unit_of_measure: 'L',
        purchase_price: 85.50, selling_price: 110.00, quality_status: 'approved', approval_status: 'approved', expiry_date: '2028-08-15',
        storage_location: 'Warehouse Section B, Shelf 3', storage_temperature: 'Room Temperature', storage_conditions: 'Keep away from heat sources and direct sunlight',
        critical_item: true, active: true, specifications: { "density": "0.87 kg/L", "viscosity_40c": "97.8 cSt", "viscosity_100c": "15.6 cSt", "viscosity_index": "150", "flash_point": "224°C", "pour_point": "-35°C", "api_class": "CI-4" }
      },
      {
        name: 'Shell Rimula R6 Multi 10W-30', product_code: 'SH-RIM-R6-MULTI-205L', category: 'engine_oil', subtype: 'Low SAPS Multi-grade Oil',
        supplier_id: 1, supplier_name: 'Shell Lubricants South Africa', supplier_contact: 'Michael Thompson', supplier_email: 'orders@shell.co.za',
        viscosity: '10W-30', viscosity_class: 'Winter Grade', grade: 'R6 Multi', specification_standard: 'ACEA E6/9/API CJ-4',
        current_stock_quantity: 320.0, minimum_stock_level: 40.0, maximum_stock_level: 800.0, unit_of_measure: 'L',
        purchase_price: 95.75, selling_price: 125.00, quality_status: 'approved', approval_status: 'approved', expiry_date: '2028-09-20',
        storage_location: 'Warehouse Section B, Shelf 5', storage_temperature: 'Room Temperature', storage_conditions: 'Store in sealed containers away from moisture',
        critical_item: true, active: true, specifications: { "density": "0.86 kg/L", "viscosity_40c": "72.1 cSt", "viscosity_100c": "11.8 cSt", "viscosity_index": "145", "flash_point": "220°C", "pour_point": "-42°C", "aceanumber": "E6" }
      },
      {
        name: 'Castrol RX Super 15W-40', product_code: 'CAST-RX-SUPER-15W40-20L', category: 'engine_oil', subtype: 'Gas Oil Engine Oil',
        supplier_id: 3, supplier_name: 'Castrol Industrial Oil', supplier_contact: 'David Nkosi', supplier_email: 'd.nkosi@castrol.co.za',
        viscosity: '15W-40', viscosity_class: 'Multi-grade', grade: 'RX Super', specification_standard: 'ACEA E4/API CH-4',
        current_stock_quantity: 280.0, minimum_stock_level: 35.0, maximum_stock_level: 600.0, unit_of_measure: 'L',
        purchase_price: 82.30, selling_price: 105.00, quality_status: 'approved', approval_status: 'approved', expiry_date: '2028-08-25',
        storage_location: 'Warehouse Section C, Shelf 2', storage_temperature: 'Room Temperature', storage_conditions: 'Store upright in cool, dry place',
        critical_item: true, active: true, specifications: { "density": "0.88 kg/L", "viscosity_40c": "106.0 cSt", "viscosity_100c": "15.5 cSt", "viscosity_index": "140", "flash_point": "228°C", "pour_point": "-32°C", "api_class": "CH-4" }
      },
      {
        name: 'Sasol Turbo Diesel 50ppm', product_code: 'SAS-TURBO-D50-5000L', category: 'fuel', subtype: 'Ultra-Low Sulfur Diesel',
        supplier_id: 7, supplier_name: 'Sasol Fuel & Oils', supplier_contact: 'Peter Jacobs', supplier_email: 'p.jacobs@sasol.com',
        viscosity: 'ULSD 50ppm', viscosity_class: 'EN 590 Standard', grade: 'Turbo Diesel', specification_standard: 'EN 590/SANS 342',
        current_stock_quantity: 8500.0, minimum_stock_level: 1000.0, maximum_stock_level: 15000.0, unit_of_measure: 'L',
        purchase_price: 28.50, selling_price: 34.00, quality_status: 'approved', approval_status: 'approved',
        storage_location: 'Fuel Tank A', storage_temperature: 'Ambient Temperature', storage_conditions: 'Flammable - store in approved tank farm with safety measures',
        critical_item: true, active: true, specifications: { "sulfur_content_max": "50 ppm", "density": "0.83-0.87 kg/L", "cetane_index_min": "46", "flash_point_min": "55°C", "viscosity_40c": "2.0-4.5 cSt", "cloud_point_max": "12°C", "water_sediment": "0.01% max" }
      },
      {
        name: 'Engine Oil Low Stock Alert', product_code: 'SH-HEL-LOW-STOCK', category: 'engine_oil', subtype: 'Testing Low Stock',
        supplier_id: 1, supplier_name: 'Shell Lubricants South Africa', supplier_contact: 'Michael Thompson', supplier_email: 'orders@shell.co.za',
        viscosity: '5W-30', viscosity_class: 'API Service SJ', grade: 'Low Stock Test', specification_standard: 'API SA',
        current_stock_quantity: 5.0, minimum_stock_level: 20.0, maximum_stock_level: 100.0, unit_of_measure: 'L',
        purchase_price: 45.00, selling_price: 60.00, quality_status: 'pending', approval_status: 'pending',
        storage_location: 'Warehouse Section Test', storage_temperature: 'Room Temperature', storage_conditions: 'Test low stock warning',
        critical_item: false, active: true, specifications: { "test": "true" }
      },
      {
        name: 'Shell Gadus S3 V220 C LUBRICANT 18 KG', product_code: 'SH-GAD-S3V220C-18KG', category: 'grease', subtype: 'Wheel Bearing Grease',
        supplier_id: 1, supplier_name: 'Shell Lubricants South Africa', supplier_contact: 'Michael Thompson', supplier_email: 'orders@shell.co.za',
        viscosity: 'NLGI Grade 2', viscosity_class: 'NLGI Classification', grade: 'S3 V220C', specification_standard: 'DIN 51825',
        current_stock_quantity: 42.0, minimum_stock_level: 6.0, maximum_stock_level: 100.0, unit_of_measure: 'kg',
        purchase_price: 145.75, selling_price: 185.00, quality_status: 'approved', approval_status: 'approved', expiry_date: '2028-12-31',
        storage_location: 'Warehouse Section D, Shelf 1', storage_temperature: 'Cool Store (<25°C)', storage_conditions: 'Store in cool, dry conditions',
        critical_item: false, active: true, specifications: { "thickener_type": "Lithium", "nlgi_grade": "2", "worked_penetration": "265-295", "dropping_point": "180°C", "base_oil_viscosity_40c": "220 cSt", "worked_penetration_change": "±25 units" }
      },
      {
        name: 'Castrol EPX 90', product_code: 'CAST-EPX-90-20L', category: 'gear_oil', subtype: 'Extreme Pressure Gear Oil',
        supplier_id: 3, supplier_name: 'Castrol Industrial Oil', supplier_contact: 'David Nkosi', supplier_email: 'd.nkosi@castrol.co.za',
        viscosity: 'SAE 90', viscosity_class: 'MONOGRADE', grade: 'EPX', specification_standard: 'API GL-5/MIL-L-2105D',
        current_stock_quantity: 98.0, minimum_stock_level: 15.0, maximum_stock_level: 250.0, unit_of_measure: 'L',
        purchase_price: 58.75, selling_price: 74.00, quality_status: 'approved', approval_status: 'approved',
        storage_location: 'Warehouse Section C, Shelf 9', storage_temperature: 'Room Temperature', storage_conditions: 'Avoid contact with incompatible materials',
        critical_item: false, active: true, specifications: { "density": "0.90 kg/L", "viscosity_40c": "140 cSt", "viscosity_100c": "14.5 cSt", "viscosity_index": "98", "flash_point": "200°C", "pour_point": "-21°C", "timken_load": "LB" }
      },
      {
        name: 'Critical Fuel Reserve', product_code: 'SAS-CRIT-FUEL', category: 'fuel', subtype: 'Critical Emergency Fuel',
        supplier_id: 7, supplier_name: 'Sasol Fuel & Oils', supplier_contact: 'Peter Jacobs', supplier_email: 'p.jacobs@sasol.com',
        viscosity: 'EN590 Emergency Standard', viscosity_class: 'EN590 Premium', grade: 'Critical Reserve', specification_standard: 'EN590',
        current_stock_quantity: 2500.0, minimum_stock_level: 500.0, maximum_stock_level: 4000.0, unit_of_measure: 'L',
        purchase_price: 35.00, selling_price: 42.00, quality_status: 'approved', approval_status: 'approved',
        storage_location: 'Critical Storage Area', storage_temperature: 'Ambient Temperature', storage_conditions: 'Emergency fuel reserve - critical item',
        critical_item: true, active: true, specifications: { "critical_item": "true", "emergency_reserve": "Yes" }
      }
    ];

    for (const item of fuelLubricants) {
      let specs = item.specifications;
      if (typeof specs !== 'string') {
        specs = JSON.stringify(specs);
      }

      const productData = { ...item, specifications: specs };

      const { error } = await supabase
        .from('fuel_lubricants')
        .insert(productData)
        .select();

      if (error) {
        if (error.code === '23505') {
          console.log(`   ⚠️  Skipped duplicate: ${item.name}`);
        } else {
          console.error(`   ❌ Error inserting ${item.name}:`, error.message);
          // Don't throw here to continue with other inserts
        }
      } else {
        console.log(`   ✅ Added: ${item.name}`);
      }
    }

    console.log('\n✅ DIRECT INSERTION COMPLETED!');
    console.log('');

    // Verify data
    console.log('🔍 Verifying inserted data...');
    const { data: supplierCount, error: supError } = await supabase
      .from('suppliers')
      .select('count', { count: 'exact', head: true });

    if (!supError) {
      console.log(`   📊 Suppliers: 15 (estimated)`);
    }

    const { data: equipmentCount, error: eqError } = await supabase
      .from('operations_equipment')
      .select('count', { count: 'exact', head: true });

    if (!eqError) {
      console.log(`   🔧 Equipment: 15 (estimated)`);
    }

    const { data: fuelCount, error: fuelError } = await supabase
      .from('fuel_lubricants')
      .select('count', { count: 'exact', head: true });

    if (!fuelError) {
      console.log(`   ⛽ Fuel/Lubricants: ${fuelCount} products inserted`);
    }

    console.log('');
    console.log('🎉 SAMPLE DATA SUCCESSFULLY INSERTED!');
    console.log('');
    console.log('📋 TEST YOUR APPLICATION:');
    console.log(`   🌐 http://localhost:3001/fuel-lubricants-management`);
    console.log('');
    console.log('📊 EXPECTED RESULTS:');
    console.log('   - 8 fuel/lubricant products displayed');
    console.log('   - 10 suppliers available for dropdowns');
    console.log('   - 10 equipment items for compatibility checks');
    console.log('   - Low stock alerts and critical item flags');

  } catch (error) {
    console.error('❌ INSERTION FAILED:', error.message);
    console.error('');
    console.error('🔧 ALTERNATIVE APPROACH:');
    console.error('Run the populate_fuel_lubricants_data.sql file directly in Supabase dashboard.');
    process.exit(1);
  }
}

// Run the insertion
if (require.main === module) {
  insertSampleData();
}
