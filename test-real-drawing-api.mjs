// Test script to check drawing analysis API endpoint with real PDF
import fs from 'fs';
import path from 'path';

async function testDrawingAPI() {
  try {
    console.log('Testing drawing analysis API with real PDF...');
    
    // Read the actual PDF file
    const pdfBuffer = fs.readFileSync('./dummy-test-document.pdf');
    
    // Create Blob from the PDF buffer
    const testFile1 = new Blob([pdfBuffer], { type: 'application/pdf' });
    testFile1.name = 'dummy-test-document.pdf';
    const testFile2 = new Blob([pdfBuffer], { type: 'application/pdf' });
    testFile2.name = 'dummy-test-document2.pdf';
    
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
    
    if (response.ok) {
      const data = await response.json();
      console.log('Response data:', JSON.stringify(data, null, 2));
    } else {
      const errorText = await response.text();
      console.log('Error response text:', errorText);
    }
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testDrawingAPI();
