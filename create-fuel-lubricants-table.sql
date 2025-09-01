-- Fuel and Lubricants Management Table
-- This table manages comprehensive fuel and lubricants procurement, usage tracking, and supplier management

CREATE TABLE IF NOT EXISTS fuel_lubricants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Basic identification
  name VARCHAR(255) NOT NULL,
  product_code VARCHAR(100) UNIQUE,
  category VARCHAR(50) NOT NULL, -- Engine Oil, Hydraulic Oil, Gear Oil, Fuel, Grease, etc.
  subtype VARCHAR(100), -- More specific classification

  -- Supplier information
  supplier_id INTEGER REFERENCES suppliers(id),
  supplier_name VARCHAR(255),
  supplier_contact VARCHAR(255),
  supplier_email VARCHAR(255),

  -- Product specifications
  viscosity VARCHAR(50),
  viscosity_class VARCHAR(20),
  grade VARCHAR(50),
  specification_standard VARCHAR(100), -- API, SAE, ISO, etc.
  specifications JSONB, -- Additional technical specs as JSON

  -- Inventory management
  current_stock_quantity DECIMAL(10,2) DEFAULT 0,
  minimum_stock_level DECIMAL(10,2) DEFAULT 0,
  maximum_stock_level DECIMAL(10,2) DEFAULT 0,
  unit_of_measure VARCHAR(20) DEFAULT 'L', -- L, kg, gal, etc.
  reorder_quantity DECIMAL(10,2),

  -- Quality and compliance
  quality_status VARCHAR(50) DEFAULT 'pending_review', -- approved, rejected, under_review
  compliance_certificate VARCHAR(255),
  batch_number VARCHAR(100),
  expiry_date DATE,
  production_date DATE,

  -- Procurement
  purchase_price DECIMAL(10,2),
  selling_price DECIMAL(10,2),
  purchase_date DATE,
  purchase_order_number VARCHAR(100),
  invoice_number VARCHAR(100),

  -- Usage tracking
  consumption_rate DECIMAL(10,2),
  last_used_date DATE,
  total_consumed DECIMAL(10,2) DEFAULT 0,

  -- Approval workflow
  approval_status VARCHAR(50) DEFAULT 'pending', -- pending, approved, rejected, suspended
  approved_by UUID,
  approval_date TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,

  -- Equipment/Projects association
  equipment_assigned JSONB, -- JSON array of equipment IDs this fuel/lubricant can be used with
  project_assigned VARCHAR(100),

  -- Storage information
  storage_location VARCHAR(255),
  storage_temperature VARCHAR(50),
  storage_conditions TEXT,

  -- Maintenance tracking
  scheduled_changes JSONB, -- Next change schedule for different equipment
  last_change_date DATE,
  change_frequency_days INTEGER,

  -- Environmental and safety
  hazard_classification VARCHAR(50),
  sds_url VARCHAR(500), -- Safety Data Sheet URL
  environmental_impact VARCHAR(100),

  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,

  -- Status flags
  active BOOLEAN DEFAULT true,
  archived BOOLEAN DEFAULT false,
  critical_item BOOLEAN DEFAULT false
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_category ON fuel_lubricants(category);
CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_supplier_id ON fuel_lubricants(supplier_id);
CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_product_code ON fuel_lubricants(product_code);
CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_approval_status ON fuel_lubricants(approval_status);
CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_quality_status ON fuel_lubricants(quality_status);
CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_expiry ON fuel_lubricants(expiry_date);
CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_active ON fuel_lubricants(active);

-- Full-text search index
CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_search
  ON fuel_lubricants
  USING gin(to_tsvector('english', name || ' ' || COALESCE(subtype, '') || ' ' || category || ' ' || COALESCE(specifications::text, '')));

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_fuel_lubricants_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS trigger_fuel_lubricants_updated_at ON fuel_lubricants;

-- Trigger for updated_at
CREATE TRIGGER trigger_fuel_lubricants_updated_at
  BEFORE UPDATE ON fuel_lubricants
  FOR EACH ROW
  EXECUTE FUNCTION update_fuel_lubricants_updated_at();

-- Row Level Security (RLS)
ALTER TABLE fuel_lubricants ENABLE ROW LEVEL SECURITY;

-- Policies for RLS (adjust based on your user authentication system)
-- Assuming you have a user_management table or similar
CREATE POLICY "fuel_lubricants_rls_policy" ON fuel_lubricants
  FOR ALL
  USING (auth.uid() IS NOT NULL);

-- Grant appropriate permissions
-- GRANT ALL ON fuel_lubricants TO authenticated;
-- GRANT USAGE ON SCHEMA public TO authenticated;

-- Sample data insertion (optional, remove in production)
-- INSERT INTO fuel_lubricants (
--   name, product_code, category, specification_standard
-- ) VALUES
-- ('SAE 15W-40 Engine Oil', 'ENG-15W40', 'Engine Oil', 'SAE/API'),
-- ('ISO 68 Hydraulic Oil', 'HYD-68', 'Hydraulic Oil', 'ISO/NAS');

-- Comments for documentation
COMMENT ON TABLE fuel_lubricants IS 'Comprehensive fuel and lubricants management system for operations';
COMMENT ON COLUMN fuel_lubricants.specifications IS 'JSON object containing detailed technical specifications';
COMMENT ON COLUMN fuel_lubricants.equipment_assigned IS 'JSON array of equipment IDs compatible with this fuel/lubricant';
COMMENT ON COLUMN fuel_lubricants.scheduled_changes IS 'JSON object with change schedules and reminders';
