-- Comprehensive Email Test Data - Schema Corrected Version
-- 17 total emails: 5 inbox, 3 sent, 2 drafts, 2 archived, 5 in threads (3+2)

DO $$
DECLARE
    target_user_id UUID;
    target_account_id UUID;
    thread_1_id UUID;
    thread_2_id UUID;
BEGIN
    -- Use the known current user from user_management table
    target_user_id := '22564dd8-9bcb-41c3-acc5-569e87551fd1';
    target_account_id := '3405f81f-21a3-44eb-9c25-6877959ea9f9';
    
    -- Generate thread IDs for the threaded conversations
    thread_1_id := uuid_generate_v4();
    thread_2_id := uuid_generate_v4();
    
    RAISE NOTICE '✅ Using User ID: %', target_user_id;
    RAISE NOTICE '✅ Using Account ID: %', target_account_id;
    RAISE NOTICE '✅ Thread 1 ID: %', thread_1_id;
    RAISE NOTICE '✅ Thread 2 ID: %', thread_2_id;
    
    -- Clean up any existing test data for this user
    DELETE FROM public.emails WHERE 
        user_id = target_user_id AND (
            sender_email LIKE '%@test.com' OR 
            recipient_email LIKE '%@test.com' OR 
            subject LIKE 'TEST:%' OR
            sender_email LIKE '%@simandou.com' OR
            recipient_email LIKE '%@constructai.biz' OR
            message_id LIKE 'email-test-%'
        );
    
    -- Clean up any existing test threads
    DELETE FROM public.email_threads WHERE 
        user_id = target_user_id AND (
            subject LIKE '%AI Integration%' OR
            subject LIKE '%Security Audit%'
        );
    
    -- Create email threads first
    INSERT INTO public.email_threads (
        id, user_id, thread_id, subject, participants, 
        message_count, unread_count, has_attachments, priority,
        labels, last_activity_at, is_archived, is_deleted,
        ai_summary, ai_sentiment, ai_priority_score, ai_action_items,
        ai_processed_at, created_at, updated_at
    ) VALUES
    (
        thread_1_id,
        target_user_id,
        'thread-ai-project-' || EXTRACT(EPOCH FROM NOW())::text,
        'New AI Integration Project Proposal',
        ARRAY['product@simandou.com', 'alistair.tennant@constructai.biz'],
        3,
        1,
        true,
        'high',
        ARRAY['project', 'ai', 'integration'],
        '2025-07-14T09:00:00Z',
        false,
        false,
        'AI integration project discussion thread',
        'positive',
        8.5,
        ARRAY['Schedule kickoff meeting', 'Review technical requirements'],
        NOW(),
        NOW(),
        NOW()
    ),
    (
        thread_2_id,
        target_user_id,
        'thread-security-audit-' || EXTRACT(EPOCH FROM NOW())::text,
        'Security Audit Required - Email System',
        ARRAY['security@simandou.com', 'alistair.tennant@constructai.biz'],
        2,
        0,
        true,
        'high',
        ARRAY['security', 'audit', 'documentation'],
        '2025-07-13T14:30:00Z',
        false,
        false,
        'Security audit documentation exchange',
        'neutral',
        7.0,
        ARRAY['Provide technical documentation', 'Schedule audit meeting'],
        NOW(),
        NOW(),
        NOW()
    );
    
    -- Insert comprehensive test emails
    INSERT INTO public.emails (
        id, user_id, account_id, thread_id, message_id, provider_thread_id,
        subject, sender_email, sender_name, recipient_email, recipient_name,
        cc_emails, bcc_emails, reply_to_email, body_text, body_html, snippet,
        sent_date, received_date, is_read, is_flagged, is_important, 
        is_draft, is_sent, is_archived, is_deleted, is_spam, 
        has_attachments, attachment_count, priority, labels,
        ai_summary, ai_sentiment, ai_priority_score, ai_action_items, 
        ai_entities, ai_processed_at, provider_data, created_at, updated_at
    ) VALUES
    
    -- === INBOX EMAILS (5) ===
    
    -- 1. INBOX - HIGH PRIORITY - URGENT SYSTEM ALERT
    (
        'a1eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-001',
        NULL,
        'URGENT: Critical System Failure - Immediate Action Required',
        'alerts@simandou.com',
        'System Alerts',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Critical system failure detected in the main processing unit. Immediate technical intervention required.',
        '<p>Critical system failure detected in the main processing unit. Immediate technical intervention required.</p>',
        'Critical system failure requiring immediate attention',
        '2025-07-14T10:30:00Z',
        '2025-07-14T10:30:00Z',
        false, true, true, false, false, false, false, false,
        true, 1, 'high',
        ARRAY['urgent', 'system-failure', 'critical'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 2. INBOX - HIGH PRIORITY - CONTRACT DEADLINE
    (
        'c3eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-002',
        NULL,
        'URGENT: Contract Deadline Tomorrow - Review Required',
        'legal@simandou.com',
        'Legal Department',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'The construction contract requires your immediate review. Deadline is tomorrow at 5 PM.',
        '<p>The construction contract requires your immediate review. Deadline is tomorrow at 5 PM.</p>',
        'Contract review with urgent deadline',
        '2025-07-14T09:15:00Z',
        '2025-07-14T09:15:00Z',
        false, true, true, false, false, false, false, false,
        true, 1, 'high',
        ARRAY['urgent', 'contract', 'deadline'],
        NULL, NULL, NULL, NULL,
        '{"parsing": {"status": "in_progress", "progress": 35}}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 3. INBOX - HIGH PRIORITY - SAFETY INCIDENT
    (
        'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-003',
        NULL,
        'URGENT: Safety Incident Report - Action Required',
        'safety@simandou.com',
        'Safety Department',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Safety incident occurred at Site B. Immediate investigation and response required.',
        '<p>Safety incident occurred at Site B. Immediate investigation and response required.</p>',
        'Safety incident requiring immediate investigation',
        '2025-07-14T08:45:00Z',
        '2025-07-14T08:45:00Z',
        false, true, true, false, false, false, false, false,
        true, 1, 'high',
        ARRAY['urgent', 'safety', 'incident'],
        NULL, NULL, NULL, NULL,
        '{"ai_processing": {"status": "analyzing", "progress": 75, "tools": ["sentiment-analyzer", "action-extractor"]}}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 4. INBOX - HIGH PRIORITY - BUDGET APPROVAL
    (
        '48eebc99-9c0b-4ef8-bb6d-6bb9bd380a29',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-004',
        NULL,
        'URGENT: Budget Approval Needed - Board Meeting Tomorrow',
        'finance@simandou.com',
        'Finance Department',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Budget proposal needs your approval before tomorrow''s board meeting. Please review attached documents.',
        '<p>Budget proposal needs your approval before tomorrow''s board meeting. Please review attached documents.</p>',
        'Budget approval needed for board meeting',
        '2025-07-14T07:30:00Z',
        '2025-07-14T07:30:00Z',
        false, false, true, false, false, false, false, false,
        true, 1, 'high',
        ARRAY['urgent', 'budget', 'approval', 'board-meeting'],
        NULL, NULL, NULL, NULL,
        '{"email-summarizer": {"type": "summary", "content": "Budget approval request for board meeting", "confidence": 0.95}}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 5. INBOX - NORMAL PRIORITY - TEAM MEETING
    (
        '4aeebc99-9c0b-4ef8-bb6d-6bb9bd380a31',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-005',
        NULL,
        'Monthly Team Meeting - December 15th',
        'manager@simandou.com',
        'Team Manager',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Please join us for the monthly team meeting on December 15th at 2 PM in Conference Room A.',
        '<p>Please join us for the monthly team meeting on December 15th at 2 PM in Conference Room A.</p>',
        'Monthly team meeting invitation',
        '2025-07-14T06:00:00Z',
        '2025-07-14T06:00:00Z',
        false, false, false, false, false, false, false, false,
        false, 0, 'normal',
        ARRAY['meeting', 'monthly', 'team'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- === SENT EMAILS (3) ===
    
    -- 6. SENT - Response to Budget Approval
    (
        '51eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-006',
        NULL,
        'Re: Budget Approval Needed - Approved',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        'finance@simandou.com',
        'Finance Department',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'I have reviewed and approved the budget proposal. Please proceed with the board presentation.',
        '<p>I have reviewed and approved the budget proposal. Please proceed with the board presentation.</p>',
        'Budget approval confirmation sent',
        '2025-07-14T11:00:00Z',
        '2025-07-14T11:00:00Z',
        true, false, false, false, true, false, false, false,
        false, 0, 'normal',
        ARRAY['approval', 'budget', 'sent'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 7. SENT - Project Status Update
    (
        '62eebc99-9c0b-4ef8-bb6d-6bb9bd380a35',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-007',
        NULL,
        'Project Status Update - Week 28',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        'team@simandou.com',
        'Project Team',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Weekly project update: Development is on track, testing phase completed successfully.',
        '<p>Weekly project update: Development is on track, testing phase completed successfully.</p>',
        'Weekly project status update sent to team',
        '2025-07-13T16:30:00Z',
        '2025-07-13T16:30:00Z',
        true, false, false, false, true, false, false, false,
        false, 0, 'normal',
        ARRAY['project', 'update', 'weekly', 'sent'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 8. SENT - Meeting Confirmation
    (
        '73eebc99-9c0b-4ef8-bb6d-6bb9bd380a37',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-008',
        NULL,
        'Meeting Confirmation - December 15th',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        'manager@simandou.com',
        'Team Manager',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Confirming my attendance at the monthly team meeting on December 15th at 2 PM.',
        '<p>Confirming my attendance at the monthly team meeting on December 15th at 2 PM.</p>',
        'Meeting attendance confirmation sent',
        '2025-07-14T06:15:00Z',
        '2025-07-14T06:15:00Z',
        true, false, false, false, true, false, false, false,
        false, 0, 'normal',
        ARRAY['meeting', 'confirmation', 'sent'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- === DRAFT EMAILS (2) ===
    
    -- 9. DRAFT - Safety Response Plan
    (
        '84eebc99-9c0b-4ef8-bb6d-6bb9bd380a39',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-009',
        NULL,
        'DRAFT: Safety Response Plan - Site B Incident',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        'safety@simandou.com',
        'Safety Department',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Draft response to the safety incident at Site B. Need to review procedures and add recommendations.',
        '<p>Draft response to the safety incident at Site B. Need to review procedures and add recommendations.</p>',
        'Draft safety response plan requiring completion',
        '2025-07-14T12:00:00Z',
        '2025-07-14T12:00:00Z',
        false, false, false, true, false, false, false, false,
        false, 0, 'high',
        ARRAY['draft', 'safety', 'response', 'incident'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 10. DRAFT - Quarterly Report
    (
        '95eebc99-9c0b-4ef8-bb6d-6bb9bd380a41',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-010',
        NULL,
        'DRAFT: Q4 Development Report',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        'executives@simandou.com',
        'Executive Team',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Draft quarterly report for Q4 development activities. Still working on performance metrics section.',
        '<p>Draft quarterly report for Q4 development activities. Still working on performance metrics section.</p>',
        'Draft quarterly report in progress',
        '2025-07-14T13:30:00Z',
        '2025-07-14T13:30:00Z',
        false, false, false, true, false, false, false, false,
        false, 0, 'normal',
        ARRAY['draft', 'quarterly', 'report', 'development'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- === ARCHIVED EMAILS (2) ===
    
    -- 11. ARCHIVED - Old Project Completion
    (
        'f1eebc99-9c0b-4ef8-bb6d-6bb9bd380a53',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-016',
        NULL,
        'Project Alpha Completion Report',
        'projects@simandou.com',
        'Project Office',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Project Alpha has been successfully completed. All deliverables have been submitted and approved.',
        '<p>Project Alpha has been successfully completed. All deliverables have been submitted and approved.</p>',
        'Project Alpha completion notification',
        '2025-07-10T14:00:00Z',
        '2025-07-10T14:00:00Z',
        true, false, false, false, false, true, false, false,
        false, 0, 'normal',
        ARRAY['project', 'completion', 'archived'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 12. ARCHIVED - Old Training Notification
    (
        'f2eebc99-9c0b-4ef8-bb6d-6bb9bd380a55',
        target_user_id,
        target_account_id,
        NULL,
        'email-test-017',
        NULL,
        'Mandatory Training Session Completed',
        'hr@simandou.com',
        'Human Resources',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Thank you for completing the mandatory safety training session. Your certificate has been updated.',
        '<p>Thank you for completing the mandatory safety training session. Your certificate has been updated.</p>',
        'Training completion confirmation',
        '2025-07-08T10:30:00Z',
        '2025-07-08T10:30:00Z',
        true, false, false, false, false, true, false, false,
        false, 0, 'normal',
        ARRAY['training', 'hr', 'archived'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- === THREAD 1: PROJECT DISCUSSION (3 emails) ===
    
    -- 11. THREAD 1 - Initial Project Proposal
    (
        'a6eebc99-9c0b-4ef8-bb6d-6bb9bd380a43',
        target_user_id,
        target_account_id,
        thread_1_id,
        'email-test-011',
        NULL,
        'New AI Integration Project Proposal',
        'product@simandou.com',
        'Product Manager',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'We have a new proposal for AI integration in our email management system. Would like your technical input.',
        '<p>We have a new proposal for AI integration in our email management system. Would like your technical input.</p>',
        'New AI integration project proposal for review',
        '2025-07-13T14:00:00Z',
        '2025-07-13T14:00:00Z',
        true, false, false, false, false, false, false, false,
        true, 1, 'normal',
        ARRAY['project', 'ai', 'integration', 'proposal'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 12. THREAD 1 - Technical Feedback
    (
        'b7eebc99-9c0b-4ef8-bb6d-6bb9bd380a45',
        target_user_id,
        target_account_id,
        thread_1_id,
        'email-test-012',
        NULL,
        'Re: New AI Integration Project Proposal',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        'product@simandou.com',
        'Product Manager',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'I''ve reviewed the proposal. The technical approach looks solid. I have some suggestions for the implementation timeline.',
        '<p>I''ve reviewed the proposal. The technical approach looks solid. I have some suggestions for the implementation timeline.</p>',
        'Technical feedback on AI integration proposal',
        '2025-07-13T15:30:00Z',
        '2025-07-13T15:30:00Z',
        false, false, false, false, true, false, false, false,
        false, 0, 'normal',
        ARRAY['project', 'ai', 'feedback', 'technical'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 13. THREAD 1 - Project Approval
    (
        'c8eebc99-9c0b-4ef8-bb6d-6bb9bd380a47',
        target_user_id,
        target_account_id,
        thread_1_id,
        'email-test-013',
        NULL,
        'Re: New AI Integration Project Proposal - APPROVED',
        'product@simandou.com',
        'Product Manager',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'Great feedback! The project has been approved. Let''s schedule a kickoff meeting for next week.',
        '<p>Great feedback! The project has been approved. Let''s schedule a kickoff meeting for next week.</p>',
        'AI integration project approved, kickoff meeting scheduled',
        '2025-07-14T09:00:00Z',
        '2025-07-14T09:00:00Z',
        false, true, true, false, false, false, false, false,
        false, 0, 'high',
        ARRAY['project', 'ai', 'approved', 'kickoff'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- === THREAD 2: SECURITY DISCUSSION (2 emails) ===
    
    -- 14. THREAD 2 - Security Audit Request
    (
        'd9eebc99-9c0b-4ef8-bb6d-6bb9bd380a49',
        target_user_id,
        target_account_id,
        thread_2_id,
        'email-test-014',
        NULL,
        'Security Audit Required - Email System',
        'security@simandou.com',
        'Security Team',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'We need to conduct a security audit of the email management system. Please provide technical documentation.',
        '<p>We need to conduct a security audit of the email management system. Please provide technical documentation.</p>',
        'Security audit request for email system',
        '2025-07-13T11:00:00Z',
        '2025-07-13T11:00:00Z',
        true, false, true, false, false, false, false, false,
        true, 1, 'high',
        ARRAY['security', 'audit', 'email', 'documentation'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    ),
    
    -- 15. THREAD 2 - Documentation Provided
    (
        'eaeebc99-9c0b-4ef8-bb6d-6bb9bd380a51',
        target_user_id,
        target_account_id,
        thread_2_id,
        'email-test-015',
        NULL,
        'Re: Security Audit Required - Documentation Attached',
        'alistair.tennant@constructai.biz',
        'Alistair Tennant',
        'security@simandou.com',
        'Security Team',
        ARRAY[]::text[],
        ARRAY[]::text[],
        NULL,
        'I''ve attached the technical documentation for the email system. Please let me know if you need additional information.',
        '<p>I''ve attached the technical documentation for the email system. Please let me know if you need additional information.</p>',
        'Security audit documentation provided',
        '2025-07-13T14:30:00Z',
        '2025-07-13T14:30:00Z',
        false, false, false, false, true, false, false, false,
        true, 1, 'high',
        ARRAY['security', 'audit', 'documentation', 'attached'],
        NULL, NULL, NULL, NULL,
        '{}',
        NULL, '{}', NOW(), NOW()
    );
    
    RAISE NOTICE '✅ Comprehensive test emails created successfully for user: %', target_user_id;
    RAISE NOTICE '📧 Total emails inserted: 17';
    RAISE NOTICE '📊 Email breakdown:';
    RAISE NOTICE '   - Inbox emails: 5 (unread, will appear in inbox)';
    RAISE NOTICE '   - Sent emails: 5 (is_sent=true, sender=alistair.tennant@constructai.biz)';
    RAISE NOTICE '   - Draft emails: 2 (is_draft=true, sender=alistair.tennant@constructai.biz)';
    RAISE NOTICE '   - Archived emails: 2 (is_archived=true, older emails)';
    RAISE NOTICE '   - Thread 1 emails: 3 (AI Integration Project)';
    RAISE NOTICE '   - Thread 2 emails: 2 (Security Audit)';
    RAISE NOTICE '🎯 Refresh your email page to see all test emails in their respective folders!';
    
END $$;
