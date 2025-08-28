-- Create Contractor Vetting Tables
-- This SQL file creates the necessary tables for the Contractor Vetting System

-- 1. Main Contractors Vetting Table (extends existing contractors table)
-- This table stores the detailed vetting information for contractors
CREATE TABLE IF NOT EXISTS public.contractor_vetting (
  id SERIAL PRIMARY KEY,
  contractor_id INTEGER REFERENCES public.contractors(id) ON DELETE CASCADE,
  company_name CHARACTER VARYING(255) NOT NULL,
  contact_person CHARACTER VARYING(255),
  phone CHARACTER VARYING(50),
  email CHARACTER VARYING(255),
  business_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  vetting_status TEXT DEFAULT 'pending' CHECK (vetting_status IN ('pending', 'in_progress', 'completed', 'rejected')),
  overall_score INTEGER CHECK (overall_score >= 0 AND overall_score <= 100),
  notes TEXT
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_vetting IS 'Main table for contractor vetting information and status tracking';
COMMENT ON COLUMN public.contractor_vetting.contractor_id IS 'Reference to the main contractors table';
COMMENT ON COLUMN public.contractor_vetting.vetting_status IS 'Current vetting status of the contractor';
COMMENT ON COLUMN public.contractor_vetting.overall_score IS 'Overall vetting score (0-100)';
COMMENT ON COLUMN public.contractor_vetting.notes IS 'General notes about the vetting process';

-- 2. Vetting Sections Table
-- Stores the different sections of the vetting process
CREATE TABLE IF NOT EXISTS public.contractor_vetting_sections (
  id SERIAL PRIMARY KEY,
  vetting_id INTEGER REFERENCES public.contractor_vetting(id) ON DELETE CASCADE,
  section_name CHARACTER VARYING(100) NOT NULL,
  section_title CHARACTER VARYING(255) NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'analyzed')),
  score INTEGER CHECK (score >= 0 AND score <= 100),
  analysis_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_vetting_sections IS 'Individual sections of the contractor vetting process';
COMMENT ON COLUMN public.contractor_vetting_sections.section_name IS 'Internal section identifier (details, financial, licensing, etc.)';
COMMENT ON COLUMN public.contractor_vetting_sections.section_title IS 'Display title for the section';
COMMENT ON COLUMN public.contractor_vetting_sections.status IS 'Status of this section';
COMMENT ON COLUMN public.contractor_vetting_sections.score IS 'Score for this section (0-100)';
COMMENT ON COLUMN public.contractor_vetting_sections.analysis_text IS 'AI analysis output for this section';

-- 3. Document Uploads Table
-- Stores information about uploaded documents for vetting
CREATE TABLE IF NOT EXISTS public.contractor_vetting_documents (
  id SERIAL PRIMARY KEY,
  vetting_id INTEGER REFERENCES public.contractor_vetting(id) ON DELETE CASCADE,
  section_id INTEGER REFERENCES public.contractor_vetting_sections(id) ON DELETE CASCADE,
  file_name CHARACTER VARYING(255) NOT NULL,
  original_file_name CHARACTER VARYING(255),
  file_path TEXT,
  file_size BIGINT,
  mime_type CHARACTER VARYING(100),
  upload_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  document_type CHARACTER VARYING(100),
  processing_status TEXT DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
  processing_result TEXT,
  extracted_data JSONB
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_vetting_documents IS 'Uploaded documents for contractor vetting';
COMMENT ON COLUMN public.contractor_vetting_documents.vetting_id IS 'Reference to the vetting record';
COMMENT ON COLUMN public.contractor_vetting_documents.section_id IS 'Reference to the specific section this document belongs to';
COMMENT ON COLUMN public.contractor_vetting_documents.file_name IS 'Stored file name';
COMMENT ON COLUMN public.contractor_vetting_documents.original_file_name IS 'Original uploaded file name';
COMMENT ON COLUMN public.contractor_vetting_documents.file_path IS 'Path to the stored file';
COMMENT ON COLUMN public.contractor_vetting_documents.file_size IS 'File size in bytes';
COMMENT ON COLUMN public.contractor_vetting_documents.mime_type IS 'MIME type of the file';
COMMENT ON COLUMN public.contractor_vetting_documents.document_type IS 'Type of document (financial, license, etc.)';
COMMENT ON COLUMN public.contractor_vetting_documents.processing_status IS 'Status of document processing';
COMMENT ON COLUMN public.contractor_vetting_documents.processing_result IS 'Results from document processing';
COMMENT ON COLUMN public.contractor_vetting_documents.extracted_data IS 'JSON data extracted from the document';

-- 4. Evaluation Results Table
-- Stores detailed evaluation results and scores
CREATE TABLE IF NOT EXISTS public.contractor_evaluation_results (
  id SERIAL PRIMARY KEY,
  vetting_id INTEGER REFERENCES public.contractor_vetting(id) ON DELETE CASCADE,
  document_id INTEGER REFERENCES public.contractor_vetting_documents(id) ON DELETE CASCADE,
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

COMMENT ON TABLE public.contractor_evaluation_results IS 'Detailed evaluation results for contractor vetting';
COMMENT ON COLUMN public.contractor_evaluation_results.vetting_id IS 'Reference to the vetting record';
COMMENT ON COLUMN public.contractor_evaluation_results.document_id IS 'Reference to the specific document';
COMMENT ON COLUMN public.contractor_evaluation_results.contractor_name IS 'Name of the contractor';
COMMENT ON COLUMN public.contractor_evaluation_results.document_type IS 'Type of document evaluated';
COMMENT ON COLUMN public.contractor_evaluation_results.document_path IS 'Path to the evaluated document';
COMMENT ON COLUMN public.contractor_evaluation_results.processing_status IS 'Status of the evaluation process';
COMMENT ON COLUMN public.contractor_evaluation_results.score IS 'Evaluation score (0-100)';
COMMENT ON COLUMN public.contractor_evaluation_results.confidence IS 'Confidence level in the evaluation (0-100)';
COMMENT ON COLUMN public.contractor_evaluation_results.commentary IS 'Detailed commentary on the evaluation';

-- 5. Chat Messages Table
-- Stores the chat conversation history for vetting assistance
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
COMMENT ON COLUMN public.contractor_vetting_chat_messages.vetting_id IS 'Reference to the vetting record';
COMMENT ON COLUMN public.contractor_vetting_chat_messages.message_type IS 'Type of message (user, agent, system)';
COMMENT ON COLUMN public.contractor_vetting_chat_messages.sender IS 'Name of the message sender';
COMMENT ON COLUMN public.contractor_vetting_chat_messages.message_text IS 'Content of the message';
COMMENT ON COLUMN public.contractor_vetting_chat_messages.session_id IS 'Session identifier for grouping messages';

-- 6. Dashboard Statistics Table
-- Stores dashboard statistics for reporting
CREATE TABLE IF NOT EXISTS public.contractor_vetting_dashboard_stats (
  id SERIAL PRIMARY KEY,
  stat_date DATE DEFAULT CURRENT_DATE,
  total_contractors INTEGER DEFAULT 0,
  average_score INTEGER CHECK (average_score >= 0 AND average_score <= 100),
  high_scores_count INTEGER DEFAULT 0,
  pending_reviews_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_vetting_dashboard_stats IS 'Dashboard statistics for contractor vetting';
COMMENT ON COLUMN public.contractor_vetting_dashboard_stats.stat_date IS 'Date for which statistics are recorded';
COMMENT ON COLUMN public.contractor_vetting_dashboard_stats.total_contractors IS 'Total number of contractors in system';
COMMENT ON COLUMN public.contractor_vetting_dashboard_stats.average_score IS 'Average vetting score';
COMMENT ON COLUMN public.contractor_vetting_dashboard_stats.high_scores_count IS 'Count of contractors with high scores (85+)';
COMMENT ON COLUMN public.contractor_vetting_dashboard_stats.pending_reviews_count IS 'Count of pending reviews';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_contractor_id ON contractor_vetting(contractor_id);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_status ON contractor_vetting(vetting_status);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_score ON contractor_vetting(overall_score);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_sections_vetting_id ON contractor_vetting_sections(vetting_id);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_sections_name ON contractor_vetting_sections(section_name);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_documents_vetting_id ON contractor_vetting_documents(vetting_id);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_documents_section_id ON contractor_vetting_documents(section_id);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_documents_status ON contractor_vetting_documents(processing_status);
CREATE INDEX IF NOT EXISTS idx_contractor_evaluation_results_vetting_id ON contractor_evaluation_results(vetting_id);
CREATE INDEX IF NOT EXISTS idx_contractor_evaluation_results_score ON contractor_evaluation_results(score);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_chat_messages_vetting_id ON contractor_vetting_chat_messages(vetting_id);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_chat_messages_timestamp ON contractor_vetting_chat_messages(timestamp);
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_chat_messages_session ON contractor_vetting_chat_messages(session_id);

-- Create updated_at triggers
CREATE OR REPLACE FUNCTION update_contractor_vetting_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_contractor_vetting_updated_at 
    BEFORE UPDATE ON contractor_vetting 
    FOR EACH ROW EXECUTE FUNCTION update_contractor_vetting_updated_at_column();

CREATE TRIGGER update_contractor_vetting_sections_updated_at 
    BEFORE UPDATE ON contractor_vetting_sections 
    FOR EACH ROW EXECUTE FUNCTION update_contractor_vetting_updated_at_column();

CREATE TRIGGER update_contractor_evaluation_results_updated_at 
    BEFORE UPDATE ON contractor_evaluation_results 
    FOR EACH ROW EXECUTE FUNCTION update_contractor_vetting_updated_at_column();

CREATE TRIGGER update_contractor_vetting_dashboard_stats_updated_at 
    BEFORE UPDATE ON contractor_vetting_dashboard_stats 
    FOR EACH ROW EXECUTE FUNCTION update_contractor_vetting_updated_at_column();

-- Add RLS policies (adjust as needed for your security requirements)
ALTER TABLE contractor_vetting ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_vetting_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_vetting_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_evaluation_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_vetting_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_vetting_dashboard_stats ENABLE ROW LEVEL SECURITY;

-- Grant necessary permissions (adjust as needed)
GRANT ALL ON TABLE contractor_vetting TO authenticated;
GRANT ALL ON TABLE contractor_vetting_sections TO authenticated;
GRANT ALL ON TABLE contractor_vetting_documents TO authenticated;
GRANT ALL ON TABLE contractor_evaluation_results TO authenticated;
GRANT ALL ON TABLE contractor_vetting_chat_messages TO authenticated;
GRANT ALL ON TABLE contractor_vetting_dashboard_stats TO authenticated;
GRANT USAGE ON SEQUENCE contractor_vetting_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_vetting_sections_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_vetting_documents_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_evaluation_results_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_vetting_chat_messages_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_vetting_dashboard_stats_id_seq TO authenticated;

-- Sample data insertion for testing
-- INSERT INTO contractor_vetting (contractor_id, company_name, contact_person, phone, email, business_address, vetting_status, overall_score, notes) 
-- VALUES (1, 'ABC Construction Ltd', 'John Smith', '+1234567890', 'john@abcconstruction.com', '123 Construction Ave, Buildville', 'completed', 87, 'Excellent financial standing and safety record');

-- INSERT INTO contractor_vetting_sections (vetting_id, section_name, section_title, status, score, analysis_text)
-- VALUES (1, 'financial', 'Financial Information', 'completed', 87, 'Successfully extracted financial data. Revenue growth of 15% year-over-year. Strong financial position indicated.');

-- INSERT INTO contractor_evaluation_results (vetting_id, contractor_name, document_type, document_path, processing_status, score, confidence, commentary)
-- VALUES (1, 'ABC Construction Ltd', 'Financial Information', '/documents/abc-construction/financial-statements.pdf', 'completed', 87, 92, 'Successfully extracted financial data. Revenue growth of 15% year-over-year. Strong financial position indicated.');

-- Confirmation message
SELECT 'Contractor Vetting tables created successfully' AS result;
