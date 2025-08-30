-- Petty Cash Management System Test Data Population
-- Creation sequence: 2 of 3 (Test Data Population)
-- Run AFTER: create_petty_cash_table.sql

-- =====================================================
-- PETTY CASH TEST DATA POPULATION
-- =====================================================

-- Clear existing test data (if any) - Remove all existing data for fresh test
DELETE FROM petty_cash;

-- Insert comprehensive test data for petty cash requests
INSERT INTO petty_cash (
    project_id,
    user_id,
    date,
    amount,
    category,
    description,
    receipt_url,
    receipt_filename,
    status,
    submitted_at,
    approved_at,
    rejected_at,
    approver_id,
    rejection_reason,
    project_name,
    user_name
) VALUES
-- PENDING REQUESTS (Recent submissions awaiting approval)
('aaaaaaaa-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '2025-08-28', 150.00, 'office-supplies', 'Printer paper, pens, and folders for office use', 'https://example.com/receipts/pc_001.pdf', 'office_supplies_receipt.pdf', 'pending', '2025-08-28T10:00:00Z', NULL, NULL, NULL, NULL, 'Office Complex Alpha', 'John Smith'),
('bbbbbbbb-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', '2025-08-27', 85.50, 'travel', 'Taxi to client meeting downtown', 'https://example.com/receipts/pc_002.jpg', 'taxi_receipt.jpg', 'pending', '2025-08-27T09:30:00Z', NULL, NULL, NULL, NULL, 'Residential Tower Beta', 'Jane Doe'),
('cccccccc-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', '2025-08-26', 320.75, 'meals', 'Client lunch meeting at The Capital Grille', 'https://example.com/receipts/pc_003.pdf', 'lunch_receipt.pdf', 'pending', '2025-08-26T11:45:00Z', NULL, NULL, NULL, NULL, 'Industrial Park Gamma', 'Mike Johnson'),
('aaaaaaaa-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', '2025-08-25', 45.00, 'transport', 'Parking fees for site visit', 'https://example.com/receipts/pc_004.pdf', 'parking_receipt.pdf', 'pending', '2025-08-25T14:20:00Z', NULL, NULL, NULL, NULL, 'Office Complex Alpha', 'Sarah Wilson'),
('dddddddd-4444-4444-4444-444444444444', '55555555-5555-5555-5555-555555555555', '2025-08-24', 275.80, 'miscellaneous', 'Emergency repair supplies for site equipment', 'https://example.com/receipts/pc_005.pdf', 'repair_supplies.pdf', 'pending', '2025-08-24T16:10:00Z', NULL, NULL, NULL, NULL, 'Shopping Center Delta', 'Robert Brown'),

-- APPROVED REQUESTS (Recently approved)
('bbbbbbbb-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', '2025-08-23', 125.00, 'office-supplies', 'Whiteboard markers and erasers for project room', 'https://example.com/receipts/pc_006.pdf', 'whiteboard_supplies.pdf', 'approved', '2025-08-23T08:15:00Z', '2025-08-23T14:30:00Z', NULL, '99999999-9999-9999-9999-999999999999', NULL, 'Residential Tower Beta', 'Jane Doe'),
('cccccccc-3333-3333-3333-333333333333', '66666666-6666-6666-6666-666666666666', '2025-08-22', 95.25, 'travel', 'Uber to supplier meeting', 'https://example.com/receipts/pc_007.jpg', 'uber_receipt.jpg', 'approved', '2025-08-22T07:45:00Z', '2025-08-22T13:20:00Z', NULL, '88888888-8888-8888-8888-888888888888', NULL, 'Industrial Park Gamma', 'Lisa Garcia'),
('aaaaaaaa-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '2025-08-21', 180.50, 'meals', 'Dinner with international clients', 'https://example.com/receipts/pc_008.pdf', 'dinner_receipt.pdf', 'approved', '2025-08-21T19:30:00Z', '2025-08-22T09:15:00Z', NULL, '99999999-9999-9999-9999-999999999999', NULL, 'Office Complex Alpha', 'John Smith'),
('dddddddd-4444-4444-4444-444444444444', '77777777-7777-7777-7777-777777777777', '2025-08-20', 65.00, 'transport', 'Toll fees for material transport', 'https://example.com/receipts/pc_009.pdf', 'toll_receipt.pdf', 'approved', '2025-08-20T12:00:00Z', '2025-08-20T16:45:00Z', NULL, '88888888-8888-8888-8888-888888888888', NULL, 'Shopping Center Delta', 'David Lee'),
('eeeeeeee-5555-5555-5555-555555555555', '22222222-2222-2222-2222-222222222222', '2025-08-19', 340.00, 'office-supplies', 'Laptop accessories and external monitor for temporary workstation', 'https://example.com/receipts/pc_010.pdf', 'laptop_accessories.pdf', 'approved', '2025-08-19T10:30:00Z', '2025-08-19T15:20:00Z', NULL, '99999999-9999-9999-9999-999999999999', NULL, 'Warehouse Epsilon', 'Jane Doe'),

-- REJECTED REQUESTS (With detailed rejection reasons)
('cccccccc-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', '2025-08-18', 450.00, 'meals', 'Team celebration dinner', 'https://example.com/receipts/pc_011.pdf', 'celebration_dinner.pdf', 'rejected', '2025-08-18T20:00:00Z', NULL, '2025-08-19T10:30:00Z', '88888888-8888-8888-8888-888888888888', 'Amount exceeds policy limit for team meals. Please submit individual receipts or seek pre-approval for team events.', 'Industrial Park Gamma', 'Mike Johnson'),
('aaaaaaaa-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', '2025-08-17', 85.00, 'miscellaneous', 'Personal items', 'https://example.com/receipts/pc_012.pdf', 'personal_items.pdf', 'rejected', '2025-08-17T16:45:00Z', NULL, '2025-08-18T09:15:00Z', '99999999-9999-9999-9999-999999999999', 'Description too vague. Personal items are not eligible for reimbursement. Please provide business justification.', 'Office Complex Alpha', 'Sarah Wilson'),
('bbbbbbbb-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555555', '2025-08-16', 220.75, 'travel', 'Weekend trip expenses', 'https://example.com/receipts/pc_013.pdf', 'weekend_trip.pdf', 'rejected', '2025-08-16T11:20:00Z', NULL, '2025-08-17T14:10:00Z', '88888888-8888-8888-8888-888888888888', 'Weekend travel not authorized. Business travel must be pre-approved and directly related to project work.', 'Residential Tower Beta', 'Robert Brown'),

-- OLDER APPROVED REQUESTS (Historical data for reporting)
('aaaaaaaa-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '2025-08-15', 75.30, 'office-supplies', 'Binders and dividers for project documentation', 'https://example.com/receipts/pc_014.pdf', 'binders_receipt.pdf', 'approved', '2025-08-15T09:00:00Z', '2025-08-15T14:20:00Z', NULL, '99999999-9999-9999-9999-999999999999', NULL, 'Office Complex Alpha', 'John Smith'),
('cccccccc-3333-3333-3333-333333333333', '66666666-6666-6666-6666-666666666666', '2025-08-14', 155.60, 'travel', 'Train tickets for site inspection', 'https://example.com/receipts/pc_015.pdf', 'train_tickets.pdf', 'approved', '2025-08-14T06:30:00Z', '2025-08-14T11:45:00Z', NULL, '88888888-8888-8888-8888-888888888888', NULL, 'Industrial Park Gamma', 'Lisa Garcia'),
('dddddddd-4444-4444-4444-444444444444', '77777777-7777-7777-7777-777777777777', '2025-08-13', 95.00, 'meals', 'Working lunch during contractor meeting', 'https://example.com/receipts/pc_016.pdf', 'working_lunch.pdf', 'approved', '2025-08-13T12:30:00Z', '2025-08-13T17:10:00Z', NULL, '99999999-9999-9999-9999-999999999999', NULL, 'Shopping Center Delta', 'David Lee'),
('eeeeeeee-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', '2025-08-12', 125.40, 'transport', 'Car rental for multi-site inspection day', 'https://example.com/receipts/pc_017.pdf', 'car_rental.pdf', 'approved', '2025-08-12T08:00:00Z', '2025-08-12T16:30:00Z', NULL, '88888888-8888-8888-8888-888888888888', NULL, 'Warehouse Epsilon', 'Mike Johnson'),
('bbbbbbbb-2222-2222-2222-222222222222', '44444444-4444-4444-4444-444444444444', '2025-08-11', 48.75, 'office-supplies', 'USB drives for file transfers', 'https://example.com/receipts/pc_018.pdf', 'usb_drives.pdf', 'approved', '2025-08-11T15:20:00Z', '2025-08-12T10:00:00Z', NULL, '99999999-9999-9999-9999-999999999999', NULL, 'Residential Tower Beta', 'Sarah Wilson'),

-- HIGH-VALUE REQUESTS (Testing amount thresholds)
('aaaaaaaa-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '2025-08-10', 750.00, 'miscellaneous', 'Emergency IT equipment replacement for critical project deadline', 'https://example.com/receipts/pc_019.pdf', 'it_equipment.pdf', 'pending', '2025-08-10T16:00:00Z', NULL, NULL, NULL, NULL, 'Office Complex Alpha', 'John Smith'),
('cccccccc-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', '2025-08-09', 925.50, 'travel', 'Last-minute flight change for client emergency', 'https://example.com/receipts/pc_020.pdf', 'flight_change.pdf', 'approved', '2025-08-09T18:30:00Z', '2025-08-10T08:15:00Z', NULL, '99999999-9999-9999-9999-999999999999', NULL, 'Industrial Park Gamma', 'Jane Doe');

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Verify data insertion with summary statistics
DO $$
DECLARE
    total_count INTEGER;
    pending_count INTEGER;
    approved_count INTEGER;
    rejected_count INTEGER;
    total_amount DECIMAL;
BEGIN
    SELECT COUNT(*), 
           COUNT(*) FILTER (WHERE status = 'pending'),
           COUNT(*) FILTER (WHERE status = 'approved'),
           COUNT(*) FILTER (WHERE status = 'rejected'),
           SUM(amount)
    INTO total_count, pending_count, approved_count, rejected_count, total_amount
    FROM petty_cash;
    
    RAISE NOTICE 'Petty Cash Test Data Summary:';
    RAISE NOTICE '  Total Records: %', total_count;
    RAISE NOTICE '  Pending: %', pending_count;
    RAISE NOTICE '  Approved: %', approved_count;
    RAISE NOTICE '  Rejected: %', rejected_count;
    RAISE NOTICE '  Total Amount: ZAR %', total_amount;
END $$;

-- Display sample data for verification
SELECT 
    id,
    user_name,
    date,
    amount,
    category,
    description,
    status,
    project_name
FROM petty_cash 
ORDER BY submitted_at DESC
LIMIT 10;

-- Display statistics by category
SELECT 
    category,
    COUNT(*) as request_count,
    AVG(amount) as avg_amount,
    SUM(amount) as total_amount,
    COUNT(*) FILTER (WHERE status = 'approved') as approved_count,
    COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
    COUNT(*) FILTER (WHERE status = 'rejected') as rejected_count
FROM petty_cash 
GROUP BY category
ORDER BY total_amount DESC;

-- =====================================================
-- NOTES
-- =====================================================

-- Test Data Features:
-- 1. Realistic business scenarios across different categories
-- 2. Various approval states (pending, approved, rejected)
-- 3. Different amount ranges to test thresholds
-- 4. Detailed rejection reasons for testing workflows
-- 5. Multiple projects and users for comprehensive testing
-- 6. Time-distributed data for reporting and analytics testing
-- 7. Edge cases like high-value requests and policy violations

-- User IDs used in test data (should exist in auth.users):
-- 11111111-1111-1111-1111-111111111111 - John Smith
-- 22222222-2222-2222-2222-222222222222 - Jane Doe  
-- 33333333-3333-3333-3333-333333333333 - Mike Johnson
-- 44444444-4444-4444-4444-444444444444 - Sarah Wilson
-- 55555555-5555-5555-5555-555555555555 - Robert Brown
-- 66666666-6666-6666-6666-666666666666 - Lisa Garcia
-- 77777777-7777-7777-7777-777777777777 - David Lee

-- Approver IDs:
-- 88888888-8888-8888-8888-888888888888 - Manager A
-- 99999999-9999-9999-9999-999999999999 - Manager B
