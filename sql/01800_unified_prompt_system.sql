-- Unified Prompt System Schema v1.0
-- Combines all prompt-related tables and data into a single file

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create enums (avoiding duplicates)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'resource_type') THEN
        CREATE TYPE resource_type AS ENUM ('equipment', 'material', 'service');
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'storage_service_type') THEN
        CREATE TYPE storage_service_type AS ENUM ('sharepoint', 's3', 'google_drive', 'azure_blob', 'legacy_system');
    END IF;
END $$;

-- Create core tables
CREATE TABLE IF NOT EXISTS public.prompts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    content TEXT NOT NULL,
    description TEXT,
    organization_id TEXT, -- References organizations
    sector_id TEXT,       -- References sectors
    type TEXT DEFAULT 'general' CHECK (type IN ('coding', 'analysis', 'chat', 'template', 'document', 'summary', 'review', 'general')),
    category TEXT DEFAULT 'default' CHECK (category IN ('development', 'legal', 'engineering', 'finance', 'hr', 'operations', 'default')),
    tags TEXT[] DEFAULT '{}', -- Array of tags
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}', -- Additional metadata as JSON

    -- RBAC Fields for role-based access control
    role_type TEXT DEFAULT 'user' CHECK (role_type IN ('system', 'user')),
    access_permissions JSONB DEFAULT '{}', -- JSON object defining permissions: { "dev_can_access": boolean, "user_can_edit": boolean, "user_can_create": boolean }
    created_by TEXT, -- User ID of prompt creator

    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_prompts_organization_id ON public.prompts(organization_id);
CREATE INDEX IF NOT EXISTS idx_prompts_sector_id ON public.prompts(sector_id);
CREATE INDEX IF NOT EXISTS idx_prompts_type ON public.prompts(type);
CREATE INDEX IF NOT EXISTS idx_prompts_category ON public.prompts(category);
CREATE INDEX IF NOT EXISTS idx_prompts_is_active ON public.prompts(is_active);
CREATE INDEX IF NOT EXISTS idx_prompts_created_at ON public.prompts(created_at);

-- RBAC indexes for role-based access control
CREATE INDEX IF NOT EXISTS idx_prompts_role_type ON public.prompts(role_type);
CREATE INDEX IF NOT EXISTS idx_prompts_created_by ON public.prompts(created_by);

-- Create a GIN index for tags array for better search performance
CREATE INDEX IF NOT EXISTS idx_prompts_tags ON public.prompts USING GIN(tags);

-- Create a GIN index for full-text search on name, description, and content
CREATE INDEX IF NOT EXISTS idx_prompts_fulltext ON public.prompts USING GIN(
    to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(content, ''))
);

-- Create updated_at trigger
DROP TRIGGER IF EXISTS update_prompts_updated_at ON public.prompts;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_prompts_updated_at
    BEFORE UPDATE ON public.prompts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Equipment table
CREATE TABLE IF NOT EXISTS operations_equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    specifications JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Materials table
CREATE TABLE IF NOT EXISTS materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    specifications JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unified documentation table (replaces equipment_documentation)
CREATE TABLE IF NOT EXISTS resource_documentation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource_id UUID NOT NULL,
    resource_type resource_type NOT NULL,
    storage_service storage_service_type NOT NULL,
    storage_url TEXT NOT NULL,
    document_id VARCHAR(255) NOT NULL,
    sections JSONB NOT NULL CHECK (jsonb_typeof(sections) = 'object'),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Prompts relationship table
CREATE TABLE IF NOT EXISTS resource_prompts (
    resource_id UUID NOT NULL,
    resource_type resource_type NOT NULL,
    prompt_id UUID NOT NULL REFERENCES prompts(id),
    applicable_sections TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (resource_id, prompt_id, resource_type)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_resource_docs ON resource_documentation(resource_id, resource_type);
CREATE INDEX IF NOT EXISTS idx_resource_prompts ON resource_prompts(resource_id, resource_type);

-- Insert sample prompts
INSERT INTO public.prompts (name, content, description, type, category, tags, is_active) VALUES
('Code Review Assistant', 'You are a senior software engineer conducting a code review. Please analyze the following code and provide constructive feedback on: 1) Code quality and structure, 2) Potential bugs or issues, 3) Performance optimizations, 4) Best practices and conventions. Be thorough but constructive in your feedback.', 'AI prompt for conducting thorough code reviews', 'coding', 'development', ARRAY['code-review', 'quality', 'feedback'], true),

('Technical Documentation Generator', 'Create comprehensive technical documentation for the following code/system. Include: 1) Overview and purpose, 2) Setup and installation instructions, 3) Usage examples, 4) API documentation (if applicable), 5) Configuration options, 6) Troubleshooting guide. Use clear, professional language suitable for both technical and non-technical users.', 'Generate detailed technical documentation', 'document', 'development', ARRAY['documentation', 'technical', 'api'], true),

('Contract Analysis Assistant', 'Analyze the following contract document and provide: 1) Key terms and conditions summary, 2) Potential risks or concerns, 3) Important deadlines and milestones, 4) Financial obligations and penalties, 5) Recommendations for negotiation points. Focus on practical implications for project management.', 'Analyze contracts for construction projects', 'analysis', 'legal', ARRAY['contracts', 'legal', 'analysis'], true),

('Project Status Summary', 'Create a concise project status summary based on the provided information. Include: 1) Current phase and progress percentage, 2) Key achievements this period, 3) Upcoming milestones, 4) Risks and mitigation strategies, 5) Resource requirements, 6) Next steps. Keep it executive-friendly and action-oriented.', 'Generate executive project status reports', 'summary', 'operations', ARRAY['project-management', 'status', 'reporting'], true),

('Safety Incident Report', 'Based on the incident details provided, create a comprehensive safety incident report including: 1) Incident summary and timeline, 2) Root cause analysis, 3) Immediate actions taken, 4) Corrective measures to prevent recurrence, 5) Lessons learned, 6) Training recommendations. Ensure compliance with safety regulations.', 'Generate detailed safety incident reports', 'document', 'operations', ARRAY['safety', 'incidents', 'compliance'], true),

('Meeting Notes Organizer', 'Transform the following meeting notes into a structured format with: 1) Meeting details (date, attendees, purpose), 2) Key discussion points, 3) Decisions made, 4) Action items with owners and due dates, 5) Follow-up items, 6) Next meeting schedule. Make it clear and actionable.', 'Organize and structure meeting notes', 'template', 'operations', ARRAY['meetings', 'organization', 'notes'], true);

-- Mock data for testing
-- Insert heavy equipment
INSERT INTO operations_equipment (id, name, type, specifications) VALUES
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'CAT 320 Excavator',
    'Heavy Machinery',
    '{"weight": "20t", "power": "150kW", "bucketCapacity": "1.2m³"}'
),
(
    'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 
    'Komatsu D375 Dozer',
    'Earth Moving',
    '{"bladeCapacity": "10m³", "engineHP": "450"}'
);

-- Insert construction materials
INSERT INTO materials (id, name, type, specifications) VALUES
(
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'Structural Steel Beams',
    'Metal',
    '{"grade": "A572-50", "loadCapacity": "50kN/m"}'
),
(
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
    'Precast Concrete Slabs',
    'Concrete',
    '{"compressiveStrength": "40MPa", "dimensions": "6m x 2.5m"}'
);

-- Insert resource documentation
INSERT INTO resource_documentation (resource_id, resource_type, storage_service, storage_url, document_id, sections) VALUES
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'equipment',
    'sharepoint',
    'https://company.sharepoint.com/sites/docs',
    'EXC-320-MANUAL',
    '{
        "safety": ["Pre-Operation Checks", "Emergency Procedures"],
        "operations": ["Basic Controls", "Trenching Techniques"],
        "maintenance": ["Daily Checks", "Hydraulic System"]
    }'
),
(
    'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
    'equipment',
    's3',
    'https://construct-ai-docs.s3.amazonaws.com',
    'DOZ-375-GUIDE',
    '{
        "operation": ["Blade Control", "Grading Procedures"],
        "safety": ["Rollover Protection", "Slope Operations"]
    }'
),
(
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'material',
    'legacy_system',
    'http://legacy-docs.construct.ai',
    'MAT-STL-456',
    '{
        "handling": ["Storage Requirements", "Lifting Procedures"],
        "installation": ["Welding Specs", "Alignment Tolerances"]
    }'
);

-- Insert sample prompts for resources
INSERT INTO public.prompts (id, name, content, description, type, category, tags, is_active) VALUES
(
    'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
    'Equipment Safety Checklist',
    'Generate safety checklist for {equipment} operation',
    'Generate safety checklists for equipment operations',
    'template',
    'safety',
    ARRAY['equipment', 'safety', 'checklist'],
    true
),
(
    'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a16',
    'Material Maintenance Schedule',
    'Create maintenance schedule for {material} based on environmental factors',
    'Create maintenance schedules for materials',
    'template',
    'maintenance',
    ARRAY['material', 'maintenance', 'schedule'],
    true
);

-- Link prompts to resources
INSERT INTO resource_prompts (resource_id, resource_type, prompt_id, applicable_sections) VALUES
-- Excavator safety prompts
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'equipment',
    'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
    ARRAY['safety']
),
-- Steel beam material prompts
(
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'material',
    'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a16',
    ARRAY['handling', 'installation']
);

-- Add comments to tables
COMMENT ON TABLE public.prompts IS 'Stores AI prompts and templates used throughout the system for various AI-powered features';
COMMENT ON COLUMN public.prompts.id IS 'Unique identifier for the prompt';
COMMENT ON COLUMN public.prompts.name IS 'Human-readable name for the prompt';
COMMENT ON COLUMN public.prompts.content IS 'The actual prompt text/template';
COMMENT ON COLUMN public.prompts.description IS 'Brief description of the prompt purpose';
COMMENT ON COLUMN public.prompts.organization_id IS 'Associated organization (optional)';
COMMENT ON COLUMN public.prompts.sector_id IS 'Associated sector (optional)';
COMMENT ON COLUMN public.prompts.type IS 'Type of prompt (coding, analysis, chat, etc.)';
COMMENT ON COLUMN public.prompts.category IS 'Category of prompt (development, legal, etc.)';
COMMENT ON COLUMN public.prompts.tags IS 'Array of tags for categorization and search';
COMMENT ON COLUMN public.prompts.is_active IS 'Whether the prompt is currently active/available';
COMMENT ON COLUMN public.prompts.metadata IS 'Additional metadata stored as JSON';
COMMENT ON COLUMN public.prompts.created_at IS 'Timestamp when prompt was created';
COMMENT ON COLUMN public.prompts.updated_at IS 'Timestamp when prompt was last updated';
