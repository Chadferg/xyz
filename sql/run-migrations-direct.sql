-- Direct SQL migration for contributor hub tables
-- Run this file directly in your Supabase SQL editor or psql

-- Create contributors table
CREATE TABLE IF NOT EXISTS contributors (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    github_username TEXT UNIQUE,
    email TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create agent_names table
CREATE TABLE IF NOT EXISTS agent_names (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create agent_modal_assignments junction table
CREATE TABLE IF NOT EXISTS agent_modal_assignments (
    id SERIAL PRIMARY KEY,
    agent_name_id INTEGER NOT NULL REFERENCES agent_names(id) ON DELETE CASCADE,
    modal_configuration_id UUID NOT NULL REFERENCES modal_configurations(id) ON DELETE CASCADE,
    page_id UUID NOT NULL REFERENCES pages(page_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_used TIMESTAMPTZ,
    UNIQUE(agent_name_id, modal_configuration_id, page_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_agent_modal_assignments_agent ON agent_modal_assignments (agent_name_id);
CREATE INDEX IF NOT EXISTS idx_agent_modal_assignments_modal ON agent_modal_assignments (modal_configuration_id);
CREATE INDEX IF NOT EXISTS idx_agent_modal_assignments_page ON agent_modal_assignments (page_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_agent_modal_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for timestamp updates
DROP TRIGGER IF EXISTS agent_modal_assignments_timestamp ON agent_modal_assignments;
CREATE TRIGGER agent_modal_assignments_timestamp
BEFORE UPDATE ON agent_modal_assignments
FOR EACH ROW EXECUTE FUNCTION update_agent_modal_timestamp();

-- Insert some sample data for testing
INSERT INTO agent_names (name, description) VALUES 
    ('Legal Team', 'Legal department agents'),
    ('Finance Team', 'Financial analysis agents'),
    ('Compliance Office', 'Compliance and risk agents'),
    ('Risk Assessment', 'Risk evaluation agents')
ON CONFLICT (name) DO NOTHING;

INSERT INTO contributors (name, github_username, email, avatar_url) VALUES 
    ('Test User', 'testuser', 'test@example.com', 'https://github.com/testuser.png'),
    ('Demo Contributor', 'democontrib', 'demo@example.com', 'https://github.com/democontrib.png')
ON CONFLICT (github_username) DO NOTHING;
