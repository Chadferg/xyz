-- Add employer field to user_management table
-- This will store the company/employer for each user

-- 1. Add the employer column to user_management table
ALTER TABLE user_management 
ADD COLUMN employer TEXT;

-- 2. Update existing users with employer information
-- Set employer for the existing admin users based on their current company associations
UPDATE user_management 
SET employer = 'Project One Main Company'
WHERE email IN ('alistair.tennant@constructai.biz', 'tennantalistair@gmail.com');

-- 3. Verify the changes
SELECT 'Updated user_management table structure:' as info;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'user_management' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 4. Show current data with new employer field
SELECT 'Current user data with employer:' as info;
SELECT user_id, email, status, employer, created_at
FROM user_management
ORDER BY created_at DESC;

-- 5. Create a view that combines companies from both sources
CREATE OR REPLACE VIEW available_companies AS
SELECT DISTINCT name as company_name, 'companies_table' as source
FROM companies
WHERE name IS NOT NULL
UNION
SELECT DISTINCT employer as company_name, 'user_management' as source  
FROM user_management
WHERE employer IS NOT NULL AND employer != ''
ORDER BY company_name;

-- 6. Test the combined companies view
SELECT 'Available companies from all sources:' as info;
SELECT * FROM available_companies;
