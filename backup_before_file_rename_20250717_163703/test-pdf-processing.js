import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_URL = 'http://localhost:3001/api/documents/upsert-with-template'; // Assuming your server runs on port 3001
const PDF_FILE_PATH = path.resolve(__dirname, 'dummy-test-document.pdf'); // Path to your dummy PDF

async function testPdfProcessing() {
  try {
    // Check if the PDF file exists
    if (!fs.existsSync(PDF_FILE_PATH)) {
      console.error(`Error: PDF file not found at ${PDF_FILE_PATH}`);
      console.error('Please ensure "dummy-test-document.pdf" exists in the project root.');
      return;
    }

    const formData = new FormData();
    formData.append('file', fs.createReadStream(PDF_FILE_PATH), {
      filename: 'dummy-test-document.pdf',
      contentType: 'application/pdf',
    });
    formData.append('title', 'Test PDF Document');
    formData.append('description', 'This is a test PDF for Flowise processing check.');
    formData.append('store_id', 'YOUR_FLOWISE_DOCUMENT_STORE_UUID'); // IMPORTANT: Replace with an actual Flowise store UUID
    formData.append('discipline', 'contracts');
    formData.append('page_prefix', '00435'); // Example page prefix
    formData.append('metadata', JSON.stringify({ test_upload: true, source: 'test-script' }));

    console.log('Sending PDF to backend for processing...');
    const response = await fetch(API_URL, {
      method: 'POST',
      body: formData,
      headers: formData.getHeaders(),
    });

    const result = await response.json();

    if (response.ok) {
      console.log('✅ PDF processing request successful!');
      console.log('Response:', JSON.stringify(result, null, 2));
      if (result.flowise_status === 'success') {
        console.log('Flowise reported successful embedding.');
        console.log(`Flowise Document ID: ${result.flowise_document_id}`);
      } else {
        console.warn('Flowise embedding status is not "success".');
        console.warn(`Flowise Error: ${result.flowise_error}`);
      }
    } else {
      console.error('❌ PDF processing request failed!');
      console.error(`Status: ${response.status} ${response.statusText}`);
      console.error('Error Response:', JSON.stringify(result, null, 2));
    }
  } catch (error) {
    console.error('An unexpected error occurred during PDF processing test:', error);
  }
}

testPdfProcessing();
