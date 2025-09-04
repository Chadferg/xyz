#!/usr/bin/env node

/**
 * MOCK DATA SEEDING SCRIPT FOR 00900 DOCUMENT CONTROL SYSTEM
 * =======================================================
 *
 * This script inserts realistic mock data into the document control tables:
 * - a_00900_doccontrol_documents
 * - a_00900_doccontrol_document_versions
 */

const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

async function seedMockData() {
  try {
    console.log('🌱 SEEDING MOCK DATA FOR 00900 DOCUMENT CONTROL SYSTEM');
    console.log('======================================================\n');

    console.log('🔧 Using hardcoded Supabase credentials from environment config...');

    // Use the same keys from the environment configuration file
    const SUPABASE_URL = "https://mseizswoiwyewsidknta.supabase.co";
    const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU";

    // Connect to Supabase
    const supabase = createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY
    );

    console.log(` Connected to Supabase: ${SUPABASE_URL}\n`);

    // Mock data for documents
    const mockDocuments = [
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        file_path: '/documents/project-schedule-baseline.pdf',
        file_name: 'project-schedule-baseline.pdf',
        file_extension: '.pdf',
        uploaded_by: '9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6', // Mock user ID
        uploaded_at: new Date('2024-01-15T10:30:00Z'),
        discipline: '00900',
        page_number: 'DOCUMENT_VMGMT',
        status: 'approved',
        title: 'Project Schedule Baseline v1.0',
        original_filename: 'Project Schedule Baseline.pdf',
        storage_url: 'https://storage.supabase.co/bucket/project-schedule-baseline.pdf',
        langchain_processing_status: 'processed',
        size: 2048576,
        metadata: {
          version: 1.0,
          type: 'schedule',
          project_phase: 'planning'
        }
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        file_path: '/documents/safety-compliance-checklist.pdf',
        file_name: 'safety-compliance-checklist.pdf',
        file_extension: '.pdf',
        uploaded_by: '9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6',
        uploaded_at: new Date('2024-02-01T08:15:00Z'),
        discipline: '00900',
        page_number: 'DOCUMENT_VMGMT',
        status: 'approved',
        title: 'Safety Compliance Checklist v2.0',
        original_filename: 'Safety Compliance Checklist.pdf',
        storage_url: 'https://storage.supabase.co/bucket/safety-compliance-checklist.pdf',
        langchain_processing_status: 'processed',
        size: 1536000,
        metadata: {
          version: 2.0,
          type: 'compliance',
          department: 'safety'
        }
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440003',
        file_path: '/documents/technical-specifications.docx',
        file_name: 'technical-specifications.docx',
        file_extension: '.docx',
        uploaded_by: '9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6',
        uploaded_at: new Date('2024-02-15T13:00:00Z'),
        discipline: '00900',
        page_number: 'DOCUMENT_VMGMT',
        status: 'draft',
        title: 'Technical Specifications v1.0',
        original_filename: 'Technical Specifications.docx',
        storage_url: 'https://storage.supabase.co/bucket/technical-specifications.docx',
        langchain_processing_status: 'processed',
        size: 1024000,
        metadata: {
          version: 1.0,
          type: 'specification',
          department: 'engineering'
        }
      }
    ];

    // Mock data for versions
    const mockVersions = [
      // Document 1 - Project Schedule Baseline versions
      {
        document_id: '550e8400-e29b-41d4-a716-446655440001',
        version_number: 1,
        changes_summary: 'Initial baseline project schedule with milestones for Phase 1',
        uploaded_by: '9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6',
        uploaded_at: new Date('2024-01-15T10:30:00Z'),
        status: 'approved',
        submitted_at: new Date('2024-01-14T16:45:00Z'),
        approved_at: new Date('2024-01-15T10:30:00Z')
      },
      {
        document_id: '550e8400-e29b-41d4-a716-446655440001',
        version_number: 2,
        changes_summary: 'Added detailed milestone breakdown and resource allocation',
        uploaded_by: '9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6',
        uploaded_at: new Date('2024-02-10T11:00:00Z'),
        status: 'approved',
        submitted_at: new Date('2024-02-08T13:30:00Z'),
        approved_at: new Date('2024-02-10T11:00:00Z')
      },
      {
        document_id: '550e8400-e29b-41d4-a716-446655440001',
        version_number: 3,
        changes_summary: 'Updated schedule with Phase 2 adjustments and new deliverables',
        uploaded_by: '9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6',
        uploaded_at: new Date('2024-03-01T14:20:00Z'),
        status: 'approved',
        submitted_at: new Date('2024-02-25T09:15:00Z'),
        approved_at: new Date('2024-03-01T14:20:00Z')
      },

      // Document 2 - Safety Compliance Checklist versions
      {
        document_id: '550e8400-e29b-41d4-a716-446655440002',
        version_number: 1,
        changes_summary: 'Initial safety compliance checklist with basic requirements',
        uploaded_by: '9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6',
        uploaded_at: new Date('2024-02-01T08:15:00Z'),
        status: 'approved',
        submitted_at: new Date('2024-01-30T14:20:00Z'),
        approved_at: new Date('2024-02-01T08:15:00Z')
      },
      {
        document_id: '550e8400-e29b-41d4-a716-446655440002',
        version_number: 2,
        changes_summary: 'Added electrical safety requirements and PPE guidelines',
        uploaded_by: '9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6',
        uploaded_at: new Date('2024-02-20T16:45:00Z'),
        status: 'approved',
        submitted_at: new Date('2024-02-18T10:30:00Z'),
        approved_at: new Date('2024-02-20T16:45:00Z')
      },

      // Document 3 - Technical Specifications version
      {
        document_id: '550e8400-e29b-41d4-a716-446655440003',
        version_number: 1,
        changes_summary: 'Updated technical specifications for component A with new requirements',
        uploaded_by: '9e9bb8b5-8f0a-4c3e-92db-c3e3d5bec4c6',
        uploaded_at: new Date('2024-03-05T12:30:00Z'),
        status: 'submitted',
        submitted_at: new Date('2024-03-05T12:30:00Z')
      }
    ];

    // Insert documents
    console.log('📄 INSERTING DOCUMENT RECORDS...');
    const { data: docData, error: docError } = await supabase
      .from('a_00900_doccontrol_documents')
      .upsert(mockDocuments, {
        onConflict: 'id',
        returning: 'minimal'
      });

    if (docError) {
      console.error('❌ Error inserting documents:', docError);
      return;
    }

    console.log(`✅ Successfully inserted ${mockDocuments.length} document records`);

    // Insert versions
    console.log('\n🔖 INSERTING VERSION RECORDS...');
    const { data: verData, error: verError } = await supabase
      .from('a_00900_doccontrol_document_versions')
      .upsert(mockVersions, {
        onConflict: 'document_id,version_number',
        returning: 'minimal'
      });

    if (verError) {
      console.error('❌ Error inserting versions:', verError);
      return;
    }

    console.log(`✅ Successfully inserted ${mockVersions.length} version records`);

    // Verify insertion
    console.log('\n🔍 VERIFYING INSERTIONS...');

    const { data: verifyDocs, error: verifyDocError } = await supabase
      .from('a_00900_doccontrol_documents')
      .select(`
        id,
        title,
        status,
        created_at,
        a_00900_doccontrol_document_versions (
          id,
          version_number,
          status,
          changes_summary,
          created_at
        )
      `)
      .in('id', mockDocuments.map(d => d.id))
      .order('id');

    if (verifyDocError) {
      console.error('❌ Error verifying documents:', verifyDocError);
    } else {
      console.log(`📋 FOUND ${verifyDocs.length} DOCUMENTS WITH VERSIONS:`);
      verifyDocs.forEach((doc, idx) => {
        const versions = doc.a_00900_doccontrol_document_versions || [];
        console.log(`  ${idx + 1}. "${doc.title}" - ${versions.length} version${versions.length !== 1 ? 's' : ''}`);
        if (versions.length > 0) {
          versions.forEach(v => {
            console.log(`     📍 v${v.version_number} (${v.status}) - ${v.changes_summary}`);
          });
        }
      });
    }

    console.log('\n🎉 MOCK DATA SEEDING COMPLETED SUCCESSFULLY!');
    console.log('📊 Summary:');
    console.log(`   • Documents: ${mockDocuments.length}`);
    console.log(`   • Versions: ${mockVersions.length}`);
    console.log(`   • Status: Submitted, In Review, Approved workflow ready`);
    console.log('\n🚀 The 00900 Document Control system is now ready for testing!');

  } catch (error) {
    console.error('❌ Script error:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('1. Ensure .env file exists in server directory');
    console.log('2. Check SUPABASE_URL and SUPABASE_ANON_KEY/SERVICE_KEY');
    console.log('3. Verify network connectivity');
    console.log('4. Confirm database tables exist and are accessible');
  }
}

seedMockData().catch(console.error);
