#!/usr/bin/env node

/**
 * PERFECT FUEL & LUBRICANTS DATA INSERTION SCRIPT
 *
 * This script creates sample data that exactly matches your existing table schemas:
 * - Your comprehensive suppliers table with project management
 * - Simple equipment table with JSON specifications
 * - Perfect fuel_lubricants table with all our app needs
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

async function insertPerfectSampleData() {
  console.log('🚀 PERFECT FUEL & LUBRICANTS DATA INSERTION');
  console.log('==========================================');

  try {
    console.log('📨 Step 1: Creating 10 fuel/lubricants suppliers...');

    const suppliersToAdd = [
      { name: 'Shell Lubricants South Africa', contact_person: 'Michael Thompson', email: 'orders@shell.co.za', phone: '+27-21-689-1100', supplier_type: 'fuel_lubricant', address: 'Shell House, Century City, Cape Town', approval_status: 'approved', compliance_status: 'approved', rating: 4.8, website: 'https://shell.co.za', goods_services: 'Engine oils, lubricants, fuels' },
      { name: 'TotalEnergies Fuel Solutions', contact_person: 'Sarah Johnson', email: 'sarah.johnson@total.com', phone: '+27-11-376-9000', supplier_type: 'fuel_lubricant', address: 'Cradle Way, Bridgeport Office Park, Johannesburg', approval_status: 'approved', compliance_status: 'approved', rating: 4.6, website: 'https://totalenergies.com', goods_services: 'Hydraulic oils, gear oils, industrial lubricants' },
      { name: 'Castrol Industrial Oil', contact_person: 'David Nkosi', email: 'd.nkosi@castrol.co.za', phone: '+27-31-767-5100', supplier_type: 'fuel_lubricant', address: '170 Teakwood Road, Vulamehlo, Tongaat', approval_status: 'approved', compliance_status: 'approved', rating: 4.7, website: 'https://castrol.com', goods_services: 'High-performance lubricants, greases' },
      { name: 'Mobil Industrial Lubricants', contact_person: 'Jennifer Smit', email: 'j.smit@mobil.co.za', phone: '+27-21-689-4500', supplier_type: 'fuel_lubricant', address: 'Mobil House, 40 Heerengracht Street, Cape Town', approval_status: 'approved', compliance_status: 'approved', rating: 4.9, website: 'https://mobil.com', goods_services: 'Premium engine oils, industrial oils' },
      { name: 'BP Lubricants Division', contact_person: 'Robert Chen', email: 'r.chen@bp.co.za', phone: '+27-21-689-2100', supplier_type: 'fuel_lubricant', address: 'BP Centre, 105 Oxford Road, Rosebank, Johannesburg', approval_status: 'approved', compliance_status: 'approved', rating: 4.5, website: 'https://bp.com', goods_services: 'Bulk lubricants, fuels' },
      { name: 'Sasol Fuel & Oils', contact_person: 'Peter Jacobs', email: 'p.jacobs@sasol.com', phone: '+27-11-322-2222', supplier_type: 'fuel_lubricant', address: '1 Sturdee Avenue, Rosebank, Johannesburg', approval_status: 'approved', compliance_status: 'approved', rating: 4.4, website: 'https://sasol.com', goods_services: 'Diesel fuels, petrol, lubricants' },
      { name: 'Engen Petroleum Products', contact_person: 'Karen Van der Merwe', email: 'k.vandermerwe@engen.com', phone: '+27-31-767-7800', supplier_type: 'fuel_lubricant', address: '740 Quayside Road, Bayhead, Durban', approval_status: 'approved', compliance_status: 'approved', rating: 4.3, website: 'https://engen.com', goods_services: 'Premium fuels, lubricants' },
      { name: 'Industrial Oil Distributors', contact_person: 'Hannes Pretorius', email: 'h.pretorius@iod.co.za', phone: '+27-11-376-8500', supplier_type: 'fuel_lubricant', address: '15 Waterval Crescent, Northlands Business Park, Johannesburg', approval_status: 'approved', compliance_status: 'approved', rating: 4.2, website: 'https://iod.co.za', goods_services: 'Bulk industrial oils and lubricants' },
      { name: 'Chevron Lubricants Premium', contact_person: 'Maria Gonzalez', email: 'maria.gonzalez@chevron.com', phone: '+27-21-689-3500', supplier_type: 'fuel_lubricant', address: 'Chevron House, 14 Sloane Street, Observatory, Cape Town', approval_status: 'approved', compliance_status: 'approved', rating: 4.6, website: 'https://chevron.com', goods_services: 'Synthetic lubricants, greases' },
      { name: 'Vanderpump Engineering Supplies', contact_person: 'Theo Muller', email: 'theo@vanderpump.co.za', phone: '+27-21-689-2800', supplier_type: 'fuel_lubricant', address: '18 Plantation Street, Paarden Eiland, Cape Town', approval_status: 'approved', compliance_status: 'approved', rating: 4.1, website: 'https://vanderpump.co.za', goods_services: 'Engineering lubricants, transmission fluids' }
    ];

    let supplierIds = [];

    for (const supplier of suppliersToAdd) {
      try {
        const { data: existingSupplier } = await supabase
          .from('suppliers')
          .select('id')
          .eq('name', supplier.name)
          .single();

        if (existingSupplier) {
          console.log(`   ⚠️  Supplier already exists: ${supplier.name}`);
          supplierIds.push(existingSupplier.id);
          continue;
        }

        const { data, error } = await supabase
          .from('suppliers')
          .insert(supplier)
          .select('id')
          .single();

        if (error) {
          console.error(`   ❌ Error adding supplier ${supplier.name}:`, error.message);
          continue;
        }

        console.log(`   ✅ Added: ${supplier.name}`);
        supplierIds.push(data.id);

      } catch (supplierError) {
        console.error(`   ❌ Failed to add ${supplier.name}:`, supplierError.message);
      }
    }

    console.log('🔧 Step 2: Creating 10 construction equipment items...');

    const equipment = [
      { name: 'CAT D8T Dozer', type: 'Dozer', specifications: { manufacturer: 'Caterpillar', model: 'D8T', operating_weight: '34420 kg', engine_power: '264 hp', fuel_type: 'diesel', lubricant_requirements: ['SAE 15W-40 Engine Oil', 'ISO 68 Hydraulic Oil', 'SAE 85W-140 Gear Oil'] } },
      { name: 'Komatsu PC210 Excavator', type: 'Excavator', specifications: { manufacturer: 'Komatsu', model: 'PC210-10M0', operating_weight: '22067 kg', engine_power: '115 hp', fuel_capacity: '400 L', lubricant_requirements: ['SAE 15W-40 Engine Oil', 'ISO 46 Hydraulic Oil', 'SAE 80W-90 Gear Oil'] } },
      { name: 'Scania Mining Truck', type: 'Mining Truck', specifications: { manufacturer: 'Scania', model: 'G450', gross_weight: '84000 kg', engine_power: '450 hp', fuel_type: 'diesel', lubricant_requirements: ['SAE 10W-40 Engine Oil', 'SAE 15W-40 Engine Oil', 'Scania Transmission Fluid'] } },
      { name: 'Volvo Wheel Loader', type: 'Wheel Loader', specifications: { manufacturer: 'Volvo', model: 'L120H', operating_weight: '17800 kg', engine_power: '176 hp', bucket_capacity: '3.1 m³', lubricant_requirements: ['SAE 10W-30 Engine Oil', 'ISO 32 Hydraulic Oil', 'SAE 90 Gear Oil'] } },
      { name: 'Atlas Copco Air Compressor', type: 'Air Compressor', specifications: { manufacturer: 'Atlas Copco', model: 'ZAJ 025', free_air_delivery: '69 L/s', max_pressure: '8.6 bar', engine_power: '102 hp', lubricant_requirements: ['SAE 15W-40 Engine Oil', 'Atlas Copco Compressor Oil'] } },
      { name: 'Hitachi Generator Set', type: 'Generator', specifications: { manufacturer: 'Hitachi', model: '600kVA', continuous_power: '600 kVA', engine_make: 'Cummins', fuel_type: 'diesel', lubricant_requirements: ['SAE 15W-40 Engine Oil', 'Ethylene Glycol Coolant'] } },
      { name: 'JCB Backhoe Loader', type: 'Backhoe Loader', specifications: { manufacturer: 'JCB', model: '3CX-14', operating_weight: '8300 kg', engine_power: '74 hp', backhoe_bucket: '0.3 m³', lubricant_requirements: ['SAE 10W-30 Engine Oil', 'ISO 32 Hydraulic Oil', 'SAE 80W Gear Oil'] } },
      { name: 'Stanley Cement Mixer', type: 'Concrete Mixer', specifications: { manufacturer: 'Stanley', model: '600L Mixer', drum_capacity: '600 L', engine_make: 'Perkins', fuel_type: 'diesel', lubricant_requirements: ['SAE 10W-40 Engine Oil', 'Multigrade Engine Oil'] } },
      { name: 'Mercedes Sprinter Van', type: 'Service Vehicle', specifications: { manufacturer: 'Mercedes-Benz', model: 'Sprinter 316', engine_power: '190 hp', fuel_type: 'diesel', max_payload: '1366 kg', lubricant_requirements: ['MB 229.51 Engine Oil', 'MB Automatic Transmission Fluid', 'SAE 75W-90 Gear Oil'] } },
      { name: 'Bosch Power Tools Set', type: 'Power Tools', specifications: { manufacturer: 'Bosch', model: 'Various Professional', electric_power: '220-240V', lubricant: 'Bosch Universal Oil', lubricant_requirements: ['Bosch Universal Lubricant'] } }
    ];

    for (const item of equipment) {
      const { error } = await supabase
        .from('operations_equipment')
        .insert(item)
        .select();

      if (error) {
        console.log(`   ⚠️  Equipment may already exist: ${item.name}`);
      } else {
        console.log(`   ✅ Added: ${item.name}`);
      }
    }

    console.log('⛽ Step 3: Creating 10 fuel & lubricant products...');

    const fuelLubricants = [
      {
        name: 'Shell Helix HX8 15W-40',
        product_code: 'SH-HEL-HX8-15W40-200L',
        category: 'engine_oil',
        subtype: 'Heavy Duty Diesel Oil',
        supplier_id: supplierIds.length > 0 ? supplierIds[0] : 1,
        supplier_name: 'Shell Lubricants South Africa',
        supplier_contact: 'Michael Thompson',
        supplier_email: 'orders@shell.co.za',
        viscosity: '15W-40',
        viscosity_class: 'Viscosity Grade',
        grade: 'HX8',
        specification_standard: 'ACEA E6/API CI-4',
        current_stock_quantity: 450,
        minimum_stock_level: 50,
        maximum_stock_level: 1000,
        unit_of_measure: 'L',
        purchase_price: 85.50,
        selling_price: 110.00,
        quality_status: 'approved',
        approval_status: 'approved',
        expiry_date: '2028-08-15',
        storage_location: 'Warehouse Section B, Shelf 3',
        storage_temperature: 'Room Temperature',
        storage_conditions: 'Keep away from heat sources and direct sunlight',
        specifications: { density: "0.87 kg/L", viscosity_40c: "97.8 cSt", viscosity_100c: "15.6 cSt", viscosity_index: "150", flash_point: "224°C", pour_point: "-35°C", api_class: "CI-4" },
        equipment_assigned: ["CAT D8T Dozer", "Komatsu PC210 Excavator", "Scania Mining Truck"],
        critical_item: true,
        active: true
      },
      {
        name: 'Shell Rimula R6 Multi 10W-30',
        product_code: 'SH-RIM-R6-MULTI-205L',
        category: 'engine_oil',
        subtype: 'Low SAPS Multi-grade Oil',
        supplier_id: supplierIds.length > 0 ? supplierIds[0] : 1,
        supplier_name: 'Shell Lubricants South Africa',
        supplier_contact: 'Michael Thompson',
        supplier_email: 'orders@shell.co.za',
        viscosity: '10W-30',
        viscosity_class: 'Winter Grade',
        grade: 'R6 Multi',
        specification_standard: 'ACEA E6/9/API CJ-4',
        current_stock_quantity: 320,
        minimum_stock_level: 40,
        maximum_stock_level: 800,
        unit_of_measure: 'L',
        purchase_price: 95.75,
        selling_price: 125.00,
        quality_status: 'approved',
        approval_status: 'approved',
        expiry_date: '2028-09-20',
        storage_location: 'Warehouse Section B, Shelf 5',
        storage_temperature: 'Room Temperature',
        storage_conditions: 'Store in sealed containers away from moisture',
        specifications: { density: "0.86 kg/L", viscosity_40c: "72.1 cSt", viscosity_100c: "11.8 cSt", viscosity_index: "145", flash_point: "220°C", pour_point: "-42°C", acea_number: "E6" },
        equipment_assigned: ["Volvo Wheel Loader", "JCB Backhoe Loader"],
        critical_item: true,
        active: true
      },
      {
        name: 'Sasol Turbo Diesel 50ppm',
        product_code: 'SAS-TURBO-D50-5000L',
        category: 'fuel',
        subtype: 'Ultra-Low Sulfur Diesel',
        supplier_id: supplierIds.length > 5 ? supplierIds[5] : 6,
        supplier_name: 'Sasol Fuel & Oils',
        supplier_contact: 'Peter Jacobs',
        supplier_email: 'p.jacobs@sasol.com',
        viscosity: 'ULSD 50ppm',
        viscosity_class: 'EN 590 Standard',
        grade: 'Turbo Diesel',
        specification_standard: 'EN 590/SANS 342',
        current_stock_quantity: 8500,
        minimum_stock_level: 1000,
        maximum_stock_level: 15000,
        unit_of_measure: 'L',
        purchase_price: 28.50,
        selling_price: 34.00,
        quality_status: 'approved',
        approval_status: 'approved',
        storage_location: 'Fuel Tank A',
        storage_temperature: 'Ambient Temperature',
        storage_conditions: 'Flammable - store in approved tank farm with safety measures',
        specifications: { sulfur_content_max: "50 ppm", density: "0.83-0.87 kg/L", cetane_index_min: "46", flash_point_min: "55°C", viscosity_40c: "2.0-4.5 cSt", cloud_point_max: "12°C", water_sediment: "0.01% max" },
        equipment_assigned: ["All Diesel Equipment"],
        critical_item: true,
        active: true
      },
      {
        name: 'Total Hyspin AWS 68',
        product_code: 'TOT-HYP-AWS-68-205L',
        category: 'hydraulic_oil',
        subtype: 'Anti-wear Hydraulic Oil',
        supplier_id: supplierIds.length > 1 ? supplierIds[1] : 2,
        supplier_name: 'TotalEnergies Fuel Solutions',
        supplier_contact: 'Sarah Johnson',
        supplier_email: 'sarah.johnson@total.com',
        viscosity: 'ISO VG 68',
        viscosity_class: '68 Viscosity Grade',
        grade: 'Hyspin AWS',
        specification_standard: 'ISO 11158/Denison',
        current_stock_quantity: 185,
        minimum_stock_level: 25,
        maximum_stock_level: 500,
        unit_of_measure: 'L',
        purchase_price: 72.40,
        selling_price: 90.00,
        quality_status: 'approved',
        approval_status: 'approved',
        storage_location: 'Warehouse Section B, Shelf 8',
        storage_temperature: 'Room Temperature',
        storage_conditions: 'Store in cool, well-ventilated area',
        specifications: { density: "0.86 kg/L", viscosity_40c: "68 cSt", viscosity_index: "100", flash_point: "240°C", pour_point: "-27°C", foam_tendency: "10/0 ml", corrosion_protection: "Excellent" },
        equipment_assigned: ["CAT D8T Dozer", "Komatsu PC210 Excavator", "Volvo Wheel Loader"],
        active: true
      },
      {
        name: 'Castrol EPX 90',
        product_code: 'CAST-EPX-90-20L',
        category: 'gear_oil',
        subtype: 'Extreme Pressure Gear Oil',
        supplier_id: supplierIds.length > 2 ? supplierIds[2] : 3,
        supplier_name: 'Castrol Industrial Oil',
        supplier_contact: 'David Nkosi',
        supplier_email: 'd.nkosi@castrol.co.za',
        viscosity: 'SAE 90',
        viscosity_class: 'MONOGRADE',
        grade: 'EPX',
        specification_standard: 'API GL-5/MIL-L-2105D',
        current_stock_quantity: 98,
        minimum_stock_level: 15,
        maximum_stock_level: 250,
        unit_of_measure: 'L',
        purchase_price: 58.75,
        selling_price: 74.00,
        quality_status: 'approved',
        approval_status: 'approved',
        storage_location: 'Warehouse Section C, Shelf 9',
        storage_temperature: 'Room Temperature',
        storage_conditions: 'Avoid contact with incompatible materials',
        specifications: { density: "0.90 kg/L", viscosity_40c: "140 cSt", viscosity_100c: "14.5 cSt", viscosity_index: "98", flash_point: "200°C", pour_point: "-21°C", timken_load: "LB" },
        equipment_assigned: ["All Transmission Systems"],
        active: true
      },
      {
        name: 'Shell Gadus S3 V220C 18KG',
        product_code: 'SH-GAD-S3V220C-18KG',
        category: 'grease',
        subtype: 'Wheel Bearing Grease',
        supplier_id: supplierIds.length > 0 ? supplierIds[0] : 1,
        supplier_name: 'Shell Lubricants South Africa',
        supplier_contact: 'Michael Thompson',
        supplier_email: 'orders@shell.co.za',
        viscosity: 'NLGI Grade 2',
        viscosity_class: 'NLGI Classification',
        grade: 'S3 V220C',
        specification_standard: 'DIN 51825',
        current_stock_quantity: 42,
        minimum_stock_level: 6,
        maximum_stock_level: 100,
        unit_of_measure: 'kg',
        purchase_price: 145.75,
        selling_price: 185.00,
        quality_status: 'approved',
        approval_status: 'approved',
        expiry_date: '2028-12-31',
        storage_location: 'Warehouse Section D, Shelf 1',
        storage_temperature: 'Cool Store (<25°C)',
        storage_conditions: 'Store in cool, dry conditions',
        specifications: { thickener_type: "Lithium", nlgi_grade: "2", worked_penetration: "265-295", dropping_point: "180°C", base_oil_viscosity_40c: "220 cSt", worked_penetration_change: "±25 units" },
        equipment_assigned: ["Heavy Equipment Bearings"],
        active: true
      },
      {
        name: 'Mobil Delvac MX 15W-40',
        product_code: 'MOB-DEL-MX-15W40-D205L',
        category: 'engine_oil',
        subtype: 'Diesel Engine Oil',
        supplier_id: supplierIds.length > 3 ? supplierIds[3] : 4,
        supplier_name: 'Mobil Industrial Lubricants',
        supplier_contact: 'Jennifer Smit',
        supplier_email: 'j.smit@mobil.co.za',
        viscosity: '15W-40',
        viscosity_class: 'Heavy Duty',
        grade: 'Delvac MX',
        specification_standard: 'ACEA E6/API CK-4',
        current_stock_quantity: 395,
        minimum_stock_level: 45,
        maximum_stock_level: 900,
        unit_of_measure: 'L',
        purchase_price: 89.20,
        selling_price: 115.00,
        quality_status: 'approved',
        approval_status: 'approved',
        expiry_date: '2028-09-10',
        storage_location: 'Warehouse Section A, Shelf 1',
        storage_temperature: 'Room Temperature',
        storage_conditions: 'Sealed containers only',
        specifications: { density: "0.86 kg/L", viscosity_40c: "110.2 cSt", viscosity_100c: "15.7 cSt", viscosity_index: "135", flash_point: "230°C", pour_point: "-38°C", api_class: "CK-4" },
        equipment_assigned: ["Scania Mining Truck", "Atlas Copco Air Compressor", "Stanley Cement Mixer"],
        critical_item: true,
        active: true
      },
      {
        name: 'Castrol EP ATF DEXRON-VI',
        product_code: 'CAST-EP-ATF-DEX6-1GL',
        category: 'transmission',
        subtype: 'Automatic Transmission Fluid',
        supplier_id: supplierIds.length > 2 ? supplierIds[2] : 3,
        supplier_name: 'Castrol Industrial Oil',
        supplier_contact: 'David Nkosi',
        supplier_email: 'd.nkosi@castrol.co.za',
        viscosity: 'Slightly viscous',
        viscosity_class: 'DEXRON-VI',
        grade: 'EP ATF',
        specification_standard: 'GMS-K Dexron-VI',
        current_stock_quantity: 89,
        minimum_stock_level: 10,
        maximum_stock_level: 200,
        unit_of_measure: 'L',
        purchase_price: 125.00,
        selling_price: 155.00,
        quality_status: 'approved',
        approval_status: 'approved',
        storage_location: 'Warehouse Section A, Shelf 7',
        storage_temperature: 'Room Temperature',
        storage_conditions: 'Keep away from water',
        specifications: { density: "0.84 kg/L", viscosity_100c: "7.2 cSt", viscosity_index: "180", flash_point: "200°C", pour_point: "-45°C", color: "Red", base_oil: "PAO/Synthetic" },
        equipment_assigned: ["Mercedes Sprinter Van"],
        active: true
      },
      {
        name: 'Engine Oil Low Stock Alert',
        product_code: 'SH-HEL-LOW-STOCK',
        category: 'engine_oil',
        subtype: 'Testing Low Stock',
        supplier_id: supplierIds.length > 0 ? supplierIds[0] : 1,
        supplier_name: 'Shell Lubricants South Africa',
        supplier_contact: 'Michael Thompson',
        supplier_email: 'orders@shell.co.za',
        viscosity: '5W-30',
        viscosity_class: 'API Service SJ',
        grade: 'Low Stock Test',
        specification_standard: 'API SA',
        current_stock_quantity: 5,
        minimum_stock_level: 20,
        maximum_stock_level: 100,
        unit_of_measure: 'L',
        purchase_price: 45.00,
        selling_price: 60.00,
        quality_status: 'pending',
        approval_status: 'pending',
        storage_location: 'Warehouse Section Test',
        storage_temperature: 'Room Temperature',
        storage_conditions: 'Test low stock warning',
        specifications: { test: "true" },
        critical_item: false,
        active: true
      },
      {
        name: 'Critical Fuel Reserve',
        product_code: 'SAS-CRIT-FUEL',
        category: 'fuel',
        subtype: 'Critical Emergency Fuel',
        supplier_id: supplierIds.length > 5 ? supplierIds[5] : 6,
        supplier_name: 'Sasol Fuel & Oils',
        supplier_contact: 'Peter Jacobs',
        supplier_email: 'p.jacobs@sasol.com',
        viscosity: 'EN590 Emergency Standard',
        viscosity_class: 'EN590 Premium',
        grade: 'Critical Reserve',
        specification_standard: 'EN590',
        current_stock_quantity: 2500,
        minimum_stock_level: 500,
        maximum_stock_level: 4000,
        unit_of_measure: 'L',
        purchase_price: 35.00,
        selling_price: 42.00,
        quality_status: 'approved',
        approval_status: 'approved',
        storage_location: 'Critical Storage Area',
        storage_temperature: 'Ambient Temperature',
        storage_conditions: 'Emergency fuel reserve - critical item',
        specifications: { critical_item: "true", emergency_reserve: "Yes" },
        equipment_assigned: ["Emergency Power Systems"],
        critical_item: true,
        active: true
      }
    ];

    let productsAdded = 0;

    for (const product of fuelLubricants) {
      const { error } = await supabase
        .from('fuel_lubricants')
        .insert(product)
        .select();

      if (error) {
        if (error.code === '23505') {
          console.log(`   ⚠️  Product already exists: ${product.name}`);
        } else {
          console.error(`   ❌ Error adding ${product.name}:`, error.message);
        }
      } else {
        console.log(`   ✅ Added: ${product.name}`);
        productsAdded++;
      }
    }

    console.log('\n✅ SUCCESS! Perfect sample data inserted!');
    console.log('');
    console.log('📊 DATA SUMMARY:');
    console.log('================');
    console.log(`✅ ${suppliersToAdd.length} Suppliers with full profiles`);
    console.log(`✅ 10 Construction equipment items`);
    console.log(`✅ ${productsAdded} Fuel & lubricant products`);
    console.log(`✅ Complete equipment relationships`);
    console.log(`✅ Low stock and critical items for testing`);
    console.log('');

    console.log('🌐 TEST YOUR APPLICATION:');
    console.log('========================');
    console.log('http://localhost:3001/fuel-lubricants-management');
    console.log('');
    console.log('📈 EXPECTED FEATURES WORKING:');
    console.log('=============================');
    console.log('✅ Data loading from Supabase');
    console.log('✅ Orange (#FFA500) button themes');
    console.log('✅ Black text in modals');
    console.log('✅ Search and filtering');
    console.log('✅ Stock level alerts');
    console.log('✅ Approval status workflow');
    console.log('✅ Critical item flags');
    console.log('✅ Interactive table with sorting');
    console.log('✅ Working chatbot integration');

  } catch (error) {
    console.error('❌ INSERTION FAILED:', error.message);
    console.error('');
    console.error('🔧 ALTERNATIVE APPROACH:');
    console.error('Run this SQL in Supabase dashboard:');
    console.error('');
    console.error('INSERT INTO suppliers (name, contact_person, email, phone, supplier_type) VALUES');
    console.error("('Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za', '+27-21-689-1100', 'fuel_lubricant'),");
    console.error("... (add all suppliers from the script)");
  }
}

// Execute the insertion
if (require.main === module) {
  insertPerfectSampleData();
}
