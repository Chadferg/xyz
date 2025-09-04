#!/usr/bin/env node

/**
 * Apply Document Approval Schema Script
 * This script applies the governance approval matrices schema to the database
 * It creates all necessary tables and sample data for the document approval workflow
 */

import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';

// Database connection
const connectionString = 'postgresql://postgres.mseizswoiwyewsidknta:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0@aws-0-eu-central-1.pooler.supabase.com:5432/postgres';

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

async function createSimplifiedTables() {
  console.log('🔄 Creating simplified supporting tables...');

  const tablesSQL = `
    -- Enable UUID extension if not already enabled
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

    -- ============================================================================
    -- MINIMAL SUPPORTING TABLES FOR DOCUMENT APPROVAL
    -- ============================================================================

    -- Basic documents table (minimal for testing)
    CREATE TABLE IF NOT EXISTS a_00900_doccontrol_documents (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title VARCHAR(255) NOT NULL,
        document_number VARCHAR(100),
        discipline VARCHAR(100),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        uploaded_by VARCHAR(100), -- Simplified for testing
        is_active BOOLEAN DEFAULT true
    );

    -- User organization access (minimal)
    CREATE TABLE IF NOT EXISTS user_organization_access (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL,
        organization_id VARCHAR(255) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- User department access (minimal)
    CREATE TABLE IF NOT EXISTS user_department_access (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL,
        department_code VARCHAR(10) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- User roles (minimal)
    CREATE TABLE IF NOT EXISTS user_roles (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL,
        role VARCHAR(100) NOT NULL,
        department_code VARCHAR(10),
        created_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Governance Approval Matrices table
    CREATE TABLE IF NOT EXISTS governance_approval_matrices (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        organization_id VARCHAR(255) NOT NULL,
        department_code VARCHAR(10) NOT NULL,
        document_type VARCHAR(100) NOT NULL,
        approval_levels JSONB NOT NULL,
        auto_approval_threshold DECIMAL(15,2) DEFAULT 0,
        deadline_days INTEGER DEFAULT 7,
        escalation_rules JSONB DEFAULT '{}',
        email_templates JSONB DEFAULT '{}',
        is_active BOOLEAN DEFAULT true,
        created_by UUID,
        updated_by UUID,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(organization_id, department_code, document_type)
    );

    -- Governance Approval Instances table
    CREATE TABLE IF NOT EXISTS governance_approval_instances (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        document_id UUID NOT NULL REFERENCES a_00900_doccontrol_documents(id) ON DELETE CASCADE,
        matrix_id UUID NOT NULL REFERENCES governance_approval_matrices(id),
        current_level INTEGER DEFAULT 1,
        status VARCHAR(50) DEFAULT 'pending',
        started_at TIMESTAMPTZ DEFAULT NOW(),
        deadline_at TIMESTAMPTZ,
        escalated_at TIMESTAMPTZ,
        approved_at TIMESTAMPTZ,
        approved_by TEXT,
        rejection_reason TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- Approval Steps table
    CREATE TABLE IF NOT EXISTS governance_approval_steps (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        approval_instance_id UUID NOT NULL REFERENCES governance_approval_instances(id) ON DELETE CASCADE,
        step_number INTEGER NOT NULL,
        approver_role VARCHAR(100) NOT NULL,
        approver_user_id TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        action_taken VARCHAR(50),
        action_timestamp TIMESTAMPTZ,
        notified_at TIMESTAMPTZ,
        reminder_sent_at TIMESTAMPTZ,
        comments TEXT,
        attachment_urls TEXT[],
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(approval_instance_id, step_number)
    );

    -- Performance indexes
    CREATE INDEX IF NOT EXISTS idx_governance_matrices_org_dept ON governance_approval_matrices(organization_id, department_code);
    CREATE INDEX IF NOT EXISTS idx_governance_matrices_active ON governance_approval_matrices(organization_id, department_code, document_type) WHERE is_active = true;
    CREATE INDEX IF NOT EXISTS idx_approval_instances_document ON governance_approval_instances(document_id);
    CREATE INDEX IF NOT EXISTS idx_approval_instances_matrix ON governance_approval_instances(matrix_id);
    CREATE INDEX IF NOT EXISTS idx_approval_instances_status ON governance_approval_instances(status, deadline_at);
  `;

  const client = await pool.connect();
  try {
    console.log('📋 Executing table creation...');
    await client.query(tablesSQL);
    console.log('✅ Supporting tables created successfully!');
  } catch (error) {
    console.error('❌ Error creating tables:', error.message);
    throw error;
  } finally {
    client.release();
  }
}

async function insertSampleData() {
  console.log('🔄 Inserting sample data for testing...');

  const sampleDataSQL = `
    -- ===============================================
    -- SAMPLE DATA INSERTION (for testing)
    -- ===============================================

    -- Insert sample users for testing
    INSERT INTO user_organization_access (user_id, organization_id) VALUES
    ('current-user-id', 'org-001'),
    ('550e8400-e29b-41d4-a716-446655440000', 'org-001')
    ON CONFLICT DO NOTHING;

    INSERT INTO user_department_access (user_id, department_code) VALUES
    ('current-user-id', '01300'),
    ('current-user-id', '00435'),
    ('550e8400-e29b-41d4-a716-446655440000', '00435')
    ON CONFLICT DO NOTHING;

    INSERT INTO user_roles (user_id, role, department_code) VALUES
    ('current-user-id', 'contract_specialist', '00435'),
    ('current-user-id', 'senior_manager', '00435'),
    ('current-user-id', 'director', '01300'),
    ('550e8400-e29b-41d4-a716-446655440000', 'contract_specialist', '00435')
    ON CONFLICT DO NOTHING;

    -- Insert sample documents for testing approval workflow
    INSERT INTO a_00900_doccontrol_documents (title, document_number, discipline, uploaded_by) VALUES
    ('Test Contract Document', 'CON-2025-001', '00435', 'current-user-id'),
    ('Construction Specification', 'SPEC-2025-002', '00300', 'current-user-id'),
    ('Quality Control Document', 'QC-2025-003', '02200', '550e8400-e29b-41d4-a716-446655440000')
    ON CONFLICT DO NOTHING;

    -- Insert sample approval matrix for testing
    INSERT INTO governance_approval_matrices (
        organization_id,
        department_code,
        document_type,
        approval_levels,
        auto_approval_threshold,
        deadline_days,
        escalation_rules,
        email_templates
    ) VALUES (
        'org-001',
        '00435',
        'CONTRACT',
        '[
            {"level": 1, "role": "contract_specialist", "deadline_days": 2, "name": "Contract Specialist"},
            {"level": 2, "role": "senior_manager", "deadline_days": 3, "name": "Senior Manager"},
            {"level": 3, "role": "director", "deadline_days": 5, "name": "Director"}
        ]'::jsonb,
        50000.00,
        7,
        '{"auto_escalate_after_days": 2, "escalate_to": "director"}'::jsonb,
        '{
            "approval_request": {
                "subject": "Document Approval Required: {{document_number}}",
                "body": "Please review and approve document {{document_number}} for {{organization_name}}. Deadline: {{deadline}}"
            },
            "deadline_warning": {
                "subject": "URGENT: Document Approval Deadline Approaching",
                "body": "Document {{document_number}} requires approval within {{hours}} hours."
            },
            "escalation": {
                "subject": "ESCALATION: Document Approval Overdue",
                "body": "Document {{document_number}} is overdue for approval and has been escalated."
            }
        }'::jsonb
    ) ON CONFLICT (organization_id, department_code, document_type) DO NOTHING;

    -- Insert sample approval instance for testing
    INSERT INTO governance_approval_instances (
        document_id,
        matrix_id,
        current_level,
        status,
        deadline_at
    ) VALUES (
        (SELECT id FROM a_00900_doccontrol_documents WHERE document_number = 'CON-2025-001' LIMIT 1),
        (SELECT id FROM governance_approval_matrices WHERE organization_id = 'org-001' AND document_type = 'CONTRACT' LIMIT 1),
        1,
        'pending',
        NOW() + INTERVAL '3 days'
    ) ON CONFLICT DO NOTHING;
  `;

  const client = await pool.connect();
  try {
    console.log('📋 Inserting sample data...');
    await client.query(sampleDataSQL);
    console.log('✅ Sample data inserted successfully!');
  } catch (error) {
    console.error('❌ Error inserting sample data:', error.message);
    throw error;
  } finally {
    client.release();
  }
}

async function applyPermissions() {
  console.log('🔄 Applying database permissions...');

  const permissionsSQL = `
    -- Grant necessary permissions to authenticated users
    GRANT SELECT, INSERT, UPDATE ON user_organization_access TO authenticated;
    GRANT SELECT, INSERT, UPDATE ON user_department_access TO authenticated;
    GRANT SELECT, INSERT, UPDATE ON user_roles TO authenticated;
    GRANT SELECT, INSERT, UPDATE ON a_00900_doccontrol_documents TO authenticated;
    GRANT SELECT, INSERT, UPDATE ON governance_approval_matrices TO authenticated;
    GRANT SELECT, INSERT, UPDATE ON governance_approval_instances TO authenticated;
    GRANT SELECT, INSERT, UPDATE ON governance_approval_steps TO authenticated;

    -- Grant usage on sequences if any are used
    -- (UUID generation doesn't require additional grants)

    -- Create trigger function for updating timestamps
    CREATE OR REPLACE FUNCTION update_governance_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    -- Apply triggers
    DROP TRIGGER IF EXISTS update_governance_matrices_updated_at ON governance_approval_matrices;
    CREATE TRIGGER update_governance_matrices_updated_at
        BEFORE UPDATE ON governance_approval_matrices
        FOR EACH ROW EXECUTE FUNCTION update_governance_updated_at();

    DROP TRIGGER IF EXISTS update_approval_instances_updated_at ON governance_approval_instances;
    CREATE TRIGGER update_approval_instances_updated_at
        BEFORE UPDATE ON governance_approval_instances
        FOR EACH ROW EXECUTE FUNCTION update_governance_updated_at();

    DROP TRIGGER IF EXISTS update_approval_steps_updated_at ON governance_approval_steps;
    CREATE TRIGGER update_approval_steps_updated_at
        BEFORE UPDATE ON governance_approval_steps
        FOR EACH ROW EXECUTE FUNCTION update_governance_updated_at();
  `;

  const client = await pool.connect();
  try {
    console.log('📋 Applying permissions and triggers...');
    await client.query(permissionsSQL);
    console.log('✅ Permissions and triggers applied successfully!');
  } catch (error) {
    console.error('❌ Error applying permissions:', error.message);
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  console.log('🚀 Starting document approval schema deployment...');

  try {
    // Step 1: Create simplified tables
    await createSimplifiedTables();

    // Step 2: Insert sample data
    await insertSampleData();

    // Step 3: Apply permissions
    await applyPermissions();

    console.log('\n🎉 Document approval schema deployed successfully!');
    console.log('📊 Summary:');
    console.log('   • Created 7 core tables: user_organization_access, user_department_access, user_roles, a_00900_doccontrol_documents, governance_approval_matrices, governance_approval_instances, governance_approval_steps');
    console.log('   • Added performance indexes');
    console.log('   • Inserted sample data for testing');
    console.log('   • Applied database permissions');
    console.log('   • Created auto-update triggers');

    console.log('\n✨ The Document Approval Page should now work correctly!');
    console.log('🔗 Test it at: http://localhost:3001/');
    console.log('📋 Navigate: Governance → Document Approval subsection');

  } catch (error) {
    console.error('\n💥 Schema deployment failed:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    await pool.end();
  }
}

// Run the deployment
main().catch(console.error);
