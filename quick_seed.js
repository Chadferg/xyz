#!/usr/bin/env node

/**
 * Quick Seed Script for Document Control Tables
 * ===============================================
 *
 * Seeds the a_00900_doccontrol_documents and a_00900_doccontrol_document_versions tables
 * Uses the same connection as the React app
 */

// Convert to ES module syntax
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
import dotenv from 'dotenv';
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
  console.log('✅ Environment variables loaded from .env');
} else {
  console.log('❌ .env file not found');
}

async function quickSeed() {
  console.log('🌱 Quick seeding document control tables...\n');

  // Use same credentials as the app
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
  const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

  if (!SUPABASE_URL) {
    console.error('❌ Missing SUPABASE_URL in environment');
    console.log('💡 Make sure SUPABASE_URL is set in .env');
    return;
  }

  if (!SUPABASE_SERVICE_KEY && !SUPABASE_ANON_KEY) {
    console.error('❌ Missing Supabase credentials in environment');
    console.log('💡 Make sure either SUPABASE_SERVICE_KEY or SUPABASE_ANON_KEY is set in .env');
    return;
  }

  console.log(`📁 URL: ${SUPABASE_URL}`);

  // Create Supabase client - prefer service key to bypass RLS policies for data seeding
  const supabase_key = SUPABASE_SERVICE_KEY || SUPABASE_ANON_KEY;
  console.log(`🔑 Using: \${SUPABASE_SERVICE_KEY ? 'SERVICE_KEY' : 'ANON_KEY'} (bypasses RLS policies when service key)`);

  const supabase = createClient(SUPABASE_URL, supabase_key);

  if (!SUPABASE_SERVICE_KEY) {
    console.log('⚠️  Using ANON_KEY - this might be blocked by RLS policies');
    console.log('💡 For data seeding, use SUPABASE_SERVICE_KEY in .env to bypass policies');
  }

  // Create a mock user ID that matches UUID format
  const mockUserId = '550e8400-e29b-41d4-a716-446655440001';

  // For now, let's try inserting with a mock user ID and see if it works due to service key
  // If it fails due to foreign key, we'll use the SQL file approach instead
  console.log('👤 Using mock user ID (service key should bypass RLS constraints)...');

  // Generate proper UUIDs for the sample data
  function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  const docId1 = generateUUID();
  const docId2 = generateUUID();

  // Sample data with proper UUIDs
  const sampleDocuments = [
    {
      file_path: '/documents/sample-baseline-schedule.pdf',
      file_name: 'sample-baseline-schedule.pdf',
      file_extension: '.pdf',
      uploaded_by: mockUserId,
      uploaded_at: new Date('2024-08-25T10:00:00Z').toISOString(),
      discipline: '00900',
      page_number: 'DOCUMENT_VMGMT',
      status: 'approved',
      title: 'Project Baseline Schedule v1.0',
      original_filename: 'baseline-schedule.pdf',
      storage_url: 'https://example.com/storage/baseline-schedule.pdf',
      langchain_processing_status: 'processed',
      size: 2048000,
      metadata: { version: '1.0', type: 'schedule', phase: 'baseline' }
    },
    {
      file_path: '/documents/specification-document.docx',
      file_name: 'specification-document.docx',
      file_extension: '.docx',
      uploaded_by: mockUserId,
      uploaded_at: new Date('2024-08-26T14:30:00Z').toISOString(),
      discipline: '00900',
      page_number: 'DOCUMENT_VMGMT',
      status: 'submitted',
      title: 'Technical Specifications v2.0',
      original_filename: 'technical-specs.docx',
      storage_url: 'https://example.com/storage/technical-specs.docx',
      langchain_processing_status: 'processed',
      size: 1536000,
      metadata: { version: '2.0', type: 'specification', department: 'engineering' }
    }
  ];

  // Insert and get IDs for versions
  const docIds = [];

  // We'll insert documents without IDs first to let Supabase auto-generate UUIDs
  console.log('📄 Inserting sample documents (letting Supabase generate UUIDs)...');

  try {
    const { data: insertedDocs, error: docError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert(sampleDocuments)
      .select('id');

    if (docError) {
      console.error('❌ Document insert error:', docError);
      return;
    }

    if (insertedDocs && insertedDocs.length > 0) {
      docIds.push(...insertedDocs.map(doc => doc.id));
      console.log(`✅ Inserted ${insertedDocs.length} documents with auto-generated IDs`);
      console.log(`📋 Document IDs:`, docIds);
    } else {
      console.log('⚠️ No documents were inserted');
      return;
    }
  } catch (err) {
    console.error('❌ Document insertion failed:', err.message);
    return;
  }

  console.log('🔖 Inserting sample versions...');

  // Sample versions with proper document IDs
  const sampleVersions = [
    {
      document_id: docIds[0], // First document ID
      version_number: 1,
      changes_summary: 'Initial baseline schedule submission with key milestones',
      uploaded_by: mockUserId,
      uploaded_at: new Date('2024-08-25T10:00:00Z').toISOString(),
      status: 'approved',
      submitted_at: new Date('2024-08-24T16:00:00Z').toISOString(),
      approved_at: new Date('2024-08-25T10:00:00Z').toISOString()
    },
    {
      document_id: docIds[0], // First document ID
      version_number: 2,
      changes_summary: 'Updated timeline with revised Phase 2 deliverables',
      uploaded_by: mockUserId,
      uploaded_at: new Date('2024-09-01T11:15:00Z').toISOString(),
      status: 'in_review',
      submitted_at: new Date('2024-09-01T11:15:00Z').toISOString()
    },
    {
      document_id: docIds[1], // Second document ID
      version_number: 1,
      changes_summary: 'Updated technical specifications with new requirements',
      uploaded_by: mockUserId,
      uploaded_at: new Date('2024-08-26T14:30:00Z').toISOString(),
      status: 'submitted',
      submitted_at: new Date('2024-08-26T14:30:00Z').toISOString()
    }
  ];

  try {
    const { data: verData, error: verError } = await supabase
      .from('a_00900_doccontrol_document_versions')
      .insert(sampleVersions);

    if (verError) {
      console.error('❌ Version insert error:', verError);
      return;
    }
    console.log(`✅ Inserted ${sampleVersions.length} versions`);
  } catch (err) {
    console.error('❌ Version insertion failed:', err.message);
  }



  console.log('\n� Verifying data...');

  try {
    const { data: verifyDocs, error: verifyError } = await supabase
      .from('a_00900_doccontrol_documents')
      .select(`
        id,
        title,
        status,
        a_00900_doccontrol_document_versions (
          version_number,
          status,
          changes_summary
        )
      `);

    if (verifyError) {
      console.error('❌ Verification error:', verifyError);
    } else {
      console.log(`📊 Found ${verifyDocs?.length || 0} documents with versions:`);
      verifyDocs?.forEach((doc, idx) => {
        const versions = doc.a_00900_doccontrol_document_versions || [];
        console.log(`  ${idx + 1}. ${doc.title} - ${versions.length} version(s)`);
      });
    }
  } catch (err) {
    console.error('❌ Verification failed:', err.message);
  }

  console.log('\n🎉 Quick seed completed!');
  console.log('📱 Refresh the Document Version Management page to see the sample data.');
}

quickSeed().catch(console.error);
