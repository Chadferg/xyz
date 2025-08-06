-- Migration to add additional email fields to USER_EMAILS table
BEGIN;

ALTER TABLE user_emails
ADD COLUMN IF NOT EXISTS thread_id TEXT,
ADD COLUMN IF NOT EXISTS cc_recipients TEXT[],
ADD COLUMN IF NOT EXISTS bcc_recipients TEXT[],
ADD COLUMN IF NOT EXISTS body_html TEXT,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'unread' 
    CHECK (status IN ('unread', 'read', 'archived', 'deleted')),
ADD COLUMN IF NOT EXISTS is_starred BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS is_important BOOLEAN DEFAULT false,  
ADD COLUMN IF NOT EXISTS folder TEXT DEFAULT 'Inbox',
ADD COLUMN IF NOT EXISTS attachments JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS raw_headers TEXT,
ADD COLUMN IF NOT EXISTS in_reply_to TEXT,
ADD COLUMN IF NOT EXISTS message_references TEXT[];

-- Update documentation to reflect changes
COMMENT ON COLUMN user_emails.thread_id IS 'Unique identifier for email thread';
COMMENT ON COLUMN user_emails.cc_recipients IS 'Array of CC email addresses';
COMMENT ON COLUMN user_emails.bcc_recipients IS 'Array of BCC email addresses';
COMMENT ON COLUMN user_emails.body_html IS 'HTML formatted email body content';
COMMENT ON COLUMN user_emails.status IS 'Current status of the email';
COMMENT ON COLUMN user_emails.is_starred IS 'Flag for starred/important emails';
COMMENT ON COLUMN user_emails.is_important IS 'Flag for priority emails';
COMMENT ON COLUMN user_emails.folder IS 'Current folder location of email';
COMMENT ON COLUMN user_emails.attachments IS 'JSON array of attachment metadata';
COMMENT ON COLUMN user_emails.raw_headers IS 'Complete email headers in raw format';
COMMENT ON COLUMN user_emails.in_reply_to IS 'Message-ID this email is replying to';
COMMENT ON COLUMN user_emails.message_references IS 'Array of Message-IDs in thread';

COMMIT;
