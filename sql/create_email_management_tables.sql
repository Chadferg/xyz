-- Email Management System Database Schema
-- This script creates all necessary tables for the email management system

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =====================================================
-- 1. EMAIL PROVIDERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS email_providers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) NOT NULL UNIQUE, -- gmail, outlook, imap, etc.
    display_name VARCHAR(100) NOT NULL,
    provider_type VARCHAR(20) NOT NULL CHECK (provider_type IN ('oauth2', 'imap_smtp', 'exchange')),
    is_active BOOLEAN DEFAULT true,
    configuration JSONB DEFAULT '{}', -- Provider-specific config
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. USER EMAIL ACCOUNTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS user_email_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    provider_id UUID NOT NULL REFERENCES email_providers(id),
    email_address VARCHAR(255) NOT NULL,
    display_name VARCHAR(255),
    is_primary BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    
    -- OAuth2 credentials (encrypted)
    access_token TEXT,
    refresh_token TEXT,
    token_expires_at TIMESTAMP WITH TIME ZONE,
    
    -- IMAP/SMTP credentials (encrypted)
    imap_host VARCHAR(255),
    imap_port INTEGER,
    imap_username VARCHAR(255),
    imap_password_encrypted TEXT,
    smtp_host VARCHAR(255),
    smtp_port INTEGER,
    smtp_username VARCHAR(255),
    smtp_password_encrypted TEXT,
    
    -- Sync settings
    last_sync_at TIMESTAMP WITH TIME ZONE,
    sync_enabled BOOLEAN DEFAULT true,
    sync_frequency_minutes INTEGER DEFAULT 5,
    
    -- Additional settings
    settings JSONB DEFAULT '{}',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, email_address)
);

-- =====================================================
-- 3. EMAIL THREADS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS email_threads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    thread_id VARCHAR(255) NOT NULL, -- Provider's thread ID
    subject TEXT NOT NULL,
    participants TEXT[] DEFAULT '{}', -- Array of email addresses
    message_count INTEGER DEFAULT 0,
    unread_count INTEGER DEFAULT 0,
    has_attachments BOOLEAN DEFAULT false,
    priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
    labels TEXT[] DEFAULT '{}', -- Array of labels/tags
    last_activity_at TIMESTAMP WITH TIME ZONE,
    is_archived BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,
    
    -- AI-generated metadata
    ai_summary TEXT,
    ai_sentiment VARCHAR(20), -- positive, negative, neutral
    ai_priority_score DECIMAL(3,2), -- 0.00 to 1.00
    ai_action_items TEXT[],
    ai_processed_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, thread_id)
);

-- =====================================================
-- 4. EMAILS TABLE (Main email storage)
-- =====================================================
CREATE TABLE IF NOT EXISTS emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES user_email_accounts(id) ON DELETE CASCADE,
    thread_id UUID REFERENCES email_threads(id) ON DELETE SET NULL,
    
    -- Email identifiers
    message_id VARCHAR(255) NOT NULL, -- Provider's message ID
    provider_thread_id VARCHAR(255), -- Provider's thread ID
    
    -- Email headers
    subject TEXT NOT NULL,
    sender_email VARCHAR(255) NOT NULL,
    sender_name VARCHAR(255),
    recipient_email VARCHAR(255) NOT NULL,
    recipient_name VARCHAR(255),
    cc_emails TEXT[] DEFAULT '{}',
    bcc_emails TEXT[] DEFAULT '{}',
    reply_to_email VARCHAR(255),
    
    -- Email content
    body_text TEXT, -- Plain text version
    body_html TEXT, -- HTML version
    snippet TEXT, -- Short preview (first 150 chars)
    
    -- Email metadata
    sent_date TIMESTAMP WITH TIME ZONE NOT NULL,
    received_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_read BOOLEAN DEFAULT false,
    is_flagged BOOLEAN DEFAULT false,
    is_important BOOLEAN DEFAULT false,
    is_draft BOOLEAN DEFAULT false,
    is_sent BOOLEAN DEFAULT false,
    is_archived BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false,
    is_spam BOOLEAN DEFAULT false,
    
    -- Email properties
    has_attachments BOOLEAN DEFAULT false,
    attachment_count INTEGER DEFAULT 0,
    priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
    labels TEXT[] DEFAULT '{}',
    
    -- AI-generated metadata
    ai_summary TEXT,
    ai_sentiment VARCHAR(20), -- positive, negative, neutral
    ai_priority_score DECIMAL(3,2), -- 0.00 to 1.00
    ai_action_items TEXT[],
    ai_entities JSONB DEFAULT '{}', -- Extracted entities (people, dates, etc.)
    ai_processed_at TIMESTAMP WITH TIME ZONE,
    
    -- Provider-specific data
    provider_data JSONB DEFAULT '{}', -- Raw provider response
    
    -- Search and indexing
    search_vector tsvector,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, message_id)
);

-- =====================================================
-- 5. EMAIL ATTACHMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS email_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email_id UUID NOT NULL REFERENCES emails(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    
    -- Attachment metadata
    filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(100),
    file_size BIGINT, -- Size in bytes
    attachment_id VARCHAR(255), -- Provider's attachment ID
    
    -- Storage information
    storage_path TEXT, -- Path in Supabase storage
    storage_bucket VARCHAR(100) DEFAULT 'email-attachments',
    is_inline BOOLEAN DEFAULT false,
    content_id VARCHAR(255), -- For inline attachments
    
    -- Security
    is_safe BOOLEAN DEFAULT true,
    virus_scan_result VARCHAR(50),
    virus_scan_at TIMESTAMP WITH TIME ZONE,
    
    -- Download tracking
    download_count INTEGER DEFAULT 0,
    last_downloaded_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 6. EMAIL DRAFTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS email_drafts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES user_email_accounts(id) ON DELETE CASCADE,
    
    -- Draft content
    to_emails TEXT[] NOT NULL,
    cc_emails TEXT[] DEFAULT '{}',
    bcc_emails TEXT[] DEFAULT '{}',
    subject TEXT NOT NULL,
    body_text TEXT,
    body_html TEXT,
    
    -- Draft metadata
    is_reply BOOLEAN DEFAULT false,
    is_forward BOOLEAN DEFAULT false,
    original_email_id UUID REFERENCES emails(id),
    priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
    
    -- Scheduling
    scheduled_send_at TIMESTAMP WITH TIME ZONE,
    is_scheduled BOOLEAN DEFAULT false,
    
    -- Auto-save
    auto_saved_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 7. EMAIL SYNC LOG TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS email_sync_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES user_email_accounts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    
    -- Sync details
    sync_type VARCHAR(20) NOT NULL CHECK (sync_type IN ('full', 'incremental', 'manual')),
    sync_status VARCHAR(20) NOT NULL CHECK (sync_status IN ('started', 'completed', 'failed', 'partial')),
    
    -- Sync results
    emails_fetched INTEGER DEFAULT 0,
    emails_processed INTEGER DEFAULT 0,
    emails_failed INTEGER DEFAULT 0,
    new_emails INTEGER DEFAULT 0,
    updated_emails INTEGER DEFAULT 0,
    
    -- Timing
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER,
    
    -- Error handling
    error_message TEXT,
    error_details JSONB,
    
    -- Provider response
    provider_response JSONB,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 8. EMAIL SEARCH HISTORY TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS email_search_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    
    -- Search details
    search_query TEXT NOT NULL,
    search_type VARCHAR(20) DEFAULT 'basic' CHECK (search_type IN ('basic', 'advanced', 'ai')),
    search_filters JSONB DEFAULT '{}',
    
    -- Results
    results_count INTEGER DEFAULT 0,
    execution_time_ms INTEGER,
    
    -- AI search specific
    ai_interpretation TEXT, -- How AI interpreted the query
    ai_confidence DECIMAL(3,2), -- 0.00 to 1.00
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 9. EMAIL AI PROCESSING QUEUE TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS email_ai_processing_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email_id UUID NOT NULL REFERENCES emails(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    
    -- Processing details
    processing_type VARCHAR(50) NOT NULL, -- sentiment, summary, action_items, etc.
    priority INTEGER DEFAULT 5, -- 1 (highest) to 10 (lowest)
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'retrying')),
    
    -- Processing results
    result JSONB,
    confidence_score DECIMAL(3,2),
    
    -- Timing and attempts
    attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 3,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    -- Error handling
    error_message TEXT,
    last_error_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 10. EMAIL TEMPLATES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS email_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    
    -- Template details
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100), -- greeting, meeting, followup, etc.
    
    -- Template content
    subject_template TEXT,
    body_template TEXT,
    variables JSONB DEFAULT '{}', -- Template variables and their descriptions
    
    -- Usage tracking
    usage_count INTEGER DEFAULT 0,
    last_used_at TIMESTAMP WITH TIME ZONE,
    
    -- Sharing
    is_public BOOLEAN DEFAULT false,
    is_system_template BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 11. EMAIL CONTENT STORAGE TABLE (for large content in buckets)
-- =====================================================
CREATE TABLE IF NOT EXISTS email_content_storage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email_id UUID NOT NULL REFERENCES emails(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES user_management(user_id) ON DELETE CASCADE,
    
    -- Content details
    content_type VARCHAR(20) NOT NULL CHECK (content_type IN ('html', 'text', 'raw')),
    original_size BIGINT NOT NULL, -- Size in bytes before storage
    compressed_size BIGINT, -- Size after compression (if applicable)
    compression_type VARCHAR(20), -- gzip, brotli, etc.
    
    -- Storage information
    storage_bucket VARCHAR(100) NOT NULL DEFAULT 'email-content',
    storage_path TEXT NOT NULL, -- Path in Supabase storage
    
    -- Content metadata
    encoding VARCHAR(20) DEFAULT 'utf-8',
    language VARCHAR(10), -- Detected language (en, fr, etc.)
    
    -- Access tracking
    access_count INTEGER DEFAULT 0,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(email_id, content_type)
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Email threads indexes
CREATE INDEX IF NOT EXISTS idx_email_threads_user_id ON email_threads(user_id);
CREATE INDEX IF NOT EXISTS idx_email_threads_last_activity ON email_threads(last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_threads_unread ON email_threads(user_id, unread_count) WHERE unread_count > 0;

-- Emails indexes
CREATE INDEX IF NOT EXISTS idx_emails_user_id ON emails(user_id);
CREATE INDEX IF NOT EXISTS idx_emails_thread_id ON emails(thread_id);
CREATE INDEX IF NOT EXISTS idx_emails_sent_date ON emails(sent_date DESC);
CREATE INDEX IF NOT EXISTS idx_emails_sender ON emails(sender_email);
CREATE INDEX IF NOT EXISTS idx_emails_recipient ON emails(recipient_email);
CREATE INDEX IF NOT EXISTS idx_emails_unread ON emails(user_id, is_read) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_emails_flagged ON emails(user_id, is_flagged) WHERE is_flagged = true;
CREATE INDEX IF NOT EXISTS idx_emails_attachments ON emails(user_id, has_attachments) WHERE has_attachments = true;
CREATE INDEX IF NOT EXISTS idx_emails_search_vector ON emails USING gin(search_vector);

-- Email attachments indexes
CREATE INDEX IF NOT EXISTS idx_email_attachments_email_id ON email_attachments(email_id);
CREATE INDEX IF NOT EXISTS idx_email_attachments_user_id ON email_attachments(user_id);

-- Email content storage indexes
CREATE INDEX IF NOT EXISTS idx_email_content_storage_email_id ON email_content_storage(email_id);
CREATE INDEX IF NOT EXISTS idx_email_content_storage_user_id ON email_content_storage(user_id);
CREATE INDEX IF NOT EXISTS idx_email_content_storage_type ON email_content_storage(user_id, content_type);

-- User email accounts indexes
CREATE INDEX IF NOT EXISTS idx_user_email_accounts_user_id ON user_email_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_user_email_accounts_active ON user_email_accounts(user_id, is_active) WHERE is_active = true;

-- Sync log indexes
CREATE INDEX IF NOT EXISTS idx_email_sync_log_account_id ON email_sync_log(account_id);
CREATE INDEX IF NOT EXISTS idx_email_sync_log_started_at ON email_sync_log(started_at DESC);

-- AI processing queue indexes
CREATE INDEX IF NOT EXISTS idx_ai_queue_status ON email_ai_processing_queue(status, priority);
CREATE INDEX IF NOT EXISTS idx_ai_queue_user_id ON email_ai_processing_queue(user_id);

-- =====================================================
-- FULL-TEXT SEARCH SETUP
-- =====================================================

-- Function to update search vector
CREATE OR REPLACE FUNCTION update_email_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', COALESCE(NEW.subject, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.sender_name, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.sender_email, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.body_text, '')), 'C') ||
        setweight(to_tsvector('english', COALESCE(NEW.snippet, '')), 'D');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for search vector updates
DROP TRIGGER IF EXISTS trigger_update_email_search_vector ON emails;
CREATE TRIGGER trigger_update_email_search_vector
    BEFORE INSERT OR UPDATE ON emails
    FOR EACH ROW
    EXECUTE FUNCTION update_email_search_vector();

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE email_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_email_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_sync_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_ai_processing_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_content_storage ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user data access (drop existing policies first)
DROP POLICY IF EXISTS "Users can view their own email accounts" ON user_email_accounts;
CREATE POLICY "Users can view their own email accounts" ON user_email_accounts
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own email threads" ON email_threads;
CREATE POLICY "Users can view their own email threads" ON email_threads
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own emails" ON emails;
CREATE POLICY "Users can view their own emails" ON emails
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own email attachments" ON email_attachments;
CREATE POLICY "Users can view their own email attachments" ON email_attachments
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own email drafts" ON email_drafts;
CREATE POLICY "Users can view their own email drafts" ON email_drafts
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own sync logs" ON email_sync_log;
CREATE POLICY "Users can view their own sync logs" ON email_sync_log
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own search history" ON email_search_history;
CREATE POLICY "Users can view their own search history" ON email_search_history
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own AI processing queue" ON email_ai_processing_queue;
CREATE POLICY "Users can view their own AI processing queue" ON email_ai_processing_queue
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view their own templates and public templates" ON email_templates;
CREATE POLICY "Users can view their own templates and public templates" ON email_templates
    FOR SELECT USING (auth.uid() = user_id OR is_public = true OR is_system_template = true);

DROP POLICY IF EXISTS "Users can insert their own templates" ON email_templates;
CREATE POLICY "Users can insert their own templates" ON email_templates
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own templates" ON email_templates;
CREATE POLICY "Users can update their own templates" ON email_templates
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own templates" ON email_templates;
CREATE POLICY "Users can delete their own templates" ON email_templates
    FOR DELETE USING (auth.uid() = user_id);

-- Email providers are public (read-only for users)
DROP POLICY IF EXISTS "Email providers are publicly readable" ON email_providers;
CREATE POLICY "Email providers are publicly readable" ON email_providers
    FOR SELECT USING (true);

-- Email content storage policies
DROP POLICY IF EXISTS "Users can view their own email content storage" ON email_content_storage;
CREATE POLICY "Users can view their own email content storage" ON email_content_storage
    FOR ALL USING (auth.uid() = user_id);

-- =====================================================
-- FUNCTIONS FOR EMAIL OPERATIONS
-- =====================================================

-- Function to mark emails as read
CREATE OR REPLACE FUNCTION mark_emails_as_read(email_ids UUID[], user_id_param UUID)
RETURNS INTEGER AS $$
DECLARE
    updated_count INTEGER;
BEGIN
    UPDATE emails 
    SET is_read = true, updated_at = NOW()
    WHERE id = ANY(email_ids) 
    AND user_id = user_id_param 
    AND is_read = false;
    
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    
    -- Update thread unread counts
    UPDATE email_threads 
    SET unread_count = (
        SELECT COUNT(*) 
        FROM emails e 
        WHERE e.thread_id = email_threads.id 
        AND e.is_read = false
    ),
    updated_at = NOW()
    WHERE id IN (
        SELECT DISTINCT thread_id 
        FROM emails 
        WHERE id = ANY(email_ids) 
        AND user_id = user_id_param
    );
    
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get email statistics
CREATE OR REPLACE FUNCTION get_email_stats(user_id_param UUID)
RETURNS JSON AS $$
DECLARE
    stats JSON;
BEGIN
    SELECT json_build_object(
        'total_emails', COUNT(*),
        'unread_emails', COUNT(*) FILTER (WHERE is_read = false),
        'flagged_emails', COUNT(*) FILTER (WHERE is_flagged = true),
        'draft_emails', COUNT(*) FILTER (WHERE is_draft = true),
        'emails_with_attachments', COUNT(*) FILTER (WHERE has_attachments = true),
        'emails_this_week', COUNT(*) FILTER (WHERE sent_date >= NOW() - INTERVAL '7 days'),
        'emails_this_month', COUNT(*) FILTER (WHERE sent_date >= NOW() - INTERVAL '30 days')
    ) INTO stats
    FROM emails
    WHERE user_id = user_id_param AND is_deleted = false;
    
    RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- INSERT DEFAULT EMAIL PROVIDERS
-- =====================================================

INSERT INTO email_providers (name, display_name, provider_type, configuration) VALUES
('gmail', 'Gmail', 'oauth2', '{"scopes": ["https://www.googleapis.com/auth/gmail.readonly", "https://www.googleapis.com/auth/gmail.send"], "auth_url": "https://accounts.google.com/o/oauth2/auth", "token_url": "https://oauth2.googleapis.com/token"}'),
('outlook', 'Microsoft Outlook', 'oauth2', '{"scopes": ["https://graph.microsoft.com/mail.read", "https://graph.microsoft.com/mail.send"], "auth_url": "https://login.microsoftonline.com/common/oauth2/v2.0/authorize", "token_url": "https://login.microsoftonline.com/common/oauth2/v2.0/token"}'),
('imap', 'IMAP/SMTP', 'imap_smtp', '{"default_imap_port": 993, "default_smtp_port": 587, "default_security": "tls"}'),
('exchange', 'Microsoft Exchange', 'exchange', '{"default_port": 443, "autodiscover": true}')
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- NOTE: System email templates will be created by users as needed
-- No default templates inserted to avoid foreign key constraint issues
-- =====================================================

-- =====================================================
-- GRANT PERMISSIONS
-- =====================================================

-- Grant usage on sequences
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Grant permissions on tables
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;

-- Grant execute on functions
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

COMMENT ON TABLE emails IS 'Main table storing all email messages with full content and metadata';
COMMENT ON TABLE email_threads IS 'Groups related emails into conversation threads';
COMMENT ON TABLE email_attachments IS 'Stores email attachment metadata and references to Supabase storage';
COMMENT ON TABLE user_email_accounts IS 'User email account configurations and credentials';
COMMENT ON TABLE email_providers IS 'Supported email providers (Gmail, Outlook, IMAP, etc.)';
COMMENT ON TABLE email_drafts IS 'Draft emails that haven''t been sent yet';
COMMENT ON TABLE email_sync_log IS 'Logs of email synchronization operations';
COMMENT ON TABLE email_search_history IS 'User search history for analytics and quick access';
COMMENT ON TABLE email_ai_processing_queue IS 'Queue for AI processing tasks on emails';
COMMENT ON TABLE email_templates IS 'Email templates for quick composition';
