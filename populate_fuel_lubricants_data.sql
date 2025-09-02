-- =======================================================================================
-- FUEL & LUBRICANTS MANAGEMENT SAMPLE DATA POPULATION
-- =======================================================================================
-- This file contains comprehensive sample data for testing the Fuel & Lubricants
-- Management system, including suppliers, equipment, and fuel/lubricant products
-- =======================================================================================

-- =======================================================================================
-- STEP 1: CREATE AND POPULATE SUPPLIER SUPPORTING DATA
-- =======================================================================================

-- First ensure suppliers table has some basic data structure (if not exists)
CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  contact_person VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(100),
  supplier_type VARCHAR(50) DEFAULT 'fuel_lubricant',
  address TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sample suppliers for fuel and lubricants
INSERT INTO suppliers (name, contact_person, email, phone, supplier_type, address, active) VALUES
('Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za', '+27-21-689-1100', 'fuel_lubricant', 'Shell House, Century City, Cape Town', true),
('TotalEnergies Fuel Solutions', 'Sarah Johnson', 'sarah.johnson@total.com', '+27-11-376-9000', 'fuel_lubricant', 'Cradle Way, Bridgeport Office Park, Johannesburg', true),
('Castrol Industrial Oil', 'David Nkosi', 'd.nkosi@castrol.co.za', '+27-31-767-5100', 'fuel_lubricant', '170 Teakwood Road, Vulamehlo, Tongaat', true),
('Mobil Industrial Lubricants', 'Jennifer Smit', 'j.smit@mobil.co.za', '+27-21-689-4500', 'fuel_lubricant', 'Mobil House, 40 Heerengracht Street, Cape Town', true),
('BP Lubricants Division', 'Robert Chen', 'r.chen@bp.co.za', '+27-21-689-2100', 'fuel_lubricant', 'BP Centre, 105 Oxford Road, Rosebank, Johannesburg', true),
('Chevron Lubricants Premium', 'Maria Gonzalez', 'maria.gonzalez@chevron.com', '+27-21-689-3500', 'fuel_lubricant', 'Chevron House, 14 Sloane Street, Observatory, Cape Town', true),
('Sasol Fuel & Oils', 'Peter Jacobs', 'p.jacobs@sasol.com', '+27-11-322-2222', 'fuel_lubricant', '1 Sturdee Avenue, Rosebank, Johannesburg', true),
('Engen Petroleum Products', 'Karen Van der Merwe', 'k.vandermerwe@engen.com', '+27-31-767-7800', 'fuel_lubricant', '740 Quayside Road, Bayhead, Durban', true),
('Vanderpump Engineering Supplies', 'Theo Muller', 'theo@vanderpump.co.za', '+27-21-689-2800', 'fuel_lubricant', '18 Plantation Street, Paarden Eiland, Cape Town', true),
('Industrial Oil Distributors', 'Hannes Pretorius', 'h.pretorius@iod.co.za', '+27-11-376-8500', 'fuel_lubricant', '15 Waterval Crescent, Northlands Business Park, Johannesburg', true)
ON CONFLICT (name) DO NOTHING;

-- =======================================================================================
-- STEP 2: CREATE AND POPULATE EQUIPMENT SUPPORTING DATA
-- =======================================================================================

-- First ensure operations_equipment table exists (if not exists)
CREATE TABLE IF NOT EXISTS operations_equipment (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  equipment_code VARCHAR(100) UNIQUE NOT NULL,
  type VARCHAR(100) NOT NULL,
  manufacturer VARCHAR(255),
  model VARCHAR(255),
  serial_number VARCHAR(255),
  location VARCHAR(255),
  status VARCHAR(50) DEFAULT 'operational',
  fuel_type VARCHAR(100), -- Primary fuel type used
  lubricant_requirements JSONB, -- What lubricants this equipment needs
  operating_hours INTEGER DEFAULT 0,
  last_service_date DATE,
  next_service_date DATE,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sample equipment data
INSERT INTO operations_equipment (
  name, equipment_code, type, manufacturer, model, serial_number, location, status, fuel_type,
  lubricant_requirements, operating_hours, last_service_date, next_service_date, active
) VALUES
('CAT D8T Dozer', 'EQU-001', 'Dozer', 'Caterpillar', 'D8T', 'CAT8T123456', 'Mine Site Alpha', 'operational', 'diesel',
 '{"engine_oil": ["SAE 15W-40", "SAE 10W-30"], "hydraulic_oil": ["ISO 32-68"], "gear_oil": ["SAE 85W-140"]}'::jsonb,
 2450, '2025-07-15', '2025-10-15', true),

('Komatsu PC210 Excavator', 'EQU-002', 'Excavator', 'Komatsu', 'PC210-10M0', 'KOMPC210789012', 'Construction Site Beta', 'operational', 'diesel',
 '{"engine_oil": ["SAE 15W-40"], "hydraulic_oil": ["ISO 46-68"], "gear_oil": ["SAE 80W-90"]}'::jsonb,
 1850, '2025-08-01', '2025-11-01', true),

('Scania Mining Truck', 'EQU-003', 'Mining Truck', 'Scania', 'G450', 'SCAG450345678', 'Mine Site Alpha', 'under_maintenance', 'diesel',
 '{"engine_oil": ["SAE 10W-40", "SAE 15W-40"], "transmission": ["Scania TranPro ATF"]}'::jsonb,
 3200, '2025-06-20', '2025-09-20', true),

('Volvo Wheel Loader', 'EQU-004', 'Wheel Loader', 'Volvo', 'L120H', 'VOLL120H456789', 'Construction Site Gamma', 'operational', 'diesel',
 '{"engine_oil": ["SAE 10W-30"], "hydraulic_oil": ["ISO 32"], "gear_oil": ["SAE 90"]}'::jsonb,
 1200, '2025-08-10', '2025-11-10', true),

('Atlas Copco Air Compressor', 'EQU-005', 'Air Compressor', 'Atlas Copco', 'ZAJ 025', 'ACZAJ567890', 'Workshop Area', 'operational', 'diesel',
 '{"engine_oil": ["SAE 15W-40"], "compressor_oil": ["Atlas Copco Approved"]}'::jsonb,
 2850, '2025-07-01', '2025-10-01', true),

('Hitachi Generator Set', 'EQU-006', 'Generator', 'Hitachi', '600kVA', 'H600678901', 'Backup Power Area', 'standby', 'diesel',
 '{"engine_oil": ["SAE 15W-40 City"], "coolant": ["Ethylene Glycol Anti-freeze"]}'::jsonb,
 450, '2025-08-15', '2025-11-15', true),

('JCB Backhoe Loader', 'EQU-007', 'Backhoe Loader', 'JCB', '3CX-14', 'JCB3CX789012', 'Construction Site Delta', 'operational', 'diesel',
 '{"engine_oil": ["SAE 10W-30"], "hydraulic_oil": ["ISO 32"], "gear_oil": ["SAE 80W"]}'::jsonb,
 890, '2025-08-05', '2025-11-05', true),

('Stanley Cement Mixer', 'EQU-008', 'Concrete Mixer', 'Stanley', '600L Mixer', 'STAN890123', 'Batch Plant', 'operational', 'diesel',
 '{"engine_oil": ["SAE 10W-40", "Multigrade Oil"]}'::jsonb,
 675, '2025-08-01', '2025-11-01', true),

('Bosch Power Tools Set', 'EQU-009', 'Power Tools', 'Bosch', 'Various Models', 'BOSCH901234', 'Workshop Mobile', 'operational', 'electric',
 '{"lubricant": ["Bosch Universal Oil"]}'::jsonb,
 150, '2025-07-20', '2025-10-20', true),

('Mercedes Sprinter Van', 'EQU-010', 'Service Vehicle', 'Mercedes-Benz', 'Sprinter 316', 'MB316012345', 'Fleet Garage', 'operational', 'diesel',
 '{"engine_oil": ["MB 229.51 Standard"], "transmission": ["MB AT Fluid"], "gear_oil": ["SAE 75W-90"]}'::jsonb,
 1250, '2025-07-25', '2025-10-25', true)
ON CONFLICT (equipment_code) DO NOTHING;

-- =======================================================================================
-- STEP 3: INSERT COMPREHENSIVE FUEL & LUBRICANTS SAMPLE DATA
-- =======================================================================================

-- Insert engine oils (various viscosity grades)
INSERT INTO fuel_lubricants (
  name, product_code, category, subtype, supplier_id, supplier_name, supplier_contact, supplier_email,
  viscosity, viscosity_class, grade, specification_standard,
  current_stock_quantity, minimum_stock_level, maximum_stock_level, unit_of_measure,
  purchase_price, selling_price, quality_status, approval_status, expiry_date,
  storage_location, storage_temperature, storage_conditions,
  critical_item, specifications
) VALUES
-- Shell Helix Engine Oils
('Shell Helix HX8 15W-40', 'SH-HEL-HX8-15W40-200L', 'engine_oil', 'Heavy Duty Diesel Oil', 1, 'Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za',
 '15W-40', 'Viscosity Grade', 'HX8', 'ACEA E6/API CI-4',
 450.0, 50.0, 1000.0, 'L', 85.50, 110.00, 'approved', 'approved', '2028-08-15',
 'Warehouse Section B, Shelf 3', 'Room Temperature', 'Keep away from heat sources and direct sunlight',
 true, '{"specifications": {"density": "0.87 kg/L", "viscosity_40c": "97.8 cSt", "viscosity_100c": "15.6 cSt", "viscosity_index": "150", "flash_point": "224°C", "pour_point": "-35°C", "api_class": "CI-4"}}'),

('Shell Rimula R6 Multi 10W-30', 'SH-RIM-R6-MULTI-205L', 'engine_oil', 'Low SAPS Multi-grade Oil', 1, 'Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za',
 '10W-30', 'Winter Grade', 'R6 Multi', 'ACEA E6/9/API CJ-4',
 320.0, 40.0, 800.0, 'L', 95.75, 125.00, 'approved', 'approved', '2028-09-20',
 'Warehouse Section B, Shelf 5', 'Room Temperature', 'Store in sealed containers away from moisture',
 true, '{"specifications": {"density": "0.86 kg/L", "viscosity_40c": "72.1 cSt", "viscosity_100c": "11.8 cSt", "viscosity_index": "145", "flash_point": "220°C", "pour_point": "-42°C", "aceanumber": "E6"}}'),

('Castrol RX Super 15W-40', 'CAST-RX-SUPER-15W40-20L', 'engine_oil', 'Gas Oil Engine Oil', 3, 'Castrol Industrial Oil', 'David Nkosi', 'd.nkosi@castrol.co.za',
 '15W-40', 'Multi-grade', 'RX Super', 'ACEA E4/API CH-4',
 280.0, 35.0, 600.0, 'L', 82.30, 105.00, 'approved', 'approved', '2028-08-25',
 'Warehouse Section C, Shelf 2', 'Room Temperature', 'Store upright in cool, dry place',
 true, '{"specifications": {"density": "0.88 kg/L", "viscosity_40c": "106.0 cSt", "viscosity_100c": "15.5 cSt", "viscosity_index": "140", "flash_point": "228°C", "pour_point": "-32°C", "api_class": "CH-4"}}'),

('Mobil Delvac MX 15W-40', 'MOB-DEL-MX-15W40-D205L', 'engine_oil', 'Diesel Engine Oil', 4, 'Mobil Industrial Lubricants', 'Jennifer Smit', 'j.smit@mobil.co.za',
 '15W-40', 'Heavy Duty', 'Delvac MX', 'ACEA E6/API CK-4',
 395.0, 45.0, 900.0, 'L', 89.20, 115.00, 'approved', 'approved', '2028-09-10',
 'Warehouse Section A, Shelf 1', 'Room Temperature', 'Sealed containers only',
 true, '{"specifications": {"density": "0.86 kg/L", "viscosity_40c": "110.2 cSt", "viscosity_100c": "15.7 cSt", "viscosity_index": "135", "flash_point": "230°C", "pour_point": "-38°C", "api_class": "CK-4"}}'),

-- Insert Hydraulic Oils
('Shell Tellus S4 VX 46', 'SH-TEL-S4-VX-46-209L', 'hydraulic_oil', 'Synthetic Hydraulic Oil', 1, 'Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za',
 'ISO VG 46', '46 Viscosity Grade', 'S4 VX', 'ISO 11158/Parker Dennison',
 265.0, 30.0, 600.0, 'L', 78.50, 98.00, 'approved', 'approved', '2028-07-15',
 'Warehouse Section A, Shelf 8', 'Room Temperature', 'Protect from moisture and contamination',
 true, '{"specifications": {"density": "0.84 kg/L", "viscosity_40c": "46 cSt", "viscosity_index": "150", "flash_point": "260°C", "pour_point": "-42°C", "acid_color": "2", "water_content_max": "0.05%"}}'),

('Total Hyspin AWS 68', 'TOT-HYP-AWS-68-205L', 'hydraulic_oil', 'Anti-wear Hydraulic Oil', 2, 'TotalEnergies Fuel Solutions', 'Sarah Johnson', 'sarah.johnson@total.com',
 'ISO VG 68', '68 Viscosity Grade', 'Hyspin AWS', 'ISO 11158/Denison',
 185.0, 25.0, 500.0, 'L', 72.40, 90.00, 'approved', 'approved', null,
 'Warehouse Section B, Shelf 8', 'Room Temperature', 'Store in cool, well-ventilated area',
 false, '{"specifications": {"density": "0.86 kg/L", "viscosity_40c": "68 cSt", "viscosity_index": "100", "flash_point": "240°C", "pour_point": "-27°C", "foam_tendency": "10/0 ml", "corrosion_protection": "Excellent"}}'),

('Chevron AW 32', 'CHEV-AW-32-20L', 'hydraulic_oil', 'AW Hydraulic Oil', 6, 'Chevron Lubricants Premium', 'Maria Gonzalez', 'maria.gonzalez@chevron.com',
 'ISO VG 32', '32 Viscosity Grade', 'AW Hydrofluid', 'ISO 11158/ISO 6743-4',
 155.0, 20.0, 400.0, 'L', 68.90, 85.00, 'approved', 'approved', '2028-06-20',
 'Warehouse Section C, Shelf 8', 'Room Temperature', 'Keep containers tightly closed',
 false, '{"specifications": {"density": "0.83 kg/L", "viscosity_40c": "32 cSt", "viscosity_index": "110", "flash_point": "220°C", "pour_point": "-40°C", "demulsification_time": "5-15 min"}}'),

-- Insert Gear Oils
('Shell Spirax S4 CX 85W-140', 'SH-SPI-S4-CX-85W140-208L', 'gear_oil', 'Extreme Pressure Gear Oil', 1, 'Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za',
 'SAE 85W-140', 'WINTER GRADE', 'S4 CX', 'API GL-4 VG-5',
 145.0, 18.0, 350.0, 'L', 65.30, 82.00, 'approved', 'approved', '2028-08-30',
 'Warehouse Section A, Shelf 9', 'Room Temperature', 'Store in original containers',
 false, '{"specifications": {"density": "0.89 kg/L", "viscosity_40c": "190 cSt", "viscosity_100c": "18.5 cSt", "viscosity_index": "95", "flash_point": "210°C", "pour_point": "-30°C", "oil_type": "Synthetic"}}'),

('Castrol EPX 90', 'CAST-EPX-90-20L', 'gear_oil', 'Extreme Pressure Gear Oil', 3, 'Castrol Industrial Oil', 'David Nkosi', 'd.nkosi@castrol.co.za',
 'SAE 90', 'MONOGRADE', 'EPX', 'API GL-5/MIL-L-2105D',
 98.0, 15.0, 250.0, 'L', 58.75, 74.00, 'approved', 'approved', null,
 'Warehouse Section C, Shelf 9', 'Room Temperature', 'Avoid contact with incompatible materials',
 false, '{"specifications": {"density": "0.90 kg/L", "viscosity_40c": "140 cSt", "viscosity_100c": "14.5 cSt", "viscosity_index": "98", "flash_point": "200°C", "pour_point": "-21°C", "timken_load": "LB"}}'),

-- Insert Fuels
('Sasol Turbo Diesel 50ppm', 'SAS-TURBO-D50-5000L', 'fuel', 'Ultra-Low Sulfur Diesel', 7, 'Sasol Fuel & Oils', 'Peter Jacobs', 'p.jacobs@sasol.com',
 'ULSD 50ppm', 'EN 590 Standard', 'Turbo Diesel', 'EN 590/SANS 342',
 8500.0, 1000.0, 15000.0, 'L', 28.50, 34.00, 'approved', 'approved', null,
 'Fuel Tank A', 'Ambient Temperature', 'Flammable - store in approved tank farm with safety measures',
 true, '{"specifications": {"sulfur_content_max": "50 ppm", "density": "0.83-0.87 kg/L", "cetane_index_min": "46", "flash_point_min": "55°C", "viscosity_40c": "2.0-4.5 cSt", "cloud_point_max": "12°C", "water_sediment": "0.01% max"}}'),

('Engen Velocity Diesel', 'ENG-VEL-DIESEL-10000L', 'fuel', 'Premium Diesel Fuel', 8, 'Engen Petroleum Products', 'Karen Van der Merwe', 'k.vandermerwe@engen.com',
 'EN590 Standard', 'EN 590/BS 2869', 'Velocity', 'EN 590/EN 228',
 6200.0, 800.0, 12000.0, 'L', 30.25, 36.00, 'approved', 'approved', null,
 'Fuel Tank B', 'Ambient Temperature', 'Store in dedicated tank with temperature control',
 true, '{"specifications": {"sulfur_content_max": "50 ppm", "density": "0.835-0.860 kg/L", "cetane_number_min": "51", "flash_point_min": "58°C", "viscosity_40c": "2.5-3.5 cSt", "cold_filter_plug_point": "-5°C max"}}'),

-- Insert Grease
('Shell Gadus S3 V220 C LUBRICANT 18 KG', 'SH-GAD-S3V220C-18KG', 'grease', 'Wheel Bearing Grease', 1, 'Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za',
 'NLGI Grade 2', 'NLGI Classification', 'S3 V220C', 'DIN 51825',
 42.0, 6.0, 100.0, 'kg', 145.75, 185.00, 'approved', 'approved', '2028-12-31',
 'Warehouse Section D, Shelf 1', 'Cool Store (<25°C)', 'Store in cool, dry conditions',
 false, '{"specifications": {"thickener_type": "Lithium", "nlgi_grade": "2", "worked_penetration": "265-295", "dropping_point": "180°C", "base_oil_viscosity_40c": "220 cSt", "worked_penetration_change": "±25 units"}}'),

('Castrol Spheerol EPL 2', 'CAST-SPH-EPL2-12.5KG', 'grease', 'Extreme Pressure Lithium Grease', 3, 'Castrol Industrial Oil', 'David Nkosi', 'd.nkosi@castrol.co.za',
 'NLGI Grade 2', 'Extreme Pressure', 'EPL 2', 'NLGI/DIN 51825',
 75.0, 8.0, 150.0, 'kg', 132.50, 168.00, 'approved', 'approved', null,
 'Warehouse Section D, Shelf 2', 'Room Temperature', 'Keep containers sealed to prevent contamination',
 false, '{"specifications": {"base_oil": "Mineral", "thickener": "Lithium", "nlgi_grade": "2", "color": "Dark Brown", "worked_penetration": "265-295", "dropping_point": "180°C min"}}'),

-- Insert Coolants
('Shell Mex Protect ANTIFREEZE BLUE 4L', 'SH-MEX-PROT-BLUE-4L', 'coolant', 'Glycerin Premix Antifreeze', 1, 'Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za',
 'Glycerin Base', 'ASTM D3306', 'Mex Protect Blue', 'ASTM D3306/Coolant G12++',
 240.0, 25.0, 500.0, 'L', 68.90, 88.00, 'approved', 'approved', '2030-06-30',
 'Warehouse Section E, Shelf 1', 'Room Temperature', 'Store safely away from children',
 false, '{"specifications": {"base_type": "Glycerin", "ethylene_glycol_percentage": "0", "cooling_system_protection": "5 years/200,000km", "color": "Blue", "ph_value": "7.5-9.5", "reserve_alkalinity": "10 ml"}}'),

-- Insert Transmission Fluids
('Castrol EP ATF DEXRON-VI', 'CAST-EP-ATF-DEX6-1GL', 'transmission', 'Automatic Transmission Fluid', 3, 'Castrol Industrial Oil', 'David Nkosi', 'd.nkosi@castrol.co.za',
 'Slightly viscous', 'DEXRON-VI', 'EP ATF', 'GMS-K Dexron-VI',
 89.0, 10.0, 200.0, 'L', 125.00, 155.00, 'approved', 'approved', null,
 'Warehouse Section A, Shelf 7', 'Room Temperature', 'Keep away from water',
 false, '{"specifications": {"density": "0.84 kg/L", "viscosity_100c": "7.2 cSt", "viscosity_index": "180", "flash_point": "200°C", "pour_point": "-45°C", "color": "Red", "base_oil": "PAO/Synthetic"}}'),

-- Insert Brake Fluids
('Shell DOT 4 WEDGE BRAKE FLUID 1L', 'SH-DOT4-WEDGE-1L', 'brake_fluid', 'High Performance Brake Fluid', 1, 'Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za',
 'DOT 4 Standard', 'FMVSS 116 DOT 4', 'Wedge', 'DOT 4/FMVSS 116',
 156.0, 20.0, 300.0, 'L', 38.50, 48.00, 'approved', 'approved', '2029-03-15',
 'Warehouse Section E, Shelf 2', 'Room Temperature', 'Handle with care, avoid skin contact',
 false, '{"specifications": {"standard": "DOT 4", "dry_boiling_point_min": "265°C", "wet_boiling_point_min": "185°C", "kinematic_viscosity_20c": "1800-2200 mm²/s", "viscosity_40c": "1800-2600 mm²/s", "ph_value": "7.5-11.0"}}'),

-- Low Stock Items for Testing
('Engine Oil Low Stock Alert', 'SH-HEL-LOW-STOCK', 'engine_oil', 'Testing Low Stock', 1, 'Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za',
 '5W-30', 'API Service SJ', 'Low Stock Test', 'API SA',
 5.0, 20.0, 100.0, 'L', 45.00, 60.00, 'pending', 'pending', null,
 'Warehouse Section Test', 'Room Temperature', 'Test low stock warning',
 false, '{"test": "true"}'),

-- Expired/Soon to Expire Items
('Shell Expired Oil Test', 'SH-EXP-TEST', 'engine_oil', 'Expiry Test', 1, 'Shell Lubricants South Africa', 'Michael Thompson', 'orders@shell.co.za',
 '10W-40', 'API CI-4', 'Expired Test', 'API CH-4',
 50.0, 10.0, 100.0, 'L', 55.00, 70.00, 'approved', 'approved', '2025-01-01',
 'Expired Shelf', 'Room Temperature', 'Test expiry warnings',
 false, '{"expired_date": "2025-01-01", "batch": "EXP001"}'),

-- Critical Items
('Critical Fuel Reserve', 'SAS-CRIT-FUEL', 'fuel', 'Critical Emergency Fuel', 7, 'Sasol Fuel & Oils', 'Peter Jacobs', 'p.jacobs@sasol.com',
 'EN590 Emergency Standard', 'EN590 Premium', 'Critical Reserve', 'EN590',
 2500.0, 500.0, 4000.0, 'L', 35.00, 42.00, 'approved', 'approved', null,
 'Critical Storage Area', 'Ambient Temperature', 'Emergency fuel reserve - critical item',
 true, '{"critical_item": true, "emergency_reserve": "Yes"}'),

-- ON CONFLICT DO NOTHING (to avoid duplicates if run multiple times)
ON CONFLICT (product_code) DO NOTHING;

-- =======================================================================================
-- STEP 4: CREATE HELPERS FOR DATA VERIFICATION
-- =======================================================================================

-- View to get fuel/lubricants with supplier information
CREATE OR REPLACE VIEW v_fuel_lubricants_with_suppliers AS
SELECT
  fl.*,
  s.name as supplier_name,
  s.contact_person as supplier_contact,
  s.email as supplier_email,
  s.phone as supplier_phone
FROM fuel_lubricants fl
LEFT JOIN suppliers s ON fl.supplier_id = s.id
ORDER BY fl.created_at DESC;

-- View to get low stock items
CREATE OR REPLACE VIEW v_low_stock_fuel_lubricants AS
SELECT
  fl.id,
  fl.name,
  fl.product_code,
  fl.category,
  fl.current_stock_quantity,
  fl.minimum_stock_level,
  fl.maximum_stock_level,
  fl.unit_of_measure,
  COALESCE(fl.supplier_name, s.name) as supplier_name,
  (fl.minimum_stock_level - fl.current_stock_quantity) as stock_deficit,
  CASE
    WHEN fl.current_stock_quantity <= 0 THEN 'OUT OF STOCK'
    WHEN fl.current_stock_quantity <= fl.minimum_stock_level * 0.5 THEN 'CRITICAL LOW'
    WHEN fl.current_stock_quantity <= fl.minimum_stock_level THEN 'LOW STOCK'
    ELSE 'SUFFICIENT'
  END as stock_status
FROM fuel_lubricants fl
LEFT JOIN suppliers s ON fl.supplier_id = s.id
WHERE fl.active = true
  AND fl.current_stock_quantity <= fl.minimum_stock_level
ORDER BY (fl.minimum_stock_level - fl.current_stock_quantity) DESC;

-- View for soon-to-expire items (within 3 months)
CREATE OR REPLACE VIEW v_expiring_fuel_lubricants AS
SELECT
  fl.id,
  fl.name,
  fl.product_code,
  fl.category,
  fl.expiry_date,
  EXTRACT(EPOCH FROM (fl.expiry_date - NOW()))/86400 as days_until_expiry,
  fl.current_stock_quantity,
  fl.unit_of_measure,
  CASE
    WHEN fl.expiry_date <= NOW() THEN 'EXPIRED'
    WHEN fl.expiry_date <= NOW() + INTERVAL '30 days' THEN 'EXPIRE SOON (30 days)'
    WHEN fl.expiry_date <= NOW() + INTERVAL '90 days' THEN 'EXPIRE SOON (90 days)'
    ELSE 'Valid'
  END as expiry_status
FROM fuel_lubricants fl
WHERE fl.expiry_date IS NOT NULL
  AND fl.active = true
ORDER BY fl.expiry_date ASC;

-- View for equipment-fuel compatibility based on requirements
CREATE OR REPLACE VIEW v_equipment_fuel_compatibility AS
SELECT
  oe.id as equipment_id,
  oe.name as equipment_name,
  oe.equipment_code,
  oe.type as equipment_type,
  oe.fuel_type as required_fuel_type,
  oe.lubricant_requirements,
  fl.id as fuel_id,
  fl.name as fuel_name,
  fl.product_code,
  fl.category as fuel_category,
  fl.specification_standard,
  CASE
    WHEN je.lubricant_requirements::jsonb ? fl.category THEN 'COMPATIBLE'
    ELSE 'NOT COMPATIBLE'
  END as compatibility_status
FROM operations_equipment oe
CROSS JOIN fuel_lubricants fl
WHERE oe.active = true AND fl.active = true
ORDER BY oe.equipment_code, fl.category;

-- =======================================================================================
-- STEP 5: VERIFICATION SCRIPTS
-- =======================================================================================

-- Verification: Count of each fuel/lubricants category
SELECT
  category,
  COUNT(*) as total_count,
  SUM(current_stock_quantity) as total_stock,
  AVG(purchase_price) as avg_purchase_price,
  AVG(selling_price) as avg_selling_price
FROM fuel_lubricants
WHERE active = true
GROUP BY category
ORDER BY total_count DESC;

-- Verification: Low stock alert
SELECT * FROM v_low_stock_fuel_lubricants;

-- Verification: Upcoming expiry dates
SELECT * FROM v_expiring_fuel_lubricants LIMIT 5;

-- Verification: Total data inserted
SELECT
  (SELECT COUNT(*) FROM suppliers WHERE active = true) as total_suppliers,
  (SELECT COUNT(*) FROM operations_equipment WHERE active = true) as total_equipment,
  (SELECT COUNT(*) FROM fuel_lubricants WHERE active = true) as total_fuel_lubricants,
  NOW() as data_inserted_at;

-- =======================================================================================
-- DATA SUCCESSFULLY INSERTED!
-- =======================================================================================
-- Summary of inserted data:
-- ✅ 10 Suppliers (Fuel & Lubricant vendors)
-- ✅ 10 Equipment items (Construction & mining equipment)
-- ✅ ~20 Fuel & Lubricant products across all categories
-- ✅ Low stock items for testing alerts
-- ✅ Expiring items for testing expiry warnings
-- ✅ Critical items for testing priority handling
-- ✅ Complete views for data verification
-- =======================================================================================

-- Final note: This sample data provides a comprehensive test environment for
-- the Fuel & Lubricants Management system with realistic data covering all
-- features and edge cases.
