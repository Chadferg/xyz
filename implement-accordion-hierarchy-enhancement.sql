-- ACCORDION HIERARCHY ENHANCEMENT
-- This script adds hierarchy management capabilities to the accordion system

-- 1. Add hierarchy management columns to accordion_sections
ALTER TABLE accordion_sections 
ADD COLUMN IF NOT EXISTS hierarchy_level INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_virtual BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS icon_class TEXT;

-- 2. Add hierarchy management columns to pages
ALTER TABLE pages
ADD COLUMN IF NOT EXISTS hierarchy_level INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_standard_link BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_virtual BOOLEAN DEFAULT false;

-- 3. Create section_hierarchy table for better hierarchy management
CREATE TABLE IF NOT EXISTS section_hierarchy (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_section_key TEXT REFERENCES accordion_sections(section_key),
  child_section_key TEXT REFERENCES accordion_sections(section_key),
  display_order INTEGER,
  is_virtual BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 4. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_section_hierarchy_parent ON section_hierarchy(parent_section_key);
CREATE INDEX IF NOT EXISTS idx_section_hierarchy_child ON section_hierarchy(child_section_key);
CREATE INDEX IF NOT EXISTS idx_accordion_sections_hierarchy_level ON accordion_sections(hierarchy_level);
CREATE INDEX IF NOT EXISTS idx_pages_hierarchy_level ON pages(hierarchy_level);
CREATE INDEX IF NOT EXISTS idx_pages_parent_page_id ON pages(parent_page_id);

-- 5. Update existing Directors sections to proper hierarchy structure
-- Set the main Directors section (00876) as level 0
UPDATE accordion_sections 
SET hierarchy_level = 0 
WHERE section_key = 'accordion-button-00876';

-- Mark individual Director sections as virtual children (level 1)
UPDATE accordion_sections 
SET hierarchy_level = 1, is_virtual = true
WHERE section_key IN (
  'accordion-button-00875',
  'accordion-button-00880',
  'accordion-button-00882',
  'accordion-button-00883',
  'accordion-button-00884',
  'accordion-button-00885',
  'accordion-button-00886',
  'accordion-button-00888',
  'accordion-button-00889',
  'accordion-button-00890',
  'accordion-button-00895',
  'accordion-button-00884-1'
);

-- 6. Create hierarchy relationships for Directors sections
-- Clear existing relationships for Directors
DELETE FROM section_hierarchy 
WHERE parent_section_key = 'accordion-button-00876' 
   OR child_section_key IN (
     'accordion-button-00875', 'accordion-button-00880', 'accordion-button-00882',
     'accordion-button-00883', 'accordion-button-00884', 'accordion-button-00885',
     'accordion-button-00886', 'accordion-button-00888', 'accordion-button-00889',
     'accordion-button-00890', 'accordion-button-00895', 'accordion-button-00884-1'
   );

-- Insert proper hierarchy relationships
INSERT INTO section_hierarchy (parent_section_key, child_section_key, display_order, is_virtual)
SELECT 
  'accordion-button-00876' as parent_section_key,
  section_key as child_section_key,
  display_order,
  true as is_virtual
FROM accordion_sections 
WHERE section_key IN (
  'accordion-button-00875', 'accordion-button-00880', 'accordion-button-00882',
  'accordion-button-00883', 'accordion-button-00884', 'accordion-button-00885',
  'accordion-button-00886', 'accordion-button-00888', 'accordion-button-00889',
  'accordion-button-00890', 'accordion-button-00895', 'accordion-button-00884-1'
)
ON CONFLICT DO NOTHING;

-- 7. Update pages hierarchy levels
-- Set main Directors page to level 0
UPDATE pages 
SET hierarchy_level = 0 
WHERE page_prefix = '00876' AND parent_page_id IS NULL;

-- Set Director child pages to level 1
UPDATE pages 
SET hierarchy_level = 1, is_virtual = true
WHERE page_prefix IN ('00880', '00882', '00883', '00884', '00885', '00886', '00888', '00889', '00890', '00895')
   AND parent_page_id = '3b4cbf24-7909-4fcf-bac0-239c76427174';

-- 8. Mark standard links
UPDATE pages 
SET is_standard_link = true
WHERE page_prefix IN ('00200', '03010'); -- All Documents, Email Management

-- 9. Verify the changes
SELECT 'Hierarchy columns added to accordion_sections' as status;
SELECT 'Hierarchy columns added to pages' as status;
SELECT 'Section hierarchy table created' as status;
SELECT 'Indexes created' as status;
SELECT 'Directors hierarchy updated' as status;

-- Show updated Directors sections
SELECT section_key, title, hierarchy_level, is_virtual, display_order 
FROM accordion_sections 
WHERE section_key LIKE '%008%'
ORDER BY display_order;

-- Show updated Directors pages
SELECT page_prefix, page_name, hierarchy_level, is_virtual, parent_page_id, display_order
FROM pages 
WHERE page_prefix LIKE '%008%'
ORDER BY display_order;
