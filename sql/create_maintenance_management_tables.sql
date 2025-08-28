-- Create maintenance management tables for equipment and plant maintenance

-- Assets table
CREATE TABLE IF NOT EXISTS maintenance_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- Excavator, Bulldozer, Crane, etc.
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    serial_number VARCHAR(100) UNIQUE,
    year INTEGER,
    location VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Operational', -- Operational, Under Maintenance, Breakdown, Decommissioned
    description TEXT,
    purchase_date DATE,
    purchase_cost DECIMAL(12,2),
    warranty_expiry DATE,
    last_maintenance DATE,
    next_due DATE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    project_id UUID, -- Optional project association
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Work Orders table
CREATE TABLE IF NOT EXISTS maintenance_work_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID REFERENCES maintenance_assets(id) ON DELETE CASCADE,
    asset_name VARCHAR(255) NOT NULL, -- Denormalized for performance
    type VARCHAR(50) NOT NULL, -- Emergency, Corrective, Preventive, Inspection
    priority VARCHAR(20) DEFAULT 'Medium', -- Critical, High, Medium, Low
    status VARCHAR(20) DEFAULT 'Open', -- Open, Assigned, In Progress, Completed, Cancelled
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_to_name VARCHAR(255), -- Denormalized for performance
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    due_date DATE,
    start_date DATE,
    completion_date DATE,
    estimated_hours DECIMAL(6,2),
    actual_hours DECIMAL(6,2),
    cost DECIMAL(10,2),
    parts_used TEXT, -- JSON or text description of parts
    notes TEXT,
    project_id UUID, -- Optional project association
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Maintenance Schedules table
CREATE TABLE IF NOT EXISTS maintenance_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID REFERENCES maintenance_assets(id) ON DELETE CASCADE,
    asset_name VARCHAR(255) NOT NULL, -- Denormalized for performance
    maintenance_type VARCHAR(50) NOT NULL, -- Weekly, Monthly, Quarterly, Annual, Hours-based
    frequency INTEGER NOT NULL, -- Days or hours between maintenance
    frequency_unit VARCHAR(20) DEFAULT 'days', -- days, hours
    description TEXT NOT NULL,
    last_completed DATE,
    next_due DATE,
    status VARCHAR(20) DEFAULT 'Active', -- Active, Inactive, Overdue
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_to_name VARCHAR(255), -- Denormalized for performance
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    estimated_hours DECIMAL(6,2),
    cost_per_service DECIMAL(10,2),
    instructions TEXT,
    project_id UUID, -- Optional project association
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Maintenance History table (log of completed maintenance)
CREATE TABLE IF NOT EXISTS maintenance_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_id UUID REFERENCES maintenance_assets(id) ON DELETE CASCADE,
    work_order_id UUID REFERENCES maintenance_work_orders(id) ON DELETE SET NULL,
    schedule_id UUID REFERENCES maintenance_schedules(id) ON DELETE SET NULL,
    maintenance_type VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    performed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    performed_by_name VARCHAR(255),
    performed_date DATE NOT NULL,
    hours_spent DECIMAL(6,2),
    cost DECIMAL(10,2),
    parts_used TEXT,
    notes TEXT,
    project_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_maintenance_assets_type ON maintenance_assets(type);
CREATE INDEX IF NOT EXISTS idx_maintenance_assets_status ON maintenance_assets(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_assets_location ON maintenance_assets(location);
CREATE INDEX IF NOT EXISTS idx_maintenance_assets_user_id ON maintenance_assets(user_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_assets_project_id ON maintenance_assets(project_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_assets_next_due ON maintenance_assets(next_due);

CREATE INDEX IF NOT EXISTS idx_maintenance_work_orders_asset_id ON maintenance_work_orders(asset_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_work_orders_status ON maintenance_work_orders(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_work_orders_priority ON maintenance_work_orders(priority);
CREATE INDEX IF NOT EXISTS idx_maintenance_work_orders_assigned_to ON maintenance_work_orders(assigned_to);
CREATE INDEX IF NOT EXISTS idx_maintenance_work_orders_due_date ON maintenance_work_orders(due_date);
CREATE INDEX IF NOT EXISTS idx_maintenance_work_orders_project_id ON maintenance_work_orders(project_id);

CREATE INDEX IF NOT EXISTS idx_maintenance_schedules_asset_id ON maintenance_schedules(asset_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_schedules_status ON maintenance_schedules(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_schedules_next_due ON maintenance_schedules(next_due);
CREATE INDEX IF NOT EXISTS idx_maintenance_schedules_assigned_to ON maintenance_schedules(assigned_to);
CREATE INDEX IF NOT EXISTS idx_maintenance_schedules_project_id ON maintenance_schedules(project_id);

CREATE INDEX IF NOT EXISTS idx_maintenance_history_asset_id ON maintenance_history(asset_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_history_performed_date ON maintenance_history(performed_date);
CREATE INDEX IF NOT EXISTS idx_maintenance_history_performed_by ON maintenance_history(performed_by);
CREATE INDEX IF NOT EXISTS idx_maintenance_history_project_id ON maintenance_history(project_id);

-- Enable RLS
ALTER TABLE maintenance_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for assets
CREATE POLICY "Users can view all assets" ON maintenance_assets
    FOR SELECT USING (true);

CREATE POLICY "Users can insert assets" ON maintenance_assets
    FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update assets" ON maintenance_assets
    FOR UPDATE USING (true);

CREATE POLICY "Users can delete assets" ON maintenance_assets
    FOR DELETE USING (true);

-- Create RLS policies for work orders
CREATE POLICY "Users can view all work orders" ON maintenance_work_orders
    FOR SELECT USING (true);

CREATE POLICY "Users can insert work orders" ON maintenance_work_orders
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update work orders" ON maintenance_work_orders
    FOR UPDATE USING (true);

CREATE POLICY "Users can delete work orders" ON maintenance_work_orders
    FOR DELETE USING (true);

-- Create RLS policies for schedules
CREATE POLICY "Users can view all maintenance schedules" ON maintenance_schedules
    FOR SELECT USING (true);

CREATE POLICY "Users can insert maintenance schedules" ON maintenance_schedules
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update maintenance schedules" ON maintenance_schedules
    FOR UPDATE USING (true);

CREATE POLICY "Users can delete maintenance schedules" ON maintenance_schedules
    FOR DELETE USING (true);

-- Create RLS policies for history
CREATE POLICY "Users can view all maintenance history" ON maintenance_history
    FOR SELECT USING (true);

CREATE POLICY "Users can insert maintenance history" ON maintenance_history
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update maintenance history" ON maintenance_history
    FOR UPDATE USING (true);

CREATE POLICY "Users can delete maintenance history" ON maintenance_history
    FOR DELETE USING (true);

-- Create triggers to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_maintenance_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_maintenance_assets_updated_at
    BEFORE UPDATE ON maintenance_assets
    FOR EACH ROW
    EXECUTE FUNCTION update_maintenance_updated_at();

CREATE TRIGGER trigger_update_maintenance_work_orders_updated_at
    BEFORE UPDATE ON maintenance_work_orders
    FOR EACH ROW
    EXECUTE FUNCTION update_maintenance_updated_at();

CREATE TRIGGER trigger_update_maintenance_schedules_updated_at
    BEFORE UPDATE ON maintenance_schedules
    FOR EACH ROW
    EXECUTE FUNCTION update_maintenance_updated_at();

-- Function to automatically update asset next_due date when schedule changes
CREATE OR REPLACE FUNCTION update_asset_next_due()
RETURNS TRIGGER AS $$
BEGIN
    -- Update the asset's next_due date to the earliest upcoming maintenance
    UPDATE maintenance_assets 
    SET next_due = (
        SELECT MIN(next_due) 
        FROM maintenance_schedules 
        WHERE asset_id = COALESCE(NEW.asset_id, OLD.asset_id) 
        AND status = 'Active'
        AND next_due >= CURRENT_DATE
    )
    WHERE id = COALESCE(NEW.asset_id, OLD.asset_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_asset_next_due_on_schedule_change
    AFTER INSERT OR UPDATE OR DELETE ON maintenance_schedules
    FOR EACH ROW
    EXECUTE FUNCTION update_asset_next_due();

-- Add comments for documentation
COMMENT ON TABLE maintenance_assets IS 'Equipment and plant assets for maintenance tracking';
COMMENT ON TABLE maintenance_work_orders IS 'Work orders for maintenance tasks';
COMMENT ON TABLE maintenance_schedules IS 'Scheduled maintenance for assets';
COMMENT ON TABLE maintenance_history IS 'Historical record of completed maintenance';

-- Insert some sample data for testing
INSERT INTO maintenance_assets (name, type, manufacturer, model, serial_number, year, location, status, description, last_maintenance, next_due) VALUES
('Excavator CAT 320D', 'Excavator', 'Caterpillar', '320D', 'CAT320D001', 2022, 'Site A - Zone 1', 'Operational', 'Primary excavation equipment', '2025-08-15', '2025-09-15'),
('Bulldozer Komatsu D65', 'Bulldozer', 'Komatsu', 'D65', 'KOMD65002', 2021, 'Site B - Zone 2', 'Under Maintenance', 'Earthmoving operations', '2025-08-10', '2025-09-10'),
('Crane Liebherr LTM 1120', 'Crane', 'Liebherr', 'LTM 1120', 'LIE1120003', 2023, 'Site C - Yard', 'Breakdown', 'Heavy lifting operations', '2025-07-20', '2025-08-20'),
('Dump Truck Volvo A40F', 'Dump Truck', 'Volvo', 'A40F', 'VOLA40F004', 2022, 'Site A - Yard', 'Operational', 'Material transport', '2025-08-12', '2025-09-12'),
('Concrete Mixer Schwing Stetter', 'Concrete Mixer', 'Schwing Stetter', 'S40', 'SCHS40005', 2024, 'Site B - Concrete Plant', 'Operational', 'Concrete mixing operations', '2025-08-18', '2025-09-18'),
('Generator Cummins C2000', 'Generator', 'Cummins', 'C2000', 'CUMC2000006', 2023, 'Site C - Power House', 'Under Maintenance', 'Backup power supply', '2025-08-05', '2025-09-05'),
('Compressor Atlas Copco GA250', 'Compressor', 'Atlas Copco', 'GA250', 'ATLGA250007', 2022, 'Site A - Workshop', 'Operational', 'Air compression for tools', '2025-08-14', '2025-09-14'),
('Forklift Toyota 8FGCU25', 'Forklift', 'Toyota', '8FGCU25', 'TOY8FG008', 2024, 'Site B - Warehouse', 'Breakdown', 'Material handling', '2025-08-01', '2025-09-01');

-- Insert sample work orders (using asset IDs from the sample data)
INSERT INTO maintenance_work_orders (asset_id, asset_name, type, priority, status, title, description, assigned_to_name, due_date) 
SELECT 
    id,
    name,
    CASE 
        WHEN status = 'Breakdown' THEN 'Emergency'
        WHEN status = 'Under Maintenance' THEN 'Corrective'
        ELSE 'Preventive'
    END,
    CASE 
        WHEN status = 'Breakdown' THEN 'Critical'
        WHEN status = 'Under Maintenance' THEN 'High'
        ELSE 'Medium'
    END,
    CASE 
        WHEN status = 'Breakdown' THEN 'In Progress'
        WHEN status = 'Under Maintenance' THEN 'Assigned'
        ELSE 'Open'
    END,
    'Maintenance for ' || name,
    'Scheduled maintenance and inspection for ' || name,
    CASE 
        WHEN name LIKE '%Crane%' THEN 'John Smith'
        WHEN name LIKE '%Forklift%' THEN 'Mike Johnson'
        WHEN name LIKE '%Generator%' THEN 'Sarah Wilson'
        WHEN name LIKE '%Bulldozer%' THEN 'Tom Brown'
        ELSE 'David Lee'
    END,
    CURRENT_DATE + INTERVAL '2 days'
FROM maintenance_assets;

-- Insert sample maintenance schedules
INSERT INTO maintenance_schedules (asset_id, asset_name, maintenance_type, frequency, description, last_completed, next_due, status, assigned_to_name, estimated_hours) 
SELECT 
    id,
    name,
    CASE 
        WHEN type = 'Generator' THEN 'Monthly'
        WHEN type = 'Excavator' THEN 'Monthly'
        WHEN type = 'Forklift' THEN 'Monthly'
        ELSE 'Weekly'
    END,
    CASE 
        WHEN type = 'Generator' THEN 30
        WHEN type = 'Excavator' THEN 30
        WHEN type = 'Forklift' THEN 30
        ELSE 7
    END,
    'Regular maintenance schedule for ' || name,
    last_maintenance,
    next_due,
    CASE 
        WHEN next_due < CURRENT_DATE THEN 'Overdue'
        WHEN status = 'Breakdown' THEN 'Inactive'
        ELSE 'Active'
    END,
    CASE 
        WHEN name LIKE '%Crane%' THEN 'John Smith'
        WHEN name LIKE '%Forklift%' THEN 'Mike Johnson'
        WHEN name LIKE '%Generator%' THEN 'Sarah Wilson'
        WHEN name LIKE '%Bulldozer%' THEN 'Tom Brown'
        ELSE 'David Lee'
    END,
    CASE 
        WHEN type = 'Crane' THEN 4.0
        WHEN type = 'Generator' THEN 2.0
        ELSE 3.0
    END
FROM maintenance_assets;
