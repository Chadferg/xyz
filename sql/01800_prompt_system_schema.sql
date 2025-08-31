-- Combined Prompt System Schema v2.7

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE resource_type AS ENUM ('equipment', 'material', 'service');
CREATE TYPE storage_service_type AS ENUM ('sharepoint', 's3', 'google_drive', 'azure_blob', 'legacy_system');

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

-- Unified documentation table
CREATE TABLE resource_documentation (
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
CREATE TABLE resource_prompts (
    resource_id UUID NOT NULL,
    resource_type resource_type NOT NULL,
    prompt_id UUID NOT NULL REFERENCES prompts(id),
    applicable_sections TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (resource_id, prompt_id, resource_type)
);

CREATE INDEX idx_resource_docs ON resource_documentation(resource_id, resource_type);