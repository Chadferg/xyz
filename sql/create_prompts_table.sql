-- Create prompts table for AI prompt management
-- This table stores prompts used by AI agents and chatbots

CREATE TABLE IF NOT EXISTS public.prompts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    content TEXT NOT NULL,
    description TEXT,
    organization_id TEXT, -- References organizations
    sector_id TEXT,       -- References sectors
    type TEXT DEFAULT 'general' CHECK (type IN ('coding', 'analysis', 'chat', 'template', 'document', 'summary', 'review', 'general')),
    category TEXT DEFAULT 'default' CHECK (category IN ('development', 'legal', 'engineering', 'finance', 'hr', 'operations', 'default')),
    tags TEXT[] DEFAULT '{}', -- Array of tags
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}', -- Additional metadata as JSON
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_prompts_organization_id ON public.prompts(organization_id);
CREATE INDEX IF NOT EXISTS idx_prompts_sector_id ON public.prompts(sector_id);
CREATE INDEX IF NOT EXISTS idx_prompts_type ON public.prompts(type);
CREATE INDEX IF NOT EXISTS idx_prompts_category ON public.prompts(category);
CREATE INDEX IF NOT EXISTS idx_prompts_is_active ON public.prompts(is_active);
CREATE INDEX IF NOT EXISTS idx_prompts_created_at ON public.prompts(created_at);

-- Create a GIN index for tags array for better search performance
CREATE INDEX IF NOT EXISTS idx_prompts_tags ON public.prompts USING GIN(tags);

-- Create a GIN index for full-text search on name, description, and content
CREATE INDEX IF NOT EXISTS idx_prompts_fulltext ON public.prompts USING GIN(
    to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(content, ''))
);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_prompts_updated_at 
    BEFORE UPDATE ON public.prompts 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable RLS (Row Level Security) if needed
-- ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow all operations (adjust as needed)
-- CREATE POLICY "Allow all operations on prompts" ON public.prompts
--     FOR ALL USING (true) WITH CHECK (true);

-- Insert some sample prompts
INSERT INTO public.prompts (name, content, description, type, category, tags, is_active) VALUES
('Code Review Assistant', 'You are a senior software engineer conducting a code review. Please analyze the following code and provide constructive feedback on: 1) Code quality and structure, 2) Potential bugs or issues, 3) Performance optimizations, 4) Best practices and conventions. Be thorough but constructive in your feedback.', 'AI prompt for conducting thorough code reviews', 'coding', 'development', ARRAY['code-review', 'quality', 'feedback'], true),

('Technical Documentation Generator', 'Create comprehensive technical documentation for the following code/system. Include: 1) Overview and purpose, 2) Setup and installation instructions, 3) Usage examples, 4) API documentation (if applicable), 5) Configuration options, 6) Troubleshooting guide. Use clear, professional language suitable for both technical and non-technical users.', 'Generate detailed technical documentation', 'document', 'development', ARRAY['documentation', 'technical', 'api'], true),

('Contract Analysis Assistant', 'Analyze the following contract document and provide: 1) Key terms and conditions summary, 2) Potential risks or concerns, 3) Important deadlines and milestones, 4) Financial obligations and penalties, 5) Recommendations for negotiation points. Focus on practical implications for project management.', 'Analyze contracts for construction projects', 'analysis', 'legal', ARRAY['contracts', 'legal', 'analysis'], true),

('Project Status Summary', 'Create a concise project status summary based on the provided information. Include: 1) Current phase and progress percentage, 2) Key achievements this period, 3) Upcoming milestones, 4) Risks and mitigation strategies, 5) Resource requirements, 6) Next steps. Keep it executive-friendly and action-oriented.', 'Generate executive project status reports', 'summary', 'operations', ARRAY['project-management', 'status', 'reporting'], true),

('Safety Incident Report', 'Based on the incident details provided, create a comprehensive safety incident report including: 1) Incident summary and timeline, 2) Root cause analysis, 3) Immediate actions taken, 4) Corrective measures to prevent recurrence, 5) Lessons learned, 6) Training recommendations. Ensure compliance with safety regulations.', 'Generate detailed safety incident reports', 'document', 'operations', ARRAY['safety', 'incidents', 'compliance'], true),

('Meeting Notes Organizer', 'Transform the following meeting notes into a structured format with: 1) Meeting details (date, attendees, purpose), 2) Key discussion points, 3) Decisions made, 4) Action items with owners and due dates, 5) Follow-up items, 6) Next meeting schedule. Make it clear and actionable.', 'Organize and structure meeting notes', 'template', 'operations', ARRAY['meetings', 'organization', 'notes'], true);

-- Add a comment to the table
COMMENT ON TABLE public.prompts IS 'Stores AI prompts and templates used throughout the system for various AI-powered features';
COMMENT ON COLUMN public.prompts.id IS 'Unique identifier for the prompt';
COMMENT ON COLUMN public.prompts.name IS 'Human-readable name for the prompt';
COMMENT ON COLUMN public.prompts.content IS 'The actual prompt text/template';
COMMENT ON COLUMN public.prompts.description IS 'Brief description of the prompt purpose';
COMMENT ON COLUMN public.prompts.organization_id IS 'Associated organization (optional)';
COMMENT ON COLUMN public.prompts.sector_id IS 'Associated sector (optional)';
COMMENT ON COLUMN public.prompts.type IS 'Type of prompt (coding, analysis, chat, etc.)';
COMMENT ON COLUMN public.prompts.category IS 'Category of prompt (development, legal, etc.)';
COMMENT ON COLUMN public.prompts.tags IS 'Array of tags for categorization and search';
COMMENT ON COLUMN public.prompts.is_active IS 'Whether the prompt is currently active/available';
COMMENT ON COLUMN public.prompts.metadata IS 'Additional metadata stored as JSON';
COMMENT ON COLUMN public.prompts.created_at IS 'Timestamp when prompt was created';
COMMENT ON COLUMN public.prompts.updated_at IS 'Timestamp when prompt was last updated';
