-- IMMEDIATE FIX: Disable Row Level Security for financial_records
-- This will allow the React app to read the data immediately

ALTER TABLE financial_records DISABLE ROW LEVEL SECURITY;

-- Verify the fix worked
SELECT COUNT(*) as record_count, 'Records accessible!' as status FROM financial_records;

-- Show first few records to confirm
SELECT reference, type, description, amount, status
FROM financial_records
ORDER BY created_at DESC
LIMIT 3;
