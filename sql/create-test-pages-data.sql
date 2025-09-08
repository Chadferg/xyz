-- Create comprehensive test pages data for template creation page
-- Run this in Supabase SQL Editor to populate test pages data

-- Insert test pages that will be used as disciplines
INSERT INTO pages (
    page_id,
    page_prefix,
    page_name,
    page_slug,
    organisation_id,
    organisation_ids,
    sector_id,
    is_active,
    created_at
) VALUES
-- Core Business Pages (will be used as disciplines)
('page-00435', '00435', 'contracts-post-award', 'Contracts Post-Award', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-01200', '01200', 'finance', 'Finance', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00300', '00300', 'construction', 'Construction', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00882', '00882', 'director', 'Director', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-03000', '03000', 'landscaping', 'Landscaping', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-01400', '01400', 'commerce', 'Commerce', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-02025', '02025', 'quantity-surveying', 'Quantity Surveying', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),

-- Engineering Discipline Pages
('page-00850', '00850', 'electrical-engineering', 'Electrical Engineering', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00851', '00851', 'mechanical-engineering', 'Mechanical Engineering', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00852', '00852', 'civil-engineering', 'Civil Engineering', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00853', '00853', 'process-engineering', 'Process Engineering', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00854', '00854', 'structural-engineering', 'Structural Engineering', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00855', '00855', 'architecture', 'Architecture', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00856', '00856', 'quantity-surveying-dept', 'Quantity Surveying Department', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),

-- Management and Support Pages
('page-00857', '00857', 'project-management', 'Project Management', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00858', '00858', 'construction-management', 'Construction Management', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00859', '00859', 'quality-assurance', 'Quality Assurance', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00860', '00860', 'health-safety', 'Health & Safety', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00861', '00861', 'environmental', 'Environmental', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00862', '00862', 'it-communications', 'IT & Communications', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00863', '00863', 'logistics', 'Logistics', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00864', '00864', 'procurement', 'Procurement', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00865', '00865', 'finance-dept', 'Finance Department', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00866', '00866', 'human-resources', 'Human Resources', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00867', '00867', 'legal', 'Legal', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00868', '00868', 'risk-management', 'Risk Management', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00869', '00869', 'operations', 'Operations', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00870', '00870', 'supply-chain', 'Supply Chain', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00871', '00871', 'scheduling', 'Scheduling', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00872', '00872', 'document-control', 'Document Control', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),

-- Exclude these pages (ones that start with E or D or specific prefixes)
('page-E001', 'E001', 'external-contracts', 'External Contracts', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-D001', 'D001', 'deprecated-system', 'Deprecated System', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-00200', '00200', 'commercial', 'Commercial', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW()),
('page-03010', '03010', 'special-projects', 'Special Projects', '90cd635a-380f-4586-a3b7-a09103b6df94', ARRAY['90cd635a-380f-4586-a3b7-a09103b6df94'], NULL, true, NOW())
ON CONFLICT (page_id) DO UPDATE SET
    page_prefix = EXCLUDED.page_prefix,
    page_name = EXCLUDED.page_name,
    page_slug = EXCLUDED.page_slug,
    organisation_id = EXCLUDED.organisation_id,
    organisation_ids = EXCLUDED.organisation_ids,
    sector_id = EXCLUDED.sector_id,
    is_active = EXCLUDED.is_active,
    updated_at = NOW();

-- Verify the data was inserted
SELECT COUNT(*) as total_pages FROM pages;
SELECT page_prefix, page_name FROM pages WHERE page_prefix NOT LIKE 'E%' AND page_prefix NOT LIKE 'D%' AND page_prefix NOT IN ('00200', '03010') ORDER BY page_prefix;
SELECT page_prefix, page_name FROM pages WHERE page_prefix LIKE 'E%' OR page_prefix LIKE 'D%' OR page_prefix IN ('00200', '03010') ORDER BY page_prefix;
