
-- Complete RLS fix for tender table - Multiple approaches

-- APPROACH 1: Completely disable RLS (safest for development)
ALTER TABLE tenders DISABLE ROW LEVEL SECURITY;
ALTER TABLE tender_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE tender_suppliers DISABLE ROW LEVEL SECURITY;

-- APPROACH 2: If you prefer to keep RLS enabled but make it permissive:
-- ALTER TABLE tenders ENABLE ROW LEVEL SECURITY;
-- DROP POLICY IF EXISTS "Users can insert tenders for their organization" ON tenders;
-- DROP POLICY IF EXISTS "Enable insert for authenticated users" ON tenders;
-- CREATE POLICY "allow_all_authenticated_tenders" ON tenders FOR ALL USING (auth.role() = 'authenticated');

-- Verify RLS status
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE tablename IN ('tenders', 'tender_items', 'tender_suppliers');
