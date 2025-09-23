-- Tender Monitoring Tables
-- This file creates the tables needed for automated tender monitoring and notifications

-- Tender Monitors table - stores monitoring configurations
CREATE TABLE IF NOT EXISTS public.tender_monitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    frequency VARCHAR(50) DEFAULT 'daily' CHECK (frequency IN ('hourly', 'daily', 'weekly')),
    filters JSONB, -- Stores filter criteria (productCategories, issuingOrganizations, provinces, etc.)
    is_active BOOLEAN DEFAULT true,
    created_by_user_id VARCHAR(255), -- Will use user ID or anonymous for now
    user_ids JSONB DEFAULT '[]'::jsonb, -- Array of user IDs to receive notifications
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tender Notification Logs table - logs all notifications sent
CREATE TABLE IF NOT EXISTS public.tender_notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    monitor_id UUID REFERENCES public.tender_monitors(id) ON DELETE CASCADE,
    tender_id VARCHAR(255), -- External tender ID from API
    tender_title VARCHAR(500),
    tender_number VARCHAR(255),
    issuing_organization VARCHAR(255),
    estimated_value DECIMAL(15,2),
    currency VARCHAR(10) DEFAULT 'ZAR',
    location TEXT,
    notification_sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sync History table - logs tender source synchronizations
CREATE TABLE IF NOT EXISTS public.sync_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source VARCHAR(255), -- e.g., 'etenders.gov.za', 'cidb.org.za'
    sync_type VARCHAR(100) DEFAULT 'tender_check',
    sync_completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    tenders_found INTEGER DEFAULT 0,
    tenders_new INTEGER DEFAULT 0,
    errors JSONB,
    metadata JSONB
);

-- Notifications table - user notifications for new tenders
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL, -- Will use user ID or anonymous
    type VARCHAR(100) DEFAULT 'tender_opportunity',
    title VARCHAR(255),
    message TEXT,
    data JSONB, -- Additional data like tender details
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tender_monitors_active ON public.tender_monitors(is_active, frequency);
CREATE INDEX IF NOT EXISTS idx_tender_monitors_user ON public.tender_monitors(created_by_user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_tender_notification_logs_monitor ON public.tender_notification_logs(monitor_id, notification_sent_at);
CREATE INDEX IF NOT EXISTS idx_tender_notification_logs_tender ON public.tender_notification_logs(tender_number);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications(user_id, is_read, created_at DESC) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_sync_history_date ON public.sync_history(sync_completed_at);

-- Create functions for monitoring and notifications

-- Function to clean old notifications (keep last 100 per user)
CREATE OR REPLACE FUNCTION clean_old_notifications()
RETURNS void AS $$
BEGIN
    DELETE FROM public.notifications n1
    WHERE id IN (
        SELECT n2.id FROM public.notifications n2
        WHERE n2.user_id = n1.user_id
        AND n2.created_at < (
            SELECT n3.created_at
            FROM public.notifications n3
            WHERE n3.user_id = n2.user_id
            ORDER BY n3.created_at DESC
            OFFSET 100 ROWS FETCH NEXT 1 ROWS ONLY
        )
    );
END;
$$ LANGUAGE plpgsql;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at on tender_monitors
CREATE OR REPLACE TRIGGER update_tender_monitors_updated_at
    BEFORE UPDATE ON public.tender_monitors
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Sample data for testing (optional)
-- INSERT INTO public.tender_monitors (name, description, frequency, filters, created_by_user_id, is_active)
-- VALUES (
--     'Daily Sanitary Products Monitor',
--     'Monitor for new sanitary pad and hygiene product tenders',
--     'daily',
--     '{
--         "productCategories": ["53131601", "53131603", "93141501"],
--         "issuingOrganizations": ["hospitals", "schools"],
--         "provinces": ["all"],
--         "valueRange": "",
--         "procurementMethods": []
--     }'::jsonb,
--     'test-user',
--     true
-- );

-- Comments
COMMENT ON TABLE public.tender_monitors IS 'Stores automated tender monitoring configurations with filter criteria';
COMMENT ON TABLE public.tender_notification_logs IS 'Logs all notifications sent to users about new tenders';
COMMENT ON TABLE public.notifications IS 'User notifications for tender opportunities and system alerts';
COMMENT ON TABLE public.sync_history IS 'History of synchronization activities with external tender sources';

COMMENT ON COLUMN public.tender_monitors.frequency IS 'Check frequency: hourly, daily, or weekly';
COMMENT ON COLUMN public.tender_monitors.filters IS 'JSON object containing filter criteria for matched tenders';
COMMENT ON COLUMN public.tender_monitors.user_ids IS 'JSON array of user IDs to notify (in addition to created_by_user_id)';
COMMENT ON COLUMN public.notifications.data IS 'Additional structured data for notifications (e.g., tender details, monitor info)';

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tender_monitors TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tender_notification_logs TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sync_history TO authenticated, anon;
