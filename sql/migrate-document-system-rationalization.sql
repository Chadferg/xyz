-- Document System Rationalization Migration
-- This script consolidates document_stores and disciplines into a unified document_categories table
-- and updates the document management system for better organization

-- Begin transaction
BEGIN;

-- Step 1: Create the unified document_categories table
CREATE TABLE IF NOT EXISTS document_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    page_number TEXT,
    is_specialist_only BOOLEAN DEFAULT false,
    storage_type TEXT NOT NULL CHECK (storage_type IN ('flowise', 'supabase', 'hybrid')) DEFAULT 'supabase',
    flowise_store_id TEXT,
    security_level TEXT DEFAULT 'medium',
    access_roles JSONB DEFAULT '[]'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    is_active BOOLEAN DEFAULT true
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_document_categories_name ON document_categories(name);
CREATE INDEX IF NOT EXISTS idx_document_categories_page ON document_categories(page_number);
CREATE INDEX IF NOT EXISTS idx_document_categories_specialist ON document_categories(is_specialist_only);
CREATE INDEX IF NOT EXISTS idx_document_categories_storage_type ON document_categories(storage_type);

-- Step 2: Migrate data from document_stores table
INSERT INTO document_categories (
    name, 
    description, 
    storage_type, 
    flowise_store_id, 
    security_level,
    access_roles,
    metadata,
    created_at,
    updated_at,
    is_active
)
SELECT 
    name,
    description,
    'flowise' as storage_type,
    flowise_id,
    COALESCE(security_level, 'medium'),
    COALESCE(access_roles, '[]'::jsonb),
    COALESCE(metadata, '{}'::jsonb),
    created_at,
    updated_at,
    COALESCE(is_active, true)
FROM document_stores
ON CONFLICT (name) DO NOTHING;

-- Step 3: Extract page numbers from document store names and update
UPDATE document_categories 
SET page_number = SUBSTRING(name FROM '^(\d{5})')
WHERE page_number IS NULL 
AND name ~ '^\d{5}-';

-- Step 4: Add standard discipline categories for pages that don't have Flowise stores
INSERT INTO document_categories (name, description, page_number, storage_type, is_specialist_only)
VALUES 
    ('Administration', 'Administrative documents and procedures', '00102', 'supabase', false),
    ('Commercial', 'Commercial documents and contracts', '00200', 'supabase', false),
    ('Construction', 'Construction management documents', '00300', 'supabase', false),
    ('Contracts Pre-award', 'Pre-award contract documents', '00425', 'supabase', false),
    ('Contracts Post-award', 'Post-award contract documents', '00435', 'hybrid', false),
    ('Architectural', 'Architectural drawings and specifications', '00825', 'supabase', false),
    ('Engineering Chemical', 'Chemical engineering documents', '00835', 'supabase', false),
    ('Engineering Civil', 'Civil engineering documents', '00850', 'supabase', false),
    ('Engineering Electrical', 'Electrical engineering documents', '00860', 'supabase', false),
    ('Engineering Mechanical', 'Mechanical engineering documents', '00870', 'supabase', false),
    ('Document Control', 'Document control and management', '00900', 'hybrid', true),
    ('Environmental', 'Environmental compliance documents', '01000', 'supabase', false),
    ('Ethics', 'Ethics and compliance documents', '01100', 'supabase', false),
    ('Finance', 'Financial documents and reports', '01200', 'supabase', false),
    ('Governance', 'Governance policies and procedures', '01300', 'hybrid', false),
    ('Health', 'Health and medical documents', '01400', 'supabase', false),
    ('Human Resources', 'HR policies and procedures', '01500', 'supabase', false),
    ('Local Content', 'Local content compliance', '01600', 'supabase', false),
    ('Logistics', 'Logistics and supply chain', '01700', 'supabase', false),
    ('Legal', 'Legal documents and contracts', '01750', 'supabase', false),
    ('Operations', 'Operational procedures', '01800', 'supabase', false),
    ('Other Parties', 'Third party documents', '01850', 'supabase', false),
    ('Procurement', 'Procurement documents', '01900', 'supabase', false),
    ('Scheduling', 'Project scheduling documents', '02035', 'supabase', false),
    ('Information Technology', 'IT policies and procedures', '02050', 'supabase', false),
    ('Inspection', 'Inspection reports and procedures', '02075', 'hybrid', false),
    ('Public Relations', 'PR and communications', '02100', 'supabase', false),
    ('Quality Assurance', 'QA procedures and reports', '02200', 'supabase', false),
    ('Quality Control', 'QC procedures and reports', '02250', 'supabase', false),
    ('Safety', 'Safety procedures and reports', '02400', 'hybrid', false),
    ('Security', 'Security policies and procedures', '02500', 'supabase', false),
    ('Landscaping', 'Landscaping and environmental', '03000', 'supabase', false)
ON CONFLICT (name) DO UPDATE SET
    page_number = EXCLUDED.page_number,
    storage_type = EXCLUDED.storage_type,
    is_specialist_only = EXCLUDED.is_specialist_only;

-- Step 5: Update existing categories that have Flowise stores to hybrid storage
UPDATE document_categories 
SET storage_type = 'hybrid'
WHERE flowise_store_id IS NOT NULL 
AND storage_type = 'supabase';

-- Step 6: Add category_id column to documents table if it doesn't exist
ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES document_categories(id);

-- Step 7: Backfill category_id for existing documents
UPDATE a_00900_doccontrol_documents d
SET category_id = (
    SELECT c.id 
    FROM document_categories c 
    WHERE c.page_number = d.page_number
    OR c.name ILIKE '%' || d.discipline || '%'
    ORDER BY 
        CASE WHEN c.page_number = d.page_number THEN 1 ELSE 2 END,
        c.name
    LIMIT 1
)
WHERE category_id IS NULL;

-- Step 8: Create a view for easy document category access
CREATE OR REPLACE VIEW document_categories_with_stats AS
SELECT 
    dc.*,
    COUNT(doc.id) as document_count,
    MAX(doc.updated_at) as last_document_update
FROM document_categories dc
LEFT JOIN a_00900_doccontrol_documents doc ON doc.category_id = dc.id
GROUP BY dc.id, dc.name, dc.description, dc.page_number, dc.is_specialist_only, 
         dc.storage_type, dc.flowise_store_id, dc.security_level, dc.access_roles,
         dc.metadata, dc.created_at, dc.updated_at, dc.is_active;

-- Step 9: Update RLS policies for the new table
ALTER TABLE document_categories ENABLE ROW LEVEL SECURITY;

-- Policy for reading categories (all authenticated users can read)
CREATE POLICY "Users can read document categories" ON document_categories
    FOR SELECT USING (auth.role() = 'authenticated');

-- Policy for specialist-only categories (only document control specialists can modify)
CREATE POLICY "Specialists can modify specialist categories" ON document_categories
    FOR ALL USING (
        NOT is_specialist_only 
        OR EXISTS (
            SELECT 1 FROM user_profiles up 
            WHERE up.id = auth.uid() 
            AND up.role = 'document_control_specialist'
        )
    );

-- Step 10: Add triggers for updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_document_categories_updated_at 
    BEFORE UPDATE ON document_categories 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Step 11: Validation queries
DO $$
DECLARE
    category_count INTEGER;
    document_count INTEGER;
    unmapped_docs INTEGER;
BEGIN
    SELECT COUNT(*) INTO category_count FROM document_categories;
    SELECT COUNT(*) INTO document_count FROM a_00900_doccontrol_documents;
    SELECT COUNT(*) INTO unmapped_docs FROM a_00900_doccontrol_documents WHERE category_id IS NULL;
    
    RAISE NOTICE 'Migration Summary:';
    RAISE NOTICE '- Total categories created: %', category_count;
    RAISE NOTICE '- Total documents in system: %', document_count;
    RAISE NOTICE '- Unmapped documents: %', unmapped_docs;
    
    IF unmapped_docs > 0 THEN
        RAISE WARNING 'Some documents could not be mapped to categories. Manual review required.';
    END IF;
END $$;

-- Commit the transaction
COMMIT;

-- Display final results
SELECT 
    'Migration completed successfully' as status,
    COUNT(*) as total_categories,
    COUNT(*) FILTER (WHERE storage_type = 'flowise') as flowise_categories,
    COUNT(*) FILTER (WHERE storage_type = 'supabase') as supabase_categories,
    COUNT(*) FILTER (WHERE storage_type = 'hybrid') as hybrid_categories,
    COUNT(*) FILTER (WHERE is_specialist_only = true) as specialist_categories
FROM document_categories;
