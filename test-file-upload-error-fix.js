import fs from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';

// Test the file upload fix
async function testFileUploadFix() {
  console.log('=== Testing File Upload Error Fix ===');
  
  try {
    // Create a test PDF file if it doesn't exist
    const testFilePath = './test-upload-fix.pdf';
    if (!fs.existsSync(testFilePath)) {
      // Create a minimal PDF content for testing
      const pdfContent = Buffer.from('%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n>>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000074 00000 n \n0000000120 00000 n \ntrailer\n<<\n/Size 4\n/Root 1 0 R\n>>\nstartxref\n179\n%%EOF');
      fs.writeFileSync(testFilePath, pdfContent);
      console.log('✓ Created test PDF file');
    }

    // Prepare form data with all required fields
    const formData = new FormData();
    formData.append('file', fs.createReadStream(testFilePath));
    formData.append('companyId', '90cd635a-380f-4586-a3b7-a09103b6df94'); // Test company ID
    formData.append('projectId', '90cd635a-380f-4586-a3b7-a09103b6df94'); // Test project ID
    formData.append('title', 'Test Document Upload Fix'); // Ensure title is provided
    formData.append('store_id', ''); // Explicitly set to empty string
    formData.append('page_prefix', '00435');
    
    // Add metadata
    const metadata = {
      documentType: 'contract',
      description: 'Test document to verify upload fix',
      discipline: 'contracts'
    };
    formData.append('metadata', JSON.stringify(metadata));

    console.log('📤 Sending upload request...');
    console.log('Form data fields:');
    console.log('- file: test-upload-fix.pdf');
    console.log('- companyId: 90cd635a-380f-4586-a3b7-a09103b6df94');
    console.log('- projectId: 90cd635a-380f-4586-a3b7-a09103b6df94');
    console.log('- title: Test Document Upload Fix');
    console.log('- store_id: (empty string)');
    console.log('- page_prefix: 00435');
    console.log('- metadata:', JSON.stringify(metadata, null, 2));

    // Make the upload request
    const response = await fetch('http://localhost:3060/api/documents/upload-to-bucket', {
      method: 'POST',
      body: formData
    });

    console.log(`📊 Response status: ${response.status} ${response.statusText}`);

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Upload successful!');
      console.log('Response:', JSON.stringify(result, null, 2));
      
      // Verify the document was created
      if (result.document && result.document.id) {
        console.log(`✓ Document created with ID: ${result.document.id}`);
        console.log(`✓ File path: ${result.document.file_path}`);
        console.log(`✓ Title: ${result.document.title}`);
      }
      
      return { success: true, result };
    } else {
      const errorText = await response.text();
      console.log('❌ Upload failed');
      console.log('Error response:', errorText);
      
      // Check if it's the original error we were trying to fix
      if (errorText.includes('store_id') && errorText.includes('foreign key constraint')) {
        console.log('⚠️  Original store_id foreign key error still present');
        return { success: false, error: 'store_id_constraint', details: errorText };
      } else if (errorText.includes('Missing required fields')) {
        console.log('⚠️  Missing required fields error');
        return { success: false, error: 'missing_fields', details: errorText };
      } else {
        console.log('⚠️  Different error occurred');
        return { success: false, error: 'other', details: errorText };
      }
    }

  } catch (error) {
    console.error('❌ Test failed with exception:', error.message);
    return { success: false, error: 'exception', details: error.message };
  }
}

// Run the test
testFileUploadFix()
  .then(result => {
    console.log('\n=== Test Summary ===');
    if (result.success) {
      console.log('✅ File upload error has been FIXED!');
      console.log('The upload completed successfully with our changes.');
    } else {
      console.log('❌ File upload error still exists');
      console.log(`Error type: ${result.error}`);
      console.log('Additional investigation may be needed.');
    }
  })
  .catch(error => {
    console.error('Test execution failed:', error);
  });
