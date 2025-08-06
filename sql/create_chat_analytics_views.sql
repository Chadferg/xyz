-- Chat Analytics Views for IT Dashboard
-- These views provide aggregated data for the IT management dashboard

-- 1. Chat Session Summary View
CREATE OR REPLACE VIEW public.v_chat_session_summary AS
SELECT 
    cs.id,
    cs.user_id,
    cs.discipline_code,
    cs.chatbot_type,
    cs.company_name,
    cs.organisation_name,
    cs.project_name,
    cs.project_phase_name,
    cs.session_title,
    cs.total_messages,
    cs.total_documents_referenced,
    cs.avg_response_time_ms,
    cs.created_at,
    cs.last_activity_at,
    cs.is_active,
    -- Calculate session duration
    EXTRACT(EPOCH FROM (cs.last_activity_at - cs.created_at))/60 as session_duration_minutes,
    -- Get latest message
    (SELECT content FROM public.chat_messages WHERE session_id = cs.id ORDER BY created_at DESC LIMIT 1) as latest_message,
    -- Get user satisfaction (average rating from messages)
    (SELECT AVG(user_rating) FROM public.chat_messages WHERE session_id = cs.id AND user_rating IS NOT NULL) as avg_user_rating
FROM public.chat_sessions cs
WHERE cs.is_active = true;

-- 2. Daily Chat Statistics View
CREATE OR REPLACE VIEW public.v_daily_chat_stats AS
SELECT 
    DATE(created_at) as date,
    discipline_code,
    chatbot_type,
    company_name,
    organisation_name,
    project_name,
    COUNT(*) as sessions_count,
    SUM(total_messages) as total_messages,
    SUM(total_documents_referenced) as total_documents_referenced,
    AVG(avg_response_time_ms) as avg_response_time_ms,
    COUNT(DISTINCT user_id) as unique_users
FROM public.chat_sessions
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(created_at), discipline_code, chatbot_type, company_name, organisation_name, project_name
ORDER BY date DESC;

-- 3. Company/Project Chat Usage View
CREATE OR REPLACE VIEW public.v_company_project_chat_usage AS
SELECT 
    company_name,
    organisation_name,
    project_name,
    project_phase_name,
    discipline_code,
    chatbot_type,
    COUNT(*) as total_sessions,
    SUM(total_messages) as total_messages,
    SUM(total_documents_referenced) as total_documents_referenced,
    AVG(avg_response_time_ms) as avg_response_time_ms,
    COUNT(DISTINCT user_id) as unique_users,
    MAX(last_activity_at) as last_activity,
    -- Calculate usage trend (sessions in last 7 days vs previous 7 days)
    (SELECT COUNT(*) FROM public.chat_sessions cs2 
     WHERE cs2.company_name = cs.company_name 
     AND cs2.project_name = cs.project_name 
     AND cs2.created_at >= CURRENT_DATE - INTERVAL '7 days') as sessions_last_7_days,
    (SELECT COUNT(*) FROM public.chat_sessions cs3 
     WHERE cs3.company_name = cs.company_name 
     AND cs3.project_name = cs.project_name 
     AND cs3.created_at >= CURRENT_DATE - INTERVAL '14 days'
     AND cs3.created_at < CURRENT_DATE - INTERVAL '7 days') as sessions_previous_7_days
FROM public.chat_sessions cs
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY company_name, organisation_name, project_name, project_phase_name, discipline_code, chatbot_type
ORDER BY total_sessions DESC;

-- 4. Discipline Performance View
CREATE OR REPLACE VIEW public.v_discipline_performance AS
SELECT 
    discipline_code,
    chatbot_type,
    COUNT(*) as total_sessions,
    SUM(total_messages) as total_messages,
    AVG(total_messages::DECIMAL) as avg_messages_per_session,
    SUM(total_documents_referenced) as total_documents_referenced,
    AVG(total_documents_referenced::DECIMAL) as avg_documents_per_session,
    AVG(avg_response_time_ms) as avg_response_time_ms,
    COUNT(DISTINCT user_id) as unique_users,
    COUNT(DISTINCT company_name) as unique_companies,
    COUNT(DISTINCT project_name) as unique_projects,
    -- User satisfaction metrics
    (SELECT AVG(user_rating) 
     FROM public.chat_messages cm 
     JOIN public.chat_sessions cs2 ON cm.session_id = cs2.id 
     WHERE cs2.discipline_code = cs.discipline_code 
     AND cs2.chatbot_type = cs.chatbot_type 
     AND cm.user_rating IS NOT NULL) as avg_user_satisfaction,
    -- Activity metrics
    MAX(last_activity_at) as last_activity,
    COUNT(CASE WHEN last_activity_at >= CURRENT_DATE - INTERVAL '1 day' THEN 1 END) as active_today,
    COUNT(CASE WHEN last_activity_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as active_this_week
FROM public.chat_sessions cs
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY discipline_code, chatbot_type
ORDER BY total_sessions DESC;

-- 5. Real-time Chat Activity View
CREATE OR REPLACE VIEW public.v_realtime_chat_activity AS
SELECT 
    cs.id as session_id,
    cs.user_id,
    cs.discipline_code,
    cs.chatbot_type,
    cs.company_name,
    cs.project_name,
    cs.session_title,
    cs.last_activity_at,
    -- Time since last activity
    EXTRACT(EPOCH FROM (NOW() - cs.last_activity_at))/60 as minutes_since_last_activity,
    -- Current session status
    CASE 
        WHEN cs.last_activity_at >= NOW() - INTERVAL '5 minutes' THEN 'active'
        WHEN cs.last_activity_at >= NOW() - INTERVAL '30 minutes' THEN 'recent'
        ELSE 'idle'
    END as activity_status,
    -- Latest message info
    (SELECT role FROM public.chat_messages WHERE session_id = cs.id ORDER BY created_at DESC LIMIT 1) as latest_message_role,
    (SELECT LEFT(content, 100) FROM public.chat_messages WHERE session_id = cs.id ORDER BY created_at DESC LIMIT 1) as latest_message_preview,
    cs.total_messages,
    cs.avg_response_time_ms
FROM public.chat_sessions cs
WHERE cs.is_active = true
AND cs.last_activity_at >= NOW() - INTERVAL '2 hours'
ORDER BY cs.last_activity_at DESC;

-- 6. Chat Error and Performance Issues View
CREATE OR REPLACE VIEW public.v_chat_issues AS
SELECT 
    cs.id as session_id,
    cs.discipline_code,
    cs.chatbot_type,
    cs.company_name,
    cs.project_name,
    cs.created_at,
    -- Performance issues
    CASE 
        WHEN cs.avg_response_time_ms > 10000 THEN 'slow_response'
        WHEN cs.total_messages = 0 THEN 'no_messages'
        ELSE 'normal'
    END as performance_issue,
    cs.avg_response_time_ms,
    cs.total_messages,
    -- User satisfaction issues
    (SELECT AVG(user_rating) 
     FROM public.chat_messages 
     WHERE session_id = cs.id AND user_rating IS NOT NULL) as avg_rating,
    -- Recent error messages
    (SELECT COUNT(*) 
     FROM public.chat_messages 
     WHERE session_id = cs.id 
     AND content ILIKE '%error%' OR content ILIKE '%sorry%') as error_message_count
FROM public.chat_sessions cs
WHERE cs.created_at >= CURRENT_DATE - INTERVAL '7 days'
AND (
    cs.avg_response_time_ms > 5000 OR  -- Slow responses
    cs.total_messages = 0 OR           -- Sessions with no messages
    (SELECT AVG(user_rating) FROM public.chat_messages WHERE session_id = cs.id AND user_rating IS NOT NULL) < 3 -- Low satisfaction
)
ORDER BY cs.created_at DESC;

-- 7. Document Usage Analytics View
CREATE OR REPLACE VIEW public.v_document_usage_analytics AS
SELECT 
    cs.discipline_code,
    cs.company_name,
    cs.project_name,
    -- Extract document IDs from citations
    jsonb_array_elements_text(cm.citations) as document_reference,
    COUNT(*) as reference_count,
    COUNT(DISTINCT cs.id) as sessions_referencing,
    COUNT(DISTINCT cs.user_id) as users_referencing,
    AVG(cm.user_rating) as avg_rating_when_referenced,
    MAX(cm.created_at) as last_referenced
FROM public.chat_sessions cs
JOIN public.chat_messages cm ON cs.id = cm.session_id
WHERE cm.citations != '[]'::jsonb
AND cm.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY cs.discipline_code, cs.company_name, cs.project_name, jsonb_array_elements_text(cm.citations)
ORDER BY reference_count DESC;

-- Grant permissions for IT staff to access these views
GRANT SELECT ON public.v_chat_session_summary TO authenticated;
GRANT SELECT ON public.v_daily_chat_stats TO authenticated;
GRANT SELECT ON public.v_company_project_chat_usage TO authenticated;
GRANT SELECT ON public.v_discipline_performance TO authenticated;
GRANT SELECT ON public.v_realtime_chat_activity TO authenticated;
GRANT SELECT ON public.v_chat_issues TO authenticated;
GRANT SELECT ON public.v_document_usage_analytics TO authenticated;

-- Comments for documentation
COMMENT ON VIEW public.v_chat_session_summary IS 'Summary of chat sessions with project context for IT dashboard';
COMMENT ON VIEW public.v_daily_chat_stats IS 'Daily aggregated chat statistics by discipline and project';
COMMENT ON VIEW public.v_company_project_chat_usage IS 'Chat usage analytics grouped by company and project';
COMMENT ON VIEW public.v_discipline_performance IS 'Performance metrics for each discipline chatbot type';
COMMENT ON VIEW public.v_realtime_chat_activity IS 'Real-time view of active chat sessions';
COMMENT ON VIEW public.v_chat_issues IS 'Identifies chat sessions with performance or satisfaction issues';
COMMENT ON VIEW public.v_document_usage_analytics IS 'Analytics on which documents are most referenced in chats';

-- Success message
SELECT 'Chat analytics views created successfully for IT dashboard integration!' as status;
