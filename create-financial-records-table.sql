-- =======================================================
-- FINANCIAL MANAGEMENT PAGE - DATABASE SETUP
-- =======================================================
-- This script creates the financial_records table and
-- inserts mock data for the hybrid Bootstrap + CSS page
-- =======================================================

-- Step 1: Create the financial_records table
CREATE TABLE IF NOT EXISTS financial_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Basic record information
  type VARCHAR(50) NOT NULL CHECK (type IN ('invoice', 'payment', 'expense', 'contract', 'budget', 'asset')),
  reference VARCHAR(100) UNIQUE NOT NULL,
  description TEXT NOT NULL,

  -- Financial details
  amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'ZAR',

  -- Date information
  date DATE NOT NULL,
  due_date DATE,

  -- Status tracking
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'overdue', 'cancelled')),

  -- Entity relationships
  vendor VARCHAR(255),
  project VARCHAR(255),
  category VARCHAR(100),

  -- Metadata
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  -- Activity tracking
  active BOOLEAN DEFAULT true,
  notes TEXT
);

-- Step 2: Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_financial_records_type ON financial_records(type);
CREATE INDEX IF NOT EXISTS idx_financial_records_status ON financial_records(status);
CREATE INDEX IF NOT EXISTS idx_financial_records_date ON financial_records(date);
CREATE INDEX IF NOT EXISTS idx_financial_records_reference ON financial_records(reference);
CREATE INDEX IF NOT EXISTS idx_financial_records_vendor ON financial_records(vendor);
CREATE INDEX IF NOT EXISTS idx_financial_records_project ON financial_records(project);
CREATE INDEX IF NOT EXISTS idx_financial_records_active ON financial_records(active);

-- Step 3: Full-text search index
CREATE INDEX IF NOT EXISTS idx_financial_records_search
  ON financial_records
  USING gin(to_tsvector('english',
    reference || ' ' ||
    description || ' ' ||
    COALESCE(vendor, '') || ' ' ||
    COALESCE(project, '') || ' ' ||
    type || ' ' ||
    COALESCE(category, '')
  ));

-- Step 4: Create update trigger function
CREATE OR REPLACE FUNCTION update_financial_records_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step 5: Create trigger
DROP TRIGGER IF EXISTS trigger_financial_records_updated_at ON financial_records;
CREATE TRIGGER trigger_financial_records_updated_at
  BEFORE UPDATE ON financial_records
  FOR EACH ROW
  EXECUTE FUNCTION update_financial_records_updated_at();

-- Step 6: Enable Row Level Security
ALTER TABLE financial_records ENABLE ROW LEVEL SECURITY;

-- Step 7: Create RLS Policy (allow authenticated users to access)
DROP POLICY IF EXISTS "financial_records_rls_policy" ON financial_records;
CREATE POLICY "financial_records_rls_policy" ON financial_records
  FOR ALL
  USING (auth.uid() IS NOT NULL);

-- Step 8: Insert comprehensive mock data
INSERT INTO financial_records (
  type,
  reference,
  description,
  amount,
  currency,
  date,
  due_date,
  status,
  vendor,
  project,
  category,
  active
) VALUES
-- Invoices
(
  'invoice',
  'INV-2025-001',
  'Construction materials - Premium steel beams and structural elements',
  125000.00,
  'ZAR',
  '2025-08-28',
  '2025-09-28',
  'pending',
  'SteelWorks Engineering (Pty) Ltd',
  'Timbuktu Office Complex',
  'Materials',
  true
),
(
  'invoice',
  'INV-2025-002',
  'Professional architectural services - Working drawings Phase 1',
  95000.00,
  'ZAR',
  '2025-08-25',
  '2025-09-25',
  'approved',
  'Design Studio Architects',
  'Sandton Gateway Mall',
  'Professional Services',
  true
),
(
  'invoice',
  'INV-2025-003',
  'Cement and concrete supplies for foundation work',
  89000.00,
  'ZAR',
  '2025-08-20',
  '2025-09-20',
  'overdue',
  'CementCo South Africa',
  'Cape Town Business Park',
  'Materials',
  true
),
(
  'invoice',
  'INV-2025-004',
  'Electrical wiring and cabling for office blocks',
  67000.00,
  'ZAR',
  '2025-08-15',
  '2025-09-15',
  'approved',
  'ElectroTech Solutions',
  'Johannesburg Heights',
  'Electrical',
  true
),
-- Payments
(
  'payment',
  'PAY-2025-001',
  'Contractor payment - Week 2 earthworks and foundation',
  180000.00,
  'ZAR',
  '2025-08-30',
  NULL,
  'paid',
  'Foundation Masters',
  'Pretoria Industrial Zone',
  'Contractor Payments',
  true
),
(
  'payment',
  'PAY-2025-002',
  'Subcontractor payment - Electrical rough-in',
  45000.00,
  'ZAR',
  '2025-08-29',
  NULL,
  'paid',
  'PowerPlus Electric',
  'Durban Waterfront Redevelopment',
  'Subcontractor',
  true
),
-- Expenses
(
  'expense',
  'EXP-2025-001',
  'Heavy equipment rental - Tower crane for high-rise construction',
  55000.00,
  'ZAR',
  '2025-08-28',
  NULL,
  'approved',
  'Crane Hire Solutions',
  'Sandton High-Rises',
  'Equipment',
  true
),
(
  'expense',
  'EXP-2025-002',
  'Protective equipment and safety gear for construction team',
  12500.00,
  'ZAR',
  '2025-08-27',
  NULL,
  'approved',
  'SafetyFirst Wholesale',
  'Various Projects',
  'Safety',
  true
),
(
  'expense',
  'EXP-2025-003',
  'Office stationery and printing supplies',
  3200.00,
  'ZAR',
  '2025-08-26',
  NULL,
  'approved',
  'OfficeSupplies Depot',
  'All Projects',
  'Office',
  true
),
-- Contracts
(
  'contract',
  'CON-2025-001',
  'Main construction contract - Commercial building Lot A',
  1800000.00,
  'ZAR',
  '2025-08-01',
  NULL,
  'approved',
  'BuildCorp Contractors (Pty) Ltd',
  'Rosebank Commercial Development',
  'Construction',
  true
),
(
  'contract',
  'CON-2025-002',
  'Mechanical and HVAC contract - Cooling towers and ventilation',
  320000.00,
  'ZAR',
  '2025-07-15',
  NULL,
  'approved',
  'ClimateControl Specialists',
  'Morningside Corporate Estate',
  'HVAC',
  true
),
-- Budget Records
(
  'budget',
  'BUD-2025-Q4',
  'Q4 Construction Budget Allocation - Materials and Labor',
  2500000.00,
  'ZAR',
  '2025-10-01',
  NULL,
  'approved',
  'Internal Budget',
  'All Projects',
  'Budget Allocation',
  true
),
(
  'budget',
  'BUD-2025-PROJ-A',
  'Project Alpha - Complete materials and equipment budget',
  1800000.00,
  'ZAR',
  '2025-08-01',
  NULL,
  'pending',
  'Project Budget',
  'Project Alpha',
  'Project Budget',
  true
),
-- Asset Records
(
  'asset',
  'AST-2025-CAT-320',
  'CAT 320 Hydraulic Excavator - Purchased for earthworks',
  1800000.00,
  'ZAR',
  '2025-08-15',
  NULL,
  'approved',
  'CAT Equipment South Africa',
  'Asset Acquisition',
  'Heavy Equipment',
  true
),
(
  'asset',
  'AST-2025-DUMP-TRUCKS',
  'Dump truck fleet - 5 units for material transport',
  1200000.00,
  'ZAR',
  '2025-08-20',
  NULL,
  'approved',
  'TruckFleet (Pty) Ltd',
  'Asset Acquisition',
  'Transport',
  true
);

-- Comments for documentation
COMMENT ON TABLE financial_records IS 'Financial records management table for invoices, payments, expenses, contracts, budgets, and assets';
COMMENT ON COLUMN financial_records.type IS 'Record type: invoice, payment, expense, contract, budget, asset';
COMMENT ON COLUMN financial_records.status IS 'Status: pending, approved, paid, overdue, cancelled';
COMMENT ON COLUMN financial_records.reference IS 'Unique reference number for the financial record';

-- Create a view for financial reporting
CREATE OR REPLACE VIEW v_financial_summary AS
SELECT
  type,
  status,
  COUNT(*) as record_count,
  SUM(amount) as total_amount,
  AVG(amount) as avg_amount,
  MIN(amount) as min_amount,
  MAX(amount) as max_amount,
  STRING_AGG(DISTINCT category, '; ') as categories,
  MIN(date) as earliest_date,
  MAX(date) as latest_date
FROM financial_records
WHERE active = true
GROUP BY type, status
ORDER BY type, status;

-- Create a view for overdue records
CREATE OR REPLACE VIEW v_financial_overdue AS
SELECT
  id,
  reference,
  description,
  amount,
  due_date,
  vendor,
  project,
  category,
  CURRENT_DATE - due_date::DATE as days_overdue
FROM financial_records
WHERE active = true
  AND status IN ('pending', 'approved')
  AND due_date IS NOT NULL
  AND due_date < CURRENT_DATE
ORDER BY days_overdue DESC, amount DESC;

-- Success message
SELECT '✅ Financial records table created successfully with mock data!' as status;
