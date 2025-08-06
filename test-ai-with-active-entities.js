import fetch from 'node-fetch';
import FormData from 'form-data';

const SERVER_URL = 'http://localhost:3060';

async function testAIWithActiveEntities() {
  console.log('Testing AI Document Analysis with Active Entities...');
  
  try {
    // Create a test document file (Word document this time to avoid OCR complexity)
    const testDocContent = Buffer.from('Contract Agreement\n\nThis is a test contract document for analysis.\n\nProject: Alpha1\nCompany: Company One\nDocument Number: CON-2025-001');
    
    // Create form data
    const formData = new FormData();
    formData.append('file', testDocContent, {
      filename: 'test-contract-agreement.docx',
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    formData.append('options', JSON.stringify({
      extractMetadata: true,
      detectDocumentType: true,
      extractEntities: true,
      confidenceThreshold: 0.7
    }));

    console.log('Sending Word document to /api/ai/document-analysis...');
    
    const response = await fetch(`${SERVER_URL}/api/ai/document-analysis`, {
      method: 'POST',
      body: formData
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      return;
    }

    const result = await response.json();
    console.log('Analysis result:', JSON.stringify(result, null, 2));

    // Check if active entities were used
    if (result.activeEntitiesUsed) {
      console.log('✅ Active entities were successfully loaded and used!');
      console.log('Organization ID:', result.organization.id);
      console.log('Organization Name:', result.organization.name);
      console.log('Project ID:', result.project.id);
      console.log('Project Name:', result.project.name);
    } else {
      console.log('❌ Active entities were not used in the analysis');
    }

  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run the test
testAIWithActiveEntities();
