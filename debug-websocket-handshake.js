import WebSocket from 'ws';

// Test WebSocket connection with detailed logging
async function testWebSocketConnection() {
  console.log('Testing WebSocket connection...');
  
  const sessionId = 'test-session-123';
  const wsUrl = `ws://localhost:3060/api/ws/streaming/${sessionId}`;
  
  console.log(`Connecting to: ${wsUrl}`);
  
  const ws = new WebSocket(wsUrl);
  
  ws.on('open', () => {
    console.log('✅ WebSocket connection opened successfully');
    
    // Send a test message
    const testMessage = {
      type: 'test',
      message: 'Hello WebSocket server',
      timestamp: new Date().toISOString()
    };
    
    ws.send(JSON.stringify(testMessage));
  });
  
  ws.on('message', (data) => {
    console.log('📨 Received message:', data.toString());
  });
  
  ws.on('error', (error) => {
    console.error('❌ WebSocket error:', error);
  });
  
  ws.on('close', (code, reason) => {
    console.log(`🔌 WebSocket closed - Code: ${code}, Reason: ${reason.toString()}`);
    process.exit(0);
  });
  
  // Close connection after 5 seconds
  setTimeout(() => {
    console.log('Closing connection...');
    ws.close();
  }, 5000);
}

testWebSocketConnection().catch(console.error);
