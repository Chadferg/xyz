// Test script to check drawing analysis API endpoint
const fs = require('fs');
const path = require('path');

async function testDrawingAPI() {
  try {
    console.log('Testing drawing analysis API...');
    
    // Create test PDF files
    const testFile1 = new File(['Test PDF content 1'], 'drawing1.pdf', { type: 'application/pdf' });
    const testFile2 = new File(['Test PDF content 2'], 'drawing2.pdf', { type: 'application/pdf' });
    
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
