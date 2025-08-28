-- Create Simple Contractor Vetting Tables
-- This SQL file creates the essential tables for the Contractor Vetting System

-- 1. Main Contractors Vetting Table
-- This table stores the basic vetting information for contractors
CREATE TABLE IF NOT EXISTS public.contractor_vetting (
  id SERIAL PRIMARY KEY,
  company_name CHARACTER VARYING(255) NOT NULL,
  contact_person CHARACTER VARYING(255),
  phone CHARACTER VARYING(50),
  email CHARACTER VARYING(255),
  business_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_vetting IS 'Main table for contractor vetting information';
COMMENT ON COLUMN public.contractor_vetting.company_name IS 'Name of the contractor company';
COMMENT ON COLUMN public.contractor_vetting.contact_person IS 'Primary contact person';
COMMENT ON COLUMN public.contractor_vetting.phone IS 'Contact phone number';
COMMENT ON COLUMN public.contractor_vetting.email IS 'Contact email address';
COMMENT ON COLUMN public.contractor_vetting.business_address IS 'Business address of the contractor';

-- 2. Document Uploads Table
-- Stores information about uploaded documents for different vetting sections
CREATE TABLE IF NOT EXISTS public.contractor_documents (
  id SERIAL PRIMARY KEY,
  vetting_id INTEGER REFERENCES public.contractor_vetting(id) ON DELETE CASCADE,
  section_name CHARACTER VARYING(100) NOT NULL,
  file_name CHARACTER VARYING(255) NOT NULL,
  original_file_name CHARACTER VARYING(255),
  file_path TEXT,
  file_size BIGINT,
  mime_type CHARACTER VARYING(100),
  upload_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  document_type CHARACTER VARYING(100)
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_documents IS 'Uploaded documents for contractor vetting sections';
COMMENT ON COLUMN public.contractor_documents.vetting_id IS 'Reference to the vetting record';
COMMENT ON COLUMN public.contractor_documents.section_name IS 'Section this document belongs to (financial, licensing, etc.)';
COMMENT ON COLUMN public.contractor_documents.file_name IS 'Stored file name';
COMMENT ON COLUMN public.contractor_documents.original_file_name IS 'Original uploaded file name';
COMMENT ON COLUMN public.contractor_documents.file_path IS 'Path to the stored file';
COMMENT ON COLUMN public.contractor_documents.file_size IS 'File size in bytes';
COMMENT ON COLUMN public.contractor_documents.mime_type IS 'MIME type of the file';
COMMENT ON COLUMN public.contractor_documents.document_type IS 'Type of document';

-- 3. Evaluation Results Table
-- Stores the evaluation results and scores from the React component
CREATE TABLE IF NOT EXISTS public.contractor_evaluation_results (
  id SERIAL PRIMARY KEY,
  contractor_name CHARACTER VARYING(255),
  document_type CHARACTER VARYING(100),
  document_path TEXT,
  processing_status CHARACTER VARYING(50),
  score INTEGER CHECK (score >= 0 AND score <= 100),
  confidence INTEGER CHECK (confidence >= 0 AND confidence <= 100),
  commentary TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_evaluation_results IS 'Evaluation results for contractor vetting';
COMMENT ON COLUMN public.contractor_evaluation_results.contractor_name IS 'Name of the contractor';
COMMENT ON COLUMN public.contractor_evaluation_results.document_type IS 'Type of document evaluated';
COMMENT ON COLUMN public.contractor_evaluation_results.document_path IS 'Path to the evaluated document';
COMMENT ON COLUMN public.contractor_evaluation_results.processing_status IS 'Status of the evaluation process';
COMMENT ON COLUMN public.contractor_evaluation_results.score IS 'Evaluation score (0-100)';
COMMENT ON COLUMN public.contractor_evaluation_results.confidence IS 'Confidence level in the evaluation (0-100)';
COMMENT ON COLUMN public.contractor_evaluation_results.commentary IS 'Detailed commentary on the evaluation';

-- 4. Chat Messages Table
-- Stores the chat conversation history for vetting assistance
CREATE TABLE IF NOT EXISTS public.contractor_chat_messages (
  id SERIAL PRIMARY KEY,
  message_type CHARACTER VARYING(20) CHECK (message_type IN ('user', 'agent', 'system')),
  sender CHARACTER VARYING(100),
  message_text TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  session_id CHARACTER VARYING(255)
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractor_chat_messages IS 'Chat messages for contractor vetting assistance';
COMMENT ON COLUMN public.contractor_chat_messages.message_type IS 'Type of message (user, agent, system)';
COMMENT ON COLUMN public.contractor_chat_messages.sender IS 'Name of the message sender';
COMMENT ON COLUMN public.contractor_chat_messages.message_text IS 'Content of the message';
COMMENT ON COLUMN public.contractor_chat_messages.session_id IS 'Session identifier for grouping messages';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_contractor_vetting_company_name ON contractor_vetting(company_name);
CREATE INDEX IF NOT EXISTS idx_contractor_documents_vetting_id ON contractor_documents(vetting_id);
CREATE INDEX IF NOT EXISTS idx_contractor_documents_section ON contractor_documents(section_name);
CREATE INDEX IF NOT EXISTS idx_contractor_evaluation_results_score ON contractor_evaluation_results(score);
CREATE INDEX IF NOT EXISTS idx_contractor_evaluation_results_contractor ON contractor_evaluation_results(contractor_name);
CREATE INDEX IF NOT EXISTS idx_contractor_chat_messages_timestamp ON contractor_chat_messages(timestamp);
CREATE INDEX IF NOT EXISTS idx_contractor_chat_messages_session ON contractor_chat_messages(session_id);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_contractor_vetting_updated_at 
    BEFORE UPDATE ON contractor_vetting 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add RLS policies (adjust as needed for your security requirements)
ALTER TABLE contractor_vetting ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_evaluation_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractor_chat_messages ENABLE ROW LEVEL SECURITY;

-- Grant necessary permissions (adjust as needed)
GRANT ALL ON TABLE contractor_vetting TO authenticated;
GRANT ALL ON TABLE contractor_documents TO authenticated;
GRANT ALL ON TABLE contractor_evaluation_results TO authenticated;
GRANT ALL ON TABLE contractor_chat_messages TO authenticated;
GRANT USAGE ON SEQUENCE contractor_vetting_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_documents_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_evaluation_results_id_seq TO authenticated;
GRANT USAGE ON SEQUENCE contractor_chat_messages_id_seq TO authenticated;

-- Sample data insertion for testing
INSERT INTO contractor_vetting (company_name, contact_person, phone, email, business_address) 
VALUES ('ABC Construction Ltd', 'John Smith', '+1234567890', 'john@abcconstruction.com', '123 Construction Ave, Buildville');

INSERT INTO contractor_evaluation_results (contractor_name, document_type, document_path, processing_status, score, confidence, commentary)
VALUES ('ABC Construction Ltd', 'Financial Information', '/documents/abc-construction/financial-statements.pdf', 'completed', 87, 92, 'Successfully extracted financial data. Revenue growth of 15% year-over-year. Strong financial position indicated.');

-- Confirmation message
SELECT 'Simple Contractor Vetting tables created successfully' AS result;
