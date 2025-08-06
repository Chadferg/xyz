const { createClient } = require('@supabase/supabase-js');
const FormData = require('form-data');
const fs = require('fs');
const fetch = require('node-fetch');
require('dotenv').config();

async function testFileUpload() {
  console.log('=== Testing File Upload Fix ===');
  
  try {
    // Create a test file
    const testContent = 'This is a test PDF content for upload testing.';
    const testFileName = 'test-upload-fix.pdf';
    fs.writeFileSync(testFileName, testContent);
    
    // Prepare form data
    const formData = new FormData();
    formData.append('file', fs.createReadStream(testFileName));
    formData.append('companyId', '90cd635a-380f-4586-a3b7-a09103b6df94'); // EPCM company ID
    formData.append('projectId', 'b0b02729-7b30-4995-9593-bf890adec756'); // Test project ID
    formData.append('title', 'Test Upload Fix Document');
    formData.append('store_id', '90cd635a-380f-4586-a3b7-a09103b6df94');
    formData.append('page_prefix', '00435');
    formData.append('metadata', JSON.stringify({
      documentType: 'contract',
      description: 'Test document to verify file_path fix',
      priority: 'medium'
    }));
    
    console.log('Sending upload request...');
    
    // Make the upload request
    const response = await fetch('http://localhost:3000/api/documents/upload-to-bucket', {
      method: 'POST',
      body: formData
    });
    
    const result = await response.text();
    
    console.log('Response status:', response.status);
    console.log('Response body:', result);
    
    if (response.ok) {
      console.log('✅ Upload successful! The file_path fix is working.');
      
      // Parse the response to get document ID
      try {
        const parsedResult = JSON.parse(result);
        if (parsedResult.document && parsedResult.document.id) {
          console.log('Document ID:', parsedResult.document.id);
          console.log('File path:', parsedResult.document.file_path);
          
          // Verify the record was inserted correctly
          const supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_SERVICE_ROLE_KEY
          );
          
          const { data: docData, error: docError } = await supabase
            .from('a_00900_doccontrol_documents')
            .select('id, file_path, file_name, storage_path')
            .eq('id', parsedResult.document.id)
            .single();
          
          if (docError) {
            console.error('❌ Error verifying document:', docError);
          } else {
            console.log('✅ Document verification:');
            console.log('  - ID:', docData.id);
            console.log('  - file_path:', docData.file_path);
            console.log('  - file_name:', docData.file_name);
            console.log('  - storage_path:', docData.storage_path);
            
            if (docData.file_path && docData.file_path.trim() !== '') {
              console.log('✅ file_path is properly set - fix confirmed!');
            } else {
              console.log('❌ file_path is still null or empty');
            }
          }
        }
      } catch (parseError) {
        console.log('Could not parse response as JSON, but upload appears successful');
      }
    } else {
      console.log('❌ Upload failed:', result);
    }
    
    // Clean up test file
    fs.unlinkSync(testFileName);
    
  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

// Run the test
testFileUpload();
