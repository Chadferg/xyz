-- Supabase Table Structure for Financial Invoice Processing
-- This SQL file defines the required table structures for the invoice processing system

-- Table: invoices
-- Stores extracted invoice details and processing metadata
CREATE TABLE IF NOT EXISTS invoices (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Invoice Details (extracted from documents)
    invoice_number TEXT NOT NULL,
    service_description TEXT,
    amount_due DECIMAL(10, 2) NOT NULL,
    due_date DATE NOT NULL,
    invoice_status TEXT DEFAULT 'Unpaid',
    
    -- Project Metadata
    organization_name TEXT NOT NULL,
    project_name TEXT NOT NULL,
    project_number TEXT NOT NULL,
    
    -- Processing Metadata
    source_type TEXT CHECK (source_type IN ('file_upload')),
    source_identifier TEXT, -- file name
    storage_url TEXT,
    processing_status TEXT DEFAULT 'pending' CHECK (processing_status IN ('pending', 'processing', 'completed', 'failed')),
    error_message TEXT,
    
    -- Indexes for performance
    INDEX idx_invoice_number (invoice_number),
    INDEX idx_due_date (due_date),
    INDEX idx_processing_status (processing_status),
    INDEX idx_created_at (created_at),
    INDEX idx_organization_name (organization_name),
    INDEX idx_project_number (project_number)
);

-- Table: invoice_processing_logs
-- Tracks all processing steps for audit and debugging
CREATE TABLE IF NOT EXISTS invoice_processing_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    agent_name TEXT NOT NULL,
    step_name TEXT NOT NULL,
    step_status TEXT CHECK (step_status IN ('started', 'completed', 'failed')),
    message TEXT,
    error_details JSONB,
    
    -- Indexes
    INDEX idx_invoice_id (invoice_id),
    INDEX idx_agent_name (agent_name),
    INDEX idx_step_status (step_status),
    INDEX idx_created_at (created_at)
);

-- Table: file_uploads
-- Tracks file uploads for file-based processing
CREATE TABLE IF NOT EXISTS file_uploads (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_type TEXT,
    file_size BIGINT,
    upload_status TEXT DEFAULT 'pending' CHECK (upload_status IN ('pending', 'uploaded', 'failed')),
    storage_path TEXT,
    
    -- Indexes
    INDEX idx_invoice_id (invoice_id),
    INDEX idx_file_name (file_name),
    INDEX idx_upload_status (upload_status)
);

-- RLS (Row Level Security) Policies
-- Note: These should be customized based on your security requirements

-- Enable RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_processing_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_uploads ENABLE ROW LEVEL SECURITY;

-- Example RLS policies (customize as needed)
-- CREATE POLICY "Users can view their own invoices" ON invoices
-- FOR SELECT USING (auth.uid() = user_id);

-- CREATE POLICY "Users can insert their own invoices" ON invoices
-- FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Storage Integration Notes:
-- For Google Drive integration, store the full URL in storage_url field
-- For Google Sheets integration, consider adding a separate table or field for sheet references

-- Required Extensions (if not already enabled):
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Sample Data Structure Reference:
/*
{
  "invoice_number": "INV-20250310",
  "service_description": "Web Development Services",
  "amount_due": 2090.00,
  "due_date": "2025-03-24",
  "invoice_status": "Unpaid",
  "organization_name": "ABC Solutions LTD",
  "project_name": "Website Redesign Project",
  "project_number": "PROJ-2025-001",
  "source_type": "file_upload",
  "source_identifier": "invoice_20250310.pdf",
  "storage_url": "https://drive.google.com/file/d/1example/view",
  "processing_status": "completed"
}
*/

-- Migration Notes:
-- When migrating from Google Sheets to Supabase:
-- 1. Map Google Sheet columns to table fields
-- 2. Ensure data type compatibility
-- 3. Handle any data validation requirements
-- 4. Set up appropriate indexes for query performance

-- Backup and Recovery:
-- Regular backups should include all four tables
-- Consider archiving old processing logs separately
-- Maintain audit trails for financial data
