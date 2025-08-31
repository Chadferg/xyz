-- ============================================================================
-- MOCK SCOPE OF WORK TEST DATA
-- ============================================================================
-- Comprehensive test data for scope of work functionality and related tables
-- Compatible with Simandou Iron Ore Project context
-- 
-- Tables populated:
-- - projects
-- - user_management
-- - user_role_assignments  
-- - scope_of_work
-- ============================================================================

-- Clean up existing test data (optional - for development/testing)
-- TRUNCATE TABLE scope_of_work CASCADE;

-- ============================================================================
-- 1. SAMPLE PROJECTS DATA
-- ============================================================================

-- Insert sample projects matching actual database schema
INSERT INTO projects (id, name, project_type, company_id, created_at, updated_at)
VALUES 
    ('550e8400-e29b-41d4-a716-446655440001', 'Simandou Iron Ore Mine Development', 'mining', 1, NOW(), NOW()),
    ('550e8400-e29b-41d4-a716-446655440002', 'Port Infrastructure Development', 'infrastructure', 1, NOW(), NOW()),
    ('550e8400-e29b-41d4-a716-446655440003', 'Railway Construction Project', 'transportation', 1, NOW(), NOW()),
    ('550e8400-e29b-41d4-a716-446655440004', 'Village Resettlement Program', 'community', 1, NOW(), NOW()),
    ('550e8400-e29b-41d4-a716-446655440005', 'Power Station Construction', 'infrastructure', 1, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 2. SAMPLE USER MANAGEMENT DATA
-- ============================================================================

-- Insert sample users (using auth.users compatible UUIDs)
INSERT INTO user_management (user_id, email, status, created_at, updated_at)
VALUES 
    ('660e8400-e29b-41d4-a716-446655440001', 'john.smith@simandou-epcm.com', 'active', NOW(), NOW()),
    ('660e8400-e29b-41d4-a716-446655440002', 'sarah.johnson@simandou-epcm.com', 'active', NOW(), NOW()),
    ('660e8400-e29b-41d4-a716-446655440003', 'michael.chen@simandou-epcm.com', 'active', NOW(), NOW()),
    ('660e8400-e29b-41d4-a716-446655440004', 'emma.williams@simandou-epcm.com', 'active', NOW(), NOW()),
    ('660e8400-e29b-41d4-a716-446655440005', 'david.brown@simandou-contractor.com', 'active', NOW(), NOW()),
    ('660e8400-e29b-41d4-a716-446655440006', 'lisa.garcia@simandou-procurement.com', 'active', NOW(), NOW()),
    ('660e8400-e29b-41d4-a716-446655440007', 'robert.taylor@simandou-finance.com', 'active', NOW(), NOW()),
    ('660e8400-e29b-41d4-a716-446655440008', 'jennifer.wilson@simandou-operations.com', 'active', NOW(), NOW())
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 3. SAMPLE USER ROLE ASSIGNMENTS
-- ============================================================================

-- Assign roles to users with proper company associations
INSERT INTO user_role_assignments (user_id, role_name, company_id, assigned_at, is_active)
VALUES 
    -- Managers (using 'manager' role from role_definitions)
    ('660e8400-e29b-41d4-a716-446655440001', 'manager', 
     (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)::UUID, NOW(), true),
    ('660e8400-e29b-41d4-a716-446655440002', 'manager', 
     (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)::UUID, NOW(), true),
     
    -- Procurement and Operations Team (using 'user' role)
    ('660e8400-e29b-41d4-a716-446655440003', 'manager', 
     (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)::UUID, NOW(), true),
    ('660e8400-e29b-41d4-a716-446655440006', 'user', 
     (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)::UUID, NOW(), true),
     
    -- Operations and Finance (using 'manager' and 'user' roles)
    ('660e8400-e29b-41d4-a716-446655440004', 'manager', 
     (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)::UUID, NOW(), true),
    ('660e8400-e29b-41d4-a716-446655440007', 'manager', 
     (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)::UUID, NOW(), true),
     
    -- Contractors (using 'contractor' role)
    ('660e8400-e29b-41d4-a716-446655440005', 'contractor', 
     (SELECT id FROM companies WHERE name LIKE '%Contractor%' LIMIT 1)::UUID, NOW(), true),
    ('660e8400-e29b-41d4-a716-446655440008', 'user', 
     (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)::UUID, NOW(), true),
     
    -- Admin role
    ('660e8400-e29b-41d4-a716-446655440001', 'admin', 
     (SELECT id FROM companies WHERE name LIKE '%EPCM%' LIMIT 1)::UUID, NOW(), true)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 4. SCOPE OF WORK TEST DATA
-- ============================================================================

-- Insert comprehensive scope of work records
INSERT INTO scope_of_work (
    id, title, description, project_id, status, priority, estimated_cost, 
    target_completion_date, assigned_to, scope_type, created_at, updated_at
)
VALUES 
    -- Mining Equipment Procurement
    ('880e8400-e29b-41d4-a716-446655440001', 
     'Heavy Mining Equipment Procurement', 
     'Purchase of 12 CAT 789C mining trucks, 4 CAT 6050 excavators, and supporting equipment for Phase 1 mining operations. Includes spare parts packages and maintenance contracts.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'active', 'high', 85000000.00, 
     '2024-12-31', 
     '660e8400-e29b-41d4-a716-446655440003', 
     'purchase_order', NOW(), NOW()),

    -- Port Construction Services
    ('880e8400-e29b-41d4-a716-446655440002', 
     'Port Jetty Construction Services', 
     'Marine construction work order for deep water jetty capable of handling 400m ore carriers. Includes dredging, pile driving, and concrete works.',
     '550e8400-e29b-41d4-a716-446655440002', 
     'draft', 'high', 125000000.00, 
     '2025-08-15', 
     '660e8400-e29b-41d4-a716-446655440001', 
     'work_order', NOW(), NOW()),

    -- Railway Track Materials
    ('880e8400-e29b-41d4-a716-446655440003', 
     'Railway Track and Signaling System', 
     'Supply of 650km of railway track materials including rails, sleepers, ballast, and complete signaling system. Standard gauge heavy haul specification.',
     '550e8400-e29b-41d4-a716-446655440003', 
     'planning', 'medium', 420000000.00, 
     '2025-12-31', 
     '660e8400-e29b-41d4-a716-446655440002', 
     'purchase_order', NOW(), NOW()),

    -- Village Relocation Services
    ('880e8400-e29b-41d4-a716-446655440004', 
     'Community Resettlement Services', 
     'Comprehensive village relocation services including new housing construction, school and clinic facilities, water and sanitation infrastructure.',
     '550e8400-e29b-41d4-a716-446655440004', 
     'active', 'high', 75000000.00, 
     '2025-06-30', 
     '660e8400-e29b-41d4-a716-446655440004', 
     'service_order', NOW(), NOW()),

    -- Power Plant Equipment
    ('880e8400-e29b-41d4-a716-446655440005', 
     'Power Generation Equipment', 
     'Supply and installation of 150MW thermal power plant including generators, transformers, switch gear, and control systems.',
     '550e8400-e29b-41d4-a716-446655440005', 
     'planning', 'high', 180000000.00, 
     '2026-09-30', 
     '660e8400-e29b-41d4-a716-446655440003', 
     'purchase_order', NOW(), NOW()),

    -- Mine Site Preparation
    ('880e8400-e29b-41d4-a716-446655440006', 
     'Mine Site Clearing and Preparation', 
     'Land clearing, topsoil removal and stockpiling, access road construction, and initial mine pit development works.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'completed', 'medium', 35000000.00, 
     '2024-06-30', 
     '660e8400-e29b-41d4-a716-446655440005', 
     'work_order', NOW(), NOW()),

    -- Processing Plant Equipment
    ('880e8400-e29b-41d4-a716-446655440007', 
     'Ore Processing Plant Equipment', 
     'Complete ore processing facility including crushers, screens, conveyors, and beneficiation equipment. Target capacity 95Mtpa.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'active', 'high', 950000000.00, 
     '2026-03-31', 
     '660e8400-e29b-41d4-a716-446655440001', 
     'purchase_order', NOW(), NOW()),

    -- Environmental Monitoring Services
    ('880e8400-e29b-41d4-a716-446655440008', 
     'Environmental Impact Monitoring', 
     'Ongoing environmental monitoring services including air quality, water quality, noise levels, and biodiversity assessments.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'active', 'medium', 12000000.00, 
     '2027-12-31', 
     '660e8400-e29b-41d4-a716-446655440008', 
     'service_order', NOW(), NOW()),

    -- IT Infrastructure
    ('880e8400-e29b-41d4-a716-446655440009', 
     'Mine Operations IT Systems', 
     'Complete IT infrastructure including mine planning software, fleet management systems, communications networks, and data centers.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'draft', 'medium', 25000000.00, 
     '2025-03-31', 
     '660e8400-e29b-41d4-a716-446655440003', 
     'purchase_order', NOW(), NOW()),

    -- Security Services
    ('880e8400-e29b-41d4-a716-446655440010', 
     'Site Security and Access Control', 
     'Comprehensive security services including perimeter fencing, access control systems, security personnel, and emergency response.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'active', 'high', 18000000.00, 
     '2025-01-31', 
     '660e8400-e29b-41d4-a716-446655440004', 
     'service_order', NOW(), NOW()),

    -- Camp Facilities
    ('880e8400-e29b-41d4-a716-446655440011', 
     'Employee Accommodation Camp', 
     'Construction and operation of accommodation facilities for 2,500 mine workers including dormitories, dining facilities, recreation center, and medical clinic.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'active', 'high', 65000000.00, 
     '2024-11-30', 
     '660e8400-e29b-41d4-a716-446655440002', 
     'work_order', NOW(), NOW()),

    -- Maintenance Services
    ('880e8400-e29b-41d4-a716-446655440012', 
     'Heavy Equipment Maintenance Contract', 
     '5-year maintenance service agreement for all mining fleet including preventive maintenance, repairs, and parts supply.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'draft', 'medium', 95000000.00, 
     '2025-06-30', 
     '660e8400-e29b-41d4-a716-446655440006', 
     'service_order', NOW(), NOW()),

    -- Road Construction
    ('880e8400-e29b-41d4-a716-446655440013', 
     'Access Road Upgrade and Maintenance', 
     'Upgrade existing access roads and construct new haul roads within mine site. Includes ongoing maintenance services.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'completed', 'medium', 28000000.00, 
     '2024-08-31', 
     '660e8400-e29b-41d4-a716-446655440005', 
     'work_order', NOW(), NOW()),

    -- Water Management
    ('880e8400-e29b-41d4-a716-446655440014', 
     'Water Treatment and Management Systems', 
     'Water treatment facility, distribution systems, and waste water management for mine operations and accommodation camps.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'planning', 'high', 45000000.00, 
     '2025-09-30', 
     '660e8400-e29b-41d4-a716-446655440008', 
     'purchase_order', NOW(), NOW()),

    -- Training Services
    ('880e8400-e29b-41d4-a716-446655440015', 
     'Operator Training and Certification', 
     'Comprehensive training program for equipment operators, safety personnel, and technical staff. Includes ongoing certification programs.',
     '550e8400-e29b-41d4-a716-446655440001', 
     'active', 'medium', 8500000.00, 
     '2025-12-31', 
     '660e8400-e29b-41d4-a716-446655440004', 
     'service_order', NOW(), NOW())
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 5. DATA VERIFICATION QUERIES
-- ============================================================================

-- Verify data insertion
DO $$
BEGIN
    RAISE NOTICE 'Mock data insertion completed successfully!';
    RAISE NOTICE 'Projects inserted: %', (SELECT COUNT(*) FROM projects WHERE name LIKE '%Simandou%');
    RAISE NOTICE 'Users inserted: %', (SELECT COUNT(*) FROM user_management WHERE email LIKE '%simandou%');
    RAISE NOTICE 'Role assignments: %', (SELECT COUNT(*) FROM user_role_assignments WHERE is_active = true);
    RAISE NOTICE 'Scope of work records: %', (SELECT COUNT(*) FROM scope_of_work);
    RAISE NOTICE '';
    RAISE NOTICE 'Scope of work by status:';
    RAISE NOTICE 'Active: %', (SELECT COUNT(*) FROM scope_of_work WHERE status = 'active');
    RAISE NOTICE 'Draft: %', (SELECT COUNT(*) FROM scope_of_work WHERE status = 'draft');
    RAISE NOTICE 'Planning: %', (SELECT COUNT(*) FROM scope_of_work WHERE status = 'planning');
    RAISE NOTICE 'Completed: %', (SELECT COUNT(*) FROM scope_of_work WHERE status = 'completed');
    RAISE NOTICE '';
    RAISE NOTICE 'Total estimated value: $% million', (SELECT ROUND(SUM(estimated_cost)/1000000, 2) FROM scope_of_work);
END $$;
