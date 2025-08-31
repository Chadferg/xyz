-- Resource Prompts Schema v1.1
CREATE TYPE resource_type AS ENUM ('equipment', 'material', 'service');

CREATE TABLE resource_prompts (
    resource_id UUID NOT NULL,
    resource_type resource_type NOT NULL,
    prompt_id UUID NOT NULL REFERENCES prompts(id),
    applicable_sections TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (resource_id, prompt_id, resource_type)
);

CREATE INDEX idx_resource_prompts ON resource_prompts(resource_id, resource_type);