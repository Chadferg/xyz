import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function addConstructionDocuments() {
  console.log('Adding 10 construction-related documents to a_00900_doccontrol_documents table...');

  // Create 10 construction-related documents
  const constructionDocuments = [
    {
      id: uuidv4(),
      file_name: 'Site Safety Plan - Phase 1 Construction',
      file_path: 'documents/construction/site-safety-plan-phase1.pdf',
      file_extension: 'pdf',
      discipline: 'construction',
      page_number: '0900',
      status: 'approved',
      uploaded_by: null, // Will be set by auth system in real usage
      created_at: new Date(Date.now() - 86400000 * 10).toISOString(), // 10 days ago
      updated_at: new Date(Date.now() - 86400000 * 10).toISOString(),
      metadata_table_id: null
    },
    {
      id: uuidv4(),
      file_name: 'Construction Method Statement - Foundation Works',
      file_path: 'documents/construction/method-statement-foundations.pdf',
      file_extension: 'pdf',
      discipline: 'construction',
      page_number: '0900',
      status: 'approved',
      uploaded_by: null,
      created_at: new Date(Date.now() - 86400000 * 9).toISOString(), // 9 days ago
      updated_at: new Date(Date.now() - 86400000 * 9).toISOString(),
      metadata_table_id: null
    },
    {
      id: uuidv4(),
      file_name: 'Quality Control Procedures - Concrete Works',
      file_path: 'documents/construction/qc-procedures-concrete.docx',
      file_extension: 'docx',
      discipline: 'construction',
      page_number: '0900',
      status: 'approved',
      uploaded_by: null,
      created_at: new Date(Date.now() - 86400000 * 8).toISOString(), // 8 days ago
      updated_at: new Date(Date.now() - 86400000 * 8).toISOString(),
      metadata_table_id: null
    },
    {
      id: uuidv4(),
      file_name: 'Construction Schedule - Main Building Phase',
      file_path: 'documents/construction/construction-schedule-main-building.xlsx',
      file_extension: 'xlsx',
      discipline: 'construction',
      page_number: '0900',
      status: 'draft',
      uploaded_by: null,
      created_at: new Date(Date.now() - 86400000 * 7).toISOString(), // 7 days ago
      updated_at: new Date(Date.now() - 86400000 * 7).toISOString(),
      metadata_table_id: null
    },
    {
      id: uuidv4(),
      file_name: 'Environmental Management Plan - Construction Phase',
      file_path: 'documents/construction/environmental-management-plan.pdf',
      file_extension: 'pdf',
      discipline: 'construction',
      page_number: '0900',
      status: 'approved',
      uploaded_by: null,
      created_at: new Date(Date.now() - 86400000 * 6).toISOString(), // 6 days ago
      updated_at: new Date(Date.now() - 86400000 * 6).toISOString(),
      metadata_table_id: null
    },
    {
      id: uuidv4(),
      file_name: 'Material Testing Requirements - Structural Steel',
      file_path: 'documents/construction/material-testing-structural-steel.pdf',
      file_extension: 'pdf',
      discipline: 'construction',
      page_number: '0900',
      status: 'approved',
      uploaded_by: null,
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(), // 5 days ago
      updated_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      metadata_table_id: null
    },
    {
      id: uuidv4(),
      file_name: 'Construction Risk Assessment - High Rise Works',
      file_path: 'documents/construction/risk-assessment-high-rise.pdf',
      file_extension: 'pdf',
      discipline: 'construction',
      page_number: '0900',
      status: 'under_review',
      uploaded_by: null,
      created_at: new Date(Date.now() - 86400000 * 4).toISOString(), // 4 days ago
      updated_at: new Date(Date.now() - 86400000 * 4).toISOString(),
      metadata_table_id: null
    },
    {
      id: uuidv4(),
      file_name: 'Temporary Works Design - Scaffolding System',
      file_path: 'documents/construction/temporary-works-scaffolding.pdf',
      file_extension: 'pdf',
      discipline: 'construction',
      page_number: '0900',
      status: 'approved',
      uploaded_by: null,
      created_at: new Date(Date.now() - 86400000 * 3).toISOString(), // 3 days ago
      updated_at: new Date(Date.now() - 86400000 * 3).toISOString(),
      metadata_table_id: null
    },
    {
      id: uuidv4(),
      file_name: 'Construction Progress Report - Week 12',
      file_path: 'documents/construction/progress-report-week12.docx',
      file_extension: 'docx',
      discipline: 'construction',
      page_number: '0900',
      status: 'draft',
      uploaded_by: null,
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
      updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      metadata_table_id: null
    },
    {
      id: uuidv4(),
      file_name: 'Lifting Operations Plan - Tower Crane Installation',
      file_path: 'documents/construction/lifting-operations-tower-crane.pdf',
      file_extension: 'pdf',
      discipline: 'construction',
      page_number: '0900',
      status: 'approved',
      uploaded_by: null,
      created_at: new Date(Date.now() - 86400000 * 1).toISOString(), // 1 day ago
      updated_at: new Date(Date.now() - 86400000 * 1).toISOString(),
      metadata_table_id: null
    }
  ];

  try {
    console.log('Inserting construction documents into a_00900_doccontrol_documents table...');
    
    const { data, error } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert(constructionDocuments);

    if (error) {
      console.error('Error inserting construction documents:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      return;
    }

    console.log(`✅ Successfully inserted ${constructionDocuments.length} construction documents!`);
    console.log('\nDocuments added:');
    constructionDocuments.forEach((doc, index) => {
      console.log(`${index + 1}. ${doc.file_name} (${doc.status})`);
    });

    console.log('\n📋 Summary:');
    console.log(`- Total documents: ${constructionDocuments.length}`);
    console.log(`- Discipline: construction`);
    console.log(`- Page number: 0900`);
    console.log(`- File types: PDF (${constructionDocuments.filter(d => d.file_extension === 'pdf').length}), DOCX (${constructionDocuments.filter(d => d.file_extension === 'docx').length}), XLSX (${constructionDocuments.filter(d => d.file_extension === 'xlsx').length})`);
    console.log(`- Status distribution:`);
    console.log(`  - Approved: ${constructionDocuments.filter(d => d.status === 'approved').length}`);
    console.log(`  - Draft: ${constructionDocuments.filter(d => d.status === 'draft').length}`);
    console.log(`  - Under Review: ${constructionDocuments.filter(d => d.status === 'under_review').length}`);

    console.log('\n🌐 You can now view these documents in your application at the document management page.');

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

// Run the script
addConstructionDocuments().then(() => {
  console.log('\n✨ Script completed successfully!');
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});
