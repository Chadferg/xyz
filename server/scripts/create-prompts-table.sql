-- Create prompts table for storing AI prompts and templates
CREATE TABLE IF NOT EXISTS prompts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    content TEXT NOT NULL,
    description TEXT,
    organization_id UUID,
    sector_id UUID,
    type TEXT DEFAULT 'general',
    category TEXT DEFAULT 'default',
    tags TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_prompts_organization_id ON prompts(organization_id);
CREATE INDEX IF NOT EXISTS idx_prompts_sector_id ON prompts(sector_id);
CREATE INDEX IF NOT EXISTS idx_prompts_type ON prompts(type);
CREATE INDEX IF NOT EXISTS idx_prompts_category ON prompts(category);
CREATE INDEX IF NOT EXISTS idx_prompts_tags ON prompts USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_prompts_is_active ON prompts(is_active);
CREATE INDEX IF NOT EXISTS idx_prompts_created_at ON prompts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_prompts_name ON prompts USING gin(name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_prompts_content ON prompts USING gin(content gin_trgm_ops);

-- Add comments for documentation
COMMENT ON TABLE prompts IS 'Table for storing AI prompts and templates used across the system';
COMMENT ON COLUMN prompts.id IS 'Unique identifier for the prompt';
COMMENT ON COLUMN prompts.name IS 'Display name for the prompt';
COMMENT ON COLUMN prompts.content IS 'The actual prompt content/template';
COMMENT ON COLUMN prompts.description IS 'Description of what the prompt does';
COMMENT ON COLUMN prompts.organization_id IS 'Organization this prompt belongs to (NULL for system-wide)';
COMMENT ON COLUMN prompts.sector_id IS 'Sector this prompt is associated with (NULL for all sectors)';
COMMENT ON COLUMN prompts.type IS 'Type of prompt (e.g., coding, analysis, chat, template)';
COMMENT ON COLUMN prompts.category IS 'Category for organizing prompts';
COMMENT ON COLUMN prompts.tags IS 'Array of tags for searching and filtering';
COMMENT ON COLUMN prompts.is_active IS 'Whether the prompt is active and available for use';
COMMENT ON COLUMN prompts.metadata IS 'Additional metadata in JSON format';
COMMENT ON COLUMN prompts.created_at IS 'Timestamp when the prompt was created';
COMMENT ON COLUMN prompts.updated_at IS 'Timestamp when the prompt was last updated';

-- Enable Row Level Security (if using Supabase RLS)
-- ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;

-- Example of inserting a sample prompt
-- INSERT INTO prompts (name, content, description, type, category, tags) VALUES 
-- ('Code Review Prompt', 'Please review the following code and provide feedback on best practices, security, and performance:', 'Standard code review template', 'coding', 'development', ARRAY['code', 'review', 'best-practices']);
