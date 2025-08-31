-- Complete Mock Data for Prompt System v3.0

-- Create materials table if missing
CREATE TABLE IF NOT EXISTS materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    specifications JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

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

-- Insert equipment documentation
INSERT INTO equipment_documentation (equipment_id, storage_service, storage_url, document_id, sections) VALUES
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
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
    's3',
    'https://construct-ai-docs.s3.amazonaws.com',
    'DOZ-375-GUIDE',
    '{
        "operation": ["Blade Control", "Grading Procedures"],
        "safety": ["Rollover Protection", "Slope Operations"]
    }'
);

-- Insert material documentation
INSERT INTO equipment_documentation (equipment_id, storage_service, storage_url, document_id, sections) VALUES
(
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'legacy_system',
    'http://legacy-docs.construct.ai',
    'MAT-STL-456',
    '{
        "handling": ["Storage Requirements", "Lifting Procedures"],
        "installation": ["Welding Specs", "Alignment Tolerances"]
    }'
);

-- Insert sample prompts
INSERT INTO prompts (id, content, category) VALUES
(
    'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
    'Generate safety checklist for {equipment} operation',
    'safety'
),
(
    'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a16',
    'Create maintenance schedule for {material} based on environmental factors',
    'maintenance'
);

-- Link prompts to resources
INSERT INTO resource_prompts (resource_id, resource_type, prompt_id, applicable_sections) VALUES
-- Excavator safety prompts
(
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'equipment',
    'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
    '{"safety"}'
),
-- Steel beam material prompts
(
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
    'material',
    'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a16',
    '{"handling", "installation"}'
);