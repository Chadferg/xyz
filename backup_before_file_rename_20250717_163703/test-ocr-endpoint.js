import fetch from 'node-fetch';

async function testOCREndpoint() {
  const baseUrl = 'http://localhost:3060'; // Default server port
  const testUrl = `${baseUrl}/api/ocr/test`;
  
  console.log('Testing OCR endpoint:', testUrl);
  
  try {
    const response = await fetch(testUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        provider: 'tesseractJs',
        settings: {
          enabled: true,
          language: 'eng'
        }
      })
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers.raw());
    
    const responseText = await response.text();
    console.log('Response body:', responseText);
    
    // Try to parse as JSON
    try {
      const jsonResponse = JSON.parse(responseText);
      console.log('Parsed JSON:', jsonResponse);
    } catch (parseError) {
      console.log('Failed to parse as JSON:', parseError.message);
      console.log('Response appears to be HTML or other format');
    }
    
  } catch (error) {
    console.error('Error testing OCR endpoint:', error.message);
  }
}

testOCREndpoint();
