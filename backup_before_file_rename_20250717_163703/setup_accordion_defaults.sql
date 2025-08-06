-- Clear existing data
TRUNCATE accordion_options CASCADE;

-- Reset sequence
ALTER SEQUENCE accordion_options_id_seq RESTART WITH 1;

-- Insert top-level items
INSERT INTO accordion_options (name, parent_id, menu_level, display_order) VALUES
('Home', NULL, 0, 100),
('Administration', NULL, 0, 200),
('Commercial', NULL, 0, 300),
('Construction management', NULL, 0, 400),
('Contracts', NULL, 0, 500),
('Design', NULL, 0, 600),
('Directors', NULL, 0, 700),
('Document control', NULL, 0, 800),
('Environmental', NULL, 0, 900),
('Ethics', NULL, 0, 1000),
('Finance', NULL, 0, 1100),
('Governance', NULL, 0, 1200),
('Health', NULL, 0, 1300),
('Human Resources', NULL, 0, 1400),
('Information Technology', NULL, 0, 1500),
('Landscaping', NULL, 0, 1600),
('Local content', NULL, 0, 1700),
('Logistics', NULL, 0, 1800),
('Operations', NULL, 0, 1900),
('Other parties', NULL, 0, 2000),
('Procurement', NULL, 0, 2100),
('Project controls', NULL, 0, 2200),
('Public relations', NULL, 0, 2300),
('Quality Assurance', NULL, 0, 2400),
('Quality Control', NULL, 0, 2500),
('Safety', NULL, 0, 2600),
('Security', NULL, 0, 2700);

-- Insert Contracts sub-items
WITH contracts_id AS (SELECT id FROM accordion_options WHERE name = 'Contracts')
INSERT INTO accordion_options (name, parent_id, menu_level, display_order)
SELECT 'Pre-award', id, 1, 510 FROM contracts_id
UNION ALL
SELECT 'Post-award', id, 1, 520 FROM contracts_id;

-- Insert Design sub-items
WITH design_id AS (SELECT id FROM accordion_options WHERE name = 'Design')
INSERT INTO accordion_options (name, parent_id, menu_level, display_order)
SELECT 'Architectural', id, 1, 610 FROM design_id
UNION ALL
SELECT 'Chemical engineering', id, 1, 620 FROM design_id
UNION ALL
SELECT 'Civil engineering', id, 1, 630 FROM design_id
UNION ALL
SELECT 'Electrical engineering', id, 1, 640 FROM design_id
UNION ALL
SELECT 'Mechanical engineering', id, 1, 650 FROM design_id;

-- Insert Directors sub-items
WITH directors_id AS (SELECT id FROM accordion_options WHERE name = 'Directors')
INSERT INTO accordion_options (name, parent_id, menu_level, display_order)
SELECT 'Board of Directors', id, 1, 710 FROM directors_id
UNION ALL
SELECT 'Director: Construction', id, 1, 720 FROM directors_id
UNION ALL
SELECT 'Director: Contracts', id, 1, 730 FROM directors_id
UNION ALL
SELECT 'Director: Engineering', id, 1, 740 FROM directors_id
UNION ALL
SELECT 'Director: Finance', id, 1, 750 FROM directors_id
UNION ALL
SELECT 'Director: HSE (Health, Safety, and Environment)', id, 1, 760 FROM directors_id
UNION ALL
SELECT 'Director: Logistics', id, 1, 770 FROM directors_id
UNION ALL
SELECT 'Director: Procurement', id, 1, 780 FROM directors_id
UNION ALL
SELECT 'Director: Project', id, 1, 790 FROM directors_id;
