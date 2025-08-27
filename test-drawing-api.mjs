// Test script to check drawing analysis API endpoint
import fs from 'fs';

async function testDrawingAPI() {
  try {
    console.log('Testing drawing analysis API...');
    
    // Create test PDF files using Blob (since File is browser-only)
    const testFile1 = new Blob(['Test PDF content 1'], { type: 'application/pdf' });
    testFile1.name = 'drawing1.pdf';
    const testFile2 = new Blob(['Test PDF content 2'], { type: 'application/pdf' });
    testFile2.name = 'drawing2.pdf';
    
    const formData = new FormData();
    formData.append('file1', testFile1);
    formData.append('file2', testFile2);
    
    console.log('Sending request to: http://localhost:3060/api/agents/drawing-analysis');
    
    const response = await fetch('http://localhost:3060/api/agents/drawing-analysis', {
      method: 'POST',
      body: formData
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    const data = await response.json();
    console.log('Response data:', JSON.stringify(data, null, 2));
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testDrawingAPI();
