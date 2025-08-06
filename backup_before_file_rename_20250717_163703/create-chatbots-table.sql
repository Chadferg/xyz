-- Create chatbots table for storing chatbot configurations
CREATE TABLE IF NOT EXISTS public.chatbots (
    id SERIAL PRIMARY KEY,
    page VARCHAR(10) NOT NULL,
    state VARCHAR(20) NOT NULL,
    flow_id VARCHAR(255) NOT NULL,
    sector VARCHAR(50) DEFAULT 'construction',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(page, state, sector)
);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_chatbots_page_state ON public.chatbots(page, state);
CREATE INDEX IF NOT EXISTS idx_chatbots_sector ON public.chatbots(sector);

-- Enable Row Level Security (RLS)
ALTER TABLE public.chatbots ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations for authenticated users
CREATE POLICY IF NOT EXISTS "Allow all operations for authenticated users" ON public.chatbots
    FOR ALL USING (auth.role() = 'authenticated');

-- Create policy to allow read access for anonymous users (if needed)
CREATE POLICY IF NOT EXISTS "Allow read access for anonymous users" ON public.chatbots
    FOR SELECT USING (true);

-- Insert some sample data for testing
INSERT INTO public.chatbots (page, state, flow_id, sector) VALUES
    ('00435', 'workspace', 'langchain-unified', 'construction'),
    ('00435', 'upsert', 'upsert-helper', 'construction'),
    ('00435', 'agent', 'agent-workflow', 'construction'),
    ('00200', 'workspace', 'langchain-unified', 'construction'),
    ('00300', 'workspace', 'langchain-unified', 'construction'),
    ('00850', 'workspace', 'langchain-unified', 'construction'),
    ('00860', 'workspace', 'langchain-unified', 'construction'),
    ('00870', 'workspace', 'langchain-unified', 'construction')
ON CONFLICT (page, state, sector) DO NOTHING;

-- Grant necessary permissions
GRANT ALL ON public.chatbots TO authenticated;
GRANT ALL ON public.chatbots TO anon;
GRANT USAGE, SELECT ON SEQUENCE chatbots_id_seq TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE chatbots_id_seq TO anon;
