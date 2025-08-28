-- Inspection Management System Tables
-- SQL schema for comprehensive engineering project inspection management

-- Table: projects
-- Stores project information for engineering projects
CREATE TABLE IF NOT EXISTS projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    location POINT,
    start_date DATE,
    end_date DATE,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'on-hold', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: inspections
-- Stores inspection records and scheduling information
CREATE TABLE IF NOT EXISTS inspections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    inspector_id UUID REFERENCES auth.users(id),
    inspection_type VARCHAR(100),
    scheduled_date TIMESTAMP WITH TIME ZONE,
    completed_date TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in-progress', 'completed', 'cancelled')),
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    location POINT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: inspection_items
-- Stores individual items within inspections
CREATE TABLE IF NOT EXISTS inspection_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    inspection_id UUID REFERENCES inspections(id) ON DELETE CASCADE,
    item_type VARCHAR(100),
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'pass', 'fail', 'not-applicable')),
    severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    notes TEXT,
    media_urls JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: defects
-- Stores defect records and tracking information
CREATE TABLE IF NOT EXISTS defects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    inspection_item_id UUID REFERENCES inspection_items(id) ON DELETE CASCADE,
    defect_type VARCHAR(100),
    description TEXT,
    severity VARCHAR(20) CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    priority VARCHAR(20) CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    assigned_to UUID REFERENCES auth.users(id),
    due_date DATE,
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'in-progress', 'resolved', 'closed', 'reopened')),
    resolution_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: equipment
-- Stores equipment information for tracking and inspection
CREATE TABLE IF NOT EXISTS equipment (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    name VARCHAR(255) NOT NULL,
    serial_number VARCHAR(100),
    type VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'under-maintenance', 'retired')),
    last_inspection_date DATE,
    next_inspection_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: user_roles
-- Stores user roles and permissions for role-based access control
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'project-manager', 'inspector', 'quality-assurance', 'safety-officer', 'viewer')),
    project_id UUID REFERENCES projects(id),
    permissions JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: risk_assessments
-- Stores risk assessment information for projects
CREATE TABLE IF NOT EXISTS risk_assessments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    inspection_id UUID REFERENCES inspections(id),
    risk_level VARCHAR(20) CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
    probability NUMERIC(3,2) CHECK (probability >= 0 AND probability <= 1),
    impact NUMERIC(3,2) CHECK (impact >= 0 AND impact <= 1),
    mitigation_plan TEXT,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'mitigated', 'closed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: media_files
-- Stores media file information and metadata
CREATE TABLE IF NOT EXISTS media_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    inspection_id UUID REFERENCES inspections(id),
    file_url TEXT,
    file_type VARCHAR(50),
    file_size BIGINT,
    uploaded_by UUID REFERENCES auth.users(id),
    tags JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: offline_sync_queue
-- Stores offline data synchronization queue for mobile devices
CREATE TABLE IF NOT EXISTS offline_sync_queue (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    table_name VARCHAR(100),
    record_id UUID,
    operation VARCHAR(10) CHECK (operation IN ('insert', 'update', 'delete')),
    data JSONB,
    sync_status VARCHAR(20) DEFAULT 'pending' CHECK (sync_status IN ('pending', 'syncing', 'completed', 'failed')),
    retry_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_inspections_project_id ON inspections(project_id);
CREATE INDEX IF NOT EXISTS idx_inspections_inspector_id ON inspections(inspector_id);
CREATE INDEX IF NOT EXISTS idx_inspections_status ON inspections(status);
CREATE INDEX IF NOT EXISTS idx_inspections_scheduled_date ON inspections(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_inspection_items_inspection_id ON inspection_items(inspection_id);
CREATE INDEX IF NOT EXISTS idx_inspection_items_status ON inspection_items(status);
CREATE INDEX IF NOT EXISTS idx_defects_severity ON defects(severity);
CREATE INDEX IF NOT EXISTS idx_defects_status ON defects(status);
CREATE INDEX IF NOT EXISTS idx_defects_assigned_to ON defects(assigned_to);
CREATE INDEX IF NOT EXISTS idx_defects_due_date ON defects(due_date);
CREATE INDEX IF NOT EXISTS idx_equipment_project_id ON equipment(project_id);
CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_project_id ON user_roles(project_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON user_roles(role);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_project_id ON risk_assessments(project_id);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_risk_level ON risk_assessments(risk_level);
CREATE INDEX IF NOT EXISTS idx_media_files_inspection_id ON media_files(inspection_id);
CREATE INDEX IF NOT EXISTS idx_offline_sync_user_id ON offline_sync_queue(user_id);
CREATE INDEX IF NOT EXISTS idx_offline_sync_status ON offline_sync_queue(sync_status);
CREATE INDEX IF NOT EXISTS idx_offline_sync_table_name ON offline_sync_queue(table_name);

-- Enable Row Level Security
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspection_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE defects ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE offline_sync_queue ENABLE ROW LEVEL SECURITY;

-- RLS Policies for projects
CREATE POLICY "Users can view projects they belong to" 
    ON projects FOR SELECT 
    USING (id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert projects they have permission for" 
    ON projects FOR INSERT 
    WITH CHECK (auth.uid() IN (SELECT user_id FROM user_roles WHERE role = 'admin' OR role = 'project-manager'));

CREATE POLICY "Users can update projects they have permission for" 
    ON projects FOR UPDATE 
    USING (id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid() AND (role = 'admin' OR role = 'project-manager')));

-- RLS Policies for inspections
CREATE POLICY "Users can view inspections from their projects" 
    ON inspections FOR SELECT 
    USING (project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid()));

CREATE POLICY "Inspectors can insert inspections" 
    ON inspections FOR INSERT 
    WITH CHECK (inspector_id = auth.uid() OR project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid() AND (role = 'admin' OR role = 'project-manager')));

CREATE POLICY "Inspectors can update their inspections" 
    ON inspections FOR UPDATE 
    USING (inspector_id = auth.uid() OR project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid() AND (role = 'admin' OR role = 'project-manager')));

-- RLS Policies for inspection_items
CREATE POLICY "Users can view inspection items from their projects" 
    ON inspection_items FOR SELECT 
    USING (inspection_id IN (SELECT id FROM inspections WHERE project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid())));

CREATE POLICY "Inspectors can manage inspection items" 
    ON inspection_items FOR ALL
    USING (inspection_id IN (SELECT id FROM inspections WHERE inspector_id = auth.uid() OR project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid() AND (role = 'admin' OR role = 'project-manager'))));

-- RLS Policies for defects
CREATE POLICY "Users can view defects from their projects" 
    ON defects FOR SELECT 
    USING (inspection_item_id IN (SELECT id FROM inspection_items WHERE inspection_id IN (SELECT id FROM inspections WHERE project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid()))));

CREATE POLICY "Users can manage defects from their projects" 
    ON defects FOR ALL
    USING (inspection_item_id IN (SELECT id FROM inspection_items WHERE inspection_id IN (SELECT id FROM inspections WHERE project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid()))));

-- RLS Policies for equipment
CREATE POLICY "Users can view equipment from their projects" 
    ON equipment FOR SELECT 
    USING (project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid()));

CREATE POLICY "Users can manage equipment from their projects" 
    ON equipment FOR ALL
    USING (project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid() AND (role = 'admin' OR role = 'project-manager')));

-- RLS Policies for user_roles (admin only for insert/update/delete)
CREATE POLICY "Users can view their roles" 
    ON user_roles FOR SELECT 
    USING (user_id = auth.uid() OR auth.uid() IN (SELECT user_id FROM user_roles WHERE role = 'admin'));

CREATE POLICY "Admins can manage roles" 
    ON user_roles FOR ALL
    USING (auth.uid() IN (SELECT user_id FROM user_roles WHERE role = 'admin'));

-- RLS Policies for risk_assessments
CREATE POLICY "Users can view risk assessments from their projects" 
    ON risk_assessments FOR SELECT 
    USING (project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid()));

CREATE POLICY "Authorized users can manage risk assessments" 
    ON risk_assessments FOR ALL
    USING (project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid() AND (role = 'admin' OR role = 'project-manager' OR role = 'safety-officer')));

-- RLS Policies for media_files
CREATE POLICY "Users can view media from their projects" 
    ON media_files FOR SELECT 
    USING (inspection_id IN (SELECT id FROM inspections WHERE project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid())));

CREATE POLICY "Users can upload media to their projects" 
    ON media_files FOR INSERT 
    WITH CHECK (inspection_id IN (SELECT id FROM inspections WHERE project_id IN (SELECT project_id FROM user_roles WHERE user_id = auth.uid())));

-- RLS Policies for offline_sync_queue
CREATE POLICY "Users can manage their sync queue" 
    ON offline_sync_queue FOR ALL
    USING (user_id = auth.uid());

-- Grant necessary permissions
GRANT ALL ON projects TO authenticated;
GRANT ALL ON inspections TO authenticated;
GRANT ALL ON inspection_items TO authenticated;
GRANT ALL ON defects TO authenticated;
GRANT ALL ON equipment TO authenticated;
GRANT ALL ON user_roles TO authenticated;
GRANT ALL ON risk_assessments TO authenticated;
GRANT ALL ON media_files TO authenticated;
GRANT ALL ON offline_sync_queue TO authenticated;

-- Grant usage on auth schema for UUID functions
GRANT USAGE ON SCHEMA auth TO authenticated;
