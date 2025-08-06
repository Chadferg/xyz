-- Enhanced Chat Storage Tables with Active Entities Integration
-- This schema provides persistent chat storage with full project context

-- Drop existing tables if they exist (clean slate)
DROP TABLE IF EXISTS public.chat_analytics CASCADE;
DROP TABLE IF EXISTS public.chat_messages CASCADE;
DROP TABLE IF EXISTS public.chat_sessions CASCADE;

-- 1. Chat Sessions Table with Active Entities Integration
CREATE TABLE public.chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Discipline and chatbot context
    discipline_code VARCHAR(10) NOT NULL,              -- e.g., "00435"
    chatbot_type VARCHAR(50) NOT NULL,                 -- "workspace", "upsert", "agent", "document"
    
    -- Active entities context (from active_entities table)
    company_id UUID REFERENCES companies(id),
    company_name VARCHAR(255),                         -- Denormalized for performance
    organisation_id UUID REFERENCES organisations(id),
    organisation_name VARCHAR(255),                    -- Denormalized for performance
    project_id UUID REFERENCES projects(id),
    project_name VARCHAR(255),                         -- Denormalized for performance
    project_phase_id UUID REFERENCES project_phases(id),
    project_phase_name VARCHAR(255),                   -- Denormalized for performance
    
    -- Session metadata
    session_title VARCHAR(255),                        -- Auto-generated or user-defined
    session_summary TEXT,                              -- AI-generated summary of conversation
    total_messages INTEGER DEFAULT 0,
    total_documents_referenced INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Status and flags
    is_active BOOLEAN DEFAULT true,
    is_archived BOOLEAN DEFAULT false,
    
    -- Additional metadata
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Performance tracking
    avg_response_time_ms INTEGER DEFAULT 0,
    total_processing_time_ms BIGINT DEFAULT 0
);

-- 2. Chat Messages Table
CREATE TABLE public.chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
    
    -- Message content
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    
    -- Document references and citations
    citations JSONB DEFAULT '[]'::jsonb,               -- Array of document references
    document_count INTEGER DEFAULT 0,
    documents_accessed JSONB DEFAULT '[]'::jsonb,      -- Specific documents used
    
    -- AI processing metadata
    ai_model_used VARCHAR(100),                        -- e.g., "claude-3-haiku", "gpt-4"
    processing_time_ms INTEGER,                        -- Response generation time
    token_count INTEGER,                               -- Tokens used (for cost tracking)
    
    -- Context and search
    search_query TEXT,                                 -- Original search query if applicable
    search_results_count INTEGER DEFAULT 0,
    vector_similarity_scores JSONB DEFAULT '[]'::jsonb, -- Similarity scores for retrieved docs
    
    -- Quality and feedback
    user_rating INTEGER CHECK (user_rating BETWEEN 1 AND 5),
    user_feedback TEXT,
    was_helpful BOOLEAN,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Additional metadata
    metadata JSONB DEFAULT '{}'::jsonb
);

-- 3. Chat Analytics Table for IT Dashboard
CREATE TABLE public.chat_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
    
    -- Context from session (denormalized for analytics performance)
    user_id UUID REFERENCES auth.users(id),
    discipline_code VARCHAR(10) NOT NULL,
    chatbot_type VARCHAR(50) NOT NULL,
    company_id UUID,
    company_name VARCHAR(255),
    organisation_id UUID,
    organisation_name VARCHAR(255),
    project_id UUID,
    project_name VARCHAR(255),
    project_phase_id UUID,
    project_phase_name VARCHAR(255),
    
    -- Analytics data
    query_type VARCHAR(100),                           -- "document_search", "general_question", "troubleshooting"
    query_category VARCHAR(100),                       -- "contracts", "technical", "compliance", etc.
    response_quality_score DECIMAL(3,2),               -- AI-calculated quality score
    user_satisfaction_rating INTEGER CHECK (user_satisfaction_rating BETWEEN 1 AND 5),
    
    -- Performance metrics
    response_time_ms INTEGER,
    documents_found INTEGER DEFAULT 0,
    documents_relevant INTEGER DEFAULT 0,
    
    -- Usage patterns
    session_duration_minutes INTEGER,
    messages_in_session INTEGER,
    time_of_day INTEGER CHECK (time_of_day BETWEEN 0 AND 23),
    day_of_week INTEGER CHECK (day_of_week BETWEEN 1 AND 7),
    
    -- Feedback and improvement
    user_feedback TEXT,
    improvement_suggestions TEXT,
    error_occurred BOOLEAN DEFAULT false,
    error_type VARCHAR(100),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create indexes for performance
CREATE INDEX idx_chat_sessions_user_id ON public.chat_sessions(user_id);
CREATE INDEX idx_chat_sessions_discipline_code ON public.chat_sessions(discipline_code);
CREATE INDEX idx_chat_sessions_chatbot_type ON public.chat_sessions(chatbot_type);
CREATE INDEX idx_chat_sessions_company_id ON public.chat_sessions(company_id);
CREATE INDEX idx_chat_sessions_organisation_id ON public.chat_sessions(organisation_id);
CREATE INDEX idx_chat_sessions_project_id ON public.chat_sessions(project_id);
CREATE INDEX idx_chat_sessions_created_at ON public.chat_sessions(created_at);
CREATE INDEX idx_chat_sessions_is_active ON public.chat_sessions(is_active);

CREATE INDEX idx_chat_messages_session_id ON public.chat_messages(session_id);
CREATE INDEX idx_chat_messages_role ON public.chat_messages(role);
CREATE INDEX idx_chat_messages_created_at ON public.chat_messages(created_at);
CREATE INDEX idx_chat_messages_user_rating ON public.chat_messages(user_rating);

CREATE INDEX idx_chat_analytics_discipline_code ON public.chat_analytics(discipline_code);
CREATE INDEX idx_chat_analytics_chatbot_type ON public.chat_analytics(chatbot_type);
CREATE INDEX idx_chat_analytics_company_id ON public.chat_analytics(company_id);
CREATE INDEX idx_chat_analytics_project_id ON public.chat_analytics(project_id);
CREATE INDEX idx_chat_analytics_created_at ON public.chat_analytics(created_at);
CREATE INDEX idx_chat_analytics_query_type ON public.chat_analytics(query_type);

-- Row Level Security
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_analytics ENABLE ROW LEVEL SECURITY;

-- Policies for chat_sessions
CREATE POLICY "Users can manage their own chat sessions" 
ON public.chat_sessions
FOR ALL
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Allow development mode for chat sessions" 
ON public.chat_sessions
FOR ALL
TO anon
USING (user_id IS NULL);

-- Policies for chat_messages
CREATE POLICY "Users can manage their own chat messages" 
ON public.chat_messages
FOR ALL
TO authenticated
USING (session_id IN (SELECT id FROM public.chat_sessions WHERE user_id = auth.uid()));

CREATE POLICY "Allow development mode for chat messages" 
ON public.chat_messages
FOR ALL
TO anon
USING (session_id IN (SELECT id FROM public.chat_sessions WHERE user_id IS NULL));

-- Policies for chat_analytics (IT staff can read all, users can read their own)
CREATE POLICY "Users can read their own chat analytics" 
ON public.chat_analytics
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "IT staff can read all chat analytics" 
ON public.chat_analytics
FOR SELECT
TO authenticated
USING (auth.jwt() ->> 'role' = 'it_admin' OR auth.jwt() ->> 'role' = 'admin');

-- Triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_chat_sessions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    NEW.last_activity_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_chat_sessions_updated_at
BEFORE UPDATE ON public.chat_sessions
FOR EACH ROW
EXECUTE FUNCTION update_chat_sessions_updated_at();

-- Function to automatically populate active entities context when creating a session
CREATE OR REPLACE FUNCTION populate_session_active_entities()
RETURNS TRIGGER AS $$
DECLARE
    active_entity RECORD;
BEGIN
    -- Get the user's active entities
    SELECT 
        ae.company_id,
        c.name as company_name,
        ae.organisation_id,
        o.name as organisation_name,
        ae.project_id,
        p.name as project_name,
        ae.project_phase_id,
        pp.name as project_phase_name
    INTO active_entity
    FROM active_entities ae
    LEFT JOIN companies c ON ae.company_id = c.id
    LEFT JOIN organisations o ON ae.organisation_id = o.id
    LEFT JOIN projects p ON ae.project_id = p.id
    LEFT JOIN project_phases pp ON ae.project_phase_id = pp.id
    WHERE ae.user_id = NEW.user_id;
    
    -- Populate the session with active entities data
    IF FOUND THEN
        NEW.company_id = active_entity.company_id;
        NEW.company_name = active_entity.company_name;
        NEW.organisation_id = active_entity.organisation_id;
        NEW.organisation_name = active_entity.organisation_name;
        NEW.project_id = active_entity.project_id;
        NEW.project_name = active_entity.project_name;
        NEW.project_phase_id = active_entity.project_phase_id;
        NEW.project_phase_name = active_entity.project_phase_name;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_populate_session_active_entities
BEFORE INSERT ON public.chat_sessions
FOR EACH ROW
EXECUTE FUNCTION populate_session_active_entities();

-- Function to update session statistics when messages are added
CREATE OR REPLACE FUNCTION update_session_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- Update session statistics
    UPDATE public.chat_sessions 
    SET 
        total_messages = (
            SELECT COUNT(*) 
            FROM public.chat_messages 
            WHERE session_id = NEW.session_id
        ),
        total_documents_referenced = (
            SELECT COALESCE(SUM(document_count), 0)
            FROM public.chat_messages 
            WHERE session_id = NEW.session_id
        ),
        avg_response_time_ms = (
            SELECT COALESCE(AVG(processing_time_ms), 0)::INTEGER
            FROM public.chat_messages 
            WHERE session_id = NEW.session_id AND processing_time_ms IS NOT NULL
        ),
        total_processing_time_ms = (
            SELECT COALESCE(SUM(processing_time_ms), 0)
            FROM public.chat_messages 
            WHERE session_id = NEW.session_id AND processing_time_ms IS NOT NULL
        ),
        updated_at = NOW(),
        last_activity_at = NOW()
    WHERE id = NEW.session_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_session_stats
AFTER INSERT ON public.chat_messages
FOR EACH ROW
EXECUTE FUNCTION update_session_stats();

-- Comments for documentation
COMMENT ON TABLE public.chat_sessions IS 'Stores chat sessions with full project context from active_entities';
COMMENT ON TABLE public.chat_messages IS 'Stores individual chat messages with AI processing metadata';
COMMENT ON TABLE public.chat_analytics IS 'Analytics data for IT dashboard and usage monitoring';

COMMENT ON COLUMN public.chat_sessions.company_name IS 'Denormalized company name for performance';
COMMENT ON COLUMN public.chat_sessions.organisation_name IS 'Denormalized organisation name for performance';
COMMENT ON COLUMN public.chat_sessions.project_name IS 'Denormalized project name for performance';
COMMENT ON COLUMN public.chat_sessions.project_phase_name IS 'Denormalized project phase name for performance';

-- Success message
SELECT 'Enhanced chat storage tables created successfully with active_entities integration!' as status;
