import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3062;

// Add CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Create a simple PDF content for testing
const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj

4 0 obj
<<
/Length 44
>>
stream
BT
/F1 12 Tf
100 700 Td
(Test Document for Viewing) Tj
ET
endstream
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000274 00000 n 
0000000369 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
456
%%EOF`;

// Test endpoint that serves a PDF directly
app.get('/test-document/view', (req, res) => {
  console.log('📄 Test document view requested');
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'inline; filename="test-document.pdf"');
  
  // Send the PDF content
  res.send(Buffer.from(pdfContent));
});

// Test endpoint that serves a PDF for download
app.get('/test-document/download', (req, res) => {
  console.log('📥 Test document download requested');
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="test-document.pdf"');
  
  // Send the PDF content
  res.send(Buffer.from(pdfContent));
});

// Test endpoint that returns document metadata
app.get('/test-document/metadata', (req, res) => {
  console.log('📋 Test document metadata requested');
  
  res.json({
    id: 'test-document-123',
    title: 'Test Document for Viewing',
    filename: 'Test Document.pdf',
    size: Buffer.from(pdfContent).length,
    fileType: 'pdf',
    author: 'Test User',
    department: 'it',
    status: 'approved',
    version: '1.0',
    lastModified: new Date().toISOString(),
    description: 'A dummy PDF document for testing the view functionality'
  });
});

app.listen(port, () => {
  console.log(`🚀 Test server running on http://localhost:${port}`);
  console.log(`📄 View test document: http://localhost:${port}/test-document/view`);
  console.log(`📥 Download test document: http://localhost:${port}/test-document/download`);
  console.log(`📋 Document metadata: http://localhost:${port}/test-document/metadata`);
  console.log('\nTo test the frontend integration:');
  console.log('1. Update the DocumentDetailModal to use document ID "test-document-123"');
  console.log('2. Update the view URL to point to this test server');
});
