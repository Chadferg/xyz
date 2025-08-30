-- User Management Test Data Population
-- Creation sequence: 0 of 3 (Must run BEFORE petty cash table creation)
-- Creates test users for petty cash system testing

-- =====================================================
-- USER MANAGEMENT TEST DATA POPULATION
-- =====================================================

-- Clear existing test data (if any)
DELETE FROM user_management WHERE user_id IN (
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    '33333333-3333-3333-3333-333333333333',
    '44444444-4444-4444-4444-444444444444',
    '55555555-5555-5555-5555-555555555555',
    '66666666-6666-6666-6666-666666666666',
    '77777777-7777-7777-7777-777777777777',
    '88888888-8888-8888-8888-888888888888',
    '99999999-9999-9999-9999-999999999999'
);

-- Insert test users for petty cash system
INSERT INTO user_management (
    user_id,
    email,
    role,
    active,
    status,
    first_name,
    last_name,
    display_name,
    full_name,
    preferred_name,
    phone,
    mobile,
    address,
    city,
    state_province,
    postal_code,
    country,
    job_title,
    department,
    division,
    employee_id,
    hire_date,
    employment_type,
    email_verified,
    created_at,
    updated_at
) VALUES
-- Regular employees who submit petty cash requests
(
    '11111111-1111-1111-1111-111111111111',
    'john.smith@constructai.co.za',
    'employee',
    true,
    'active',
    'John',
    'Smith',
    'John Smith',
    'John Smith',
    'John',
    '+27 11 123 4567',
    '+27 82 123 4567',
    '123 Business Street',
    'Johannesburg',
    'Gauteng',
    '2000',
    'South Africa',
    'Project Manager',
    'Operations',
    'Construction',
    'EMP001',
    '2024-01-15',
    'full_time',
    true,
    '2024-01-15T08:00:00Z',
    '2025-08-29T08:00:00Z'
),
(
    '22222222-2222-2222-2222-222222222222',
    'jane.doe@constructai.co.za',
    'employee',
    true,
    'active',
    'Jane',
    'Doe',
    'Jane Doe',
    'Jane Doe',
    'Jane',
    '+27 11 234 5678',
    '+27 82 234 5678',
    '456 Corporate Avenue',
    'Cape Town',
    'Western Cape',
    '8000',
    'South Africa',
    'Site Supervisor',
    'Operations',
    'Construction',
    'EMP002',
    '2024-02-01',
    'full_time',
    true,
    '2024-02-01T08:00:00Z',
    '2025-08-29T08:00:00Z'
),
(
    '33333333-3333-3333-3333-333333333333',
    'mike.johnson@constructai.co.za',
    'employee',
    true,
    'active',
    'Mike',
    'Johnson',
    'Mike Johnson',
    'Mike Johnson',
    'Mike',
    '+27 11 345 6789',
    '+27 82 345 6789',
    '789 Industrial Road',
    'Durban',
    'KwaZulu-Natal',
    '4000',
    'South Africa',
    'Senior Engineer',
    'Engineering',
    'Design',
    'EMP003',
    '2023-11-15',
    'full_time',
    true,
    '2023-11-15T08:00:00Z',
    '2025-08-29T08:00:00Z'
),
(
    '44444444-4444-4444-4444-444444444444',
    'sarah.wilson@constructai.co.za',
    'employee',
    true,
    'active',
    'Sarah',
    'Wilson',
    'Sarah Wilson',
    'Sarah Wilson',
    'Sarah',
    '+27 11 456 7890',
    '+27 82 456 7890',
    '321 Commercial Street',
    'Pretoria',
    'Gauteng',
    '0001',
    'South Africa',
    'Administrative Assistant',
    'Administration',
    'Support',
    'EMP004',
    '2024-03-01',
    'full_time',
    true,
    '2024-03-01T08:00:00Z',
    '2025-08-29T08:00:00Z'
),
(
    '55555555-5555-5555-5555-555555555555',
    'robert.brown@constructai.co.za',
    'employee',
    true,
    'active',
    'Robert',
    'Brown',
    'Robert Brown',
    'Robert Brown',
    'Robert',
    '+27 11 567 8901',
    '+27 82 567 8901',
    '654 Workshop Lane',
    'Port Elizabeth',
    'Eastern Cape',
    '6000',
    'South Africa',
    'Maintenance Technician',
    'Maintenance',
    'Operations',
    'EMP005',
    '2024-01-30',
    'full_time',
    true,
    '2024-01-30T08:00:00Z',
    '2025-08-29T08:00:00Z'
),
(
    '66666666-6666-6666-6666-666666666666',
    'lisa.garcia@constructai.co.za',
    'employee',
    true,
    'active',
    'Lisa',
    'Garcia',
    'Lisa Garcia',
    'Lisa Garcia',
    'Lisa',
    '+27 11 678 9012',
    '+27 82 678 9012',
    '987 Design Plaza',
    'Bloemfontein',
    'Free State',
    '9300',
    'South Africa',
    'Architect',
    'Design',
    'Architecture',
    'EMP006',
    '2023-09-01',
    'full_time',
    true,
    '2023-09-01T08:00:00Z',
    '2025-08-29T08:00:00Z'
),
(
    '77777777-7777-7777-7777-777777777777',
    'david.lee@constructai.co.za',
    'employee',
    true,
    'active',
    'David',
    'Lee',
    'David Lee',
    'David Lee',
    'David',
    '+27 11 789 0123',
    '+27 82 789 0123',
    '159 Logistics Center',
    'Nelspruit',
    'Mpumalanga',
    '1200',
    'South Africa',
    'Logistics Coordinator',
    'Logistics',
    'Supply Chain',
    'EMP007',
    '2024-02-15',
    'full_time',
    true,
    '2024-02-15T08:00:00Z',
    '2025-08-29T08:00:00Z'
),

-- Managers/Approvers
(
    '88888888-8888-8888-8888-888888888888',
    'manager.a@constructai.co.za',
    'manager',
    true,
    'active',
    'Alice',
    'Manager',
    'Alice Manager',
    'Alice Manager',
    'Alice',
    '+27 11 890 1234',
    '+27 82 890 1234',
    '100 Executive Suite',
    'Johannesburg',
    'Gauteng',
    '2001',
    'South Africa',
    'Operations Manager',
    'Management',
    'Operations',
    'MGR001',
    '2023-01-01',
    'full_time',
    true,
    '2023-01-01T08:00:00Z',
    '2025-08-29T08:00:00Z'
),
(
    '99999999-9999-9999-9999-999999999999',
    'manager.b@constructai.co.za',
    'finance_admin',
    true,
    'active',
    'Brian',
    'Finance',
    'Brian Finance',
    'Brian Finance',
    'Brian',
    '+27 11 901 2345',
    '+27 82 901 2345',
    '200 Finance Tower',
    'Cape Town',
    'Western Cape',
    '8001',
    'South Africa',
    'Finance Manager',
    'Finance',
    'Administration',
    'MGR002',
    '2022-11-01',
    'full_time',
    true,
    '2022-11-01T08:00:00Z',
    '2025-08-29T08:00:00Z'
);

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Verify test users were created
DO $$
DECLARE
    user_count INTEGER;
    employee_count INTEGER;
    manager_count INTEGER;
BEGIN
    SELECT COUNT(*),
           COUNT(*) FILTER (WHERE role = 'employee'),
           COUNT(*) FILTER (WHERE role IN ('manager', 'finance_admin'))
    INTO user_count, employee_count, manager_count
    FROM user_management 
    WHERE user_id IN (
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
        '33333333-3333-3333-3333-333333333333',
        '44444444-4444-4444-4444-444444444444',
        '55555555-5555-5555-5555-555555555555',
        '66666666-6666-6666-6666-666666666666',
        '77777777-7777-7777-7777-777777777777',
        '88888888-8888-8888-8888-888888888888',
        '99999999-9999-9999-9999-999999999999'
    );
    
    RAISE NOTICE 'User Management Test Data Summary:';
    RAISE NOTICE '  Total Test Users: %', user_count;
    RAISE NOTICE '  Employees: %', employee_count;
    RAISE NOTICE '  Managers/Approvers: %', manager_count;
END $$;

-- Display created test users
SELECT 
    user_id,
    full_name,
    email,
    role,
    job_title,
    department,
    status
FROM user_management 
WHERE user_id IN (
    '11111111-1111-1111-1111-111111111111',
    '22222222-2222-2222-2222-222222222222',
    '33333333-3333-3333-3333-333333333333',
    '44444444-4444-4444-4444-444444444444',
    '55555555-5555-5555-5555-555555555555',
    '66666666-6666-6666-6666-666666666666',
    '77777777-7777-7777-7777-777777777777',
    '88888888-8888-8888-8888-888888888888',
    '99999999-9999-9999-9999-999999999999'
)
ORDER BY role, full_name;

-- =====================================================
-- NOTES
-- =====================================================

-- Test User Details:
-- Regular Employees (can submit petty cash requests):
--   - John Smith (Project Manager) - ID: 11111111-1111-1111-1111-111111111111
--   - Jane Doe (Site Supervisor) - ID: 22222222-2222-2222-2222-222222222222
--   - Mike Johnson (Senior Engineer) - ID: 33333333-3333-3333-3333-333333333333
--   - Sarah Wilson (Administrative Assistant) - ID: 44444444-4444-4444-4444-444444444444
--   - Robert Brown (Maintenance Technician) - ID: 55555555-5555-5555-5555-555555555555
--   - Lisa Garcia (Architect) - ID: 66666666-6666-6666-6666-666666666666
--   - David Lee (Logistics Coordinator) - ID: 77777777-7777-7777-7777-777777777777

-- Managers/Approvers (can approve/reject petty cash requests):
--   - Alice Manager (Operations Manager) - ID: 88888888-8888-8888-8888-888888888888
--   - Brian Finance (Finance Manager) - ID: 99999999-9999-9999-9999-999999999999

-- All users are:
-- - Active and verified
-- - Have realistic South African contact information
-- - Assigned to various departments and roles for comprehensive testing
-- - Created with proper employment details and hierarchy
