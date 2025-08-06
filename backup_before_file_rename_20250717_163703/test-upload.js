import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import FormData from 'form-data';
import fetch from 'node-fetch';
import { spawn, execSync } from 'child_process';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper function to wait for server
async function waitForServer(retries = 15) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch('http://localhost:3000/');
      const data = await response.json();
      if (data.status === 'ok') {
        console.log('Server is ready');
        return true;
      }
    } catch (e) {
      if (i === 0) console.log('Waiting for server to start...');
      process.stdout.write('.');
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  console.log('\nServer failed to respond after', retries, 'attempts');
  throw new Error('Server failed to start');
}

async function uploadAndProcessFile(filePath) {
  try {
    console.log('\nProcessing file:', path.basename(filePath));
    
    // Create form data
    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath));
    formData.append('fileType', 'inspection-document');
    formData.append('companyid', '1');
    formData.append('projectid', '1');
    formData.append('contractid', '1');
    formData.append('contracttypeid', '1');
    formData.append('userrole', '2075_inspection_user');

    // Upload file (using upload-only endpoint that doesn't require Supabase)
    console.log('Uploading file...');
    const uploadResponse = await fetch('http://localhost:3000/api/safety/files/upload-only', {
      method: 'POST',
      body: formData
    });

    if (!uploadResponse.ok) {
      const uploadResult = await uploadResponse.json();
      throw new Error(`Upload failed: ${uploadResult.error}`);
    }

    const uploadResult = await uploadResponse.json();
    console.log('File uploaded successfully:', uploadResult.file.filename);

    // Process with Llama
    console.log('Processing with Llama...');
    const llamaFormData = new FormData();
    llamaFormData.append('file', fs.createReadStream(uploadResult.file.path));
    
    const llamaResponse = await fetch('http://localhost:3000/api/llama/process', {
      method: 'POST',
      body: llamaFormData
    });

    if (!llamaResponse.ok) {
      throw new Error('Llama processing failed');
    }

    const llamaResult = await llamaResponse.json();
    console.log('Llama job started:', llamaResult.id);

    // Get Llama results
    console.log('Getting Llama results...');
    const resultsResponse = await fetch(`http://localhost:3000/api/llama/results/${llamaResult.id}`);
    if (!resultsResponse.ok) {
      throw new Error('Failed to get Llama results');
    }

    const processingResults = await resultsResponse.json();
    console.log('Llama processing complete');
    console.log('Content:', processingResults.content);

    // Save results to local file
    const resultPath = path.join(__dirname, 'parsed_results', path.basename(filePath) + '.json');
    fs.writeFileSync(resultPath, JSON.stringify({
      filename: path.basename(filePath),
      content: processingResults.content,
      embeddings: processingResults.embeddings
    }, null, 2));
    
    console.log('Results saved to:', resultPath);
    return true;
  } catch (error) {
    console.error('Error processing file:', error.message);
    return false;
  }
}

async function testFileUploads() {
  let server = null;
  try {
    // Kill any existing server process
    console.log('Cleaning up...');
    try {
      execSync('pkill -f "node test-server.js"', { stdio: 'ignore' });
      // Wait for process to fully terminate
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      // Ignore errors if no process found
    }

    // Start server
    console.log('Starting server...');
    server = spawn('node', ['test-server.js'], {
      stdio: 'inherit',
      detached: true
    });

    // Wait for server to be ready
    await waitForServer();

    // Get list of PDFs in uploads directory
    const uploadsDir = path.join(__dirname, 'uploads');
    const files = fs.readdirSync(uploadsDir)
      .filter(file => file.toLowerCase().endsWith('.pdf'))
      .map(file => path.join(uploadsDir, file));

    console.log(`Found ${files.length} PDF files to process`);

    // Process each file
    let successCount = 0;
    for (const file of files) {
      const success = await uploadAndProcessFile(file);
      if (success) successCount++;
    }

    console.log(`\nProcessing complete: ${successCount}/${files.length} files processed successfully`);

  } catch (error) {
    console.error('\nError during test:', error.message);
    if (error.stack) console.error('Stack trace:', error.stack);
    process.exit(1);
  } finally {
    if (server) {
      server.kill();
    }
  }
}

// Run the test
testFileUploads();
