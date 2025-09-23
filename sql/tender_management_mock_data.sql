-- =============================================
-- TENDER MANAGEMENT - MOCK DATA INSERTION
-- Execute this file AFTER the main setup
-- =============================================

-- Insert 10 sample tenders
INSERT INTO tenders (
  tender_number,
  title,
  description,
  tender_type,
  procurement_method,
  status,
  priority,
  estimated_value,
  currency,
  bid_submission_deadline,
  scope_of_work,
  location,
  procurement_officer_id,
  eligibility_requirements,
  bid_security_amount,
  payment_terms,
  delivery_timeline,
  created_by
) VALUES
(
  'TND-2025-002',
  'Construction Materials Supply',
  'Supply of construction materials for infrastructure development project',
  'goods',
  'open',
  'published',
  'high',
  150000.00,
  'USD',
  CURRENT_DATE + INTERVAL '45 days',
  'Supply of cement, steel reinforcement, aggregates, and other construction materials',
  'Johannesburg, South Africa',
  gen_random_uuid(),
  'Valid construction license, minimum 3 years experience, ISO certification',
  5000.00,
  '30% advance payment, 70% upon delivery',
  '60 days from contract award',
  gen_random_uuid()
),
(
  'TND-2025-003',
  'IT Infrastructure Upgrade',
  'Complete upgrade of IT infrastructure including servers, networking equipment, and software',
  'goods',
  'restricted',
  'draft',
  'medium',
  250000.00,
  'USD',
  CURRENT_DATE + INTERVAL '60 days',
  'Supply and installation of servers, switches, routers, and enterprise software licenses',
  'Cape Town, South Africa',
  gen_random_uuid(),
  'Cisco/Microsoft certification preferred, minimum 5 years IT infrastructure experience',
  7500.00,
  '20% advance, 50% upon installation, 30% after commissioning',
  '90 days from contract award',
  gen_random_uuid()
),
(
  'TND-2025-004',
  'Security Services Contract',
  'Provision of security guard services for office complex',
  'services',
  'open',
  'published',
  'medium',
  80000.00,
  'USD',
  CURRENT_DATE + INTERVAL '30 days',
  '24/7 security guard services, access control, CCTV monitoring',
  'Durban, South Africa',
  gen_random_uuid(),
  'PSIRA registered company, minimum 10 security personnel, armed response capability',
  3000.00,
  'Monthly payments based on services rendered',
  '12 months from contract start',
  gen_random_uuid()
),
(
  'TND-2025-005',
  'Office Cleaning Services',
  'Daily cleaning services for corporate office building',
  'services',
  'open',
  'published',
  'low',
  45000.00,
  'USD',
  CURRENT_DATE + INTERVAL '25 days',
  'Daily office cleaning, waste management, maintenance of common areas',
  'Pretoria, South Africa',
  gen_random_uuid(),
  'Valid cleaning company registration, minimum 2 years experience, liability insurance',
  1500.00,
  'Monthly payments in arrears',
  '24 months from contract award',
  gen_random_uuid()
),
(
  'TND-2025-006',
  'Vehicle Fleet Maintenance',
  'Comprehensive maintenance services for company vehicle fleet',
  'services',
  'restricted',
  'draft',
  'high',
  120000.00,
  'USD',
  CURRENT_DATE + INTERVAL '40 days',
  'Regular maintenance, repairs, parts supply for 50+ vehicle fleet',
  'Multiple locations, South Africa',
  gen_random_uuid(),
  'AA/DEKRA approved workshop, minimum 5 years fleet maintenance experience',
  4000.00,
  'Monthly payments based on work completed',
  '36 months from contract award',
  gen_random_uuid()
),
(
  'TND-2025-007',
  'Solar Panel Installation',
  'Design and installation of solar power system for office building',
  'works',
  'open',
  'published',
  'high',
  300000.00,
  'USD',
  CURRENT_DATE + INTERVAL '50 days',
  'Design, supply, and installation of complete solar power system including panels, inverters, and batteries',
  'Johannesburg, South Africa',
  gen_random_uuid(),
  'SAPVIA registered installer, electrical COC certification, minimum 3MW installation experience',
  10000.00,
  '25% advance, 50% upon installation, 25% after commissioning',
  '120 days from contract award',
  gen_random_uuid()
),
(
  'TND-2025-008',
  'Catering Services Contract',
  'Corporate catering services for meetings and events',
  'services',
  'open',
  'published',
  'medium',
  60000.00,
  'USD',
  CURRENT_DATE + INTERVAL '35 days',
  'Daily lunch catering, meeting refreshments, event catering services',
  'Cape Town, South Africa',
  gen_random_uuid(),
  'Valid food handling certificate, minimum 3 years catering experience, health department compliance',
  2000.00,
  'Monthly invoicing with 30-day payment terms',
  '12 months from contract award',
  gen_random_uuid()
),
(
  'TND-2025-009',
  'ERP System Implementation',
  'Implementation of enterprise resource planning system',
  'services',
  'restricted',
  'draft',
  'high',
  400000.00,
  'USD',
  CURRENT_DATE + INTERVAL '75 days',
  'ERP system implementation, customization, training, and support',
  'National rollout, South Africa',
  gen_random_uuid(),
  'SAP/Oracle certified partner, minimum 10 ERP implementations, industry experience',
  12000.00,
  '20% advance, 40% upon milestones, 40% after go-live',
  '18 months from contract award',
  gen_random_uuid()
),
(
  'TND-2025-010',
  'Office Furniture Supply',
  'Supply and installation of office furniture for new premises',
  'goods',
  'open',
  'published',
  'medium',
  75000.00,
  'USD',
  CURRENT_DATE + INTERVAL '40 days',
  'Workstations, chairs, meeting room furniture, filing cabinets, reception furniture',
  'Durban, South Africa',
  gen_random_uuid(),
  'Minimum 5 years furniture supply experience, delivery and installation capability',
  2500.00,
  '50% advance payment, 50% upon delivery',
  '45 days from contract award',
  gen_random_uuid()
),
(
  'TND-2025-011',
  'Digital Marketing Services',
  'Comprehensive digital marketing campaign management',
  'services',
  'open',
  'published',
  'low',
  90000.00,
  'USD',
  CURRENT_DATE + INTERVAL '30 days',
  'Social media management, SEO optimization, content creation, PPC campaigns',
  'Remote with monthly meetings',
  gen_random_uuid(),
  'Google Ads certification, minimum 4 years digital marketing experience, portfolio required',
  3000.00,
  'Monthly retainer payments',
  '12 months from contract award',
  gen_random_uuid()
)
ON CONFLICT (tender_number) DO NOTHING;

-- Insert tender items for each tender
INSERT INTO tender_items (
  tender_id,
  item_number,
  description,
  quantity,
  unit,
  estimated_unit_price,
  estimated_total_price,
  specifications
)
SELECT
  t.id,
  'ITEM-001',
  'Premium Cement 50kg bags',
  1000,
  'bags',
  85.00,
  85000.00,
  'Portland cement, SABS approved, 50kg bags'
FROM tenders t
WHERE t.tender_number = 'TND-2025-002'
ON CONFLICT DO NOTHING;

INSERT INTO tender_items (
  tender_id,
  item_number,
  description,
  quantity,
  unit,
  estimated_unit_price,
  estimated_total_price,
  specifications
)
SELECT
  t.id,
  'ITEM-002',
  'Steel Reinforcement Bars Y12',
  5000,
  'meters',
  25.00,
  125000.00,
  'High tensile steel bars, 12mm diameter, SABS approved'
FROM tenders t
WHERE t.tender_number = 'TND-2025-002'
ON CONFLICT DO NOTHING;

INSERT INTO tender_items (
  tender_id,
  item_number,
  description,
  quantity,
  unit,
  estimated_unit_price,
  estimated_total_price,
  specifications
)
SELECT
  t.id,
  'ITEM-003',
  'Sawn Timber Pine 38x114mm',
  2000,
  'meters',
  45.00,
  90000.00,
  'Structural pine timber, SABS approved, kiln dried, grade S5'
FROM tenders t
WHERE t.tender_number = 'TND-2025-002'
ON CONFLICT DO NOTHING;

INSERT INTO tender_items (
  tender_id,
  item_number,
  description,
  quantity,
  unit,
  estimated_unit_price,
  estimated_total_price,
  specifications
)
SELECT
  t.id,
  'ITEM-004',
  'Plywood Sheets 18mm',
  500,
  'sheets',
  180.00,
  90000.00,
  'Marine grade plywood, 18mm thick, 2440x1220mm sheets'
FROM tenders t
WHERE t.tender_number = 'TND-2025-002'
ON CONFLICT DO NOTHING;

INSERT INTO tender_items (
  tender_id,
  item_number,
  description,
  quantity,
  unit,
  estimated_unit_price,
  estimated_total_price,
  specifications
)
SELECT
  t.id,
  'ITEM-005',
  'Roof Trusses Timber',
  100,
  'units',
  850.00,
  85000.00,
  'Prefabricated roof trusses, pine timber, 6m span, SABS approved'
FROM tenders t
WHERE t.tender_number = 'TND-2025-002'
ON CONFLICT DO NOTHING;

-- Insert evaluation criteria for each tender
INSERT INTO tender_evaluation (
  tender_id,
  criterion_name,
  criterion_description,
  weightage,
  max_score,
  evaluation_method,
  is_mandatory
)
SELECT
  t.id,
  'Price Competitiveness',
  'Most competitive pricing structure',
  35.0,
  100.0,
  'scoring',
  true
FROM tenders t
WHERE t.tender_number IN ('TND-2025-002', 'TND-2025-003', 'TND-2025-004', 'TND-2025-005', 'TND-2025-006')
ON CONFLICT DO NOTHING;

INSERT INTO tender_evaluation (
  tender_id,
  criterion_name,
  criterion_description,
  weightage,
  max_score,
  evaluation_method,
  is_mandatory
)
SELECT
  t.id,
  'Technical Capability',
  'Technical expertise and capability to deliver',
  30.0,
  100.0,
  'scoring',
  true
FROM tenders t
WHERE t.tender_number IN ('TND-2025-002', 'TND-2025-003', 'TND-2025-004', 'TND-2025-005', 'TND-2025-006')
ON CONFLICT DO NOTHING;

INSERT INTO tender_evaluation (
  tender_id,
  criterion_name,
  criterion_description,
  weightage,
  max_score,
  evaluation_method,
  is_mandatory
)
SELECT
  t.id,
  'Company Experience',
  'Track record and relevant experience',
  20.0,
  100.0,
  'scoring',
  false
FROM tenders t
WHERE t.tender_number IN ('TND-2025-002', 'TND-2025-003', 'TND-2025-004', 'TND-2025-005', 'TND-2025-006')
ON CONFLICT DO NOTHING;

INSERT INTO tender_evaluation (
  tender_id,
  criterion_name,
  criterion_description,
  weightage,
  max_score,
  evaluation_method,
  is_mandatory
)
SELECT
  t.id,
  'Delivery Timeline',
  'Ability to meet project timeline',
  15.0,
  100.0,
  'scoring',
  true
FROM tenders t
WHERE t.tender_number IN ('TND-2025-002', 'TND-2025-003', 'TND-2025-004', 'TND-2025-005', 'TND-2025-006')
ON CONFLICT DO NOTHING;

-- Success message
DO $$
DECLARE
  tender_count INTEGER;
  item_count INTEGER;
  criteria_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO tender_count FROM tenders;
  SELECT COUNT(*) INTO item_count FROM tender_items;
  SELECT COUNT(*) INTO criteria_count FROM tender_evaluation;

  RAISE NOTICE '🎉 Mock data generation completed successfully!';
  RAISE NOTICE '';
  RAISE NOTICE '📊 Summary of generated data:';
  RAISE NOTICE '  ✅ Tenders created: %', tender_count;
  RAISE NOTICE '  ✅ Tender items created: %', item_count;
  RAISE NOTICE '  ✅ Evaluation criteria created: %', criteria_count;
  RAISE NOTICE '';
  RAISE NOTICE '📝 Available tender records for testing:';
  RAISE NOTICE '  - TND-2025-001: Office Equipment Procurement (from original schema)';
  RAISE NOTICE '  - TND-2025-002: Construction Materials Supply';
  RAISE NOTICE '  - TND-2025-003: IT Infrastructure Upgrade';
  RAISE NOTICE '  - TND-2025-004: Security Services Contract';
  RAISE NOTICE '  - TND-2025-005: Office Cleaning Services';
  RAISE NOTICE '  - TND-2025-006: Vehicle Fleet Maintenance';
  RAISE NOTICE '  - TND-2025-007: Solar Panel Installation';
  RAISE NOTICE '  - TND-2025-008: Catering Services Contract';
  RAISE NOTICE '  - TND-2025-009: ERP System Implementation';
  RAISE NOTICE '  - TND-2025-010: Office Furniture Supply';
  RAISE NOTICE '  - TND-2025-011: Digital Marketing Services';
END $$;
