-- Tender Management System - SQL Schema
-- Execute this script in Supabase SQL Editor or via psql

-- Create tenders table
CREATE TABLE IF NOT EXISTS tenders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_number VARCHAR(50) UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  tender_type VARCHAR(50) NOT NULL DEFAULT 'goods', -- goods, services, works
  procurement_method VARCHAR(50) NOT NULL DEFAULT 'open', -- open, restricted, direct
  status VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, published, closed, awarded, cancelled
  priority VARCHAR(20) NOT NULL DEFAULT 'medium', -- low, medium, high, urgent

  -- Financial Information
  estimated_value DECIMAL(15,2),
  currency VARCHAR(3) DEFAULT 'USD',
  budget_allocated DECIMAL(15,2),

  -- Dates
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  pre_bid_meeting_date DATE,
  bid_submission_deadline DATE NOT NULL,
  bid_opening_date DATE,
  evaluation_completion_date DATE,
  award_date DATE,
  contract_start_date DATE,
  contract_end_date DATE,

  -- Location and Scope
  location TEXT,
  scope_of_work TEXT,
  technical_specifications TEXT,
  evaluation_criteria TEXT,

  -- Procurement Details
  procurement_officer_id UUID REFERENCES user_management(id),
  project_id UUID,
  department_id UUID,

  -- Approval Workflow
  approval_status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected
  approval_workflow_id UUID,
  current_approval_level INTEGER DEFAULT 0,

  -- Supplier Information
  number_of_bids INTEGER DEFAULT 0,
  awarded_supplier_id UUID,
  awarded_supplier_name TEXT,
  contract_value DECIMAL(15,2),

  -- Metadata
  created_by UUID REFERENCES user_management(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_by UUID REFERENCES user_management(id),
  updated_at TIMESTAMP DEFAULT NOW(),
  version INTEGER DEFAULT 1,

  -- Additional fields for tender management
  eligibility_requirements TEXT,
  bid_security_amount DECIMAL(15,2),
  bid_security_currency VARCHAR(3) DEFAULT 'USD',
  performance_security_percentage DECIMAL(5,2),
  payment_terms TEXT,
  delivery_timeline TEXT,
  warranty_requirements TEXT,

  -- Document attachments
  tender_document_url TEXT,
  addendum_urls JSONB DEFAULT '[]',
  clarification_responses JSONB DEFAULT '[]',

  -- Compliance and Legal
  compliance_requirements TEXT,
  legal_requirements TEXT,

  -- System fields
  is_active BOOLEAN DEFAULT true,
  tags TEXT[] DEFAULT '{}',
  notes TEXT
);

-- Create tender_items table
CREATE TABLE IF NOT EXISTS tender_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  item_number VARCHAR(20) NOT NULL,
  description TEXT NOT NULL,
  quantity DECIMAL(15,2) NOT NULL,
  unit VARCHAR(50) NOT NULL,
  estimated_unit_price DECIMAL(15,2),
  estimated_total_price DECIMAL(15,2),
  specifications TEXT,
  delivery_timeline TEXT,
  quality_standards TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create tender_suppliers table
CREATE TABLE IF NOT EXISTS tender_suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES suppliers(id),
  supplier_name TEXT NOT NULL,
  contact_person TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  bid_amount DECIMAL(15,2),
  bid_currency VARCHAR(3) DEFAULT 'USD',
  bid_validity_period INTEGER, -- days
  technical_score DECIMAL(5,2),
  financial_score DECIMAL(5,2),
  overall_score DECIMAL(5,2),
  bid_status VARCHAR(50) DEFAULT 'submitted', -- submitted, under_review, accepted, rejected
  submission_date TIMESTAMP,
  bid_document_url TEXT,
  technical_proposal TEXT,
  financial_proposal TEXT,
  clarifications_requested TEXT[] DEFAULT '{}',
  clarifications_provided TEXT[] DEFAULT '{}',
  evaluation_notes TEXT,
  ranking INTEGER,
  is_preferred BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create tender_evaluation table
CREATE TABLE IF NOT EXISTS tender_evaluation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  criterion_name TEXT NOT NULL,
  criterion_description TEXT,
  weightage DECIMAL(5,2) NOT NULL, -- percentage
  max_score DECIMAL(5,2) NOT NULL,
  evaluation_method VARCHAR(50) DEFAULT 'scoring', -- scoring, pass_fail, ranking
  is_mandatory BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create tender_approvals table
CREATE TABLE IF NOT EXISTS tender_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  approval_level INTEGER NOT NULL,
  approver_id UUID REFERENCES user_management(id),
  approver_name TEXT,
  approver_role TEXT,
  approval_status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected, delegated
  approval_date TIMESTAMP,
  comments TEXT,
  approval_document_url TEXT,
  delegation_to UUID REFERENCES user_management(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tenders_status ON tenders(status);
CREATE INDEX IF NOT EXISTS idx_tenders_tender_number ON tenders(tender_number);
CREATE INDEX IF NOT EXISTS idx_tenders_procurement_officer ON tenders(procurement_officer_id);
CREATE INDEX IF NOT EXISTS idx_tenders_dates ON tenders(bid_submission_deadline, bid_opening_date);
CREATE INDEX IF NOT EXISTS idx_tenders_created_at ON tenders(created_at);

CREATE INDEX IF NOT EXISTS idx_tender_items_tender_id ON tender_items(tender_id);
CREATE INDEX IF NOT EXISTS idx_tender_items_item_number ON tender_items(item_number);

CREATE INDEX IF NOT EXISTS idx_tender_suppliers_tender_id ON tender_suppliers(tender_id);
CREATE INDEX IF NOT EXISTS idx_tender_suppliers_supplier_id ON tender_suppliers(supplier_id);
CREATE INDEX IF NOT EXISTS idx_tender_suppliers_bid_status ON tender_suppliers(bid_status);

CREATE INDEX IF NOT EXISTS idx_tender_evaluation_tender_id ON tender_evaluation(tender_id);

CREATE INDEX IF NOT EXISTS idx_tender_approvals_tender_id ON tender_approvals(tender_id);
CREATE INDEX IF NOT EXISTS idx_tender_approvals_approver ON tender_approvals(approver_id);

-- Enable Row Level Security
ALTER TABLE tenders ENABLE ROW LEVEL SECURITY;
ALTER TABLE tender_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tender_suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tender_evaluation ENABLE ROW LEVEL SECURITY;
ALTER TABLE tender_approvals ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view tenders from their organization" ON tenders
  FOR SELECT USING (
    created_by IN (
      SELECT id FROM user_management
      WHERE organization_id = (SELECT organization_id FROM user_management WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can insert tenders for their organization" ON tenders
  FOR INSERT WITH CHECK (
    created_by IN (
      SELECT id FROM user_management
      WHERE organization_id = (SELECT organization_id FROM user_management WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update tenders they created" ON tenders
  FOR UPDATE USING (created_by = auth.uid());

CREATE POLICY "Users can view tender items for accessible tenders" ON tender_items
  FOR SELECT USING (
    tender_id IN (SELECT id FROM tenders WHERE created_by = auth.uid())
  );

CREATE POLICY "Users can manage tender items for tenders they created" ON tender_items
  FOR ALL USING (
    tender_id IN (SELECT id FROM tenders WHERE created_by = auth.uid())
  );

CREATE POLICY "Users can view tender suppliers for accessible tenders" ON tender_suppliers
  FOR SELECT USING (
    tender_id IN (SELECT id FROM tenders WHERE created_by = auth.uid())
  );

CREATE POLICY "Suppliers can view and update their own bids" ON tender_suppliers
  FOR ALL USING (
    supplier_id IN (
      SELECT id FROM suppliers
      WHERE contact_email = (SELECT email FROM user_management WHERE id = auth.uid())
    )
  );

-- Insert sample data for testing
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
  created_by
) VALUES (
  'TND-2025-001',
  'Office Equipment Procurement',
  'Supply and installation of office equipment for new branch office',
  'goods',
  'open',
  'published',
  'medium',
  50000.00,
  'USD',
  CURRENT_DATE + INTERVAL '30 days',
  'Supply of computers, printers, furniture and other office equipment',
  (SELECT id FROM user_management LIMIT 1)
) ON CONFLICT (tender_number) DO NOTHING;

-- Insert sample tender items
INSERT INTO tender_items (
  tender_id,
  item_number,
  description,
  quantity,
  unit,
  estimated_unit_price,
  estimated_total_price
)
SELECT
  t.id,
  'ITEM-001',
  'Desktop Computer with Monitor',
  10,
  'units',
  1500.00,
  15000.00
FROM tenders t
WHERE t.tender_number = 'TND-2025-001'
ON CONFLICT DO NOTHING;

-- Insert sample evaluation criteria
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
  'Technical Compliance',
  'Compliance with technical specifications',
  40.0,
  100.0,
  'scoring',
  true
FROM tenders t
WHERE t.tender_number = 'TND-2025-001'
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
  'Price Competitiveness',
  'Competitive pricing and value for money',
  30.0,
  100.0,
  'scoring',
  true
FROM tenders t
WHERE t.tender_number = 'TND-2025-001'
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
  'Ability to meet delivery requirements',
  20.0,
  100.0,
  'scoring',
  true
FROM tenders t
WHERE t.tender_number = 'TND-2025-001'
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
  'Track record and experience in similar projects',
  10.0,
  100.0,
  'scoring',
  false
FROM tenders t
WHERE t.tender_number = 'TND-2025-001'
ON CONFLICT DO NOTHING;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '🎉 Tender Management System created successfully!';
  RAISE NOTICE '';
  RAISE NOTICE '📊 Summary of created tables:';
  RAISE NOTICE '  ✅ tenders - Main tender records';
  RAISE NOTICE '  ✅ tender_items - Tender line items';
  RAISE NOTICE '  ✅ tender_suppliers - Supplier bids and responses';
  RAISE NOTICE '  ✅ tender_evaluation - Evaluation criteria';
  RAISE NOTICE '  ✅ tender_approvals - Approval workflow';
  RAISE NOTICE '  ✅ Indexes - Performance optimization';
  RAISE NOTICE '  ✅ RLS Policies - Security and access control';
  RAISE NOTICE '  ✅ Sample Data - Test data for development';
END $$;
