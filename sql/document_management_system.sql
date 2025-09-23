-- Tender Document Management System - Lean SQL Schema
-- Execute this script in Supabase SQL Editor or via psql

-- Create tender_documents table - Core document storage
CREATE TABLE IF NOT EXISTS tender_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL,
  document_type VARCHAR(50) NOT NULL,
  document_name TEXT NOT NULL,
  document_category VARCHAR(100),
  file_path TEXT NOT NULL,
  file_url TEXT,
  file_size INTEGER,
  mime_type VARCHAR(100),
  original_url TEXT,
  original_filename TEXT,
  download_status VARCHAR(20) DEFAULT 'pending',
  checksum_hash TEXT,
  processing_status VARCHAR(20) DEFAULT 'pending',
  metadata JSONB DEFAULT '{}',
  created_by TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create document_download_queue table - Download job management
CREATE TABLE IF NOT EXISTS document_download_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL,
  document_url TEXT NOT NULL,
  document_type VARCHAR(50) NOT NULL,
  source_name VARCHAR(100),
  priority INTEGER DEFAULT 1,
  status VARCHAR(20) DEFAULT 'queued',
  queue_order INTEGER DEFAULT 0,
  download_options JSONB DEFAULT '{}',
  expected_file_size INTEGER,
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  error_message TEXT,
  started_at TIMESTAMP,
  scheduled_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create document_processing_history table - Processing audit trail
CREATE TABLE IF NOT EXISTS document_processing_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tender_id UUID NOT NULL,
  document_id UUID,
  document_url TEXT NOT NULL,
  operation_type VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL,
  error_message TEXT,
  processing_time_ms INTEGER,
  file_size_processed INTEGER,
  metadata_collected JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create document_categories table - Category definitions
CREATE TABLE IF NOT EXISTS document_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_code VARCHAR(50) NOT NULL,
  category_name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create document_access_logs table - Access tracking
CREATE TABLE IF NOT EXISTS document_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL,
  user_id TEXT,
  tender_id UUID NOT NULL,
  access_type VARCHAR(20) NOT NULL,
  accessed_at TIMESTAMP DEFAULT NOW()
);

-- Add basic indexes for performance
CREATE INDEX IF NOT EXISTS idx_tender_documents_tender_id ON tender_documents(tender_id);
CREATE INDEX IF NOT EXISTS idx_tender_documents_status ON tender_documents(download_status);
CREATE INDEX IF NOT EXISTS idx_document_download_queue_status ON document_download_queue(status);
CREATE INDEX IF NOT EXISTS idx_document_download_queue_priority ON document_download_queue(priority, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_document_download_queue_tender_id ON document_download_queue(tender_id);
CREATE INDEX IF NOT EXISTS idx_document_processing_history_tender_id ON document_processing_history(tender_id);
CREATE INDEX IF NOT EXISTS idx_document_categories_code ON document_categories(category_code);

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Tender Document Management System created successfully!';
  RAISE NOTICE '📊 Core tables: tender_documents, document_download_queue, document_processing_history, document_categories, document_access_logs';
  RAISE NOTICE '⚙️ Features: Document downloads, queue management, processing history, categorization, access logging';
END $$;
