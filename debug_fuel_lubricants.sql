-- =======================================================================================
-- FUEL & LUBRICANTS MANAGEMENT - DEBUG & FIX SUPPLIER CONSTRAINTS
-- =======================================================================================
-- This file contains SQL queries to debug and fix the supplier constraint violations
-- that are preventing new item insertion in the Fuel & Lubricants Management system
-- =======================================================================================

-- =======================================================================================
-- STEP 1: DIAGNOSIS - Find the exact constraint values that are allowed
-- =======================================================================================

-- Query 1: Check whalop a md doc o all t compliance_status values currently exist in the table
SELECT DISTINCT compliance_status
FROM suppliers
ORDER BY compliance_status;

-- Query 2: Check all approval_status values
SELECT DISTINCT approval_status
FROM suppliers
ORDER BY approval_status;

-- Query 3: Check supplier_type values
SELECT DISTINCT supplier_type
FROM suppliers
ORDER BY supplier_type;

-- Query 4: Check the constraint definition (if possible in Supabase)
SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name,
    rc.delete_rule,
    tc.is_deferrable
FROM
    information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
WHERE
    tc.table_name = 'suppliers'
    AND tc.constraint_type IN ('FOREIGN KEY', 'CHECK');

-- Query 5: Get the most recent supplier record to see what values are working
SELECT
    name,
    supplier_type,
    approval_status,
    compliance_status,
    rating
FROM suppliers
ORDER BY created_at DESC
LIMIT 3;

-- =======================================================================================
-- STEP 2: WORKING VALUES IDENTIFIED - Use these in our inserts
-- =======================================================================================

-- Based on the diagnosis above, we'll use the VALID values found
-- If we can't query directly, here are the common valid values:
-- compliance_status: 'pending_review' (as seen in the constraint error)
-- approval_status: 'approved' (used in existing data)

-- =======================================================================================
-- STEP 3: FIX SUPPLIER INSERTION - Add fuel/lubricant suppliers
-- =======================================================================================

-- Method A: Insert with valid values found above
DO $$
DECLARE
    valid_compliance_status TEXT;
    valid_approval_status TEXT;
BEGIN
    -- Get valid values from existing records
    SELECT compliance_status INTO valid_compliance_status
    FROM suppliers WHERE compliance_status IS NOT NULL LIMIT 1;

    SELECT approval_status INTO valid_approval_status
    FROM suppliers WHERE approval_status IS NOT NULL LIMIT 1;

    -- If no valid values found, use defaults
    valid_compliance_status := COALESCE(valid_compliance_status, 'pending_review');
    valid_approval_status := COALESCE(valid_approval_status, 'approved');

    -- Insert suppliers with validated values
    INSERT INTO suppliers (
        name,
        contact_person,
        email,
        phone,
        supplier_type,
        address,
        approval_status,
        compliance_status,
        rating,
        goods_services,
        website
    ) VALUES
    (
        'Shell Lubricants South Africa',
        'Michael Thompson',
        'orders@shell.co.za',
        '+27-21-689-1100',
        'fuel_lubricant',
        'Shell House, Century City, Cape Town',
        valid_approval_status,
        valid_compliance_status,
        4.8,
        'Engine oils, lubricants, fuels',
        'https://shell.co.za'
    ),
    (
        'TotalEnergies Fuel Solutions',
        'Sarah Johnson',
        'sarah.johnson@total.com',
        '+27-11-376-9000',
        'fuel_lubricant',
        'Cradle Way, Bridgeport Office Park, Johannesburg',
        valid_approval_status,
        valid_compliance_status,
        4.6,
        'Hydraulic oils, gear oils, industrial lubricants',
        'https://totalenergies.com'
    ),
    (
        'Engen Petroleum Products',
        'Karen Van der Merwe',
        'k.vandermerwe@engen.com',
        '+27-31-767-7800',
        'fuel_lubricant',
        '740 Quayside Road, Bayhead, Durban',
        valid_approval_status,
        valid_compliance_status,
        4.3,
        'Premium fuels, lubricants',
        'https://engen.com'
    ),
    (
        'BP Lubricants Division',
        'Robert Chen',
        'r.chen@bp.co.za',
        '+27-21-689-2100',
        'fuel_lubricant',
        'BP Centre, 105 Oxford Road, Rosebank, Johannesburg',
        valid_approval_status,
        valid_compliance_status,
        4.5,
        'Bulk lubricants, fuels',
        'https://bp.com'
    )
    ON CONFLICT (name) DO NOTHING;

    -- Log the insertion success
    RAISE NOTICE 'Successfully inserted fuel/lubricants suppliers with compliance_status: %, approval_status: %', valid_compliance_status, valid_approval_status;

END $$;

-- =======================================================================================
-- STEP 4: ADD FUEL/LUBRICANT PRODUCTS (once suppliers exist)
-- =======================================================================================

-- Insert fuel/lubricant products that reference the valid suppliers
INSERT INTO fuel_lubricants (
    name,
    product_code,
    category,
    subtype,
    supplier_id,
    supplier_name,
    supplier_contact,
    supplier_email,
    viscosity,
    viscosity_class,
    grade,
    specification_standard,
    current_stock_quantity,
    minimum_stock_level,
    maximum_stock_level,
    unit_of_measure,
    purchase_price,
    selling_price,
    quality_status,
    approval_status,
    specifications,
    active
) VALUES
-- Engine Oils
(
    'Shell Helix HX8 15W-40',
    'SH-HEL-HX8-AUTO',
    'engine_oil',
    'Synthetic Heavy Duty',
    (SELECT id FROM suppliers WHERE name = 'Shell Lubricants South Africa' LIMIT 1),
    'Shell Lubricants South Africa',
    'Michael Thompson',
    'orders@shell.co.za',
    '15W-40',
    'Multi-grade',
    'HX8',
    'ACEA E6/APICI-4',
    450,
    50,
    1000,
    'L',
    85.50,
    110.00,
    'approved',
    'approved',
    '{"viscosity_40c": "97.8 cSt", "viscosity_100c": "15.6 cSt", "api_class": "CI-4", "density": "0.87 kg/L"}'::jsonb,
    true
),
(
    'Shell Rimula R6 Multi 10W-30',
    'SH-RIM-R6-AUTO',
    'engine_oil',
    'Low SAPS Multi-grade',
    (SELECT id FROM suppliers WHERE name = 'Shell Lubricants South Africa' LIMIT 1),
    'Shell Lubricants South Africa',
    'Michael Thompson',
    'orders@shell.co.za',
    '10W-30',
    'Winter Grade',
    'R6 Multi',
    'ACEA E6/9/APICJ-4',
    320,
    40,
    800,
    'L',
    95.75,
    125.00,
    'approved',
    'approved',
    '{"viscosity_40c": "72.1 cSt", "viscosity_100c": "11.8 cSt", "acea_number": "E6"}'::jsonb,
    true
),

-- Fuels
(
    'Engen Velocity Diesel 50ppm',
    'ENG-VEL-D50-AUTO',
    'fuel',
    'Ultra-Low Sulfur Diesel',
    (SELECT id FROM suppliers WHERE name = 'Engen Petroleum Products' LIMIT 1),
    'Engen Petroleum Products',
    'Karen Van der Merwe',
    'k.vandermerwe@engen.com',
    'ULSD 50ppm',
    'EN 590 Standard',
    'Velocity',
    'EN 590/BS 2869',
    8500,
    1000,
    15000,
    'L',
    28.50,
    34.00,
    'approved',
    'approved',
    '{"cetane_number_min": "51", "density": "0.835-0.860 kg/L"}'::jsonb,
    true
),

-- Hydraulic Oils
(
    'Total Hyspin AWS 68',
    'TOT-HYP-AWS68-AUTO',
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
    '{"viscosity_40c": "68 cSt", "viscosity_index": "100"}'::jsonb,
    true
),

-- Low stock alert product for testing
(
    'Low Stock Engine Oil Test',
    'LOW-STOCK-TEST',
    'engine_oil',
    'Testing Low Stock Functionality',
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
    '{"test_mode": "true", "purpose": "low_stock_testing"}'::jsonb,
    true
)
ON CONFLICT (product_code) DO NOTHING;

-- =======================================================================================
-- STEP 5: VERIFICATION - Check if data was inserted successfully
-- =======================================================================================

-- Count of new suppliers
SELECT
    'Fuel/Lubricant Suppliers Count' as metric,
    COUNT(*) as count
FROM suppliers
WHERE supplier_type = 'fuel_lubricant';

-- Count of new fuel/lubricants
SELECT
    'Fuel/Lubricant Products Count' as metric,
    COUNT(*) as count
FROM fuel_lubricants
WHERE active = true;

-- Sample data verification
SELECT
    fl.name as "Product Name",
    fl.category,
    fl.current_stock_quantity,
    fl.unit_of_measure,
    s.name as "Supplier Name",
    s.compliance_status
FROM fuel_lubricants fl
LEFT JOIN suppliers s ON fl.supplier_id = s.id
WHERE fl.active = true
ORDER BY fl.category, fl.current_stock_quantity DESC;

-- =======================================================================================
-- STEP 6: MANUAL ENTRY VERIFICATION FOR APPLICATION
-- =======================================================================================

-- Check if suppliers are available for application dropdowns
SELECT
    name,
    supplier_type,
    approval_status,
    compliance_status
FROM suppliers
WHERE supplier_type = 'fuel_lubricant'
ORDER BY name;

-- Check if products can be loaded by the React component
SELECT
    id,
    name,
    product_code,
    category,
    active
FROM fuel_lubricants
WHERE active = true
ORDER BY created_at DESC;

-- =======================================================================================
-- SUCCESS CRITERIA:
-- ================
-- ✅ Suppliers with supplier_type = 'fuel_lubricant' > 0
-- ✅ Fuel/lubricants with foreign key references working
-- ✅ No constraint violations
-- ✅ React component can load dropdown suppliers
-- ✅ React component can display products in table
--
-- IF STILL FAILING, ENABLE RLS BYPASSThEME:
-- 1. Go to Supabase Dashboard → Authentication → Row Security
-- 2. Temporarily disable RLS for testing: ALTER TABLE fuel_lubricants DISABLE ROW LEVEL SECURITY;
-- =======================================================================================
