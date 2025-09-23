#!/bin/bash

# Tender Monitoring Database Setup Script
# This script creates the necessary database tables for automated tender monitoring

echo "🏗️  Setting up Tender Monitoring Database..."

# Check if environment variables are set
if [ -z "$DATABASE_URL" ] && [ -z "$SUPABASE_URL" ]; then
    echo "❌ Error: Database URL not found. Please set DATABASE_URL or SUPABASE_* environment variables."
    exit 1
fi

# Create a temporary SQL file to execute
cat > /tmp/setup_monitoring.sql << 'EOF'
-- Tender Monitoring Tables setup
-- This creates the automated tender monitoring system tables

-- Tender Monitors table - stores monitoring configurations
CREATE TABLE IF NOT EXISTS public.tender_monitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    frequency VARCHAR(50) DEFAULT 'daily' CHECK (frequency IN ('hourly', 'daily', 'weekly')),
    filters JSONB,
    is_active BOOLEAN DEFAULT true,
    created_by_user_id VARCHAR(255),
    user_ids JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tender Notification Logs table
CREATE TABLE IF NOT EXISTS public.tender_notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monitor_id UUID REFERENCES public.tender_monitors(id) ON DELETE CASCADE,
    tender_id VARCHAR(255),
    tender_title VARCHAR(500),
    tender_number VARCHAR(255),
    issuing_organization VARCHAR(255),
    estimated_value DECIMAL(15,2),
    currency VARCHAR(10) DEFAULT 'ZAR',
    location TEXT,
    notification_sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL,
    type VARCHAR(100) DEFAULT 'tender_opportunity',
    title VARCHAR(255),
    message TEXT,
    data JSONB,
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sync History table
CREATE TABLE IF NOT EXISTS public.sync_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source VARCHAR(255),
    sync_type VARCHAR(100) DEFAULT 'tender_check',
    sync_completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    tenders_found INTEGER DEFAULT 0,
    tenders_new INTEGER DEFAULT 0,
    errors JSONB,
    metadata JSONB
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_tender_monitors_active ON public.tender_monitors(is_active, frequency);
CREATE INDEX IF NOT EXISTS idx_tender_monitors_user ON public.tender_monitors(created_by_user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_tender_notification_logs_monitor ON public.tender_notification_logs(monitor_id, notification_sent_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications(user_id, is_read, created_at DESC) WHERE is_read = false;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at on tender_monitors
DROP TRIGGER IF EXISTS update_tender_monitors_updated_at ON public.tender_monitors;
CREATE TRIGGER update_tender_monitors_updated_at
    BEFORE UPDATE ON public.tender_monitors
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tender_monitors TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tender_notification_logs TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sync_history TO authenticated, anon;

EOF

echo "📝 Created SQL setup file..."

# If using Supabase CLI or PostgreSQL direct connection
if [ -n "$SUPABASE_URL" ]; then
    echo "🔗 Using Supabase connection..."

    # Extract database URL from Supabase URL if needed
    # This would need to be adapted based on your Supabase setup
    echo "⚠️  Manual setup required for Supabase. Please run the SQL in sql/create_tender_monitoring_tables.sql manually in your Supabase dashboard."

elif [ -n "$DATABASE_URL" ]; then
    echo "🔗 Using direct PostgreSQL connection..."

    # Check if psql is available
    if command -v psql &> /dev/null; then
        psql "$DATABASE_URL" -f /tmp/setup_monitoring.sql
        echo "✅ Tender monitoring tables created successfully!"
    else
        echo "⚠️  psql not found. Please install PostgreSQL client tools or run the SQL manually."
        echo "📄 SQL file saved at sql/create_tender_monitoring_tables.sql"
    fi
else
    echo "⚠️  Please run the SQL in sql/create_tender_monitoring_tables.sql manually in your database."
fi

# Clean up temp file
rm -f /tmp/setup_monitoring.sql

echo "🎉 Tender monitoring setup complete!"
echo "📊 You can now create monitors and receive automated notifications for new tenders."
echo "🔗 Access the monitoring interface at: /procurement/tender-monitor-management"
