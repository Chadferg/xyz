-- Migration Script: Populate Disciplines from Pages
-- This script migrates existing page data to the enhanced disciplines table

-- First, ensure the disciplines table exists
CREATE TABLE IF NOT EXISTS public.disciplines (
  -- Core Identity
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL, -- Reference to original pages record
  
  -- Basic Info
  name TEXT NOT NULL,
  code TEXT NOT NULL, -- page_prefix (00300, 00400, etc.)
  slug TEXT,
  
  -- Organization & Sector
  organization_id UUID NOT NULL,
  organization_name TEXT,
  sector_id UUID,
  sector_name TEXT,
  
  -- Hierarchy
  parent_discipline_id UUID,
  hierarchy_level INTEGER DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  
  -- Status & Metadata
  is_active BOOLEAN DEFAULT true,
  is_standard_link BOOLEAN DEFAULT false,
  is_virtual BOOLEAN DEFAULT false,
  
  -- Arrays for multi-org support
  organization_ids UUID[] DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(code, organization_id), -- Same code can exist in different orgs
  UNIQUE(name, organization_id) -- Same name can exist in different orgs
);

-- Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_disciplines_org ON disciplines(organization_id);
CREATE INDEX IF NOT EXISTS idx_disciplines_sector ON disciplines(sector_id);
CREATE INDEX IF NOT EXISTS idx_disciplines_code ON disciplines(code);
CREATE INDEX IF NOT EXISTS idx_disciplines_active ON disciplines(is_active);
CREATE INDEX IF NOT EXISTS idx_disciplines_org_ids ON disciplines USING GIN(organization_ids);

-- Clear existing data (for clean migration)
DELETE FROM public.disciplines;

-- Migration: Populate Disciplines from Pages
INSERT INTO disciplines (
  page_id,
  name,
  code,
  slug,
  organization_id,
  organization_name,
  sector_id,
  sector_name,
  parent_discipline_id,
  hierarchy_level,
  display_order,
  is_active,
  is_standard_link,
  is_virtual,
  organization_ids,
  created_at,
  updated_at
)
SELECT 
  p.page_id,
  p.page_name,
  p.page_prefix,
  p.page_slug,
  p.organisation_id,
  p.organisation_name,
  p.sector_id,
  p.sector_name,
  -- Map parent relationships (if parent is also a discipline)
  CASE 
    WHEN pp.page_prefix LIKE '00%' AND pp.page_prefix ~ '^[0-9]{4,5}$' THEN pp.page_id
    ELSE NULL
  END as parent_discipline_id,
  COALESCE(p.hierarchy_level, 0),
  COALESCE(p.display_order, 0),
  COALESCE(p.is_active, true),
  COALESCE(p.is_standard_link, false),
  COALESCE(p.is_virtual, false),
  CASE 
    WHEN p.organisation_ids IS NOT NULL THEN p.organisation_ids::uuid[]
    ELSE ARRAY[p.organisation_id]::uuid[]
  END,
  COALESCE(p.created_at, NOW()),
  COALESCE(p.updated_at, NOW())
FROM pages p
LEFT JOIN pages pp ON p.parent_page_id = pp.page_id
WHERE 
  -- Only migrate discipline-like pages (exclude system pages)
  p.page_prefix NOT IN ('00200', '00300', '03010') -- Exclude utility pages
  AND p.page_prefix NOT LIKE 'E%' -- Exclude email pages
  AND p.page_prefix NOT LIKE 'D%' -- Exclude debug pages
  AND COALESCE(p.is_active, true) = true
  -- Only include pages that look like disciplines (4-5 digit codes)
  AND p.page_prefix ~ '^[0-9]{4,5}$'
ORDER BY p.page_prefix;

-- Verification Queries
SELECT 
  COUNT(*) as total_disciplines,
  COUNT(DISTINCT organization_id) as organizations,
  COUNT(DISTINCT sector_id) as sectors
FROM disciplines;

-- Show sample migrated data
SELECT 
  code,
  name,
  organization_name,
  sector_name,
  is_active
FROM disciplines 
ORDER BY code 
LIMIT 10;

-- Show organization distribution
SELECT 
  organization_name,
  COUNT(*) as discipline_count
FROM disciplines 
GROUP BY organization_name
ORDER BY discipline_count DESC;

-- Show sector distribution
SELECT 
  sector_name,
  COUNT(*) as discipline_count
FROM disciplines 
WHERE sector_name IS NOT NULL
GROUP BY sector_name
ORDER BY discipline_count DESC;
