import { createClient } from '@supabase/supabase-js';
import assert from 'assert';
import axios from 'axios';

// Initialize Supabase client with test credentials
const supabase = createClient(
  'http://localhost:54321', // Test Supabase URL
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24ifQ.625_WdcF3KHqz5amU0x2X5WWHP-OEs_4qj0ssLNHzTs' // Test anon key
);

// Test configuration - using existing company ID from the CSV
const TEST_ORG_ID = 'b0b02729-7b30-4995-9593-bf890adec756';
const TEST_COMPANY_ID = 'b0b02729-7b30-4995-9593-bf890adec756'; // Company One from CSV
const TEST_DISCIPLINE = '00435';
const TEST_DOC_TYPE = 'CONTRACT';
const API_BASE = 'http://localhost:3060/api/document-numbering';

async function testDocumentNumbering() {
  console.log('Starting document numbering system tests...');

  try {
    // Skip database tests for now
    console.log('Skipping database tests...');
    
    // Test API endpoints
    console.log('Testing API endpoints...');
    await testApiEndpoints();

    console.log('API tests passed successfully!');
  } catch (error) {
    console.error('Test failed:', error);
    process.exit(1);
  }
}

async function testDatabaseTables() {
  // Check if tables exist
  const { data: tables, error } = await supabase.rpc('get_tables');
  if (error) throw error;

  const requiredTables = [
    'document_types',
    'numbering_methodologies',
    'numbering_patterns',
    'document_number_sequences'
  ];

  for (const table of requiredTables) {
    assert(
      tables.some(t => t.table_name === table),
      `Missing required table: ${table}`
    );
  }

  // Test document type creation
  const { data: docType, error: insertError } = await supabase
    .from('document_types')
    .insert({
      discipline_code: TEST_DISCIPLINE,
      document_type: TEST_DOC_TYPE,
      organization_id: TEST_ORG_ID,
      numbering_pattern: '{discipline}-{year}-{sequence}'
    })
    .select()
    .single();

  if (insertError) throw insertError;
  assert(docType.id, 'Failed to create document type');
}

async function testApiEndpoints() {
  console.log('Using existing company ID:', TEST_COMPANY_ID);
  
  // Create a test document type with all required fields
  try {
    await axios.post(`${API_BASE}/document-types`, {
      discipline_code: TEST_DISCIPLINE,
      discipline_name: 'Contracts',
      document_type: TEST_DOC_TYPE,
      document_type_code: 'CT',
      organization_id: TEST_ORG_ID,
      company_id: TEST_COMPANY_ID,
      numbering_pattern: '{discipline}-{year}-{sequence}',
      numbering_explanation: 'Standard contract numbering',
      is_active: true
    });
    console.log('✅ Document type created successfully');
  } catch (error) {
    console.log('Document type creation error (may already exist):', error.response?.data?.error || error.message);
  }

  // Test document types endpoint
  const typesRes = await axios.get(`${API_BASE}/types`, {
    params: {
      discipline_code: TEST_DISCIPLINE,
      organization_id: TEST_ORG_ID
    }
  });
  console.log('Document types response:', JSON.stringify(typesRes.data, null, 2));
  assert(typesRes.data.data.length > 0, 'No document types returned');

  // Test number generation
  const genRes = await axios.post(`${API_BASE}/generate`, {
    discipline_code: TEST_DISCIPLINE,
    document_type: TEST_DOC_TYPE,
    organization_id: TEST_ORG_ID,
    context: {
      contract_no: 'CT-2023-001'
    }
  });
  assert(genRes.data.document_number, 'No document number generated');
  console.log('Generated document number:', genRes.data.document_number);

  // Test preview
  const previewRes = await axios.get(`${API_BASE}/preview`, {
    params: {
      discipline_code: TEST_DISCIPLINE,
      document_type: TEST_DOC_TYPE,
      organization_id: TEST_ORG_ID
    }
  });
  console.log('Preview response:', JSON.stringify(previewRes.data, null, 2));
  assert(previewRes.data.samples, 'No preview samples returned');

  // Test pattern creation
  const patternRes = await axios.post(`${API_BASE}/patterns`, {
    name: 'Test Pattern',
    organization_id: TEST_ORG_ID,
    pattern: '{discipline}-{year}-{sequence}'
  });
  assert(patternRes.data.data.id, 'Pattern creation failed');
}

// Run tests
testDocumentNumbering();
