import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const SERVER_URL = 'http://localhost:3060';

async function testAIDocumentAnalysis() {
  console.log('Testing AI Document Analysis Endpoint...');
  
  try {
    // Create a simple test image (1x1 pixel PNG)
    const testImageBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z/C/HgAGgwJ/lK3Q6wAAAABJRU5ErkJggg==',
      'base64'
    );
    
    // Create form data
    const formData = new FormData();
    formData.append('file', testImageBuffer, {
      filename: 'test-contract.png',
      contentType: 'image/png'
    });
    formData.append('options', JSON.stringify({
      extractMetadata: true,
      detectDocumentType: true,
      extractEntities: true,
      confidenceThreshold: 0.7
    }));

    console.log('Sending request to /api/ai/document-analysis...');
    
    const response = await fetch(`${SERVER_URL}/api/ai/document-analysis`, {
      method: 'POST',
      body: formData
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      return;
    }

    const result = await response.json();
    console.log('Analysis result:', JSON.stringify(result, null, 2));

    // Test the status endpoint
    console.log('\nTesting status endpoint...');
    const statusResponse = await fetch(`${SERVER_URL}/api/ai/document-analysis/status/test-123`);
    const statusResult = await statusResponse.json();
    console.log('Status result:', JSON.stringify(statusResult, null, 2));

  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run the test
testAIDocumentAnalysis();
