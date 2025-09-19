#!/usr/bin/env node

/**
 * FINANCIAL RECORDS DATABASE POPULATION SCRIPT
 * Populates Supabase with the financial_records table and mock data
 * Uses existing environment variables from the project
 */

const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
require('dotenv').config();

console.log('🔗 FINANCIAL RECORDS DATABASE POPULATION');
console.log('=======================================\n');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('❌ MISSING: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  console.error('Please check your .env file');
  console.log('Available vars:', Object.keys(process.env).filter(k => k.includes('SUPABASE')));
  process.exit(1);
}

// Function to run SQL directly using curl
function executeSQL(sql, description) {
  return new Promise((resolve, reject) => {
    // Create a temporary SQL file
    const tempFile = path.join(__dirname, `temp_${Date.now()}.sql`);
    fs.writeFileSync(tempFile, sql);

    // Prepare curl command to execute SQL via Supabase REST API
    const curlCommand = `curl -X POST '${supabaseUrl}/rest/v1/rpc/exec_sql' \\
      -H 'apikey: ${supabaseServiceRoleKey}' \\
      -H 'Authorization: Bearer ${supabaseServiceRoleKey}' \\
      -H 'Content-Type: application/json' \\
      -d '{"sql": "${sql.replace(/"/g, '\\"').replace(/\n/g, ' ').replace(/\t/g, ' ').replace(/\s+/g, ' ')}"}' \\
      -s`;

    console.log(`📤 Executing SQL: ${description}`);

    exec(curlCommand, (error, stdout, stderr) => {
      // Clean up temp file
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }

      if (error) {
        console.log(`❌ ${description} failed`, error.message);
        reject(error);
        return;
      }

      if (stdout && (stdout.includes('error') || stdout.includes('Error'))) {
        console.log(`❌ ${description} failed: ${stdout}`);
        reject(new Error(stdout));
        return;
      }

      console.log(`✅ ${description} completed successfully`);
      resolve(stdout);
    });
  });
}

// SQL to create the financial_records table
const createTableSQL = `
-- Create financial_records table
CREATE TABLE IF NOT EXISTS financial_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type VARCHAR(50) NOT NULL CHECK (type IN ('invoice', 'payment', 'expense', 'contract', 'budget', 'asset')),
  reference VARCHAR(100) UNIQUE NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'ZAR',
  date DATE NOT NULL,
  due_date DATE,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'overdue', 'cancelled')),
  vendor VARCHAR(255),
  project VARCHAR(255),
  category VARCHAR(100),
  created_by UUID,
  updated_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  active BOOLEAN DEFAULT true,
  notes TEXT
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_financial_records_type ON financial_records(type);
CREATE INDEX IF NOT EXISTS idx_financial_records_status ON financial_records(status);
CREATE INDEX IF NOT EXISTS idx_financial_records_date ON financial_records(date);
CREATE INDEX IF NOT EXISTS idx_financial_records_reference ON financial_records(reference);
CREATE INDEX IF NOT EXISTS idx_financial_records_vendor ON financial_records(vendor);
CREATE INDEX IF NOT EXISTS idx_financial_records_project ON financial_records(project);

-- Enable Row Level Security
ALTER TABLE financial_records ENABLE ROW LEVEL SECURITY;

-- Create RLS Policy
DROP POLICY IF EXISTS "financial_records_rls_policy" ON financial_records;
CREATE POLICY "financial_records_rls_policy" ON financial_records
  FOR ALL USING (auth.uid() IS NOT NULL);

-- Create update trigger function
CREATE OR REPLACE FUNCTION update_financial_records_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_financial_records_updated_at ON financial_records;
CREATE TRIGGER trigger_financial_records_updated_at
  BEFORE UPDATE ON financial_records
  FOR EACH ROW
  EXECUTE FUNCTION update_financial_records_updated_at();
`;

// SQL to insert mock data
const insertDataSQL = `
-- Insert comprehensive mock data
INSERT INTO financial_records (
  id,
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
-- INVOICES
(
  'fin_inv_001'::uuid,
  'invoice',
  'INV-2025-001',
  'Construction materials - Premium steel beams and structural elements for high-rise buildings',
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
  'fin_inv_002'::uuid,
  'invoice',
  'INV-2025-002',
  'Professional architectural services - Detailed working drawings for Phase 1 construction',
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
  'fin_inv_003'::uuid,
  'invoice',
  'INV-2025-003',
  'Cement and concrete supplies for foundation work - 500 tonnes mixed grade aggregate',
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
  'fin_inv_004'::uuid,
  'invoice',
  'INV-2025-004',
  'Electrical wiring and cabling for office blocks - Complete Phase 2 electrical infrastructure',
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

-- PAYMENTS
(
  'fin_pay_001'::uuid,
  'payment',
  'PAY-2025-001',
  'Contractor payment - Week 2 earthworks and foundation preparation on Lot A',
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
  'fin_pay_002'::uuid,
  'payment',
  'PAY-2025-002',
  'Subcontractor payment - Electrical rough-in and first fix installation completed',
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

-- EXPENSES
(
  'fin_exp_001'::uuid,
  'expense',
  'EXP-2025-001',
  'Heavy equipment rental - Tower crane for high-rise construction - 30 days',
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
  'fin_exp_002'::uuid,
  'expense',
  'EXP-2025-002',
  'Protective equipment and safety gear for construction team - PPE compliance',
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
  'fin_exp_003'::uuid,
  'expense',
  'EXP-2025-003',
  'Office stationery and printing supplies - Monthly administrative requirements',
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

-- CONTRACTS
(
  'fin_con_001'::uuid,
  'contract',
  'CON-2025-001',
  'Main construction contract - Commercial building Lot A - Complete turnkey development',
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
  'fin_con_002'::uuid,
  'contract',
  'CON-2025-002',
  'Mechanical and HVAC contract - Cooling towers and ventilation systems - 500kW capacity',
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

-- BUDGET ITEMS
(
  'fin_bud_001'::uuid,
  'budget',
  'BUD-2025-Q4',
  'Q4 Construction Budget Allocation - Materials and Labor Q4 planning requirements',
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
  'fin_bud_002'::uuid,
  'budget',
  'BUD-2025-PROJ-A',
  'Project Alpha - Complete materials and equipment budget allocation for phased rollout',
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

-- ASSETS
(
  'fin_ast_001'::uuid,
  'asset',
  'AST-2025-CAT-320',
  'CAT 320 Hydraulic Excavator - Purchased for long-term earthworks requirements',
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
  'fin_ast_002'::uuid,
  'asset',
  'AST-2025-DUMP-TRUCKS',
  'Dump truck fleet - 5 units for material transport and site logistics',
  1200000.00,
  'ZAR',
  '2025-08-20',
  NULL,
  'approved',
  'TruckFleet (Pty) Ltd',
  'Asset Acquisition',
  'Transport',
  true
)
ON CONFLICT (id) DO UPDATE SET
  type = EXCLUDED.type,
  reference = EXCLUDED.reference,
  description = EXCLUDED.description,
  amount = EXCLUDED.amount,
  currency = EXCLUDED.currency,
  date = EXCLUDED.date,
  due_date = EXCLUDED.due_date,
  status = EXCLUDED.status,
  vendor = EXCLUDED.vendor,
  project = EXCLUDED.project,
  category = EXCLUDED.category,
  active = EXCLUDED.active,
  updated_at = NOW();

-- Create views for reporting
CREATE OR REPLACE VIEW v_financial_summary AS
SELECT
  type,
  status,
  COUNT(*) as record_count,
  SUM(amount) as total_amount,
  AVG(amount) as avg_amount,
  MIN(amount) as min_amount,
  MAX(amount) as max_amount
FROM financial_records
WHERE active = true
GROUP BY type, status
ORDER BY type, status;

CREATE OR REPLACE VIEW v_financial_overdue AS
SELECT
  id,
  reference,
  description,
  amount,
  due_date,
  vendor,
  project,
  category
FROM financial_records
WHERE active = true
  AND status IN ('pending', 'approved')
  AND due_date IS NOT NULL
  AND due_date < CURRENT_DATE
ORDER BY due_date ASC, amount DESC;
`;

// Alternative method: Execute the existing SQL file directly
function executeSQLFile() {
  return new Promise((resolve, reject) => {
    const sqlFile = path.join(__dirname, 'create-financial-records-table.sql');

    if (!fs.existsSync(sqlFile)) {
      reject(new Error('create-financial-records-table.sql file not found'));
      return;
    }

    // Read the SQL file
    const sqlContent = fs.readFileSync(sqlFile, 'utf8');

    // Split into individual statements and execute them
    const statements = sqlContent
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--') && !s.trim().startsWith('/*'));

    console.log(`📝 Found ${statements.length} SQL statements to execute`);

    let completed = 0;
    let errors = 0;

    statements.forEach((statement, index) => {
      if (statement.trim().length === 0) return;

      const curlCommand = `curl -X POST '${supabaseUrl}/rest/v1/rpc/exec_sql' \\
        -H 'apikey: ${supabaseServiceRoleKey}' \\
        -H 'Authorization: Bearer ${supabaseServiceRoleKey}' \\
        -H 'Content-Type: application/json' \\
        -d '{"sql": "${statement.replace(/"/g, '\\"').replace(/\n/g, ' ')}"}' \\
        -s`;

      console.log(`🔄 Executing statement ${index + 1}/${statements.length}...`);

      exec(curlCommand, (error, stdout, stderr) => {
        completed++;

        if (error || (stdout && (stdout.includes('error') || stdout.includes('Error')))) {
          console.log(`❌ Statement ${index + 1} failed:`, error?.message || stdout);
          errors++;
        } else {
          console.log(`✅ Statement ${index + 1} succeeded`);
        }

        if (completed === statements.length) {
          if (errors === 0) {
            resolve();
          } else {
            reject(new Error(`${errors} statement(s) failed`));
          }
        }
      });
    });
  });
}

async function main() {
  console.log('🚀 Starting database population...\n');

  try {
    console.log('🔗 Supabase URL:', supabaseUrl);
    console.log('🔑 Using Service Role Key\n');

    console.log('📄 Attempting to execute full SQL file...');
    try {
      await executeSQLFile();
      console.log('\n🎉 SUCCESS: Database populated with financial records!');
    } catch (fileError) {
      console.log('\n⚠️  Full file execution failed, trying individual SQL statements...\n');

      // Fall back to individual SQL execution
      try {
        await executeSQL(createTableSQL, 'Table Creation');
        await executeSQL(insertDataSQL, 'Mock Data Insertion');
        console.log('\n🎉 SUCCESS: Database populated with financial records!');
      } catch (individualError) {
        throw individualError;
      }
    }

    console.log('\n📊 VERIFICATION:');
    console.log('1. Go to Supabase Dashboard → Table Editor');
    console.log('2. You should see "financial_records" table');
    console.log('3. Click the table to view 14 inserted records');
    console.log('4. Check views: "v_financial_summary" and "v_financial_overdue"');

    console.log('\n🚀 REACT APP TESTING:');
    console.log('1. Restart your React app: npm start');
    console.log('2. Navigate to: http://localhost:3001/#/financial-management');
    console.log('3. You should see all 14 financial records displayed');
    console.log('4. Test buttons: Add Record, Export CSV, Status Actions');

  } catch (error) {
    console.error('\n💥 FAILED to populate database:', error.message);
    console.log('\n🔧 TROUBLESHOOTING:');
    console.log('1. Check if Supabase project is active');
    console.log('2. Verify your environment variables are correct');
    console.log('3. Ensure you have sufficient permissions');
    console.log('4. Try copying the SQL into Supabase Dashboard SQL Editor');
    process.exit(1);
  }
}

main().catch((error) => {
  console.error('💥 Script crashed:', error.message);
  process.exit(1);
});
