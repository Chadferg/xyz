const fetch = require('node-fetch');

async function testDocumentTypesAPI() {
  console.log('Testing Document Types API with organization ID...');
  
  const baseUrl = 'http://localhost:3000'; // Adjust if your server runs on a different port
  const epcmOrgId = '90cd635a-380f-4586-a3b7-a09103b6df94';
  const disciplineCode = '00435';
  
  try {
    const url = `${baseUrl}/api/document-numbering/types?discipline_code=${disciplineCode}&organization_id=${epcmOrgId}`;
    console.log('Making request to:', url);
    
    const response = await fetch(url);
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', errorText);
      return;
    }
    
    const result = await response.json();
    console.log('API Response:', JSON.stringify(result, null, 2));
    
    if (result.data && result.data.length > 0) {
      console.log('✅ SUCCESS: Found', result.data.length, 'document types');
      result.data.forEach((type, index) => {
        console.log(`  ${index + 1}. ${type.document_type} (${type.document_type_code})`);
      });
    } else {
      console.log('❌ PROBLEM: No document types returned');
    }
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

// Run the test
testDocumentTypesAPI()
  .then(() => {
    console.log('Test completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Test failed:', error);
    process.exit(1);
  });
