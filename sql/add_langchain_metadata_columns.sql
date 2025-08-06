-- Add LangChain metadata columns to documents table
-- This script adds columns needed for LangChain processing and metadata storage

-- Add LangChain processing columns (one by one to avoid syntax issues)
ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS langchain_metadata JSONB DEFAULT '{}';

ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS langchain_loader_type VARCHAR(100);

ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS langchain_processing_status VARCHAR(50) DEFAULT 'pending';

ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS langchain_trace_id UUID;

ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS langchain_chunk_count INTEGER DEFAULT 0;

ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS langchain_embedding_model VARCHAR(100);

ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS langchain_embedding_provider VARCHAR(50);

ALTER TABLE a_00900_doccontrol_documents 
ADD COLUMN IF NOT EXISTS langchain_processed_at TIMESTAMP WITH TIME ZONE;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_documents_langchain_status 
ON a_00900_doccontrol_documents(langchain_processing_status);

CREATE INDEX IF NOT EXISTS idx_documents_langchain_trace_id 
ON a_00900_doccontrol_documents(langchain_trace_id);

CREATE INDEX IF NOT EXISTS idx_documents_langchain_loader 
ON a_00900_doccontrol_documents(langchain_loader_type);

-- Create LangChain embeddings table for vector storage
CREATE TABLE IF NOT EXISTS a_00900_doccontrol_document_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    chunk_text TEXT NOT NULL,
    chunk_metadata JSONB DEFAULT '{}',
    embedding VECTOR(1536), -- Default for OpenAI text-embedding-3-small
    embedding_model VARCHAR(100) NOT NULL,
    embedding_provider VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure unique chunks per document
    UNIQUE(document_id, chunk_index)
);

-- Add indexes for vector similarity search
CREATE INDEX IF NOT EXISTS idx_embeddings_document_id 
ON a_00900_doccontrol_document_embeddings(document_id);

CREATE INDEX IF NOT EXISTS idx_embeddings_model 
ON a_00900_doccontrol_document_embeddings(embedding_model);

-- Add vector similarity search index (requires pgvector extension)
-- CREATE INDEX IF NOT EXISTS idx_embeddings_vector 
-- ON a_00900_doccontrol_document_embeddings USING ivfflat (embedding vector_cosine_ops);

-- Create LangChain processing jobs table for async processing
CREATE TABLE IF NOT EXISTS a_00900_doccontrol_langchain_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents(id) ON DELETE CASCADE,
    job_type VARCHAR(50) NOT NULL, -- 'text_extraction', 'embedding_generation', 'video_processing', etc.
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
    priority INTEGER DEFAULT 5, -- 1 (highest) to 10 (lowest)
    
    -- Job configuration
    job_config JSONB DEFAULT '{}',
    
    -- Processing details
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    
    -- LangSmith tracing
    trace_id UUID,
    langsmith_run_id VARCHAR(255),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for job processing
CREATE INDEX IF NOT EXISTS idx_langchain_jobs_status 
ON a_00900_doccontrol_langchain_jobs(status);

CREATE INDEX IF NOT EXISTS idx_langchain_jobs_priority 
ON a_00900_doccontrol_langchain_jobs(priority, created_at);

CREATE INDEX IF NOT EXISTS idx_langchain_jobs_document_id 
ON a_00900_doccontrol_langchain_jobs(document_id);

CREATE INDEX IF NOT EXISTS idx_langchain_jobs_trace_id 
ON a_00900_doccontrol_langchain_jobs(trace_id);

-- Create user LangChain settings table
CREATE TABLE IF NOT EXISTS a_0900_user_langchain_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- References auth.users(id) in Supabase
    organization_id UUID, -- Optional organization-specific settings
    
    -- LLM Configuration
    llm_provider VARCHAR(50) DEFAULT 'openai',
    llm_model VARCHAR(100) DEFAULT 'gpt-4o-mini',
    llm_api_key_encrypted TEXT, -- Encrypted API key
    llm_base_url VARCHAR(255),
    llm_temperature DECIMAL(3,2) DEFAULT 0.1,
    llm_max_tokens INTEGER DEFAULT 4000,
    llm_timeout INTEGER DEFAULT 30000,
    
    -- Embedding Configuration
    embedding_provider VARCHAR(50) DEFAULT 'openai',
    embedding_model VARCHAR(100) DEFAULT 'text-embedding-3-small',
    embedding_api_key_encrypted TEXT, -- Encrypted API key
    embedding_base_url VARCHAR(255),
    embedding_dimensions INTEGER DEFAULT 1536,
    embedding_batch_size INTEGER DEFAULT 100,
    
    -- Text Splitting Configuration
    text_chunk_size INTEGER DEFAULT 1000,
    text_chunk_overlap INTEGER DEFAULT 200,
    text_separators JSONB DEFAULT '["\\n\\n", "\\n", " ", ""]',
    text_keep_separator BOOLEAN DEFAULT true,
    text_length_function VARCHAR(50) DEFAULT 'len',
    
    -- Processing Defaults
    enable_embeddings BOOLEAN DEFAULT true,
    enable_summarization BOOLEAN DEFAULT false,
    enable_keyword_extraction BOOLEAN DEFAULT false,
    enable_entity_extraction BOOLEAN DEFAULT false,
    batch_processing BOOLEAN DEFAULT true,
    max_concurrent_jobs INTEGER DEFAULT 3,
    retry_attempts INTEGER DEFAULT 3,
    retry_delay INTEGER DEFAULT 5000,
    
    -- LangSmith Configuration
    langsmith_enabled BOOLEAN DEFAULT false,
    langsmith_api_key_encrypted TEXT, -- Encrypted API key
    langsmith_project_name VARCHAR(100) DEFAULT 'simandou-ai-bundle',
    langsmith_endpoint VARCHAR(255) DEFAULT 'https://api.smith.langchain.com',
    langsmith_tracing_enabled BOOLEAN DEFAULT false,
    langsmith_evaluation_enabled BOOLEAN DEFAULT false,
    
    -- Vector Store Configuration
    vector_store_provider VARCHAR(50) DEFAULT 'supabase',
    vector_store_connection_string_encrypted TEXT, -- Encrypted connection string
    vector_store_table_name VARCHAR(100) DEFAULT 'a_00900_doccontrol_document_embeddings',
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure one settings record per user per organization
    UNIQUE(user_id, organization_id)
);

-- Add indexes for user settings
CREATE INDEX IF NOT EXISTS idx_user_langchain_settings_user_id 
ON a_0900_user_langchain_settings(user_id);

CREATE INDEX IF NOT EXISTS idx_user_langchain_settings_org_id 
ON a_0900_user_langchain_settings(organization_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at columns
DROP TRIGGER IF EXISTS update_document_embeddings_updated_at ON a_00900_doccontrol_document_embeddings;
CREATE TRIGGER update_document_embeddings_updated_at 
    BEFORE UPDATE ON a_00900_doccontrol_document_embeddings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_langchain_jobs_updated_at ON a_00900_doccontrol_langchain_jobs;
CREATE TRIGGER update_langchain_jobs_updated_at 
    BEFORE UPDATE ON a_00900_doccontrol_langchain_jobs 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_langchain_settings_updated_at ON a_0900_user_langchain_settings;
CREATE TRIGGER update_user_langchain_settings_updated_at 
    BEFORE UPDATE ON a_0900_user_langchain_settings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON TABLE a_00900_doccontrol_document_embeddings IS 'Stores text chunks and their vector embeddings for semantic search';
COMMENT ON TABLE a_00900_doccontrol_langchain_jobs IS 'Manages async LangChain processing jobs for documents';
COMMENT ON TABLE a_0900_user_langchain_settings IS 'Stores user-specific LangChain configuration settings';

COMMENT ON COLUMN a_00900_doccontrol_documents.langchain_metadata IS 'Complete LangChain processing metadata in JSON format';
COMMENT ON COLUMN a_00900_doccontrol_documents.langchain_loader_type IS 'LangChain loader used for processing (PyPDFLoader, Docx2txtLoader, etc.)';
COMMENT ON COLUMN a_00900_doccontrol_documents.langchain_processing_status IS 'Current processing status (pending, processing, completed, failed)';
COMMENT ON COLUMN a_00900_doccontrol_documents.langchain_trace_id IS 'LangSmith trace ID for observability';

-- Grant permissions (adjust as needed for your setup)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON a_00900_doccontrol_document_embeddings TO authenticated;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON a_00900_doccontrol_langchain_jobs TO authenticated;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON a_0900_user_langchain_settings TO authenticated;

-- Example queries for testing
-- SELECT * FROM a_00900_doccontrol_documents WHERE langchain_processing_status = 'pending';
-- SELECT * FROM a_00900_doccontrol_langchain_jobs WHERE status = 'pending' ORDER BY priority, created_at;
-- SELECT * FROM a_0900_user_langchain_settings WHERE user_id = 'user-uuid-here';
