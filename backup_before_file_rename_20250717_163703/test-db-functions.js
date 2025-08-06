import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabase = createClient(
  process.env.SUPABASE_URL || 'http://localhost:54321',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY
);

async function testDatabaseFunctions() {
  console.log('Testing database functions...');
  
  try {
    // Test if the generate_document_number function exists
    console.log('Testing generate_document_number function...');
    const { data, error } = await supabase.rpc('generate_document_number', {
      p_discipline_code: '00435',
      p_document_type: 'CONTRACT',
      p_organization_id: 'b0b02729-7b30-4995-9593-bf890adec756',
      p_context: {}
    });
    
    if (error) {
      console.error('❌ generate_document_number function error:', error);
    } else {
      console.log('✅ generate_document_number function works:', data);
    }
    
    // Test if the preview_document_number function exists
    console.log('Testing preview_document_number function...');
    const { data: previewData, error: previewError } = await supabase.rpc('preview_document_number', {
      p_discipline_code: '00435',
      p_document_type: 'CONTRACT',
      p_organization_id: 'b0b02729-7b30-4995-9593-bf890adec756',
      p_context: {}
    });
    
    if (previewError) {
      console.error('❌ preview_document_number function error:', previewError);
    } else {
      console.log('✅ preview_document_number function works:', previewData);
    }
    
    // Check if document_types table exists and has data
    console.log('Checking document_types table...');
    const { data: docTypes, error: docTypesError } = await supabase
      .from('document_types')
      .select('*')
      .eq('discipline_code', '00435')
      .eq('organization_id', 'b0b02729-7b30-4995-9593-bf890adec756');
    
    if (docTypesError) {
      console.error('❌ document_types table error:', docTypesError);
    } else {
      console.log('✅ document_types table data:', docTypes);
    }
    
  } catch (error) {
    console.error('❌ Error testing database functions:', error);
  }
}

testDatabaseFunctions();
