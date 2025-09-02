-- MINIMAL equipment table creation - RUN THIS FIRST
-- This creates ONLY the equipment table with essential columns and data

-- Create the table with minimum columns
CREATE TABLE IF NOT EXISTS operations_equipment (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    specifications JSONB
);

-- Insert just the essential data from your CSV
INSERT INTO operations_equipment (id, name, type, specifications) VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'CAT 320 Excavator', 'Heavy Machinery', '{"power":"150kW","weight":"20t","bucketCapacity":"1.2m³"}'),
('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'Komatsu D375 Dozer', 'Earth Moving', '{"engineHP":"450","bladeCapacity":"10m³"}');

-- Basic comment
COMMENT ON TABLE operations_equipment IS 'Operations equipment from CSV import - basic table';
