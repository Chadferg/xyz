-- Sage & SharePoint Quick Setup Script
-- Run this after legacy_system_extensions.sql

-- =====================================================
-- SAGE & SHAREPOINT QUICK CONFIGURATION
-- =====================================================

-- Update the existing sample configurations for actual Sage & SharePoint systems
UPDATE legacy_system_config SET
    system_name = 'SAGE_FINANCIAL_PROD',
    system_type = 'financial',
    api_endpoint = 'https://api.sageintacct.com/ia/xml/xmlgw.phtml', -- Update for your Sage version
    authentication_type = 'api_key',
    authentication_config = '{
        "company_id": "REPLACE_WITH_YOUR_COMPANY_ID",
        "user_id": "REPLACE_WITH_YOUR_USER_ID",
        "user_password": "REPLACE_WITH_YOUR_PASSWORD",
        "sender_id": "REPLACE_WITH_YOUR_SENDER_ID",
        "sender_password": "REPLACE_WITH_YOUR_SENDER_PASSWORD"
    }'::jsonb,
    field_mappings = '{
        "petty_cash": {
            "id": "RECORDNO",
            "amount": "TOTALAMOUNT",
            "purpose": "MEMO",
            "requested_by": "EMPLOYEEID",
            "status": "STATUS",
            "request_date": "WHENCREATED",
            "category": "ACCOUNTLABEL"
        },
        "approval": {
            "workflow_id": "RECORDNO",
            "document_ref": "DOCNUMBER",
            "status": "STATUS"
        }
    }'::jsonb,
    status_mappings = '{
        "petty_cash": {
            "Approved": "approved",
            "Pending": "pending",
            "Rejected": "rejected",
            "Paid": "paid"
        },
        "approval": {
            "Approved": "approved",
            "Pending Approval": "pending",
            "Rejected": "rejected"
        }
    }'::jsonb,
    sync_enabled = true,
    sync_frequency_minutes = 30,
    rollback_enabled = true
WHERE system_name = 'SAP_ERP_PROD';

-- Configure SharePoint system
UPDATE legacy_system_config SET
    system_name = 'SHAREPOINT_WORKFLOWS',
    system_type = 'approval',
    api_endpoint = 'https://REPLACE_WITH_YOUR_TENANT.sharepoint.com/_api/web',
    authentication_type = 'oauth',
    authentication_config = '{
        "client_id": "REPLACE_WITH_YOUR_AZURE_APP_ID",
        "client_secret": "REPLACE_WITH_YOUR_AZURE_APP_SECRET",
        "tenant_id": "REPLACE_WITH_YOUR_TENANT_ID",
        "resource": "https://REPLACE_WITH_YOUR_TENANT.sharepoint.com",
        "scope": "https://graph.microsoft.com/.default"
    }'::jsonb,
    field_mappings = '{
        "approval": {
            "workflow_id": "Id",
            "status": "Status",
            "document_title": "Title",
            "initiated_by": "Author/Title",
            "document_reference": "DocumentReference",
            "priority": "Priority"
        }
    }'::jsonb,
    status_mappings = '{
        "approval": {
            "Approved": "approved",
            "Rejected": "rejected",
            "In Progress": "in_progress",
            "Completed": "approved",
            "Cancelled": "rejected",
            "Not Started": "pending"
        }
    }'::jsonb,
    sync_enabled = true,
    sync_frequency_minutes = 60,
    rollback_enabled = true
WHERE system_name = 'SHAREPOINT_WORKFLOWS';

-- Add real user mappings (replace with actual user IDs)
INSERT INTO legacy_user_mapping (
    new_user_id,
    legacy_user_id,
    legacy_system_name,
    legacy_username,
    legacy_email,
    legacy_full_name,
    legacy_roles,
    role_mapping,
    sync_status
) VALUES
-- Sage user mapping examples (replace with real data)
(
    '11111111-1111-1111-1111-111111111111', -- Replace with actual user UUID
    'SAGE_USER_FINANCE_MGR',
    'SAGE_FINANCIAL_PROD',
    'finance.manager',
    'finance.manager@yourclient.com',
    'Finance Manager',
    '["FINANCE_MGR", "APPROVER"]'::jsonb,
    '{"FINANCE_MGR": "finance_director", "APPROVER": "finance_approver"}'::jsonb,
    'active'
),
-- SharePoint user mapping examples
(
    '22222222-2222-2222-2222-222222222222', -- Replace with actual user UUID
    'SHAREPOINT_USER_PROC_MGR',
    'SHAREPOINT_WORKFLOWS',
    'procurement.manager',
    'procurement.manager@yourclient.com',
    'Procurement Manager',
    '["PROC_MGR", "WORKFLOW_ADMIN"]'::jsonb,
    '{"PROC_MGR": "procurement_manager", "WORKFLOW_ADMIN": "workflow_admin"}'::jsonb,
    'active'
);

-- Create initial sync log entry
INSERT INTO legacy_sync_log (
    system_name,
    sync_type,
    sync_direction,
    table_name,
    operation,
    record_count,
    success_count,
    error_count,
    sync_status,
    sync_metadata
) VALUES 
(
    'SAGE_FINANCIAL_PROD',
    'initial',
    'bidirectional',
    'configuration',
    'setup',
    1,
    1,
    0,
    'completed',
    '{"setup_date": "' || NOW()::text || '", "configured_by": "system_admin"}'::jsonb
),
(
    'SHAREPOINT_WORKFLOWS',
    'initial',
    'bidirectional', 
    'configuration',
    'setup',
    1,
    1,
    0,
    'completed',
    '{"setup_date": "' || NOW()::text || '", "configured_by": "system_admin"}'::jsonb
);

-- =====================================================
-- VERIFICATION AND NEXT STEPS
-- =====================================================

-- Display current configuration
SELECT 
    system_name,
    system_type,
    sync_enabled,
    sync_frequency_minutes,
    migration_status,
    rollback_enabled
FROM legacy_system_config
WHERE system_name IN ('SAGE_FINANCIAL_PROD', 'SHAREPOINT_WORKFLOWS');

-- Display user mappings
SELECT 
    legacy_system_name,
    legacy_username,
    legacy_email,
    legacy_roles,
    sync_status
FROM legacy_user_mapping
WHERE legacy_system_name IN ('SAGE_FINANCIAL_PROD', 'SHAREPOINT_WORKFLOWS');

-- Show what needs to be configured
SELECT 
    '=== CONFIGURATION CHECKLIST ===' as checklist_item
UNION ALL
SELECT '1. Update Sage credentials in SAGE_FINANCIAL_PROD config'
UNION ALL  
SELECT '2. Update SharePoint tenant details in SHAREPOINT_WORKFLOWS config'
UNION ALL
SELECT '3. Replace user UUID mappings with real user IDs'
UNION ALL
SELECT '4. Test Sage API connection with provided credentials'  
UNION ALL
SELECT '5. Test SharePoint API connection with Azure app'
UNION ALL
SELECT '6. Configure environment variables in application'
UNION ALL
SELECT '7. Deploy integration services and sync jobs'
UNION ALL
SELECT '8. Run initial test sync'
UNION ALL
SELECT '=== END CHECKLIST ===';

-- Success message
SELECT 'Sage & SharePoint integration setup completed!' as status,
       'Update the configuration placeholders with real credentials' as next_step;
