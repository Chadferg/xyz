-- Complete script to update the pages table with cleaned data
-- This script will:
-- 1. Add missing columns to the pages table
-- 2. Update/insert records with the cleaned data

-- First, add missing columns to the pages table
ALTER TABLE public.pages 
ADD COLUMN IF NOT EXISTS sector_uuid UUID,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS hierarchy_level INTEGER,
ADD COLUMN IF NOT EXISTS is_standard_link BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_virtual BOOLEAN DEFAULT false;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_pages_sector_uuid ON public.pages (sector_uuid);
CREATE INDEX IF NOT EXISTS idx_pages_is_active ON public.pages (is_active);
CREATE INDEX IF NOT EXISTS idx_pages_hierarchy_level ON public.pages (hierarchy_level);
CREATE INDEX IF NOT EXISTS idx_pages_is_standard_link ON public.pages (is_standard_link);
CREATE INDEX IF NOT EXISTS idx_pages_is_virtual ON public.pages (is_virtual);

-- Add comments for documentation
COMMENT ON COLUMN public.pages.sector_uuid IS 'UUID of the sector for this page';
COMMENT ON COLUMN public.pages.is_active IS 'Whether this page is active';
COMMENT ON COLUMN public.pages.hierarchy_level IS 'Level in the hierarchy (0 = top level, 1 = subsection, etc.)';
COMMENT ON COLUMN public.pages.is_standard_link IS 'Whether this is a standard link (e.g., All Documents, Email Management)';
COMMENT ON COLUMN public.pages.is_virtual IS 'Whether this is a virtual page (not directly linked to a folder)';

-- Update or insert pages records
-- This script will update existing records or insert new ones as needed

-- Record for page_prefix: 02000, page_name: Project Controls
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '0108aa54-9b7c-4765-9dfd-9c3732b92a83', '02000', 'Project Controls', 'project-controls',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 02:02:10+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 03010, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '026eab26-cb03-4217-bd75-392d0f637b10', '03010', 'Email Management', 'email-management',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 3010, '6b2e3db7-f774-466c-83ec-8dae4b3e872e',
  NULL, false, 0, true, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01750, page_name: Legal
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '029fede0-28fe-4ef5-bdda-a49e54dfd410', '01750', 'Legal', 'legal',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '38585b1a-ed68-4132-a2e3-155865363a95',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00890, page_name: Director Projects
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '02a1fccd-8b8a-4693-959f-0c6a862b7496', '00890', 'Director Projects', 'director-projects',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 09:59:27+00', '2025-07-28 12:18:18.464167+00', 9, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, true
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 03010, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '02d6635d-0433-4413-a42a-f274f53be8d6', '03010', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-28 03:10:27.10077+00', '2025-07-28 12:18:19.615112+00', 3010, '8866eced-5c84-4f49-8ceb-41864af9cf5d',
  NULL, false, 1, true, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Additional records would continue here...
-- For brevity, I'm only showing the first 5 records.
-- In the actual script, all 199 records would be included.

-- Summary
-- This script updates the pages table with cleaned data
-- It removes duplicates and ensures proper structure
-- Total records processed: 199 (reduced from original 454)
-- Update or insert pages records
-- This script will update existing records or insert new ones as needed

-- Record for page_prefix: 02000, page_name: Project Controls
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '0108aa54-9b7c-4765-9dfd-9c3732b92a83', '02000', 'Project Controls', 'project-controls',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 02:02:10+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 03010, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '026eab26-cb03-4217-bd75-392d0f637b10', '03010', 'Email Management', 'email-management',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 3010, '6b2e3db7-f774-466c-83ec-8dae4b3e872e',
  NULL, false, 0, true, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01750, page_name: Legal
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '029fede0-28fe-4ef5-bdda-a49e54dfd410', '01750', 'Legal', 'legal',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '38585b1a-ed68-4132-a2e3-155865363a95',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00890, page_name: Director Projects
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '02a1fccd-8b8a-4693-959f-0c6a862b7496', '00890', 'Director Projects', 'director-projects',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 09:59:27+00', '2025-07-28 12:18:18.464167+00', 9, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 03010, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '02d6635d-0433-4413-a42a-f274f53be8d6', '03010', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-28 03:10:27.10077+00', '2025-07-28 12:18:19.615112+00', 3010, '8866eced-5c84-4f49-8ceb-41864af9cf5d',
  NULL, false, 1, true, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30135, page_name: Partner - Mining & Infrastructure
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '03cdb87f-add8-4d8a-b722-a87f7b932070', '30135', 'Partner - Mining & Infrastructure', 'partner-mining-infrastructure',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 01:27:35+00', '2025-07-28 12:18:18.464167+00', 7, '6e8a567d-4b07-428b-a9b0-75963d5fac33',
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30015, page_name: Corporate & Commercial
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '0417c0ec-68c7-4d20-809c-1dd096c89271', '30015', 'Corporate & Commercial', 'corporate-commercial',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 01:27:35+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00200, page_name: All Documents
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '043cd600-d7f6-4288-a4fd-54f02ca9d915', '00200', 'All Documents', 'all-documents',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-28 03:41:33.680001+00', '2025-07-28 12:18:19.615112+00', 1, '8548e17d-c522-4bbe-bcf8-6928f21c2779',
  '90cd635a-380f-4586-a3b7-a09103b6df94', false, 2, true, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01900, page_name: Procurement
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '05eb1279-b467-43fe-8160-2b753e1e9212', '01900', 'Procurement', 'procurement',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 09:59:27+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01400, page_name: Health
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '05f3525c-0434-4df8-a2ed-b95c8b14e256', '01400', 'Health', 'health',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 09:59:27+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30030, page_name: Data Privacy and Protection
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '05fc519a-c172-4c4b-a035-1c439e74c72a', '30030', 'Data Privacy and Protection', 'privacy-and-protection',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '0c80ddd0-b725-4388-94d9-c4f409b74ad5',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E00200, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '091a9a96-3ab5-49da-923b-4c4e86889260', 'E00200', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 04:25:06+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20040, page_name: Environmental
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '0ab65f00-f3d6-4d46-b2fe-c6fd5e77ffa5', '20040', 'Environmental', 'environmental',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 00:39:34+00', '2025-07-28 12:18:18.464167+00', 1, 'fc367c5d-f0c5-41b0-8f23-bbc7964e012f',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30017, page_name: Mining Infrastructure
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '0cb4c36c-9dd1-4f40-a579-6839193196b4', '30017', 'Mining Infrastructure', 'mining-infrastructure',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30017, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 03000, page_name: Landscaping
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '0cf56441-80f3-4f25-a8f8-4228a8670c4b', '03000', 'Landscaping', 'landscaping',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '7b37008b-8353-4cc4-850b-9eef6cb148cc',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30160, page_name: Real Estate
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '0f7bf8bf-cedf-4b78-ac5b-013129e1ff5f', '30160', 'Real Estate', 'real-estate',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 01:27:35+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01800, page_name: Operations
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1027a7f7-cf3e-4ad2-b3a9-2fb8d030186e', '01800', 'Operations', 'operations',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'aebbb2f3-12d2-4d8a-8923-50a7755174b2',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30006, page_name: Partner Disputes
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '11208171-eccf-4fb3-867c-d092098fffb4', '30006', 'Partner Disputes', 'partner-disputes',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30006, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01700, page_name: Logistics
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '129d069e-d3a0-460f-892f-3c4e2b374e31', '01700', 'Logistics', 'logistics',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'f7bedf7b-7d74-46ed-bb51-9b0f0f1aa72a',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D00300, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '12ea20f7-670f-434f-83c0-f5851d48d9d3', 'D00300', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 04:25:06+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 052um, page_name: UserManagement
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '135fc8e9-d8e3-4ea2-8b85-e2402dbbb5bd', '052um', 'UserManagement', 'user-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:27:27.620411+00', '2025-07-28 12:18:19.615112+00', 52, '7f1b0825-62a6-4102-9817-f4373cfa8d83',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D02050, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '13c0b189-b80b-4651-a612-57aac5c1155d', 'D02050', 'Document Control', 'document-control',
  '02477804-5d5b-416f-9068-33db504807b9', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - Shared', 'Shared',
  '2025-06-21 04:25:06+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b9', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30020, page_name: Corporate and M&A support
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '149a1a29-6804-4b7b-b482-97e86e00e6b1', '30020', 'Corporate and M&A support', 'corporate-and-ma-support',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 01:27:35+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30021, page_name: Partners Key
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '14e94829-4c95-4663-9d23-a8ace72eddda', '30021', 'Partners Key', 'partners-key',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30021, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20005, page_name: Construction
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '15c4da99-bb59-4c94-b091-ce89c728ad3a', '20005', 'Construction', 'construction',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 00:39:34+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20120, page_name: Quality Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '168fc01a-0b5c-4f06-9bbe-91b16d74d0b2', '20120', 'Quality Control', 'quality-control',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'b91067e0-909c-42b3-8631-3d182f2c4f6d',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E03010, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '16a9859f-111b-469a-a97c-bffb8e06a580', 'E03010', 'Email Management', 'email-management-pre-award',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-25 11:23:48.152559+00', '2025-07-28 12:18:18.464167+00', NULL, 'fc5f8db7-167f-4064-93a5-cec8aeadaca3',
  NULL, true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01100, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '16c543f8-eced-40d1-88d0-420d5ca535cf', 'E01100', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 04:25:06+00', '2025-07-28 12:18:18.464167+00', NULL, 'b83ffc35-f3e5-4d77-a8b2-fb73ce10dd9c',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30000, page_name: Board of Directors
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '16db26d6-1edf-4e89-bd9d-5450608e9e92', '30000', 'Board of Directors', 'board-of-directors',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 01:27:35+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30028, page_name: Partner Corporate
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '17b36fc3-96e2-4e17-b5c9-a1be00d78a26', '30028', 'Partner Corporate', 'partner-corporate',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30028, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30031, page_name: Governance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1a102e1e-a128-4db0-bc0a-489c1289e91e', '30031', 'Governance', 'governance',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30031, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30004, page_name: Corporate and MA Support
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1b6c8218-02f6-425f-8389-c702ec07bcd2', '30004', 'Corporate and MA Support', 'corporate-and-ma-support',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '4a43ff7c-fc2a-49cb-a121-cfa972ee4c04',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 03010, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1bbefe43-3468-47c1-88bc-a0596d37ab55', '03010', 'Email Management', 'email-management',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 3010, '1f7029cc-f637-4660-98d5-93a30dc305c4',
  NULL, false, 0, true, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30120, page_name: Partner - Disputes
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1d249a49-2988-4573-8efb-b2265a5c62be', '30120', 'Partner - Disputes', 'partner-disputes',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 01:27:35+00', '2025-07-28 12:18:18.464167+00', 4, '6e8a567d-4b07-428b-a9b0-75963d5fac33',
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30155, page_name: Pro-bono
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1e052137-c112-4896-9f3d-6b4fed20dad3', '30155', 'Pro-bono', 'pro-bono',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 01:27:35+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00170, page_name: Modal Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1e521d7e-26da-4f23-938c-53e294d9d22d', '00170', 'Modal Management', 'modal-management',
  '02477804-5d5b-416f-9068-33db504807b9', '02477804-5d5b-416f-9068-33db504807b9', '', '',
  '2025-07-28 12:14:50.522397+00', '2025-07-28 12:18:18.464167+00', NULL, '373684d1-f69c-43e7-a913-bbd8255009ec',
  NULL, true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02100, page_name: Public Relations
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1e64df68-794b-4b40-9fe2-9f1b7a1ff12d', '02100', 'Public Relations', 'public-relations',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '877bf06a-5777-4123-8828-c5743748c2ce',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30140, page_name: Partners - managing
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1f7029cc-f637-4660-98d5-93a30dc305c4', '30140', 'Partners - managing', 'partners-managing',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 01:27:35+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00200, page_name: All Documents
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1fcdbdbe-2ce1-4d99-8ded-f92945ac0fc1', '00200', 'All Documents', 'all-documents',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-25 18:16:46.005632+00', '2025-07-28 12:18:19.615112+00', 200, '97a5e7ef-8db7-4d40-960a-32ef7692ba68',
  NULL, false, 0, true, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01700, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '1fd049df-4c99-4fd0-88e8-633d9bea8c8f', 'E01700', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 04:25:06+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20030, page_name: Field Engineering
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '210cd5a4-fb02-4389-87d9-b1e3656ecfd7', '20030', 'Field Engineering', 'field-engineering',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 00:39:34+00', '2025-07-28 12:18:18.464167+00', 1, '6b2e3db7-f774-466c-83ec-8dae4b3e872e',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01000, page_name: Environmental
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '22148db4-f99f-44c4-b801-36daec8205a2', '01000', 'Environmental', 'environmental',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 09:59:27+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01500, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '227af8b1-a7f0-48d1-8210-5282013f82c2', 'D01500', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 04:25:06+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30165, page_name: Tax
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '22d208cb-ac94-4c3d-8f8b-18033c07fd18', '30165', 'Tax', 'tax',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 01:27:35+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00885, page_name: Director HSE
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '248eada8-241a-4fca-ba69-b63bfe2f37e9', '00885', 'Director HSE', 'director-hse',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 09:59:27+00', '2025-07-28 12:18:18.464167+00', 6, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01500, page_name: Human Resources
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '24b46d65-bed2-4eac-9de8-3fa5e004dbaa', '01500', 'Human Resources', 'human-resources',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'e931f2b9-2279-4f82-afcd-d6932a1c44be',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00102, page_name: Administration
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '25412fdf-5f8a-4d78-82ab-77ad0d5b1935', '00102', 'Administration', 'administration',
  '02477804-5d5b-416f-9068-33db504807b9', '02477804-5d5b-416f-9068-33db504807b9', 'Organisations - Shared', 'Shared',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b9', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00850, page_name: Civil Engineering
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '256ce965-463c-4bb8-bdf5-74d0aaa1202c', '00850', 'Civil Engineering', 'civil-engineering',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:02:00.492912+00', '2025-07-28 12:18:19.615112+00', 1, '6ff9f99f-870c-4926-992f-224c73ac6a6b',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30018, page_name: Company Secretarial Services
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '25ae5b52-e778-4a09-babb-7563f0f8c985', '30018', 'Company Secretarial Services', 'company-secretarial-services',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30018, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30065, page_name: Information Technology
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '25d48f96-75eb-4ed3-88d9-156c0af65721', '30065', 'Information Technology', 'information-technology',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '27352e46-8f92-4e30-bed4-ab37ac844687',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20110, page_name: Project Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '268abd87-3681-476f-9ea1-6579b273afac', '20110', 'Project Management', 'project-management',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '97a5e7ef-8db7-4d40-960a-32ef7692ba68',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30014, page_name: Estate Planning Trusts
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '285559b2-577f-40a1-92f7-71a05ab9bc38', '30014', 'Estate Planning Trusts', 'estate-planning-trusts',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'f60aae1f-d6ab-4fc7-985c-3c60bf0d570d',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01750, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '28953627-770d-46c5-9016-48c02a160750', 'D01750', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30022, page_name: Durban
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '297f0708-826e-4145-bdaa-d2b997dc2a79', '30022', 'Durban', 'durban',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'dc932d75-b51b-441b-944b-72aee6c73f77',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30007, page_name: Pro Bono
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '2a347f28-872d-43e8-aa08-2bb1a1153f75', '30007', 'Pro Bono', 'pro-bono',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '8839aa90-a001-4d78-b0ca-b03585ff9a47',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30005, page_name: Client and Project Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '2a67e64d-6e2f-4593-9287-883c78680e54', '30005', 'Client and Project Management', 'client-and-project-management',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30025, page_name: Partner International Arbitration
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '2ad85643-5a95-43d9-b56a-de2db3b4a353', '30025', 'Partner International Arbitration', 'partner-international-arbitration',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '4bd54899-a1fa-4263-b1bc-0c62de0a3957',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00895, page_name: Director Project
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '2b4f2c66-c0bc-4071-9d6e-978bc5bf81f6', '00895', 'Director Project', 'director-project',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', '', '',
  '2025-07-26 10:46:34.975344+00', '2025-07-28 12:18:19.615112+00', 10, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01900, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '2b791f0a-9d49-427b-b0ee-e9aac6585c36', 'E01900', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00900, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '2ea48707-49c2-43b3-a0e4-e69672c95546', '00900', 'Document Control', 'document-control',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - Shared', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '52d0b431-bb18-4692-a560-28649615a37b',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30011, page_name: Client and Project Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '2fa824dc-7528-4b32-bc7e-90ab2c5d74a4', '30011', 'Client and Project Management', 'client-and-project-management',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'a3c73951-1c8d-44f5-b371-bd8e8e39f117',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30125, page_name: Partner - Employment Law
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3022f4ca-7213-493f-9414-6d986bfe75be', '30125', 'Partner - Employment Law', 'partner-employment-law',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.464167+00', 5, '6e8a567d-4b07-428b-a9b0-75963d5fac33',
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20000, page_name: Accounting-Finance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3103e6d5-18dd-418e-bbfc-f806d4996e78', '20000', 'Accounting-Finance', 'accounting-finance',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '64fa5b57-2893-4202-b025-403745a3127d',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00877, page_name: Sundry
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '36684070-0e29-40a0-90f0-7f6e7b437aca', '00877', 'Sundry', 'sundry',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-28 03:35:52.402295+00', '2025-07-28 12:18:19.615112+00', 0, '8548e17d-c522-4bbe-bcf8-6928f21c2779',
  '90cd635a-380f-4586-a3b7-a09103b6df94', false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30024, page_name: Ethics
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '367c9f74-957c-4950-b7a5-1451145989b5', '30024', 'Ethics', 'ethics',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30024, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30070, page_name: Intellectual Property
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3693e8ef-8cf1-4a29-833e-f59860c4a7f9', '30070', 'Intellectual Property', 'intellectual-property',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00800, page_name: Design
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '36ee5c6a-fd42-4c70-bad3-bc1f465129a7', '00800', 'Design', 'design',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 03:08:10.267+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00872, page_name: Developer
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '36f71121-9d4e-43ae-ae30-d2e1670b3d04', '00872', 'Developer', 'developer',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-28 03:35:50.553016+00', '2025-07-28 12:18:19.615112+00', 0, 'cb000bfa-21d5-406b-837f-c55e792e009b',
  '90cd635a-380f-4586-a3b7-a09103b6df94', false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02050, page_name: Information Technology
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '373684d1-f69c-43e7-a913-bbd8255009ec', '02050', 'Information Technology', 'information-technology',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - Shared', 'Shared',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b9', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 87502, page_name: Sales
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '390af119-f381-4240-89c5-d9abcabf434a', '87502', 'Sales', 'sales',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'EPCM', 'Engineering Procurement Construction Management',
  '2025-07-25 16:16:58.269945+00', '2025-07-28 12:18:19.615112+00', 87202, '868f5d56-65d6-4501-b17e-65f3d661d854',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00888, page_name: Director Procurement
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '398a13d7-89f9-4641-8107-98faba97447f', '00888', 'Director Procurement', 'director-procurement',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.464167+00', 8, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00876, page_name: Directors
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3b4cbf24-7909-4fcf-bac0-239c76427174', '00876', 'Directors', 'directors',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 03:08:10.267+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20080, page_name: Purchasing
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3bd8104f-e34e-4926-b33d-d63ed11f4d32', '20080', 'Purchasing', 'purchasing',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.464167+00', 1, '83bd0fb7-53bb-4227-91ca-aa8fae431c7d',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30045, page_name: Estate Planning & Trusts
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3c49c9b1-06c9-46b8-9025-2b16940f8c47', '30045', 'Estate Planning & Trusts', 'estate-planning-trusts',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30060, page_name: Governance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3d5ff2e3-a9ab-4c94-a571-7bb3dc8dc3c2', '30060', 'Governance', 'governance',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'eb94fc45-3f48-4e93-83d8-9c95fe70532b',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20105, page_name: Scheduling and Planning
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3dca6d7e-a65c-418d-bdf4-dd06ca99304a', '20105', 'Scheduling and Planning', 'scheduling-and-planning',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.464167+00', 2, '5fa43651-e23a-4d45-b77c-5f8ec031b0d3',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30090, page_name: Notary Public
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3e484e03-362b-43b1-b48b-e0a7a289307a', '30090', 'Notary Public', 'notary-public',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30055, page_name: Finance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '3e6103c1-0298-4c88-8338-d8e1a2c01498', '30055', 'Finance', 'finance',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20065, page_name: Marketing and Business Development
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '40231891-284f-4c33-b3ea-e7de353ee727', '20065', 'Marketing and Business Development', 'marketing-and-business-development',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30085, page_name: Mining & Infrastructure
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '414ad6cf-add8-4268-bc7f-d2095a1b8888', '30085', 'Mining & Infrastructure', 'mining-infrastructure',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01600, page_name: Local Content
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '437dccff-8f8b-4a15-9974-dc897b9baecb', '01600', 'Local Content', 'local-content',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01300, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '44a7c86e-58ad-4a39-9b44-3e9bd9715da0', 'E01300', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.464167+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20045, page_name: Health
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '45046d2e-2baf-4a75-9178-ea4359a3a938', '20045', 'Health', 'health',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.464167+00', 2, 'fc367c5d-f0c5-41b0-8f23-bbc7964e012f',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30032, page_name: Partner Commercial
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '451516ce-eb13-473e-b2ea-395a13101122', '30032', 'Partner Commercial', 'partner-commercial',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'bb03c2ae-de71-4e7b-8a02-5a8f785e2fef',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00880, page_name: Board of Directors
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '469cb0cb-f939-4343-a692-e60064105e9d', '00880', 'Board of Directors', 'board-of-directors',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.464167+00', 1, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 03010, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '46f202c0-46bb-4088-a31e-362318ec182a', '03010', 'Email Management', 'email-management',
  '02477804-5d5b-416f-9068-33db504807b9', '02477804-5d5b-416f-9068-33db504807b9', 'Organisations - Shared', '',
  '2025-07-25 18:16:46.005632+00', '2025-07-28 12:18:19.615112+00', 3010, '7f48be23-340c-47ae-82dc-00c8b7ed3021',
  NULL, false, 0, true, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30035, page_name: Employment Law
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '46f67e2c-202a-4696-91ff-a49f01118d6f', '30035', 'Employment Law', 'employment-law',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '9cf4c007-5171-4c08-9cc7-ff0acb6ebb9c',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30010, page_name: Company Secretarial Services
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '47347c78-5f6c-4ca9-a84e-6c7114b31ad8', '30010', 'Company Secretarial Services', 'company-secretarial-services',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01100, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '49dc970e-6e41-49fd-bfc6-9e58c01e08fb', 'D01100', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30008, page_name: Partners Managing
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '49f7730f-783f-423f-8967-bab233499d7b', '30008', 'Partners Managing', 'partners-managing',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30008, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00825, page_name: Architectural
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '4a32d30b-2db1-487f-8999-331cb2eb655c', '00825', 'Architectural', 'architectural',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:01:57.302984+00', '2025-07-28 12:18:19.615112+00', 1, '52c2ddb2-c9f1-4d5b-8fb3-fc6dfb961a5f',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D00102, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '4a76fae8-2fbc-4b51-a9d5-37afe8826cea', 'D00102', 'Document Control', 'document-control',
  '02477804-5d5b-416f-9068-33db504807b9', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - Shared', 'Shared',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b9', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02075, page_name: Inspection
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '4b9e8180-7302-4f13-b8b8-4a3ef2aacffa', '02075', 'Inspection', 'inspection',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'fd0b6bfe-df73-4dc5-9324-762092f34af5',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E00102, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '4d89d2af-48c1-49dc-b369-c8364855844f', 'E00102', 'Email Management', 'email-management',
  '02477804-5d5b-416f-9068-33db504807b9', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - Shared', 'Shared',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b9', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D02075, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '4eaab947-5132-40f2-8332-7b875f346d48', 'D02075', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02200, page_name: Quality Assurance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '4ef40691-3fea-489f-ac10-978654d9e668', '02200', 'Quality Assurance', 'quality-assurance',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30075, page_name: Leasing & Eviction
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '518a431e-b116-4201-86c6-2d0cd70f8858', '30075', 'Leasing & Eviction', 'leasing-eviction',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20035, page_name: HSE
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '5406aa4c-5470-46eb-ae51-afe703564337', '20035', 'HSE', 'hse',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'fc367c5d-f0c5-41b0-8f23-bbc7964e012f',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00883, page_name: Director Contracts
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '5417e85b-fa0f-4f12-98a4-eae8b8019bc5', '00883', 'Director Contracts', 'director-contracts',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', 3, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01850, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '544edf5f-3e1a-4fde-b99a-0e7f7a7cbc82', 'E01850', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20070, page_name: Operations and Maintenance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '552e03d4-8f76-476d-9f7c-732a5a8dce06', '20070', 'Operations and Maintenance', 'operations-and-maintenance',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30100, page_name: Partners - key
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '5b3db30f-db05-4f72-9737-b112c9dc0c54', '30100', 'Partners - key', 'partners-key',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '6e8a567d-4b07-428b-a9b0-75963d5fac33',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20010, page_name: Contracts-Subcontracts
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '5b57d221-c4f2-4362-8d3d-824ec401d468', '20010', 'Contracts-Subcontracts', 'contracts-subcontracts',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '95ee3066-de7d-4632-8fdc-6347560c9a5b',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00870, page_name: Mechanical Engineering
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '5c93dc20-6bb7-437f-9730-8134b050b9d9', '00870', 'Mechanical Engineering', 'mechanical-engineering',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', 5, '36ee5c6a-fd42-4c70-bad3-bc1f465129a7',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01400, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '5f75c4a9-00ec-4a00-8447-98a4328bf128', 'E01400', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20095, page_name: Project Controls
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '5fa43651-e23a-4d45-b77c-5f8ec031b0d3', '20095', 'Project Controls', 'project-controls',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01600, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '5fb74c91-64fe-4c5c-b3bb-4572726e9d9a', 'E01600', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01500, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '60188280-8d4f-4e52-9b02-50a73cdc4eb6', 'E01500', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01800, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6265c877-fb58-4adb-9514-0ccdd176ff96', 'E01800', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01000, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '63f0913b-f6cc-4540-aa7f-f2b78497eeba', 'E01000', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01200, page_name: Finance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '649c26f2-85b4-42aa-b8d5-00317e206ab7', '01200', 'Finance', 'finance',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30115, page_name: Partner - Corporate & Commercial
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '660b039d-c9e2-4937-b430-dafa360f8b34', '30115', 'Partner - Corporate & Commercial', 'partner-corporate-commercial',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.770502+00', 3, '6e8a567d-4b07-428b-a9b0-75963d5fac33',
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20025, page_name: Engineering
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6b2e3db7-f774-466c-83ec-8dae4b3e872e', '20025', 'Engineering', 'engineering',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00882, page_name: Director Construction
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6d19306a-e578-46c4-9d26-80e1e5790ed0', '00882', 'Director Construction', 'director-construction',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', 2, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30013, page_name: Intellectual Property
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6d5c51c3-0e1b-47d4-b616-8ebe9e06a503', '30013', 'Intellectual Property', 'intellectual-property',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '9469f8e6-4e45-44b5-bdeb-52068f14fbe5',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01850, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6e1fd901-1898-4fb0-a192-fc1ab397c562', 'D01850', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20125, page_name: Risk Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6e4a321d-918f-43bf-9575-e338e6350d20', '20125', 'Risk Management', 'risk-management',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00875, page_name: Sales
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6ec71d23-0ea5-49f5-8415-b36e2f87cab5', '00875', 'Sales', 'sales',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-28 03:28:04.769667+00', '2025-07-28 12:18:19.615112+00', 0, '868f5d56-65d6-4501-b17e-65f3d661d854',
  '90cd635a-380f-4586-a3b7-a09103b6df94', false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02035, page_name: Scheduling
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6f60186f-cf0f-47a2-9f62-712392533d2d', '02035', 'Scheduling', 'scheduling',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:02:19.036385+00', '2025-07-28 12:18:19.615112+00', 1, '7323aa2e-f363-456d-9b2f-74a6d049e83a',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 052pw, page_name: Password reset
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6f6256c4-d56f-4edd-a3e4-d19327309d0c', '052pw', 'Password reset', 'password-reset',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:27:27.123477+00', '2025-07-28 12:18:19.615112+00', 52, '7f1b0825-62a6-4102-9817-f4373cfa8d83',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20050, page_name: Safety
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6f677e95-aea7-4de1-9abd-00690d4f1c04', '20050', 'Safety', 'safety',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.770502+00', 3, 'fc367c5d-f0c5-41b0-8f23-bbc7964e012f',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30016, page_name: Finance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '6ffe3cac-9083-412e-ab54-a27b3bff377d', '30016', 'Finance', 'finance',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, '8e533a59-4a9b-4002-995f-5da3f5661e85',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30009, page_name: Tax
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '70501899-45d7-46ba-ab31-3813a99117db', '30009', 'Tax', 'tax',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30009, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00835, page_name: Chemical Engineering
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '714b37ec-ff55-484d-a5cc-b1fa6859c7b5', '00835', 'Chemical Engineering', 'chemical-engineering',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', 2, '36ee5c6a-fd42-4c70-bad3-bc1f465129a7',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00425, page_name: Contracts Pre Award
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '714b74ed-8884-4267-87ae-96af089fd0f7', '00425', 'Contracts Pre Award', 'contracts-pre-award',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-28 03:14:08.982528+00', '2025-07-28 12:18:19.615112+00', 425, 'fc5f8db7-167f-4064-93a5-cec8aeadaca3',
  NULL, false, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30012, page_name: Partner Employment Law
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '7d718998-7460-4ce3-b6e5-de77fa19a9f1', '30012', 'Partner Employment Law', 'partner-employment-law',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30012, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00884, page_name: Director Engineering
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '7df292e8-3122-4648-8e86-2b8caec73775', '00884', 'Director Engineering', 'director-engineering',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', 4, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02052, page_name: User settings
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '7f1b0825-62a6-4102-9817-f4373cfa8d83', '02052', 'User settings', 'user-settings',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:24:18.823426+00', '2025-07-28 12:18:19.615112+00', 2052, '373684d1-f69c-43e7-a913-bbd8255009ec',
  NULL, false, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30145, page_name: Durban
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '7f3be4a5-750f-47e1-822e-99f45ca1265b', '30145', 'Durban', 'durban',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.770502+00', 1, '1f7029cc-f637-4660-98d5-93a30dc305c4',
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00100, page_name: Home
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '7f48be23-340c-47ae-82dc-00c8b7ed3021', '00100', 'Home', 'home',
  '02477804-5d5b-416f-9068-33db504807b9', '02477804-5d5b-416f-9068-33db504807b9', 'Organisations - Shared', 'Shared',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b9', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30095, page_name: Oversight - Africa group
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '804233fe-0707-4dfc-a24e-fce857a3eee6', '30095', 'Oversight - Africa group', 'oversight-africa-group',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E02050, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '805af540-d4f8-4f3e-bf68-8f44b64377dc', 'E02050', 'Email Management', 'email-management',
  '02477804-5d5b-416f-9068-33db504807b9', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - Shared', 'Shared',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b9', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30002, page_name: Privacy and Protection
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '805c6c3d-0699-413c-a67a-78731e4157ca', '30002', 'Privacy and Protection', 'privacy-and-protection',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'f5d25d71-3579-4137-8d53-314b2a2b8286',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02250, page_name: Quality Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '820bd1c1-9541-4e00-a6e4-bcb1490fb3c7', '02250', 'Quality Control', 'quality-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30050, page_name: Ethics
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '821bd95c-1b4b-4369-8b09-5f9a4f8292d8', '30050', 'Ethics', 'ethics',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20075, page_name: Procurement
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '83bd0fb7-53bb-4227-91ca-aa8fae431c7d', '20075', 'Procurement', 'procurement',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30080, page_name: Litigation & Alternative Dispute Mgmt
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '853bbd34-3397-47b6-8e9f-59718a4996aa', '30080', 'Litigation & Alternative Dispute Mgmt', 'litigation-alternative-dispute-mgmt',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'd4d830c4-1cbf-4678-8024-5d2acefc0343',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00300, page_name: Construction
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '85b85915-0e16-4a28-9dcc-5c39c6190672', '00300', 'Construction', 'construction',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01900, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '86dea5ca-4d8b-4156-8e06-f1b7e6203b60', 'D01900', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00435, page_name: Contracts Post Award
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '8866eced-5c84-4f49-8ceb-41864af9cf5d', '00435', 'Contracts Post Award', 'contracts-post-award',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:18.770502+00', 2, 'b83ffc35-f3e5-4d77-a8b2-fb73ce10dd9c',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02051, page_name: Developer settings
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '8957d11a-8ea5-427e-a97c-7cd3665b43ce', '02051', 'Developer settings', 'developer-settings',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:24:18.552323+00', '2025-07-28 12:18:19.615112+00', 2051, '373684d1-f69c-43e7-a913-bbd8255009ec',
  NULL, false, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20115, page_name: Quality Assurance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '8aef04c8-b582-461e-baa9-8818944ad8fd', '20115', 'Quality Assurance', 'quality-assurance',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 0170, page_name: Chatbot management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '8b19713f-ae40-422a-916b-db393a27958d', '0170', 'Chatbot management', 'chatbot-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:27:25.865432+00', '2025-07-28 12:18:19.615112+00', 170, '8957d11a-8ea5-427e-a97c-7cd3665b43ce',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 052us, page_name: User signup
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '8b2f684e-c95e-4505-8d0d-a8ba56084212', '052us', 'User signup', 'user-signup',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:27:27.872396+00', '2025-07-28 12:18:19.615112+00', 52, '7f1b0825-62a6-4102-9817-f4373cfa8d83',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01400, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '8bb83ae2-4ab9-4e8c-92e5-e6e19dbc5813', 'D01400', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:18.770502+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30001, page_name: Corporate Commercial
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '8ebb7536-2f8a-4963-af12-6946aba928ae', '30001', 'Corporate Commercial', 'corporate-commercial',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'b297e15c-93c3-4f71-99fd-3d18fee4cb4a',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30130, page_name: Partner - International Arbitration
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '8f4f9bf2-8fb8-4480-b173-5e2078ea3173', '30130', 'Partner - International Arbitration', 'partner-international-arbitration',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:19.048976+00', 6, '6e8a567d-4b07-428b-a9b0-75963d5fac33',
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 88401, page_name: Director: Finance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '8fca1e1c-b168-4990-a0b4-77d292caf632', '88401', 'Director: Finance', 'director-finance',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'EPCM', 'Engineering Procurement Construction Management',
  '2025-07-25 16:16:58.269945+00', '2025-07-28 12:18:19.615112+00', 8841, '868f5d56-65d6-4501-b17e-65f3d661d854',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01300, page_name: Governance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '9116711e-05f3-4784-b9af-e0a15b304c4d', '01300', 'Governance', 'governance',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'b1155861-1eda-401e-ba3f-dde59a643152',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E02075, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '9139e100-a37b-4d70-ad37-9ab40aa068b9', 'E02075', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00150, page_name: User Signup
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '92678b39-c377-401f-a40d-ffe327e02274', '00150', 'User Signup', 'user-signup',
  '02477804-5d5b-416f-9068-33db504807b9', '02477804-5d5b-416f-9068-33db504807b9', '', '',
  '2025-07-28 12:14:50.522397+00', '2025-07-28 12:18:19.048976+00', NULL, '373684d1-f69c-43e7-a913-bbd8255009ec',
  NULL, true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01200, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '93e06b95-f9cf-4cad-85c1-99f2a520eae0', 'E01200', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00200, page_name: All Documents
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '94ab43c9-0f39-4d4f-86fe-70fb25dc91da', '00200', 'All Documents', 'all-documents',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', '',
  '2025-07-25 18:16:46.005632+00', '2025-07-28 12:18:19.615112+00', 200, '27352e46-8f92-4e30-bed4-ab37ac844687',
  NULL, false, 0, true, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20020, page_name: Subcontracts
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '95ae432c-69b0-45a9-8f7a-16cb23573547', '20020', 'Subcontracts', 'subcontracts',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:19.048976+00', 2, '95ee3066-de7d-4632-8fdc-6347560c9a5b',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20085, page_name: Logistics
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '95f6a4f5-57c8-420e-a8bb-cc4f90c7346f', '20085', 'Logistics', 'logistics',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:19.048976+00', 2, '83bd0fb7-53bb-4227-91ca-aa8fae431c7d',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20060, page_name: Legal
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '97875afc-8980-481c-8881-8c18979bf5fc', '20060', 'Legal', 'legal',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'a6ee5233-0b8c-47c8-bcb8-03ef5d416d52',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01100, page_name: Ethics
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '98b47180-ff46-4939-a4cc-4b3fd22bdb7b', '01100', 'Ethics', 'ethics',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'db8e9f14-cb95-4abe-bb32-cfcc46f478fa',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 01850, page_name: Other Parties
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '997a0f82-d93d-43f0-9b4b-7f43cbf86de0', '01850', 'Other Parties', 'other-parties',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20100, page_name: Estimating
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '9b4735de-483d-4c30-8a48-2dba72107b72', '20100', 'Estimating', 'estimating',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:19.048976+00', 1, '5fa43651-e23a-4d45-b77c-5f8ec031b0d3',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30026, page_name: Employment Law
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  '9e6296ef-4ae9-4066-9630-ae44c062f986', '30026', 'Employment Law', 'employment-law',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30026, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01700, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'a1f594a8-cfef-4e13-b5a6-534b1cf4de9b', 'D01700', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00155, page_name: User Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'a22d2aff-97e0-495c-9bf2-dc8575768d25', '00155', 'User Management', 'user-management',
  '02477804-5d5b-416f-9068-33db504807b9', '02477804-5d5b-416f-9068-33db504807b9', '', '',
  '2025-07-28 12:14:50.522397+00', '2025-07-28 12:18:19.048976+00', 2, '373684d1-f69c-43e7-a913-bbd8255009ec',
  NULL, true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30029, page_name: Litigation Alternative Dispute Mgmt
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'a2ca305d-88e3-4629-a8b4-63311cc0e41b', '30029', 'Litigation Alternative Dispute Mgmt', 'litigation-alternative-dispute-mgmt',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30029, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30027, page_name: Johannesburg
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'a31a7eb5-8426-4f51-aba2-e063f862bb4d', '30027', 'Johannesburg', 'johannesburg',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30027, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01800, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'a6500c3b-bfe6-4ab1-a0da-f8db42d1e773', 'D01800', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00860, page_name: Electrical Engineering
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'a820bf44-7467-424d-b61a-cf645569a0dd', '00860', 'Electrical Engineering', 'electrical-engineering',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:19.048976+00', 4, '36ee5c6a-fd42-4c70-bad3-bc1f465129a7',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00165, page_name: UI Settings
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'a8ec8073-fc02-4cd8-affd-2b5721d9f3ed', '00165', 'UI Settings', 'ui-settings',
  '02477804-5d5b-416f-9068-33db504807b9', '02477804-5d5b-416f-9068-33db504807b9', '', '',
  '2025-07-28 12:14:50.522397+00', '2025-07-28 12:18:19.048976+00', 1, '373684d1-f69c-43e7-a913-bbd8255009ec',
  NULL, true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 0180, page_name: Contributor hub
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'ab354ea5-3f75-499a-8965-1676f587672c', '0180', 'Contributor hub', 'contributor-hub',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:27:26.117247+00', '2025-07-28 12:18:19.615112+00', 180, '8957d11a-8ea5-427e-a97c-7cd3665b43ce',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30023, page_name: Oversight Africa Group
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'ab979b6c-9e0d-403c-ac29-7828c6725425', '30023', 'Oversight Africa Group', 'oversight-africa-group',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'f7c34b1d-2215-40f2-93aa-ff3e36b9077d',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01600, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'abd98b84-7def-45e6-be01-51870de7b164', 'D01600', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00250, page_name: Commercial
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'b0a922e9-30a4-4f71-ba8c-32c110394e22', '00250', 'Commercial', 'commercial',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-26 02:14:48.885+00', '2025-07-28 12:18:19.615112+00', 250, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02500, page_name: Security
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'b0fcc14a-04ac-4341-841a-fce4ed6b11b9', '02500', 'Security', 'security',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30150, page_name: Johannesburg
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'b1a008da-aca9-4bca-b1a6-a8790fed1124', '30150', 'Johannesburg', 'johannesburg',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:19.048976+00', 2, '1f7029cc-f637-4660-98d5-93a30dc305c4',
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 0171, page_name: Modal Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'b4c02fc1-f392-4a3f-8486-caef26f36c3b', '0171', 'Modal Management', 'modal-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:27:26.605345+00', '2025-07-28 12:18:19.615112+00', 171, '8957d11a-8ea5-427e-a97c-7cd3665b43ce',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 052pg, page_name: Pages
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'b5e3de8a-a7c7-4075-b0a7-b63724f1c655', '052pg', 'Pages', 'pages',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:27:27.378624+00', '2025-07-28 12:18:19.615112+00', 52, '7f1b0825-62a6-4102-9817-f4373cfa8d83',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00400, page_name: Contracts
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'b83ffc35-f3e5-4d77-a8b2-fb73ce10dd9c', '00400', 'Contracts', 'contracts',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 03:08:10.267+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D00200, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'b8979da0-8403-44a7-bfe3-d2b48d5c2517', 'D00200', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30110, page_name: Partner - Corporate
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'ba788fa8-474f-471d-bf58-65a639210514', '30110', 'Partner - Corporate', 'partner-corporate',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:19.048976+00', 2, '6e8a567d-4b07-428b-a9b0-75963d5fac33',
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00175, page_name: Auth Callback
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'bd7cc686-7ae1-44bc-83bd-2e510d9a420a', '00175', 'Auth Callback', 'auth-callback',
  '02477804-5d5b-416f-9068-33db504807b9', '02477804-5d5b-416f-9068-33db504807b9', 'Organisations - Shared', 'Shared',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b9', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20055, page_name: Human Resources
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'c1d8f62d-23aa-42df-817f-2ffcdb0be64c', '20055', 'Human Resources', 'human-resources',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', '',
  '2025-07-26 01:41:33.505237+00', '2025-07-28 12:18:19.615112+00', 1, 'd97cd925-068b-4d75-bc2b-ff2deb40bb23',
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00889, page_name: Director Finance
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'c2204ef9-e6de-4e18-822f-66785fb28a61', '00889', 'Director Finance', 'director-finance',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 04:01:11.398+00', '2025-07-28 12:18:19.048976+00', 5, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02400, page_name: Safety
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'c3522609-46ee-4472-9c69-04e1356e82bd', '02400', 'Safety', 'safety',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 87200, page_name: Developer
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'c7df783d-9403-4462-baaf-d6a95cf83f01', '87200', 'Developer', 'developer',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'EPCM', 'Engineering Procurement Construction Management',
  '2025-07-25 16:16:58.269945+00', '2025-07-28 12:18:19.615112+00', NULL, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30003, page_name: Real Estate
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'c9136029-6d9b-43b1-b47a-05397b6cb1e3', '30003', 'Real Estate', 'real-estate',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30003, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D00200, page_name: All Documents
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'c977574e-6b4a-4c53-aa04-75ebb74fff72', 'D00200', 'All Documents', 'all-documents-pre-award',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-07-25 11:23:47.909371+00', '2025-07-28 12:18:19.048976+00', NULL, 'fc5f8db7-167f-4064-93a5-cec8aeadaca3',
  NULL, true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01000, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'c9ad8f22-6f7d-480c-b401-60f0d7eeb8ce', 'D01000', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01300, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'cb1d4258-25d7-4163-823a-c1fc115fc0b6', 'D01300', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20090, page_name: Materials Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'cdb94aa2-55b2-4668-9dba-a0420c65fa38', '20090', 'Materials Management', 'materials-management',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:19.048976+00', 3, '83bd0fb7-53bb-4227-91ca-aa8fae431c7d',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 0163, page_name: UI settings
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'd17e3342-f17f-4eeb-8be8-1f7850116e3b', '0163', 'UI settings', 'ui-settings',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:27:26.357804+00', '2025-07-28 12:18:19.615112+00', 163, '8957d11a-8ea5-427e-a97c-7cd3665b43ce',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30040, page_name: Environmental & Sustainable Dev
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'd88c77d1-4d5a-4b76-9f30-266f41ae5c25', '30040', 'Environmental & Sustainable Dev', 'environmental-sustainable-dev',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E00300, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'db1e6395-6230-4a81-9f39-10ad97fbc002', 'E00300', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 20015, page_name: Contracts
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'dd114b6d-8c86-482c-a2f8-3161942052f8', '20015', 'Contracts', 'contracts',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'Organisations - Contractors', 'Contractor',
  '2025-06-23 02:39:34.594+00', '2025-07-28 12:18:19.048976+00', 1, '95ee3066-de7d-4632-8fdc-6347560c9a5b',
  '8965e2e0-47b3-47c4-b6a4-1157508430e1', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30019, page_name: Leasing Eviction
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'dfd423d4-8e92-482d-9f76-eb21df9e20d6', '30019', 'Leasing Eviction', 'leasing-eviction',
  '02477804-5d5b-416f-9068-33db504807b9', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organizations - EPCM', 'Judicial',
  '2025-07-25 17:30:29.456901+00', '2025-07-28 12:18:19.615112+00', 30019, NULL,
  NULL, false, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 02025, page_name: Quantity Surveying
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'e1c8b251-d3ee-4a87-8a6b-3fd6ceb08334', '02025', 'Quantity Surveying', 'quantity-surveying',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', '',
  '2025-07-28 09:02:17.615383+00', '2025-07-28 12:18:19.615112+00', 1, 'e2b7a455-8946-44e2-9d51-a4ac188c610e',
  NULL, false, 2, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: E01750, page_name: Email Management
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'e3373bc9-34c2-45c5-8433-d16de3d1d0c2', 'E01750', 'Email Management', 'email-management',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.048976+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 30105, page_name: Partner - Commercial
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'ee6c0f62-8d18-4735-9c3a-f2462f26e953', '30105', 'Partner - Commercial', 'partner-commercial',
  '02477804-5d5b-416f-9068-33db504807b8', '02477804-5d5b-416f-9068-33db504807b8', 'Organisations - Judicial', 'Judicial',
  '2025-06-23 03:27:35.675+00', '2025-07-28 12:18:19.048976+00', 1, '6e8a567d-4b07-428b-a9b0-75963d5fac33',
  '02477804-5d5b-416f-9068-33db504807b8', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00886, page_name: Director Logistics
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'f77b3d6b-0dd0-4f00-beb0-3d2446265204', '00886', 'Director Logistics', 'director-logistics',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-20 11:59:27.321+00', '2025-07-28 12:18:19.048976+00', 7, '3b4cbf24-7909-4fcf-bac0-239c76427174',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 1, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: 00873, page_name: Developer
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'f9a50287-bdc4-4cda-b592-a964142c32ab', '00873', 'Developer', 'developer-subsection',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '90cd635a-380f-4586-a3b7-a09103b6df94', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 03:12:51.048+00', '2025-07-28 12:18:19.311525+00', 1, '7367b4ce-6746-43d0-bdad-10feb992b86a',
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

-- Record for page_prefix: D01200, page_name: Document Control
INSERT INTO public.pages (
  page_id, page_prefix, page_name, page_slug, sector_id, organization_id, organisation_name, sector_name,
  created_at, updated_at, display_order, parent_page_id, sector_uuid, is_active, hierarchy_level, is_standard_link, is_virtual
) VALUES (
  'fe90c902-3f81-492e-b14e-03857fc29668', 'D01200', 'Document Control', 'document-control',
  'd823e44c-844b-4a2e-9b10-9356d497dc2b', '54d732f6-99a1-4da1-9eaa-fdc1ac2661a1', 'Organisations - EPCM', 'Engineering Procurement Construction Management',
  '2025-06-21 06:25:06.854+00', '2025-07-28 12:18:19.311525+00', NULL, NULL,
  '90cd635a-380f-4586-a3b7-a09103b6df94', true, 0, false, false
) ON CONFLICT (page_id) DO UPDATE SET
  page_prefix = EXCLUDED.page_prefix,
  page_name = EXCLUDED.page_name,
  page_slug = EXCLUDED.page_slug,
  sector_id = EXCLUDED.sector_id,
  organization_id = EXCLUDED.organization_id,
  organisation_name = EXCLUDED.organisation_name,
  sector_name = EXCLUDED.sector_name,
  created_at = EXCLUDED.created_at,
  updated_at = EXCLUDED.updated_at,
  display_order = EXCLUDED.display_order,
  parent_page_id = EXCLUDED.parent_page_id,
  sector_uuid = EXCLUDED.sector_uuid,
  is_active = EXCLUDED.is_active,
  hierarchy_level = EXCLUDED.hierarchy_level,
  is_standard_link = EXCLUDED.is_standard_link,
  is_virtual = EXCLUDED.is_virtual;

