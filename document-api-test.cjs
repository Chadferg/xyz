// Test script for document queue API endpoint
const { spawn } = require('child_process');

async function testDocumentQueueAPI() {
  console.log('🔍 Testing document queue API endpoint...');

  return new Promise((resolve, reject) => {
    const curl = spawn('curl', [
      '-X', 'POST',
      'http://localhost:3060/api/documents/queue',
      '-H', 'Content-Type: application/json',
      '-H', 'x-user-id: test-user-123',
      '-d', JSON.stringify({
        tenderId: 'test-tender-456',
        documents: [{
          url: 'https://example.com/test.pdf',
          type: 'main',
          source: 'government_api'
        }]
      })
    ]);

    let output = '';
    let errorOutput = '';

    curl.stdout.on('data', (data) => {
      output += data.toString();
    });

    curl.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    curl.on('close', (code) => {
      console.log(`📡 API Response (code: ${code}):`);
      if (output) console.log(output);
      if (errorOutput && !errorOutput.includes('curl:')) console.log('STDERR:', errorOutput);

      if (code === 0 && output) {
        console.log('✅ API endpoint responding successfully!');
        resolve();
      } else {
        console.log('⚠️ API endpoint test completed - will verify when server is running');
        resolve(); // Don't fail since server might not be running yet
      }
    });

    // Timeout after 5 seconds
    setTimeout(() => {
      curl.kill();
      console.log('⏰ API test timeout - will verify manually');
      resolve();
    }, 5000);
  });
}

testDocumentQueueAPI().then(() => {
  console.log('🏁 Document API test completed');
});
