-- Create Contractor Vetting Documents Tables
-- This SQL file creates document management tables that align with the 00900 document control system and Supabase storage

-- 1. Contractor Vetting Documents Table (aligned with 00900 document control and 1300_00220 implementation plan)
-- This table integrates with the existing document control system following centralized pathing rules
CREATE TABLE IF NOT EXISTS public.a_02400_contractor_vetting_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    file_path TEXT NOT NULL, -- Path in Supabase storage (must start with "/" per 1300_00220)
    file_name TEXT NOT NULL,
    file_extension TEXT,
    uploaded_by UUID REFERENCES auth.users (id),
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    current_version_id UUID, -- Will reference versions table
    discipline TEXT NOT NULL DEFAULT 'Safety', -- Contractor Vetting is part of Safety (02400)
    page_number TEXT NOT NULL DEFAULT '02400', -- Safety page number
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'under review', 'approved', 'archived', 'rejected')),
    metadata_table_id UUID, -- Links to contractor-specific metadata
    vetting_id INTEGER REFERENCES public.contractor_vetting(id) ON DELETE CASCADE,
    section_id INTEGER REFERENCES public.contractor_vetting_sections(id) ON DELETE CASCADE,
    document_type CHARACTER VARYING(100), -- financial, licensing, safety, etc.
    processing_status TEXT DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
    processing_result TEXT,
    document_hash TEXT, -- SHA-256 hash for deduplication per 1300_00220 Record Manager integration
    content_hash TEXT, -- Content hash for incremental ingestion
    storage_path TEXT, -- Explicit storage path following 1300_00220 pathing rules
    department_id UUID REFERENCES public.organizations(id), -- Department scoping for RBAC
    version_number TEXT DEFAULT '1.0.0', -- Semver-like versioning per 1300_00220
    retention_policy TEXT, -- Retention schedule compliance
    legal_hold BOOLEAN DEFAULT false -- Legal hold status
) TABLESPACE pg_default;

COMMENT ON TABLE public.a_02400_contractor_vetting_documents IS 'Contractor vetting documents integrated with 00900 document control system';
COMMENT ON COLUMN public.a_02400_contractor_vetting_documents.discipline IS 'Discipline (Safety)';
COMMENT ON COLUMN public.a_02400_contractor_vetting_documents.page_number IS 'Associated with Safety page (02400)';
COMMENT ON COLUMN public.a_02400_contractor_vetting_documents.vetting_id IS 'Reference to contractor vetting record';
COMMENT ON COLUMN public.a_02400_contractor_vetting_documents.section_id IS 'Reference to specific vetting section';
COMMENT ON COLUMN public.a_02400_contractor_vetting_documents.document_type IS 'Type of document (financial, licensing, etc.)';
COMMENT ON COLUMN public.a_02400_contractor_vetting_documents.processing_status IS 'Document processing status';

-- 4. Document Versions Table (aligned with 00900 document control)
CREATE TABLE IF NOT EXISTS public.a_02400_contractor_vetting_document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES a_02400_contractor_vetting_documents (id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    file_path TEXT NOT NULL, -- Path in Supabase storage
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    uploaded_by UUID REFERENCES auth.users (id),
    changes_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
) TABLESPACE pg_default;

COMMENT ON TABLE public.a_02400_contractor_vetting_document_versions IS 'Version history for contractor vetting documents';
COMMENT ON COLUMN public.a_02400_contractor_vetting_document_versions.document_id IS 'Reference to main document';
COMMENT ON COLUMN public.a_02400_contractor_vetting_document_versions.version_number IS 'Version sequence number';
COMMENT ON COLUMN public.a_02400_contractor_vetting_document_versions.changes_summary IS 'Summary of changes in this version';

-- 5. Contractor Vetting Metadata Table (aligned with 00900 document control)
CREATE TABLE IF NOT EXISTS public.a_02400_contractor_vetting_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES a_02400_contractor_vetting_documents (id) ON DELETE CASCADE,
    -- Contractor vetting specific fields
    contractor_name TEXT,
    evaluation_score INTEGER CHECK (evaluation_score >= 0 AND evaluation_score <= 100),
    confidence_level INTEGER CHECK (confidence_level >= 0 AND confidence_level <= 100),
    commentary TEXT,
    extracted_data JSONB, -- AI extracted data from documents
    ai_analysis JSONB, -- AI analysis results
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
) TABLESPACE pg_default;

COMMENT ON TABLE public.a_02400_contractor_vetting_data IS 'Contractor vetting specific metadata';
COMMENT ON COLUMN public.a_02400_contractor_vetting_data.document_id IS 'Reference to main document';
COMMENT ON COLUMN public.a_02400_contractor_vetting_data.contractor_name IS 'Name of contractor';
COMMENT ON COLUMN public.a_02400_contractor_vetting_data.evaluation_score IS 'Evaluation score (0-100)';
COMMENT ON COLUMN public.a_02400_contractor_vetting_data.confidence_level IS 'AI confidence level (0-100)';
COMMENT ON COLUMN public.a_02400_contractor_vetting_data.commentary IS 'AI generated commentary';
COMMENT ON COLUMN public.a_02400_contractor_vetting_data.extracted_data IS 'JSON data extracted from documents';
COMMENT ON COLUMN public.a_02400_contractor_vetting_data.ai_analysis IS 'AI analysis results';

-- 6. Evaluation Results Table (for the React component display)
CREATE TABLE IF NOT EXISTS public.contractor_evaluation_results (
  id SERIAL PRIMARY KEY,
  vetting_id INTEGER REFERENCES public.contractor_vetting(id) ON DELETE CASCADE,
  document_id UUID REFERENCES a_02400_contractor_vetting_documents(id) ON DELETE CASCADE,
  contractor_name CHARACTER VARYING(255),
  document_type CHARACTER VARYING(100),
  document_path TEXT,
  processing_status CHARACTER VARYING(50),
  score INTEGER CHECK (score >= 0 AND score <= 100),
  confidence INTEGER CHECK (confidence >= 0 AND confidence <= 100),
  commentary TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_evaluation_results IS 'Evaluation results for contractor vetting display';
COMMENT ON COLUMN public.contractor_evaluation_results.vetting_id IS 'Reference to vetting record';
COMMENT ON COLUMN public.contractor_evaluation_results.document_id IS 'Reference to specific document';
COMMENT ON COLUMN public.contractor_evaluation_results.contractor_name IS 'Name of the contractor';
COMMENT ON COLUMN public.contractor_evaluation_results.document_type IS 'Type of document evaluated';
COMMENT ON COLUMN public.contractor_evaluation_results.document_path IS 'Path to the evaluated document';
COMMENT ON COLUMN public.contractor_evaluation_results.processing_status IS 'Status of the evaluation process';
COMMENT ON COLUMN public.contractor_evaluation_results.score IS 'Evaluation score (0-100)';
COMMENT ON COLUMN public.contractor_evaluation_results.confidence IS 'Confidence level in the evaluation (0-100)';
COMMENT ON COLUMN public.contractor_evaluation_results.commentary IS 'Detailed commentary on the evaluation';

-- 7. Chat Messages Table (for vetting assistance)
CREATE TABLE IF NOT EXISTS public.contractor_vetting_chat_messages (
  id SERIAL PRIMARY KEY,
  vetting_id INTEGER REFERENCES public.contractor_vetting(id) ON DELETE CASCADE,
  message_type CHARACTER VARYING(20) CHECK (message_type IN ('user', 'agent', 'system')),
  sender CHARACTER VARYING(100),
  message_text TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  session_id CHARACTER VARYING(255)
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_vetting_chat_messages IS 'Chat messages for contractor vetting assistance';
COMMENT ON COLUMN public.contractor_vetting_chat_messages.vetting_id IS 'Reference to vetting record';
COMMENT ON COLUMN public.contractor_vetting_chat_messages.message_type IS 'Type of message';
COMMENT ON COLUMN public.contractor_vetting_chat_messages.sender IS 'Name of the message sender';
COMMENT ON COLUMN public.contractor_vetting_chat_messages.message_text IS 'Content of the message';
COMMENT ON COLUMN public.contractor_vetting_chat_messages.session_id IS 'Session identifier';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_contractor_id ON contractor_vetting(contractor_id);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_status ON contractor_vetting(vetting_status);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_sections_vetting_id ON contractor_vetting_sections(vetting_id);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_sections_name ON contractor_vetting_sections(section_name);
CREATE INDEX IF NOT EXISTS idx_contractor_documents_vetting_id ON a_02400_contractor_vetting_documents(vetting_id);
CREATE INDEX IF NOT EXISTS idx_contractor_documents_section_id ON a_02400_contractor_vetting_documents(section_id);
CREATE INDEX IF NOT EXISTS idx_contractor_documents_discipline ON a_02400_contractor_vetting_documents(discipline);
CREATE INDEX IF NOT EXISTS idx_contractor_documents_status ON a_02400_contractor_vetting_documents(status);
CREATE INDEX IF NOT EXISTS idx_contractor_documents_processing_status ON a_02400_contractor_vetting_documents(processing_status);
CREATE INDEX IF NOT EXISTS idx_contractor_document_versions_doc_id ON a_02400_contractor_vetting_document_versions(document_id);
CREATE INDEX IF NOT EXISTS idx_contractor_document_versions_version ON a_02400_contractor_vetting_document_versions(version_number);
CREATE INDEX IF NOT EXISTS idx_contractor_data_document_id ON a_02400_contractor_vetting_data(document_id);
CREATE INDEX IF NOT EXISTS idx_contractor_evaluation_results_vetting_id ON contractor_evaluation_results(vetting_id);
CREATE INDEX IF NOT EXISTS idx_contractor_evaluation_results_score ON contractor_evaluation_results(score);
CREATE INDEX IF NOT EXISTS idx_contractor_chat_messages_vetting_id ON contractor_vetting_chat_messages(vetting_id);
CREATE INDEX IF NOT EXISTS idx_contractor_chat_messages_timestamp ON contractor_vetting_chat_messages(timestamp);

-- Create updated_at triggers with unique names
CREATE OR REPLACE FUNCTION update_contractor_vetting_documents_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_contractor_documents_updated_at 
    BEFORE UPDATE ON a_02400_contractor_vetting_documents 
    FOR EACH ROW EXECUTE FUNCTION update_contractor_vetting_documents_updated_at_column();

CREATE TRIGGER update_contractor_document_versions_updated_at 
    BEFORE UPDATE ON a_02400_contractor_vetting_document_versions 
    FOR EACH ROW EXECUTE FUNCTION update_contractor_vetting_documents_updated_at_column();

CREATE TRIGGER update_contractor_data_updated_at 
    BEFORE UPDATE ON a_02400_contractor_vetting_data 
    FOR EACH ROW EXECUTE FUNCTION update_contractor_vetting_documents_updated_at_column();

CREATE TRIGGER update_contractor_evaluation_results_documents_updated_at 
    BEFORE UPDATE ON contractor_evaluation_results 
    FOR EACH ROW EXECUTE FUNCTION update_contractor_vetting_documents_updated_at_column();

CREATE TRIGGER update_contractor_chat_messages_updated_at 
    BEFORE UPDATE ON contractor_vetting_chat_messages 
    FOR EACH ROW EXECUTE FUNCTION update_contractor_vetting_documents_updated_at_column();

-- Add foreign key constraint for current_version_id after tables are created
ALTER TABLE a_02400_contractor_vetting_documents 
ADD CONSTRAINT fk_current_version 
FOREIGN KEY (current_version_id) 
REFERENCES a_02400_contractor_vetting_document_versions(id);

-- Update the main documents table to set current_version_id
UPDATE a_02400_contractor_vetting_documents 
SET current_version_id = (
    SELECT id FROM a_02400_contractor_vetting_document_versions 
    WHERE document_id = a_02400_contractor_vetting_documents.id 
    ORDER BY version_number DESC 
    LIMIT 1
)
WHERE current_version_id IS NULL 
AND id IN (SELECT document_id FROM a_02400_contractor_vetting_document_versions);

-- Add Row Level Security policies
ALTER TABLE contractor_vetting ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_vetting_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE a_02400_contractor_vetting_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE a_02400_contractor_vetting_document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE a_02400_contractor_vetting_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_evaluation_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_vetting_chat_messages ENABLE ROW LEVEL SECURITY;

-- Create Storage Bucket for Contractor Vetting Documents
-- This should be run separately in Supabase SQL editor or via API
/*
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
    'contractor-vetting', 
    'contractor-vetting', 
    false, 
    52428800, -- 50MB limit
    ARRAY[
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'image/jpeg',
        'image/png',
        'text/plain'
    ]
) ON CONFLICT (id) DO NOTHING;

-- Storage policies for contractor vetting bucket
DROP POLICY IF EXISTS "Users can view their own contractor vetting documents" ON storage.objects;
CREATE POLICY "Users can view their own contractor vetting documents"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'contractor-vetting' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

DROP POLICY IF EXISTS "Users can upload their own contractor vetting documents" ON storage.objects;
CREATE POLICY "Users can upload their own contractor vetting documents"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'contractor-vetting' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);
*/

-- Grant necessary permissions
GRANT ALL ON TABLE contractor_vetting TO authenticated;
GRANT ALL ON TABLE contractor_vetting_sections TO authenticated;
GRANT ALL ON TABLE a_02400_contractor_vetting_documents TO authenticated;
GRANT ALL ON TABLE a_02400_contractor_vetting_document_versions TO authenticated;
GRANT ALL ON TABLE a_02400_contractor_vetting_data TO authenticated;
GRANT ALL ON TABLE contractor_evaluation_results TO authenticated;
GRANT ALL ON TABLE contractor_vetting_chat_messages TO authenticated;
GRANT USAGE ON SEQUENCE contractor_vetting_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_vetting_sections_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_evaluation_results_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_vetting_chat_messages_id_seq TO authenticated;

-- Sample data insertion for testing
-- INSERT INTO contractor_vetting (contractor_id, company_name, vetting_status, overall_score) 
-- VALUES (1, 'ABC Construction Ltd', 'completed', 87);

-- INSERT INTO contractor_evaluation_results (vetting_id, contractor_name, document_type, document_path, processing_status, score, confidence, commentary)
-- VALUES (1, 'ABC Construction Ltd', 'Financial Information', '/documents/abc-construction/financial-statements.pdf', 'completed', 87, 92, 'Successfully extracted financial data. Revenue growth of 15% year-over-year. Strong financial position indicated.');

-- Confirmation message
SELECT 'Contractor Vetting documents tables created successfully and aligned with 00900 document control system' AS result;
