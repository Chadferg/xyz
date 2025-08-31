-- Equipment Documentation Schema v1.0
CREATE TABLE equipment_documentation (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    equipment_id UUID NOT NULL REFERENCES operations_equipment(id),
    manual_url TEXT NOT NULL,
    sections JSONB NOT NULL CHECK (jsonb_typeof(sections) = 'object'),
    compliance_standards TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_equipment_doc ON equipment_documentation(equipment_id);

-- Enhanced join table with section mapping
CREATE TABLE equipment_prompt_relations (
    documentation_id UUID NOT NULL REFERENCES equipment_documentation(id),
    prompt_id UUID NOT NULL REFERENCES prompts(id),
    applicable_sections TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (documentation_id, prompt_id)
);

CREATE INDEX idx_equip_prompt_rel ON equipment_prompt_relations(documentation_id);