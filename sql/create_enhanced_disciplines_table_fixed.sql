-- Create enhanced disciplines table for template creation dropdown
-- This replaces the basic version with a comprehensive schema

-- Create enhanced disciplines table with comprehensive schema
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
