-- DISABLE RLS TEMPORARILY FOR TESTING
-- Run this in Supabase to disable RLS and test dropdowns without authentication

ALTER TABLE template_categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE disciplines DISABLE ROW LEVEL SECURITY;

-- Create permissive policies that allow all access
DROP POLICY IF EXISTS template_categories_policy ON template_categories;
DROP POLICY IF EXISTS "Allow read access to disciplines" ON disciplines;

CREATE POLICY template_categories_policy ON template_categories FOR ALL USING (true);
CREATE POLICY disciplines_policy ON disciplines FOR ALL USING (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON template_categories TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON disciplines TO anon, authenticated;
