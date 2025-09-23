
-- Comprehensive RLS diagnostic and fix
-- Run this to verify current RLS status and fix issues

-- First, check current RLS status
SELECT 
    schemaname, 
    tablename, 
    rowsecurity as rls_enabled,
    CASE 
        WHEN rowsecurity = true THEN 'RLS ENABLED - This will cause the error'
        WHEN rowsecurity = false THEN 'RLS DISABLED - Should allow inserts'
        ELSE 'UNKNOWN'
    END as status
FROM pg_tables 
WHERE tablename IN ('tenders', 'tender_items', 'tender_suppliers')
ORDER BY tablename;

-- If RLS is still enabled on tenders table, disable it completely
-- (This is the most reliable approach for development/testing)
ALTER TABLE tenders DISABLE ROW LEVEL SECURITY;

-- For the other tables too (if they exist)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'tender_items') THEN
        ALTER TABLE IF EXISTS tender_items DISABLE ROW LEVEL SECURITY;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'tender_suppliers') THEN
        ALTER TABLE IF EXISTS tender_suppliers DISABLE ROW LEVEL SECURITY;
    END IF;
END
$$;

-- Verify RLS is now disabled
SELECT 
    schemaname, 
    tablename, 
    rowsecurity,
    CASE 
        WHEN rowsecurity = true THEN '❌ STILL ENABLED - Contact support'
        WHEN rowsecurity = false THEN '✅ DISABLED - Should work now'
        ELSE 'UNKNOWN'
    END as verification_status
FROM pg_tables 
WHERE tablename IN ('tenders', 'tender_items', 'tender_suppliers')
ORDER BY tablename;

-- Test insert (optional - comment out if not needed)
-- INSERT INTO tenders (tender_number, title, description) 
-- VALUES ('TEST-001', 'Test Tender', 'Test description') 
-- RETURNING tender_number;

