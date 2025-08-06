-- Safe LangChain metadata columns migration
-- This script safely adds columns needed for LangChain processing and metadata storage

-- Check if columns exist before adding them
DO $$
BEGIN
    -- Add langchain_metadata column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'a_00900_doccontrol_documents' 
                   AND column_name = 'langchain_metadata') THEN
        ALTER TABLE a_00900_doccontrol_documents 
        ADD COLUMN langchain_metadata JSONB DEFAULT '{}';
    END IF;

    -- Add langchain_loader_type column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'a_00900_doccontrol_documents' 
                   AND column_name = 'langchain_loader_type') THEN
        ALTER TABLE a_00900_doccontrol_documents 
        ADD COLUMN langchain_loader_type VARCHAR(100);
    END IF;

    -- Add langchain_processing_status column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'a_00900_doccontrol_documents' 
                   AND column_name = 'langchain_processing_status') THEN
        ALTER TABLE a_00900_doccontrol_documents 
        ADD COLUMN langchain_processing_status VARCHAR(50) DEFAULT 'pending';
    END IF;

    -- Add langchain_trace_id column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'a_00900_doccontrol_documents' 
                   AND column_name = 'langchain_trace_id') THEN
        ALTER TABLE a_00900_doccontrol_documents 
        ADD COLUMN langchain_trace_id UUID;
    END IF;

    -- Add langchain_chunk_count column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'a_00900_doccontrol_documents' 
                   AND column_name = 'langchain_chunk_count') THEN
        ALTER TABLE a_00900_doccontrol_documents 
        ADD COLUMN langchain_chunk_count INTEGER DEFAULT 0;
    END IF;

    -- Add langchain_embedding_model column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'a_00900_doccontrol_documents' 
                   AND column_name = 'langchain_embedding_model') THEN
        ALTER TABLE a_00900_doccontrol_documents 
        ADD COLUMN langchain_embedding_model VARCHAR(100);
    END IF;

    -- Add langchain_embedding_provider column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'a_00900_doccontrol_documents' 
                   AND column_name = 'langchain_embedding_provider') THEN
        ALTER TABLE a_00900_doccontrol_documents 
        ADD COLUMN langchain_embedding_provider VARCHAR(50);
    END IF;

    -- Add langchain_processed_at column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'a_00900_doccontrol_documents' 
                   AND column_name = 'langchain_processed_at') THEN
        ALTER TABLE a_00900_doccontrol_documents 
        ADD COLUMN langchain_processed_at TIMESTAMP WITH TIME ZONE;
    END IF;
END $$;

-- Add indexes for better query performance (safe with IF NOT EXISTS)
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

-- Create LangChain processing jobs table for async processing
CREATE TABLE IF NOT EXISTS a_00900_doccontrol_langchain_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents(id) ON DELETE CASCADE,
    job_type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    priority INTEGER DEFAULT 5,
    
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
    user_id UUID NOT NULL,
    organization_id UUID,
    
    -- LLM Configuration
    llm_provider VARCHAR(50) DEFAULT 'openai',
    llm_model VARCHAR(100) DEFAULT 'gpt-4o-mini',
    llm_api_key_encrypted TEXT,
    llm_base_url VARCHAR(255),
    llm_temperature DECIMAL(3,2) DEFAULT 0.1,
    llm_max_tokens INTEGER DEFAULT 4000,
    llm_timeout INTEGER DEFAULT 30000,
    
    -- Embedding Configuration
    embedding_provider VARCHAR(50) DEFAULT 'openai',
    embedding_model VARCHAR(100) DEFAULT 'text-embedding-3-small',
    embedding_api_key_encrypted TEXT,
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
    langsmith_api_key_encrypted TEXT,
    langsmith_project_name VARCHAR(100) DEFAULT 'simandou-ai-bundle',
    langsmith_endpoint VARCHAR(255) DEFAULT 'https://api.smith.langchain.com',
    langsmith_tracing_enabled BOOLEAN DEFAULT false,
    langsmith_evaluation_enabled BOOLEAN DEFAULT false,
    
    -- Vector Store Configuration
    vector_store_provider VARCHAR(50) DEFAULT 'supabase',
    vector_store_connection_string_encrypted TEXT,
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

-- Create function to update updated_at timestamp (safe with OR REPLACE)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at columns (safe with IF EXISTS checks)
DO $$
BEGIN
    -- Drop and recreate triggers safely
    DROP TRIGGER IF EXISTS update_document_embeddings_updated_at ON a_00900_doccontrol_document_embeddings;
    
    -- Only create trigger if table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_document_embeddings') THEN
        CREATE TRIGGER update_document_embeddings_updated_at 
            BEFORE UPDATE ON a_00900_doccontrol_document_embeddings 
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;

    DROP TRIGGER IF EXISTS update_langchain_jobs_updated_at ON a_00900_doccontrol_langchain_jobs;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_00900_doccontrol_langchain_jobs') THEN
        CREATE TRIGGER update_langchain_jobs_updated_at 
            BEFORE UPDATE ON a_00900_doccontrol_langchain_jobs 
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;

    DROP TRIGGER IF EXISTS update_user_langchain_settings_updated_at ON a_0900_user_langchain_settings;
    
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'a_0900_user_langchain_settings') THEN
        CREATE TRIGGER update_user_langchain_settings_updated_at 
            BEFORE UPDATE ON a_0900_user_langchain_settings 
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Add comments for documentation (safe to run multiple times)
COMMENT ON TABLE a_00900_doccontrol_document_embeddings IS 'Stores text chunks and their vector embeddings for semantic search';
COMMENT ON TABLE a_00900_doccontrol_langchain_jobs IS 'Manages async LangChain processing jobs for documents';
COMMENT ON TABLE a_0900_user_langchain_settings IS 'Stores user-specific LangChain configuration settings';

-- Add column comments (safe to run multiple times)
DO $$
BEGIN
    -- Only add comments if columns exist
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'a_00900_doccontrol_documents' 
               AND column_name = 'langchain_metadata') THEN
        COMMENT ON COLUMN a_00900_doccontrol_documents.langchain_metadata IS 'Complete LangChain processing metadata in JSON format';
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'a_00900_doccontrol_documents' 
               AND column_name = 'langchain_loader_type') THEN
        COMMENT ON COLUMN a_00900_doccontrol_documents.langchain_loader_type IS 'LangChain loader used for processing (PyPDFLoader, Docx2txtLoader, etc.)';
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'a_00900_doccontrol_documents' 
               AND column_name = 'langchain_processing_status') THEN
        COMMENT ON COLUMN a_00900_doccontrol_documents.langchain_processing_status IS 'Current processing status (pending, processing, completed, failed)';
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'a_00900_doccontrol_documents' 
               AND column_name = 'langchain_trace_id') THEN
        COMMENT ON COLUMN a_00900_doccontrol_documents.langchain_trace_id IS 'LangSmith trace ID for observability';
    END IF;
END $$;

-- Success message
SELECT 'LangChain metadata columns migration completed successfully!' as status;
