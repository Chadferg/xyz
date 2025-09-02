-- Operations Equipment Table
-- This table manages construction and operations equipment/machines

-- Step 1: Create the table without any dependencies
CREATE TABLE IF NOT EXISTS operations_equipment (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,

  -- Basic equipment information
  name VARCHAR(255) NOT NULL,
  equipment_code VARCHAR(100) UNIQUE,
  type VARCHAR(100) NOT NULL, -- Heavy Machinery, Earth Moving, Transport, Generator, etc.
  subtype VARCHAR(100),

  -- Technical specifications
  specifications JSONB, -- Equipment specifications as JSON (power, weight, capacity, etc.)

  -- Operational details
  make VARCHAR(100),
  model VARCHAR(100),
  serial_number VARCHAR(100),
  year_of_manufacture INTEGER,

  -- Status and location
  status VARCHAR(50) DEFAULT 'active', -- active, maintenance, decommissioned, etc.
  location VARCHAR(255),
  department VARCHAR(100) DEFAULT 'operations',

  -- Fuel/Lubricants usage tracking
  fuel_type VARCHAR(100), -- Primary fuel type used
  lubricant_type VARCHAR(100), -- Primary lubricant type used
  usage_frequency VARCHAR(100), -- Daily, Weekly, Monthly usage pattern

  -- Maintenance tracking
  last_maintenance_date DATE,
  next_maintenance_date DATE,
  maintenance_cycle_days INTEGER,
  operating_hours DECIMAL(10,2) DEFAULT 0,

  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID,
  updated_by UUID,

  -- Status flags
  active BOOLEAN DEFAULT true,
  archived BOOLEAN DEFAULT false,
  requires_msd BOOLEAN DEFAULT false -- Material Safety Data Sheet required
);

-- Step 2: Update the fuel_lubricants table to reference equipment instead of direct supplier
-- First, remove the equipment_assigned JSONB column and replace with proper foreign key
ALTER TABLE fuel_lubricants
  DROP COLUMN IF EXISTS equipment_assigned;

-- Add equipment foreign key (this will trump supplier_id as primary relationship)
ALTER TABLE fuel_lubricants
  ADD COLUMN IF NOT EXISTS equipment_id UUID REFERENCES operations_equipment(id);

-- Step 3: Add indexes one by one (only after table exists)
CREATE INDEX IF NOT EXISTS idx_equipment_type ON operations_equipment(type);
CREATE INDEX IF NOT EXISTS idx_equipment_status ON operations_equipment(status);
CREATE INDEX IF NOT EXISTS idx_equipment_department ON operations_equipment(department);
CREATE INDEX IF NOT EXISTS idx_equipment_active ON operations_equipment(active);
CREATE INDEX IF NOT EXISTS idx_fuel_lubricants_equipment_id ON fuel_lubricants(equipment_id);
CREATE INDEX IF NOT EXISTS idx_equipment_search
  ON operations_equipment
  USING gin(to_tsvector('english', name || ' ' || type || ' ' || COALESCE(subtype, '') || ' ' || COALESCE(make, '') || ' ' || COALESCE(model, '')));

-- Step 4: Create/update the function and trigger (drop first if exists)
CREATE OR REPLACE FUNCTION update_equipment_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_equipment_updated_at ON operations_equipment;
CREATE TRIGGER trigger_equipment_updated_at
  BEFORE UPDATE ON operations_equipment
  FOR EACH ROW
  EXECUTE FUNCTION update_equipment_updated_at();

-- Step 5: Row Level Security (only after table is confirmed to exist)
ALTER TABLE operations_equipment ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "equipment_rls_policy" ON operations_equipment;
CREATE POLICY "equipment_rls_policy" ON operations_equipment
  FOR ALL
  USING (auth.uid() IS NOT NULL);

-- Step 6: Insert sample data from the CSV provided (with explicit null checks)
INSERT INTO operations_equipment (
  id,
  name,
  type,
  specifications,
  status
) VALUES
(
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid,
  'CAT 320 Excavator'::varchar(255),
  'Heavy Machinery'::varchar(100),
  '{"power":"150kW","weight":"20t","bucketCapacity":"1.2m³"}'::jsonb,
  'active'::varchar(50)
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  type = EXCLUDED.type,
  specifications = EXCLUDED.specifications,
  status = EXCLUDED.status,
  updated_at = NOW();

INSERT INTO operations_equipment (
  id,
  name,
  type,
  specifications,
  status
) VALUES
(
  'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12'::uuid,
  'Komatsu D375 Dozer'::varchar(255),
  'Earth Moving'::varchar(100),
  '{"engineHP":"450","bladeCapacity":"10m³"}'::jsonb,
  'active'::varchar(50)
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  type = EXCLUDED.type,
  specifications = EXCLUDED.specifications,
  status = EXCLUDED.status,
  updated_at = NOW();

-- Comments for documentation
COMMENT ON TABLE operations_equipment IS 'Operations equipment and machinery management table';
COMMENT ON COLUMN operations_equipment.specifications IS 'JSON object containing equipment technical specifications';
COMMENT ON COLUMN operations_equipment.operating_hours IS 'Equipment usage tracking in operating hours';
COMMENT ON COLUMN operations_equipment.maintenance_cycle_days IS 'Number of days between maintenance cycles';

-- Views for analytics and reporting
-- Uncomment and run these after both tables are created successfully
-- Note: Run these commands separately after the tables are created

/*
-- Equipment with associated fuel/lubricants usage
CREATE OR REPLACE VIEW v_equipment_fuel_usage AS
SELECT
  e.id,
  e.name,
  e.type,
  e.equipment_code,
  e.status,
  e.operating_hours,
  COUNT(fl.id) as fuel_lubricants_count,
  STRING_AGG(fl.name || ' (' || fl.category || ')', '; ') as fuel_lubricant_types,
  AVG(fl.purchase_price) as avg_fuel_lubricant_cost,
  e.next_maintenance_date,
  e.maintenance_cycle_days
FROM operations_equipment e
LEFT JOIN fuel_lubricants fl ON e.id = fl.equipment_id
WHERE e.active = true
GROUP BY e.id, e.name, e.type, e.equipment_code, e.status, e.operating_hours, e.next_maintenance_date, e.maintenance_cycle_days
ORDER BY e.name;

-- Equipment low on fuel/lubricants
CREATE OR REPLACE VIEW v_equipment_low_stock AS
SELECT
  e.id,
  e.name,
  e.type,
  e.location,
  fl.name as fuel_lubricant_name,
  fl.category,
  fl.current_stock_quantity,
  fl.minimum_stock_level,
  fl.unit_of_measure,
  (fl.current_stock_quantity - fl.minimum_stock_level) as deficit,
  fl.supplier_name
FROM operations_equipment e
JOIN fuel_lubricants fl ON e.id = fl.equipment_id
WHERE e.active = true
  AND fl.active = true
  AND fl.current_stock_quantity <= fl.minimum_stock_level
ORDER BY deficit ASC;

-- Equipment maintenance schedule
CREATE OR REPLACE VIEW v_equipment_maintenance_schedule AS
SELECT
  e.id,
  e.name,
  e.type,
  e.last_maintenance_date,
  e.next_maintenance_date,
  e.maintenance_cycle_days,
  e.operating_hours,
  CASE
    WHEN e.next_maintenance_date <= CURRENT_DATE THEN 'OVERDUE'
    WHEN e.next_maintenance_date <= CURRENT_DATE + INTERVAL '7 days' THEN 'UPCOMING'
    ELSE 'SCHEDULED'
  END as maintenance_status
FROM operations_equipment e
WHERE e.active = true
  AND e.next_maintenance_date IS NOT NULL
ORDER BY e.next_maintenance_date ASC;
*/
