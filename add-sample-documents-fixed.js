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

async function addSampleDocuments() {
  console.log('Adding sample documents to the database...');

  // First, let's check what columns exist in flowise_documents
  console.log('Checking flowise_documents table structure...');
  
  // Let's try to insert a minimal document first to see what columns are required
  const sampleFlowiseDoc = {
    id: uuidv4(),
    document_name: 'Sample Safety Manual',
    status: 'UPSERTED',
    mime_type: 'application/pdf',
    file_size: 2048576,
    total_chunks: 45,
    total_characters: 125000,
    flowise_loader_id: uuidv4(),
    flowise_file_id: uuidv4(),
    original_filename: 'safety-manual.pdf',
    document_metadata: {
      title: 'Sample Safety Manual',
      description: 'Comprehensive safety guidelines for construction projects',
      author: 'Safety Department',
      discipline: 'safety',
      document_type: 'manual'
    },
    loader_config: {},
    uploaded_at: new Date().toISOString(),
    processed_at: new Date().toISOString(),
    last_synced_at: new Date().toISOString()
  };

  // Add some more documents to the doccontrol table with proper UUIDs
  const doccontrolDocuments = [
    {
      id: uuidv4(),
      file_name: 'HR Policy Manual',
      discipline: 'hr',
      status: 'approved',
      uploaded_by: 'hr-admin',
      file_extension: 'pdf',
      created_at: new Date(Date.now() - 432000000).toISOString(), // 5 days ago
      updated_at: new Date(Date.now() - 432000000).toISOString(),
      file_path: 'documents/hr-policy-manual.pdf',
      page_number: '01500',
      size: 1024000,
      original_filename: 'hr-policy-manual.pdf'
    },
    {
      id: uuidv4(),
      file_name: 'Financial Procedures',
      discipline: 'finance',
      status: 'draft',
      uploaded_by: 'finance-manager',
      file_extension: 'docx',
      created_at: new Date(Date.now() - 518400000).toISOString(), // 6 days ago
      updated_at: new Date(Date.now() - 518400000).toISOString(),
      file_path: 'documents/financial-procedures.docx',
      page_number: '01200',
      size: 512000,
      original_filename: 'financial-procedures.docx'
    },
    {
      id: uuidv4(),
      file_name: 'IT Security Guidelines',
      discipline: 'it',
      status: 'approved',
      uploaded_by: 'it-admin',
      file_extension: 'pdf',
      created_at: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
      updated_at: new Date(Date.now() - 604800000).toISOString(),
      file_path: 'documents/it-security-guidelines.pdf',
      page_number: '02050',
      size: 768000,
      original_filename: 'it-security-guidelines.pdf'
    }
  ];

  try {
    // Try to insert into flowise_documents table
    console.log('Inserting flowise document...');
    const { data: flowiseData, error: flowiseError } = await supabase
      .from('flowise_documents')
      .insert([sampleFlowiseDoc]);

    if (flowiseError) {
      console.error('Error inserting flowise document:', flowiseError);
      console.log('Trying with minimal fields...');
      
      // Try with just the essential fields
      const minimalDoc = {
        id: uuidv4(),
        document_name: 'Sample Safety Manual',
        status: 'UPSERTED',
        uploaded_at: new Date().toISOString()
      };
      
      const { data: minimalData, error: minimalError } = await supabase
        .from('flowise_documents')
        .insert([minimalDoc]);
        
      if (minimalError) {
        console.error('Error inserting minimal flowise document:', minimalError);
      } else {
        console.log('Successfully inserted minimal flowise document');
      }
    } else {
      console.log('Successfully inserted flowise document');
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
