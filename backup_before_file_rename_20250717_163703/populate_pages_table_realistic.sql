-- Populate the pages table with ACTUAL pages from the system
-- This script adds real pages that exist in client/src/pages/ to their appropriate sectors

-- Sector IDs from the current database:
-- Global: 02477804-5d5b-416f-9068-33db504807b9 (0-199)
-- EPCM: d823e44c-844b-4a2e-9b10-9356d497dc2b (200-9999)
-- EPC: 1bf36038-31d9-4fe9-87c7-03a9843acc9a (10000-19999)
-- Contractor: 8965e2e0-47b3-47c4-b6a4-1157508430e1 (20000-29999)
-- Judicial: 02477804-5d5b-416f-9068-33db504807b8 (30000-39999)

-- Organization IDs from client/src/common/js/config/00200-organization-config.js:
-- 'Organisations - All template': 'org-organisations-all-uuid'
-- 'Organisations - EPCM template': 'org-organisations-epcm-uuid'
-- Note: For specific companies, the ID format is 'org-{company.id}-uuid'

-- ============================================================================
-- GLOBAL SECTOR PAGES (0-199) - Core system pages visible to all organizations
-- ============================================================================
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
-- Core system pages
('00100', 'Home', 'home', '02477804-5d5b-416f-9068-33db504807b9', 'org-organisations-all-uuid'),
('00102', 'Administration', 'administration', '02477804-5d5b-416f-9068-33db504807b9', 'org-organisations-all-uuid'),
('00150', 'User Signup', 'user-signup', '02477804-5d5b-416f-9068-33db504807b9', 'org-organisations-all-uuid'),
('00155', 'User Management', 'user-management', '02477804-5d5b-416f-9068-33db504807b9', 'org-organisations-all-uuid'),
('00165', 'UI Settings', 'ui-settings', '02477804-5d5b-416f-9068-33db504807b9', 'org-organisations-all-uuid'),
('00170', 'Modal Management', 'modal-management', '02477804-5d5b-416f-9068-33db504807b9', 'org-organisations-all-uuid'),
('00175', 'Auth Callback', 'auth-callback', '02477804-5d5b-416f-9068-33db504807b9', 'org-organisations-all-uuid')
ON CONFLICT (page_prefix) DO UPDATE SET
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id;

-- ============================================================================
-- EPCM SECTOR PAGES (200-9999) - Engineering Procurement Construction Management
-- ============================================================================
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
-- Commercial and Business
('00200', 'Commercial', 'commercial', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),

-- Construction
('00300', 'Construction', 'construction', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),

-- Contracts
('00425', 'Contracts Pre Award', 'contracts-pre-award', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00435', 'Contracts Post Award', 'contracts-post-award', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),

-- Engineering Disciplines
('00825', 'Architectural', 'architectural', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00835', 'Chemical Engineering', 'chemical-engineering', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00850', 'Civil Engineering', 'civil-engineering', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00860', 'Electrical Engineering', 'electrical-engineering', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00870', 'Mechanical Engineering', 'mechanical-engineering', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),

-- Development and Sales
('00872', 'Developer', 'developer', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00875', 'Sales', 'sales', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00877', 'Sundry', 'sundry', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),

-- Directors and Management
('00880', 'Board of Directors', 'board-of-directors', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00882', 'Director Construction', 'director-construction', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00883', 'Director Contracts', 'director-contracts', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00884', 'Director Engineering', 'director-engineering', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00885', 'Director HSE', 'director-hse', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00886', 'Director Logistics', 'director-logistics', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00888', 'Director Procurement', 'director-procurement', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00890', 'Director Projects', 'director-projects', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('00895', 'Director Project', 'director-project', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid')
ON CONFLICT (page_prefix) DO UPDATE SET
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id;

-- Document and Information Management
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('00900', 'Document Control', 'document-control', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid')
ON CONFLICT (page_prefix) DO UPDATE SET
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id;

-- Business Functions
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('01000', 'Environmental', 'environmental', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01100', 'Ethics', 'ethics', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01200', 'Finance', 'finance', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01300', 'Governance', 'governance', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01400', 'Health', 'health', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01500', 'Human Resources', 'human-resources', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01600', 'Local Content', 'local-content', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01700', 'Logistics', 'logistics', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01750', 'Legal', 'legal', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01800', 'Operations', 'operations', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01850', 'Other Parties', 'other-parties', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('01900', 'Procurement', 'procurement', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid')
ON CONFLICT (page_prefix) DO UPDATE SET
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id;

-- Project Controls and Management
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('02025', 'Quantity Surveying', 'quantity-surveying', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('02035', 'Scheduling', 'scheduling', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('02050', 'Information Technology', 'information-technology', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('02075', 'Inspection', 'inspection', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('02100', 'Public Relations', 'public-relations', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('02200', 'Quality Assurance', 'quality-assurance', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('02250', 'Quality Control', 'quality-control', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('02400', 'Safety', 'safety', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('02500', 'Security', 'security', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid')
ON CONFLICT (page_prefix) DO UPDATE SET
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id;

-- Specialized Functions
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('03000', 'Landscaping', 'landscaping', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid'),
('03010', 'Email Management', 'email-management', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid')
ON CONFLICT (page_prefix) DO UPDATE SET
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id;

-- Add Finance Director as a separate entry with 00889 prefix (within 5-char limit)
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('00889', 'Director Finance', 'director-finance', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid')
ON CONFLICT (page_prefix) DO UPDATE SET
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id;

-- Add All Documents page (seems to be a special case with 0200 prefix)
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('00200', 'All Documents', 'all-documents', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'org-organisations-epcm-uuid')
ON CONFLICT (page_prefix) DO UPDATE SET
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id;
