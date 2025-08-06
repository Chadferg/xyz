-- Run agents tracking table migration
-- Execute this file to create the agents_tracking table

-- Create agents tracking table for contributor hub
-- This table tracks agents by company, sector, organization, phase, and page

CREATE TABLE IF NOT EXISTS public.agents_tracking (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    agent_name VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    sector VARCHAR(255),
    organization VARCHAR(255),
    phase VARCHAR(255),
    page_id UUID REFERENCES public.pages(page_id),
    page_name VARCHAR(255),
    page_prefix VARCHAR(10),
    contributor_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true,
    notes TEXT,
    last_used TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_agents_tracking_agent_name ON public.agents_tracking(agent_name);
CREATE INDEX IF NOT EXISTS idx_agents_tracking_company ON public.agents_tracking(company);
CREATE INDEX IF NOT EXISTS idx_agents_tracking_sector ON public.agents_tracking(sector);
CREATE INDEX IF NOT EXISTS idx_agents_tracking_organization ON public.agents_tracking(organization);
CREATE INDEX IF NOT EXISTS idx_agents_tracking_phase ON public.agents_tracking(phase);
CREATE INDEX IF NOT EXISTS idx_agents_tracking_page_id ON public.agents_tracking(page_id);
CREATE INDEX IF NOT EXISTS idx_agents_tracking_contributor_id ON public.agents_tracking(contributor_id);
CREATE INDEX IF NOT EXISTS idx_agents_tracking_is_active ON public.agents_tracking(is_active);

-- Add RLS (Row Level Security) policies
ALTER TABLE public.agents_tracking ENABLE ROW LEVEL SECURITY;

-- Policy to allow authenticated users to read all records
CREATE POLICY "Allow authenticated users to read agents_tracking" ON public.agents_tracking
    FOR SELECT USING (auth.role() = 'authenticated');

-- Policy to allow authenticated users to insert records
CREATE POLICY "Allow authenticated users to insert agents_tracking" ON public.agents_tracking
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Policy to allow authenticated users to update records
CREATE POLICY "Allow authenticated users to update agents_tracking" ON public.agents_tracking
    FOR UPDATE USING (auth.role() = 'authenticated');

-- Policy to allow authenticated users to delete records
CREATE POLICY "Allow authenticated users to delete agents_tracking" ON public.agents_tracking
    FOR DELETE USING (auth.role() = 'authenticated');

-- Insert some sample data
INSERT INTO public.agents_tracking (
    agent_name, 
    company, 
    sector, 
    organization, 
    phase, 
    page_name, 
    page_prefix,
    notes
) VALUES 
    ('Construction AI Assistant', 'ConstructAI', 'Engineering Procurement Construction Management', 'EPCM Division', 'Planning', 'Project Management', '01000', 'Primary AI assistant for project management tasks'),
    ('Safety Compliance Bot', 'ConstructAI', 'Engineering Procurement Construction Management', 'Safety Department', 'Execution', 'Safety Management', '02400', 'Specialized in safety compliance and risk assessment'),
    ('Contract Analysis Agent', 'ConstructAI', 'Engineering Procurement Construction Management', 'Legal Department', 'Pre-Award', 'Contract Management', '00435', 'Handles contract analysis and legal document review'),
    ('Financial Planning Assistant', 'ConstructAI', 'Engineering Procurement Construction Management', 'Finance Department', 'Planning', 'Financial Management', '00889', 'Assists with financial planning and budget analysis'),
    ('Document Processing Agent', 'ConstructAI', 'Engineering Procurement Construction Management', 'Document Control', 'All Phases', 'Document Management', '01600', 'Processes and categorizes project documents')
ON CONFLICT DO NOTHING;

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_agents_tracking_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update the updated_at field
CREATE TRIGGER trigger_update_agents_tracking_updated_at
    BEFORE UPDATE ON public.agents_tracking
    FOR EACH ROW
    EXECUTE FUNCTION update_agents_tracking_updated_at();

COMMENT ON TABLE public.agents_tracking IS 'Tracks AI agents by company, sector, organization, phase, and page assignments';
COMMENT ON COLUMN public.agents_tracking.agent_name IS 'Name of the AI agent';
COMMENT ON COLUMN public.agents_tracking.company IS 'Company the agent is assigned to';
COMMENT ON COLUMN public.agents_tracking.sector IS 'Sector the agent operates in';
COMMENT ON COLUMN public.agents_tracking.organization IS 'Organization within the company';
COMMENT ON COLUMN public.agents_tracking.phase IS 'Project phase the agent is active in';
COMMENT ON COLUMN public.agents_tracking.page_id IS 'Reference to the page the agent is associated with';
COMMENT ON COLUMN public.agents_tracking.page_name IS 'Name of the associated page';
COMMENT ON COLUMN public.agents_tracking.page_prefix IS 'Prefix of the associated page';
COMMENT ON COLUMN public.agents_tracking.contributor_id IS 'ID of the contributor responsible for this agent';
COMMENT ON COLUMN public.agents_tracking.notes IS 'Additional notes about the agent';
COMMENT ON COLUMN public.agents_tracking.last_used IS 'Timestamp when the agent was last used';
