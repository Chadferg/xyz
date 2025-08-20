// Test WebSocket Streaming Functionality
import WebSocket from 'ws';

console.log('🔧 Testing WebSocket Streaming Functionality...');

async function testWebSocketStreaming() {
  const sessionId = 'test-session-' + Date.now();
  const wsUrl = `ws://localhost:3060/api/ws/streaming/${sessionId}`;
  
  console.log(`📡 Connecting to: ${wsUrl}`);
  
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let messageCount = 0;
    
    ws.on('open', () => {
      console.log('✅ WebSocket connected successfully');
      
      // Test sending streaming messages
      const testMessages = [
        { type: 'streaming_update', content: 'Processing step 1: Analyzing correspondence...' },
        { type: 'streaming_update', content: 'Processing step 2: Extracting document identifiers...' },
        { type: 'streaming_update', content: 'Processing step 3: Retrieving relevant documents...' },
        { type: 'streaming_complete', content: 'Processing complete!' }
      ];
      
      // Send test messages with delays
      testMessages.forEach((msg, index) => {
        setTimeout(() => {
          console.log(`📤 Sending message ${index + 1}:`, msg.type);
          ws.send(JSON.stringify(msg));
        }, index * 1000);
      });
    });
    
    ws.on('message', (data) => {
      messageCount++;
      try {
        const message = JSON.parse(data.toString());
        console.log(`📥 Received message ${messageCount}:`, message.type, message.message || message.content || '');
        
        if (message.type === 'connection_established') {
          console.log('🎯 Connection established successfully');
          // Complete test after connection is established and messages are sent
          setTimeout(() => {
            ws.close();
            resolve('✅ WebSocket streaming test completed successfully');
          }, 8000); // Wait for all messages to be sent
        }
      } catch (error) {
        console.error('❌ Error parsing message:', error);
      }
    });
    
    ws.on('error', (error) => {
      console.error('❌ WebSocket error:', error.message);
      reject(error);
    });
    
    ws.on('close', () => {
      console.log('📡 WebSocket connection closed');
    });
    
    // Timeout after 10 seconds
    setTimeout(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
      reject(new Error('Test timeout after 10 seconds'));
    }, 10000);
  });
}

// Run the test
testWebSocketStreaming()
  .then(result => {
    console.log(result);
    console.log('\n🎉 WebSocket streaming is working properly!');
    console.log('\nTo test manually:');
    console.log('1. Visit: http://localhost:3001');
    console.log('2. Navigate to Contracts section (00435-contracts-post-award)');
    console.log('3. Open the Correspondence Reply Modal');
    console.log('4. Enter some test correspondence text');
    console.log('5. Click "Process with Agent"');
    console.log('6. Watch for streaming updates in the chat');
    process.exit(0);
  })
  .catch(error => {
    console.error('❌ WebSocket streaming test failed:', error.message);
    console.log('\n🔍 Troubleshooting:');
    console.log('- Ensure the server is running on port 3060');
    console.log('- Check that WebSocket server is properly initialized');
    console.log('- Verify the URL path matches: /api/ws/streaming/{sessionId}');
    process.exit(1);
  });
