-- Create junction table for agent-modal-page assignments
CREATE TABLE IF NOT EXISTS agent_modal_assignments (
    id SERIAL PRIMARY KEY,
    agent_name_id INTEGER NOT NULL REFERENCES agent_names(id) ON DELETE CASCADE,
    modal_configuration_id INTEGER NOT NULL REFERENCES modal_configurations(id) ON DELETE CASCADE,
    page_id UUID NOT NULL REFERENCES pages(page_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(agent_name_id, modal_configuration_id, page_id)
);

-- Create index for performance (with IF NOT EXISTS to make migration idempotent)
CREATE INDEX IF NOT EXISTS idx_agent_modal_assignments_agent ON agent_modal_assignments (agent_name_id);
CREATE INDEX IF NOT EXISTS idx_agent_modal_assignments_modal ON agent_modal_assignments (modal_configuration_id);
CREATE INDEX IF NOT EXISTS idx_agent_modal_assignments_page ON agent_modal_assignments (page_id);

-- Add last_used timestamp to track recent activity
ALTER TABLE agent_modal_assignments ADD COLUMN IF NOT EXISTS last_used TIMESTAMPTZ;

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_agent_modal_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for timestamp updates (with IF EXISTS check)
DROP TRIGGER IF EXISTS agent_modal_assignments_timestamp ON agent_modal_assignments;
CREATE TRIGGER agent_modal_assignments_timestamp
BEFORE UPDATE ON agent_modal_assignments
FOR EACH ROW EXECUTE FUNCTION update_agent_modal_timestamp();
