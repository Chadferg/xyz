import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function addSampleDocuments() {
  console.log('Adding sample documents to the database...');

  // Sample documents for different stores
  const sampleDocuments = [
    {
      id: 'doc-001',
      document_name: 'Project Safety Manual',
      store_name: '02400-Safety',
      status: 'UPSERTED',
      mime_type: 'application/pdf',
      file_size: 2048576, // 2MB
      total_chunks: 45,
      total_characters: 125000,
      flowise_loader_id: 'loader-001',
      flowise_file_id: 'file-001',
      original_filename: 'safety-manual.pdf',
      document_metadata: {
        title: 'Project Safety Manual',
        description: 'Comprehensive safety guidelines for construction projects',
        author: 'Safety Department',
        discipline: 'safety',
        document_type: 'manual'
      },
      loader_config: {},
      uploaded_at: new Date().toISOString(),
      processed_at: new Date().toISOString(),
      last_synced_at: new Date().toISOString()
    },
    {
      id: 'doc-002',
      document_name: 'Contract Template - Standard',
      store_name: '00435-Contracts post-award',
      status: 'UPSERTED',
      mime_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      file_size: 1024000, // 1MB
      total_chunks: 25,
      total_characters: 75000,
      flowise_loader_id: 'loader-002',
      flowise_file_id: 'file-002',
      original_filename: 'contract-template.docx',
      document_metadata: {
        title: 'Standard Contract Template',
        description: 'Standard template for post-award contracts',
        author: 'Contracts Department',
        discipline: 'contracts',
        document_type: 'template'
      },
      loader_config: {},
      uploaded_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      processed_at: new Date(Date.now() - 86400000).toISOString(),
      last_synced_at: new Date(Date.now() - 86400000).toISOString()
    },
    {
      id: 'doc-003',
      document_name: 'Engineering Standards Guide',
      store_name: '00835-Chemical Engineering',
      status: 'UPSERTED',
      mime_type: 'application/pdf',
      file_size: 3145728, // 3MB
      total_chunks: 60,
      total_characters: 180000,
      flowise_loader_id: 'loader-003',
      flowise_file_id: 'file-003',
      original_filename: 'engineering-standards.pdf',
      document_metadata: {
        title: 'Chemical Engineering Standards Guide',
        description: 'Standards and best practices for chemical engineering',
        author: 'Engineering Department',
        discipline: 'engineering',
        document_type: 'guide'
      },
      loader_config: {},
      uploaded_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      processed_at: new Date(Date.now() - 172800000).toISOString(),
      last_synced_at: new Date(Date.now() - 172800000).toISOString()
    },
    {
      id: 'doc-004',
      document_name: 'Quality Control Procedures',
      store_name: '02200-Quality assurance',
      status: 'UPSERTED',
      mime_type: 'application/pdf',
      file_size: 1536000, // 1.5MB
      total_chunks: 35,
      total_characters: 95000,
      flowise_loader_id: 'loader-004',
      flowise_file_id: 'file-004',
      original_filename: 'qc-procedures.pdf',
      document_metadata: {
        title: 'Quality Control Procedures',
        description: 'Detailed procedures for quality control processes',
        author: 'QA Department',
        discipline: 'quality',
        document_type: 'procedure'
      },
      loader_config: {},
      uploaded_at: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
      processed_at: new Date(Date.now() - 259200000).toISOString(),
      last_synced_at: new Date(Date.now() - 259200000).toISOString()
    },
    {
      id: 'doc-005',
      document_name: 'Environmental Impact Assessment',
      store_name: '01000-Environmental',
      status: 'UPSERTED',
      mime_type: 'application/pdf',
      file_size: 4194304, // 4MB
      total_chunks: 80,
      total_characters: 220000,
      flowise_loader_id: 'loader-005',
      flowise_file_id: 'file-005',
      original_filename: 'environmental-impact.pdf',
      document_metadata: {
        title: 'Environmental Impact Assessment',
        description: 'Comprehensive environmental impact assessment report',
        author: 'Environmental Team',
        discipline: 'environmental',
        document_type: 'assessment'
      },
      loader_config: {},
      uploaded_at: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
      processed_at: new Date(Date.now() - 345600000).toISOString(),
      last_synced_at: new Date(Date.now() - 345600000).toISOString()
    }
  ];

  // Also add some documents to the doccontrol table
  const doccontrolDocuments = [
    {
      id: 'doccontrol-001',
      file_name: 'HR Policy Manual',
      discipline: 'hr',
      status: 'approved',
      uploaded_by: 'hr-admin',
      file_extension: 'pdf',
      created_at: new Date(Date.now() - 432000000).toISOString(), // 5 days ago
      updated_at: new Date(Date.now() - 432000000).toISOString()
    },
    {
      id: 'doccontrol-002',
      file_name: 'Financial Procedures',
      discipline: 'finance',
      status: 'draft',
      uploaded_by: 'finance-manager',
      file_extension: 'docx',
      created_at: new Date(Date.now() - 518400000).toISOString(), // 6 days ago
      updated_at: new Date(Date.now() - 518400000).toISOString()
    },
    {
      id: 'doccontrol-003',
      file_name: 'IT Security Guidelines',
      discipline: 'it',
      status: 'approved',
      uploaded_by: 'it-admin',
      file_extension: 'pdf',
      created_at: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
      updated_at: new Date(Date.now() - 604800000).toISOString()
    }
  ];

  try {
    // Insert sample documents into flowise_documents table
    console.log('Inserting flowise documents...');
    const { data: flowiseData, error: flowiseError } = await supabase
      .from('flowise_documents')
      .insert(sampleDocuments);

    if (flowiseError) {
      console.error('Error inserting flowise documents:', flowiseError);
    } else {
      console.log(`Successfully inserted ${sampleDocuments.length} flowise documents`);
    }

    // Insert sample documents into doccontrol table
    console.log('Inserting doccontrol documents...');
    const { data: doccontrolData, error: doccontrolError } = await supabase
      .from('a_00900_doccontrol_documents')
      .insert(doccontrolDocuments);

    if (doccontrolError) {
      console.error('Error inserting doccontrol documents:', doccontrolError);
    } else {
      console.log(`Successfully inserted ${doccontrolDocuments.length} doccontrol documents`);
    }

    console.log('Sample documents added successfully!');
    console.log('You can now visit http://localhost:3060/all-documents to see the documents.');

  } catch (error) {
    console.error('Error adding sample documents:', error);
  }
}

// Run the script
addSampleDocuments();
