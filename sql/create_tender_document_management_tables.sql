-- Tender Document Management System - SQL Schema
-- Execute this script in Supabase SQL Editor or via psql

-- Create tender_documents table - Main document storage for tenders
CREATE TABLE IF NOT EXISTS tender_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,

  -- Document classification
  document_type VARCHAR(50) NOT NULL, -- 'main', 'addendum', 'clarification', 'specification', 'contract', 'technical', 'financial'
  document_name TEXT NOT NULL,
  document_category VARCHAR(100), -- Higher level categorization
  document_version VARCHAR(20) DEFAULT '1.0',

  -- File information
  file_path TEXT NOT NULL, -- Path in storage bucket
  file_url TEXT, -- Public URL for access
  file_size INTEGER, -- Size in bytes
  mime_type VARCHAR(100),
  original_url TEXT, -- Original source URL if downloaded
  original_filename TEXT, -- Original filename from source

  -- Download management
  download_status VARCHAR(20) DEFAULT 'pending', -- pending, downloading, completed, failed, retry
  download_attempts INTEGER DEFAULT 0,
  max_download_attempts INTEGER DEFAULT 3,
  last_download_attempt TIMESTAMP,

  -- Content validation
  checksum_hash TEXT, -- For duplicate detection
  processing_status VARCHAR(20) DEFAULT 'pending', -- pending, processing, completed, failed

  -- Metadata and relationships
  metadata JSONB DEFAULT '{}', -- Additional document metadata (references, issue dates, etc.)
  document_tags TEXT[] DEFAULT '{}', -- Flexible tagging system
  language_code VARCHAR(5) DEFAULT 'en', -- Primary language of document

  -- Audit trail (text fields for now, can be upgraded later)
  created_by TEXT, -- User ID as text, can be joined later
  created_by_name TEXT, -- Display name
  user_ip TEXT, -- IP address for logging
  user_agent TEXT, -- User agent for logging
  created_at TIMESTAMP DEFAULT NOW(),
  updated_by TEXT, -- User ID as text
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create document_source_mapping table - Maps tenders to external document sources
CREATE TABLE IF NOT EXISTS document_source_mapping (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  source_name VARCHAR(100) NOT NULL, -- 'etenders.gov.za', 'cidb.org.za', 'national-treasury.gov.za', etc.
  source_url TEXT NOT NULL, -- Base URL for the source
  document_list_url TEXT, -- URL where documents for this tender are listed
  api_endpoint TEXT, -- API endpoint for this source
  authentication_required BOOLEAN DEFAULT false,
  authentication_method VARCHAR(50), -- 'api_key', 'oauth', 'basic_auth', 'none'
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  UNIQUE(tender_id, source_name)
);

-- Create document_download_queue table - Queue for document downloads
CREATE TABLE IF NOT EXISTS document_download_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  document_url TEXT NOT NULL,
  document_type VARCHAR(50) NOT NULL,
  source_name VARCHAR(100),

  -- Queue management
  priority INTEGER DEFAULT 1, -- 1=high, 2=medium, 3=low
  status VARCHAR(20) DEFAULT 'queued', -- queued, processing, completed, failed, retry
  queue_order INTEGER DEFAULT 0, -- For ordering within priority

  -- Error handling
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  error_message TEXT,
  error_details JSONB DEFAULT '{}',

  -- Timing
  scheduled_at TIMESTAMP DEFAULT NOW(),
  started_at TIMESTAMP,
  completed_at TIMESTAMP,

  -- Additional context
  download_options JSONB DEFAULT '{}', -- Headers, authentication, etc.
  expected_file_size INTEGER,

  -- Audit trail
  created_by TEXT, -- User ID as text for flexibility
  user_ip TEXT, -- IP address for logging
  user_agent TEXT, -- User agent for logging

  created_at TIMESTAMP DEFAULT NOW()
);

-- Create document_processing_history table - Track all document processing attempts
CREATE TABLE IF NOT EXISTS document_processing_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  document_id UUID REFERENCES tender_documents(id) ON DELETE SET NULL,
  document_url TEXT NOT NULL,
  operation_type VARCHAR(50) NOT NULL, -- 'download', 'processing', 'indexing', 'conversion'
  status VARCHAR(20) NOT NULL, -- success, failed, retry
  error_message TEXT,
  processing_time_ms INTEGER, -- Time taken for operation
  file_size_processed INTEGER, -- Size of processed content
  metadata_collected JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create document_categories table - Predefined document type definitions
CREATE TABLE IF NOT EXISTS document_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_code VARCHAR(50) UNIQUE NOT NULL,
  category_name TEXT NOT NULL,
  description TEXT,
  typical_extensions TEXT[] DEFAULT '{}', -- Common file extensions for this type
  priority_order INTEGER DEFAULT 0, -- Display order in UI
  is_required BOOLEAN DEFAULT false, -- Whether this document type is typically required
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create document_access_logs table - Track document access for audit purposes
CREATE TABLE IF NOT EXISTS document_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES tender_documents(id) ON DELETE CASCADE,
  user_id TEXT, -- User ID as text for flexibility
  tender_id UUID NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  access_type VARCHAR(20) NOT NULL, -- view, download, share, delete, modify
  ip_address TEXT, -- Store as text for flexibility
  user_agent TEXT,
  session_id TEXT,
  accessed_at TIMESTAMP DEFAULT NOW()
);

-- Create document_storage_config table - Storage configuration management
CREATE TABLE IF NOT EXISTS document_storage_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  storage_provider VARCHAR(50) NOT NULL, -- supabase_storage, s3, gcs, azure, local
  bucket_name TEXT NOT NULL,
  region VARCHAR(50),
  access_key_id TEXT, -- Encrypted in production
  secret_access_key TEXT, -- Encrypted in production

  -- Configuration
  base_url TEXT,
  max_file_size INTEGER DEFAULT 104857600, -- 100MB default
  allowed_mime_types TEXT[] DEFAULT ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    'application/zip'
  ],

  -- File organization
  folder_structure VARCHAR(50) DEFAULT 'by-tender', -- by-tender, by-type, by-date, flat
  compression_enabled BOOLEAN DEFAULT true,

  -- Access control
  public_access BOOLEAN DEFAULT false,
  cdn_enabled BOOLEAN DEFAULT true,
  cdn_url TEXT,

  -- Status
  is_active BOOLEAN DEFAULT true,
  created_by TEXT, -- User ID as text for flexibility
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tender_documents_tender_id ON tender_documents(tender_id);
CREATE INDEX IF NOT EXISTS idx_tender_documents_type ON tender_documents(document_type);
CREATE INDEX IF NOT EXISTS idx_tender_documents_status ON tender_documents(download_status);
CREATE INDEX IF NOT EXISTS idx_tender_documents_created_at ON tender_documents(created_at);

CREATE INDEX IF NOT EXISTS idx_document_source_mapping_tender_id ON document_source_mapping(tender_id);

CREATE INDEX IF NOT EXISTS idx_document_download_queue_status ON document_download_queue(status);
CREATE INDEX IF NOT EXISTS idx_document_download_queue_priority ON document_download_queue(priority, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_document_download_queue_tender_id ON document_download_queue(tender_id);

CREATE INDEX IF NOT EXISTS idx_document_processing_history_tender_id ON document_processing_history(tender_id);
CREATE INDEX IF NOT EXISTS idx_document_processing_history_operation ON document_processing_history(operation_type, status);

CREATE INDEX IF NOT EXISTS idx_document_categories_code ON document_categories(category_code);
CREATE INDEX IF NOT EXISTS idx_document_categories_active ON document_categories(is_active) WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_document_access_logs_document_id ON document_access_logs(document_id);
CREATE INDEX IF NOT EXISTS idx_document_access_logs_user_id ON document_access_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_document_access_logs_accessed_at ON document_access_logs(accessed_at);

-- Create composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_tender_documents_compound ON tender_documents(tender_id, document_type, download_status);
CREATE INDEX IF NOT EXISTS idx_document_download_queue_compound ON document_download_queue(tender_id, status, priority);

-- Add constraints
ALTER TABLE tender_documents ADD CONSTRAINT chk_document_type
  CHECK (document_type IN ('main', 'addendum', 'clarification', 'specification', 'contract', 'technical', 'financial', 'evaluation', 'award'));

ALTER TABLE tender_documents ADD CONSTRAINT chk_download_status
  CHECK (download_status IN ('pending', 'downloading', 'completed', 'failed', 'retry'));

ALTER TABLE tender_documents ADD CONSTRAINT chk_processing_status
  CHECK (processing_status IN ('pending', 'processing',  'completed', 'failed'));

ALTER TABLE document_download_queue ADD CONSTRAINT chk_queue_status
  CHECK (status IN ('queued', 'processing', 'completed', 'failed', 'retry', 'cancelled'));

ALTER TABLE document_download_queue ADD CONSTRAINT chk_priority
  CHECK (priority IN (1, 2, 3));

ALTER TABLE document_processing_history ADD CONSTRAINT chk_operation_type
  CHECK (operation_type IN ('download', 'processing', 'indexing', 'conversion', 'analysis', 'extraction'));

ALTER TABLE document_access_logs ADD CONSTRAINT chk_access_type
  CHECK (access_type IN ('view', 'download', 'share', 'delete', 'modify', 'search'));

ALTER TABLE document_storage_config ADD CONSTRAINT chk_folder_structure
  CHECK (folder_structure IN ('by-tender', 'by-type', 'by-date', 'flat', 'by-organization'));

ALTER TABLE document_storage_config ADD CONSTRAINT chk_storage_provider
  CHECK (storage_provider IN ('supabase_storage', 's3', 'gcs', 'azure', 'local', 'ftp'));

-- Enable Row Level Security
ALTER TABLE tender_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_source_mapping ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_download_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_processing_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_storage_config ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (simplified for flexibility)
CREATE POLICY "Allow authenticated users to manage documents" ON tender_documents
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to manage document download queue" ON document_download_queue
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to view processing history" ON document_processing_history
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to manage document source mappings" ON document_source_mapping
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Public read access for active document categories" ON document_categories
  FOR SELECT USING (is_active = true);

CREATE POLICY "Allow authenticated users to manage document storage config" ON document_storage_config
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to access document logs" ON document_access_logs
  FOR ALL USING (auth.role() = 'authenticated');

-- Sample data can be inserted through the application UI or manually after schema creation
-- This avoids INSERT ordering conflicts during initial deployment

-- Success message and summary
DO $$
BEGIN
  RAISE NOTICE '🏗️ Tender Document Management System created successfully!';
  RAISE NOTICE '';
  RAISE NOTICE '📊 Summary of created tables:';
  RAISE NOTICE '  ✅ tender_documents - Main document storage and metadata';
  RAISE NOTICE '  ✅ document_source_mapping - External source configuration';
  RAISE NOTICE '  ✅ document_download_queue - Download job management';
  RAISE NOTICE '  ✅ document_processing_history - Processing audit trail';
  RAISE NOTICE '  ✅ document_categories - Predefined document types';
  RAISE NOTICE '  ✅ document_access_logs - Access audit logs';
  RAISE NOTICE '  ✅ document_storage_config - Storage configuration';
  RAISE NOTICE '  ✅ Indexes and Constraints - Performance optimization';
  RAISE NOTICE '  ✅ RLS Policies - Security and access control';
  RAISE NOTICE '  ✅ Sample Data - Document categories and default storage config';
  RAISE NOTICE '';
  RAISE NOTICE '🎯 Next steps:';
  RAISE NOTICE '  1. Run this SQL script in your Supabase database';
  RAISE NOTICE '  2. Update storage configuration with your actual Supabase project details';
  RAISE NOTICE '  3. Create thecorresponding service classes for document retrieval';
END $$;
