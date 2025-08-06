-- Create organization collaborations table
CREATE TABLE IF NOT EXISTS organization_collaborations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    primary_organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    collaborating_organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    shared_sections TEXT[] DEFAULT '{}', -- Array of section IDs that are shared
    agent_sharing_permissions TEXT[] DEFAULT '{}', -- Array of agent IDs that can be shared
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT chk_different_organizations CHECK (primary_organization_id != collaborating_organization_id),
    UNIQUE(primary_organization_id, collaborating_organization_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_org_collab_primary ON organization_collaborations(primary_organization_id);
CREATE INDEX IF NOT EXISTS idx_org_collab_collaborating ON organization_collaborations(collaborating_organization_id);
CREATE INDEX IF NOT EXISTS idx_org_collab_active ON organization_collaborations(is_active);

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_organization_collaborations_updated_at 
    BEFORE UPDATE ON organization_collaborations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON TABLE organization_collaborations IS 'Defines collaborations between organizations for cross-organizational accordion sharing';
COMMENT ON COLUMN organization_collaborations.primary_organization_id IS 'The organization that owns the primary accordion structure';
COMMENT ON COLUMN organization_collaborations.collaborating_organization_id IS 'The organization that collaborates with the primary organization';
COMMENT ON COLUMN organization_collaborations.shared_sections IS 'Array of section IDs that are shared between organizations';
COMMENT ON COLUMN organization_collaborations.agent_sharing_permissions IS 'Array of agent IDs that can be shared between organizations';
