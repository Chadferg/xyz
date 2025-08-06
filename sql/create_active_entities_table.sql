-- Drop existing table if it exists (clean slate)
DROP TABLE IF EXISTS a_0900_active_entities CASCADE;
DROP TABLE IF EXISTS active_entities CASCADE;

-- Create table for storing active entity settings
CREATE TABLE active_entities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id),
    organisation_id UUID REFERENCES organisations(id),
    project_id UUID REFERENCES projects(id),
    project_phase_id UUID REFERENCES project_phases(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id) -- Each user can have only one active entities record
);

-- Create index for faster lookups
CREATE INDEX idx_active_entities_user_id ON active_entities(user_id);

-- Row level security
ALTER TABLE active_entities ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage their own active entities" 
ON active_entities
FOR ALL
TO authenticated
USING (user_id = auth.uid() OR user_id IS NULL);

-- Additional policy for development mode (NULL user_id)
CREATE POLICY "Allow development mode operations" 
ON active_entities
FOR ALL
TO anon
USING (user_id IS NULL);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_active_entities_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_active_entities_updated_at
BEFORE UPDATE ON active_entities
FOR EACH ROW
EXECUTE FUNCTION update_active_entities_updated_at();
