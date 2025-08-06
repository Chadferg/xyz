-- Contributor Hub Database Schema
-- Tables for managing contributors, pages, and agent assignments

-- Contributors table (linked to GitHub users)
CREATE TABLE IF NOT EXISTS contributors (
    id SERIAL PRIMARY KEY,
    github_id INTEGER UNIQUE NOT NULL,
    github_login TEXT UNIQUE NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pages table (for dropdown options)
CREATE TABLE IF NOT EXISTS contributor_pages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    display_name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Agent types table
CREATE TABLE IF NOT EXISTS agent_types (
    id SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT
);

-- Contributor-page-agent assignments
CREATE TABLE IF NOT EXISTS contributor_page_agents (
    id SERIAL PRIMARY KEY,
    contributor_id INTEGER REFERENCES contributors(id),
    page_id TEXT REFERENCES contributor_pages(id),
    agent_type_id INTEGER REFERENCES agent_types(id),
    company TEXT,
    sector TEXT,
    organization TEXT,
    phase TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE (contributor_id, page_id, agent_type_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_contributor_page_agents_contributor ON contributor_page_agents(contributor_id);
CREATE INDEX IF NOT EXISTS idx_contributor_page_agents_page ON contributor_page_agents(page_id);
CREATE INDEX IF NOT EXISTS idx_contributor_page_agents_agent_type ON contributor_page_agents(agent_type_id);

-- Enable Row Level Security
ALTER TABLE contributors ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributor_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributor_page_agents ENABLE ROW LEVEL SECURITY;

-- Add sample data for initial setup
INSERT INTO agent_types (name, description) VALUES 
    ('legal', 'Legal compliance and contract review'),
    ('financial', 'Financial analysis and budgeting'),
    ('compliance', 'Regulatory compliance'),
    ('risk', 'Risk assessment and mitigation')
ON CONFLICT (name) DO NOTHING;
