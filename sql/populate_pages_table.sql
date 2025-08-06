-- Populate the pages table with sample data
-- This script adds sample pages to different sectors for testing

-- First, let's get the sector IDs (these are from the current database)
-- Contractor: 8965e2e0-47b3-47c4-b6a4-1157508430e1 (20000-29999)
-- Engineering Procurement Construction: 1bf36038-31d9-4fe9-87c7-03a9843acc9a (10000-19999)
-- Engineering Procurement Construction Management: d823e44c-844b-4a2e-9b10-9356d497dc2b (200-9999)
-- Global: 02477804-5d5b-416f-9068-33db504807b9 (0-199)
-- Judicial: 02477804-5d5b-416f-9068-33db504807b8 (30000-39999)

-- Insert sample pages for Contractor sector (20000-29999)
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('20001', 'Contractor Dashboard', 'contractor-dashboard', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'org-contractor-uuid'),
('20002', 'Project Management', 'project-management', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'org-contractor-uuid'),
('20003', 'Resource Planning', 'resource-planning', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'org-contractor-uuid'),
('20004', 'Equipment Management', 'equipment-management', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'org-contractor-uuid'),
('20005', 'Subcontractor Management', 'subcontractor-management', '8965e2e0-47b3-47c4-b6a4-1157508430e1', 'org-contractor-uuid');

-- Insert sample pages for Engineering Procurement Construction sector (10000-19999)
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('10001', 'EPC Overview', 'epc-overview', '1bf36038-31d9-4fe9-87c7-03a9843acc9a', 'org-epc-uuid'),
('10002', 'Engineering Design', 'engineering-design', '1bf36038-31d9-4fe9-87c7-03a9843acc9a', 'org-epc-uuid'),
('10003', 'Procurement Management', 'procurement-management', '1bf36038-31d9-4fe9-87c7-03a9843acc9a', 'org-epc-uuid'),
('10004', 'Construction Planning', 'construction-planning', '1bf36038-31d9-4fe9-87c7-03a9843acc9a', 'org-epc-uuid');

-- Insert sample pages for Judicial sector (30000-39999)
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('30001', 'Legal Dashboard', 'legal-dashboard', '02477804-5d5b-416f-9068-33db504807b8', 'org-judicial-uuid'),
('30002', 'Contract Review', 'contract-review', '02477804-5d5b-416f-9068-33db504807b8', 'org-judicial-uuid'),
('30003', 'Compliance Monitoring', 'compliance-monitoring', '02477804-5d5b-416f-9068-33db504807b8', 'org-judicial-uuid'),
('30004', 'Legal Documentation', 'legal-documentation', '02477804-5d5b-416f-9068-33db504807b8', 'org-judicial-uuid');

-- Insert sample pages for Global sector (0-199) - these should be visible to all organizations
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('00101', 'Global Dashboard', 'global-dashboard', '02477804-5d5b-416f-9068-33db504807b9', 'Templates - All'),
('00102', 'System Settings', 'system-settings', '02477804-5d5b-416f-9068-33db504807b9', 'Templates - All'),
('00103', 'User Management', 'user-management', '02477804-5d5b-416f-9068-33db504807b9', 'Templates - All');

-- Insert sample pages for EPCM sector (200-9999) - visible to EPCM organizations
INSERT INTO public.pages (page_prefix, page_name, page_slug, sector_id, organization_id) VALUES
('00201', 'EPCM Dashboard', 'epcm-dashboard', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organisations - EPCM'),
('00202', 'Project Controls', 'project-controls', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organisations - EPCM'),
('00203', 'Risk Management', 'risk-management', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organisations - EPCM'),
('00204', 'Quality Assurance', 'quality-assurance', 'd823e44c-844b-4a2e-9b10-9356d497dc2b', 'Organisations - EPCM');
