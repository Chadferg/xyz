-- Migration script to convert companies table from numeric IDs to UUIDs
-- This addresses the UUID validation error in document uploads

-- Step 1: Create a temporary mapping table to preserve relationships
CREATE TEMP TABLE company_id_mapping AS
SELECT 
    id as old_id,
    gen_random_uuid() as new_uuid
FROM companies;

-- Step 2: Add a new UUID column to companies table
ALTER TABLE companies ADD COLUMN new_id UUID;

-- Step 3: Populate the new UUID column using our mapping
UPDATE companies 
SET new_id = company_id_mapping.new_uuid
FROM company_id_mapping
WHERE companies.id = company_id_mapping.old_id;

-- Step 4: Update any foreign key references in other tables
-- Update projects table if it references companies
UPDATE projects 
SET company_id = company_id_mapping.new_uuid::text
FROM company_id_mapping
WHERE projects.company_id::integer = company_id_mapping.old_id;

-- Update any document tables that reference company IDs
UPDATE a_00900_doccontrol_documents 
SET company_id = company_id_mapping.new_uuid::text
FROM company_id_mapping
WHERE a_00900_doccontrol_documents.company_id::integer = company_id_mapping.old_id;

-- Step 5: Drop the old numeric ID column and rename the new UUID column
ALTER TABLE companies DROP COLUMN id;
ALTER TABLE companies RENAME COLUMN new_id TO id;

-- Step 6: Set the new UUID column as primary key
ALTER TABLE companies ADD PRIMARY KEY (id);

-- Step 7: Update any sequences or constraints as needed
-- (Add any additional constraint updates here if needed)

-- Step 8: Insert the updated company data with UUIDs
-- First, clear existing data to avoid conflicts
TRUNCATE TABLE companies RESTART IDENTITY CASCADE;

-- Insert companies with proper UUIDs
INSERT INTO companies (id, name, created_at, updated_at, active) VALUES
(gen_random_uuid(), 'Company One', '2025-06-23 11:23:21.559982+00', '2025-06-23 11:23:21.559982+00', true),
(gen_random_uuid(), 'Company Two', '2025-06-23 11:23:21.559982+00', '2025-06-23 11:23:21.559982+00', true),
(gen_random_uuid(), 'Company Three', '2025-06-23 11:23:21.559982+00', '2025-06-23 11:23:21.559982+00', true),
(gen_random_uuid(), 'Company Four', '2025-06-23 11:23:21.559982+00', '2025-06-23 11:23:21.559982+00', true),
(gen_random_uuid(), 'Company Five', '2025-06-23 11:23:21.559982+00', '2025-06-23 11:23:21.559982+00', true),
(gen_random_uuid(), 'Company Six', '2025-06-24 03:05:31.915943+00', '2025-06-24 03:05:31.915943+00', true);

-- Verify the migration
SELECT 'Companies table updated successfully. Total companies:' as status, count(*) as count FROM companies;
SELECT 'Sample company IDs (should be UUIDs):' as status, id, name FROM companies LIMIT 3;
