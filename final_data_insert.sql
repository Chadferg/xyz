-- FIX FOR FUEL & LUBRICANTS MANAGEMENT DATA INSERTION
-- This fixes the compliance status constraint and inserts working sample data

-- First, let's see what valid compliance statuses are allowed
-- SELECT DISTINCT compliance_status FROM suppliers;

-- Step 1: Insert suppliers with VALID compliance status
-- (Based on your database constraint)
INSERT INTO suppliers (
  name, contact_person, email, phone, supplier_type, address,
  approval_status, compliance_status, rating, goods_services, website
) VALUES
('Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za', '+27-21-689-1100', 'fuel_lubricant', 'Shell House, Century City, Cape Town',
 'approved', 'pending_review', 4.8, 'Engine oils, lubricants, fuels', 'https://shell.co.za'),

('TotalEnergies Fuel Solutions', 'Sarah Johnson', 'sarah.johnson@total.com', '+27-11-376-9000', 'fuel_lubricant', 'Cradle Way, Bridgeport Office Park, Johannesburg',
 'approved', 'pending_review', 4.6, 'Hydraulic oils, gear oils, industrial lubricants', 'https://totalenergies.com'),

('Castrol Industrial Oil', 'David Nkosi', 'd.nkosi@castrol.co.za', '+27-31-767-5100', 'fuel_lubricant', '170 Teakwood Road, Vulamehlo, Tongaat',
 'approved', 'pending_review', 4.7, 'High-performance lubricants, greases', 'https://castrol.com'),

('Sasol Fuel & Oils', 'Peter Jacobs', 'p.jacobs@sasol.com', '+27-11-322-2222', 'fuel_lubricant', '1 Sturdee Avenue, Rosebank, Johannesburg',
 'approved', 'pending_review', 4.4, 'Diesel fuels, petrol, lubricants', 'https://sasol.com'),

('Engen Petroleum Products', 'Karen Van der Merwe', 'k.vandermerwe@engen.com', '+27-31-767-7800', 'fuel_lubricant', '740 Quayside Road, Bayhead, Durban',
 'approved', 'pending_review', 4.3, 'Premium fuels, lubricants', 'https://engen.com')
ON CONFLICT (name) DO NOTHING;

-- Step 2: Get the supplier IDs for our data
-- We'll use a simplified approach and manually set supplier IDs

-- Step 3: Insert additional fuel/lubricant products that work with the suppliers we have
INSERT INTO fuel_lubricants (
  name, product_code, category, subtype, supplier_id, supplier_name, supplier_contact, supplier_email,
  viscosity, viscosity_class, grade, specification_standard,
  current_stock_quantity, minimum_stock_level, maximum_stock_level, unit_of_measure,
  purchase_price, selling_price, quality_status, approval_status, expiry_date,
  storage_location, storage_temperature, storage_conditions,
  specifications, equipment_assigned, critical_item, active
) VALUES
-- Diesel Fuel from Sasol (supplier_id = 4)
(
  'Sasol Turbo Diesel 50ppm',
  'SAS-TURBO-D50-5000L',
  'fuel',
  'Ultra-Low Sulfur Diesel',
  (SELECT id FROM suppliers WHERE name = 'Sasol Fuel & Oils' LIMIT 1), -- Dynamic lookup
  'Sasol Fuel & Oils',
  'Peter Jacobs',
  'p.jacobs@sasol.com',
  'ULSD 50ppm',
  'EN 590 Standard',
  'Turbo Diesel',
  'EN 590/SANS 342',
  8500,
  1000,
  15000,
  'L',
  28.50,
  34.00,
  'approved',
  'approved',
  null,
  'Fuel Tank A',
  'Ambient Temperature',
  'Flammable - store in approved tank farm with safety measures',
  '{"sulfur_content_max": "50 ppm", "density": "0.83-0.87 kg/L", "cetane_index_min": "46", "flash_point_min": "55°C", "viscosity_40c": "2.0-4.5 cSt", "cloud_point_max": "12°C", "water_sediment": "0.01% max"}'::jsonb,
  '["All Diesel Equipment"]'::jsonb,
  true,
  true
),

-- Hydraulic oil from TotalEnergies (supplier_id = 2)
(
  'Total Hyspin AWS 68',
  'TOT-HYP-AWS-68-205L',
  'hydraulic_oil',
  'Anti-wear Hydraulic Oil',
  (SELECT id FROM suppliers WHERE name = 'TotalEnergies Fuel Solutions' LIMIT 1),
  'TotalEnergies Fuel Solutions',
  'Sarah Johnson',
  'sarah.johnson@total.com',
  'ISO VG 68',
  '68 Viscosity Grade',
  'Hyspin AWS',
  'ISO 11158/Denison',
  185,
  25,
  500,
  'L',
  72.40,
  90.00,
  'approved',
  'approved',
  null,
  'Warehouse Section B, Shelf 8',
  'Room Temperature',
  'Store in cool, well-ventilated area',
  '{"density": "0.86 kg/L", "viscosity_40c": "68 cSt", "viscosity_index": "100", "flash_point": "240°C", "pour_point": "-27°C", "foam_tendency": "10/0 ml", "corrosion_protection": "Excellent"}'::jsonb,
  '["CAT D8T Dozer", "Komatsu PC210 Excavator", "Volvo Wheel Loader"]'::jsonb,
  false,
  true
),

-- Gear oil from Castrol (supplier_id = 3)
(
  'Castrol EPX 90',
  'CAST-EPX-90-20L',
  'gear_oil',
  'Extreme Pressure Gear Oil',
  (SELECT id FROM suppliers WHERE name = 'Castrol Industrial Oil' LIMIT 1),
  'Castrol Industrial Oil',
  'David Nkosi',
  'd.nkosi@castrol.co.za',
  'SAE 90',
  'MONOGRADE',
  'EPX',
  'API GL-5/MIL-L-2105D',
  98,
  15,
  250,
  'L',
  58.75,
  74.00,
  'approved',
  'approved',
  null,
  'Warehouse Section C, Shelf 9',
  'Room Temperature',
  'Avoid contact with incompatible materials',
  '{"density": "0.90 kg/L", "viscosity_40c": "140 cSt", "viscosity_100c": "14.5 cSt", "viscosity_index": "98", "flash_point": "200°C", "pour_point": "-21°C", "timken_load": "LB"}'::jsonb,
  '["All Transmission Systems"]'::jsonb,
  false,
  true
),

-- Additional fuel from Engen (supplier_id = 5)
(
  'Engen Velocity Diesel',
  'ENG-VEL-DIESEL-10000L',
  'fuel',
  'Premium Diesel Fuel',
  (SELECT id FROM suppliers WHERE name = 'Engen Petroleum Products' LIMIT 1),
  'Engen Petroleum Products',
  'Karen Van der Merwe',
  'k.vandermerwe@engen.com',
  'EN590 Standard',
  'EN 590/BS 2869',
  'Velocity',
  'EN 590/EN 228',
  6200,
  800,
  12000,
  'L',
  30.25,
  36.00,
  'approved',
  'approved',
  null,
  'Fuel Tank B',
  'Ambient Temperature',
  'Store in dedicated tank with temperature control',
  '{"sulfur_content_max": "50 ppm", "density": "0.835-0.860 kg/L", "cetane_number_min": "51", "flash_point_min": "58°C", "viscosity_40c": "2.5-3.5 cSt", "cold_filter_plug_point": "-5°C max"}'::jsonb,
  '["Scania Mining Truck", "Mercedes Sprinter Van"]'::jsonb,
  true,
  true
),
-- Low Stock Alert for testing
(
  'Low Stock Engine Oil Test',
  'TEST-LOW-STOCK',
  'engine_oil',
  'Testing Low Stock Warnings',
  (SELECT id FROM suppliers WHERE name = 'Shell Lubricants South Africa' LIMIT 1),
  'Shell Lubricants South Africa',
  'Michael Thompson',
  'orders@shell.co.za',
  '5W-30',
  'API Service SJ',
  'Test Grade',
  'API SA',
  5,
  20,
  100,
  'L',
  45.00,
  60.00,
  'pending_review',
  'pending',
  null,
  'Test Storage Area',
  'Room Temperature',
  'Test low stock warning functionality',
  '{"test": "true", "density": "0.85 kg/L"}'::jsonb,
  '[]'::jsonb,
  false,
  true
)
ON CONFLICT (product_code) DO NOTHING;

-- Step 4: Create a view to easily verify our data
CREATE OR REPLACE VIEW v_fuel_lubricants_status AS
SELECT
  fl.id,
  fl.name,
  fl.category,
  fl.current_stock_quantity || ' ' || fl.unit_of_measure as stock,
  CASE
    WHEN fl.current_stock_quantity <= fl.minimum_stock_level THEN '⚠️ LOW STOCK'
    WHEN fl.current_stock_quantity <= fl.maximum_stock_level * 0.8 THEN 'NORMAL'
    ELSE 'HIGH STOCK'
  END as stock_status,
  fl.approval_status,
  fl.quality_status,
  fl.critical_item,
  s.name as supplier_name,
  s.approval_status as supplier_approval,
  s.rating as supplier_rating
FROM fuel_lubricants fl
LEFT JOIN suppliers s ON fl.supplier_id = s.id
WHERE fl.active = true
ORDER BY fl.current_stock_quantity / fl.maximum_stock_level ASC, fl.category;

-- Step 5: Verification query
SELECT
  'Suppliers Count' as item,
  COUNT(*) as count
FROM suppliers
WHERE supplier_type = 'fuel_lubricant'

UNION ALL

SELECT
  'Equipment Count' as item,
  COUNT(*) as count
FROM operations_equipment

UNION ALL

SELECT
  'Fuel/Lubricants Count' as item,
  COUNT(*) as count
FROM fuel_lubricants
WHERE active = true

UNION ALL

SELECT
  'Low Stock Items' as item,
  COUNT(*) as count
FROM fuel_lubricants
WHERE active = true AND current_stock_quantity <= minimum_stock_level

UNION ALL

SELECT
  'Critical Items' as item,
  COUNT(*) as count
FROM fuel_lubricants
WHERE active = true AND critical_item = true;

-- Final message
-- This will create the data needed for your Fuel & Lubricants Management system to work properly!
