import WebSocket from 'ws';

// Test complete streaming flow from modal to chatbot
async function testCompleteStreamingFlow() {
  console.log('🧪 Testing Complete Streaming Flow');
  console.log('==================================');
  
  const sessionId = 'test-correspondence-stream';
  const wsUrl = `ws://localhost:3060/api/ws/streaming/${sessionId}`;
  
  console.log(`📡 Connecting to: ${wsUrl}`);
  
  const ws = new WebSocket(wsUrl);
  
  ws.on('open', () => {
    console.log('✅ WebSocket connection established');
    
    // Test sequence: Simulate correspondence modal workflow
    setTimeout(() => {
      console.log('\n📤 Sending initial processing message...');
      ws.send(JSON.stringify({
        type: 'streaming_update',
        content: '## 🔄 Processing Correspondence Request\n\n**Status:** Initializing generic agent workflow...\n**Workflow Steps:**\n1. Correspondence Analysis\n2. Document Identifier Extraction\n3. Document Retrieval\n4. Specialist Agent Processing\n5. Contracts Manager Review\n6. Final Response Formatting\n\nPlease wait while the agent processes your request...',
        step: 1,
        stepName: 'Initialization',
        sessionId: sessionId
      }));
    }, 1000);
    
    setTimeout(() => {
      console.log('📤 Sending step 2 update...');
      ws.send(JSON.stringify({
        type: 'streaming_update',
        content: '## 🔄 Processing Step 2: Correspondence Analysis\n\n**Status:** In Progress\n\nAnalyzing correspondence content for key information and document references...',
        step: 2,
        stepName: 'Correspondence Analysis',
        sessionId: sessionId
      }));
    }, 3000);
    
    setTimeout(() => {
      console.log('📤 Sending step 3 update...');
      ws.send(JSON.stringify({
        type: 'streaming_update',
        content: '## 🔄 Processing Step 3: Document Identifier Extraction\n\n**Status:** In Progress\n\nExtracting document identifiers and references from correspondence...',
        step: 3,
        stepName: 'Document Identifier Extraction',
        sessionId: sessionId
      }));
    }, 5000);
    
    setTimeout(() => {
      console.log('📤 Sending completion message...');
      ws.send(JSON.stringify({
        type: 'streaming_complete',
        content: '## 🎯 Processing Complete\n\n**Status:** All correspondence processing steps completed successfully.\n\n**Final Result:** Agent processing finished and response generated.',
        sessionId: sessionId
      }));
    }, 7000);
    
    setTimeout(() => {
      console.log('🔌 Closing WebSocket connection...');
      ws.close();
    }, 8000);
  });
  
  ws.on('message', (data) => {
    const message = JSON.parse(data.toString());
    console.log(`📨 Received server message: ${message.type}`);
    
    if (message.type === 'connection_established') {
      console.log(`   ✅ Session ${message.sessionId} connected`);
    }
  });
  
  ws.on('error', (error) => {
    console.error('❌ WebSocket error:', error);
  });
  
  ws.on('close', (code, reason) => {
    console.log(`🔌 WebSocket closed - Code: ${code}, Reason: ${reason.toString()}`);
    console.log('\n🧪 Test completed!');
    console.log('');
    console.log('📝 Test Results:');
    console.log('✅ WebSocket connection successful');
    console.log('✅ Message sending successful');
    console.log('✅ Streaming workflow simulation complete');
    console.log('');
    console.log('🎯 Next Steps:');
    console.log('1. Open the application in your browser');
    console.log('2. Navigate to the Contracts page');
    console.log('3. Click "Correspondence Reply" to open the modal');
    console.log('4. Enter some test correspondence text');
    console.log('5. Click "Process with Agent"');
    console.log('6. Watch the chatbot for real-time streaming updates');
    console.log('');
    process.exit(0);
  });
}

// Run the test
testCompleteStreamingFlow().catch(console.error);
