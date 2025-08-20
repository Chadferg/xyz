import WebSocket from 'ws';

/**
 * Test Script: WebSocket Broadcasting Issue Investigation
 * 
 * This test simulates the exact scenario:
 * 1. CorrespondenceReplyModal connects to a session
 * 2. ChatbotBase connects to the SAME session  
 * 3. CorrespondenceReplyModal sends streaming messages
 * 4. Verify ChatbotBase receives the broadcasted messages
 */

async function testStreamingBroadcast() {
  console.log('🧪 [Test] Testing WebSocket Broadcasting Issue');
  console.log('🧪 [Test] ==========================================');
  
  const sessionId = 'test-session-' + Date.now();
  const serverUrl = 'ws://localhost:3060/api/ws/streaming/' + sessionId;
  
  console.log(`🧪 [Test] Session ID: ${sessionId}`);
  console.log(`🧪 [Test] Server URL: ${serverUrl}`);
  
  let modalConnection = null;
  let chatbotConnection = null;
  
  return new Promise((resolve, reject) => {
    let modalConnected = false;
    let chatbotConnected = false;
    let messagesReceived = [];
    
    // Connection 1: Simulate CorrespondenceReplyModal
    console.log('🔌 [Test] Creating Modal connection...');
    modalConnection = new WebSocket(serverUrl);
    
    modalConnection.on('open', () => {
      console.log('✅ [Test] Modal connection established');
      modalConnected = true;
      
      // Connection 2: Simulate ChatbotBase (same session)
      console.log('🔌 [Test] Creating ChatbotBase connection...');
      chatbotConnection = new WebSocket(serverUrl);
      
      chatbotConnection.on('open', () => {
        console.log('✅ [Test] ChatbotBase connection established');
        chatbotConnected = true;
        
        // Both connections established - start test
        setTimeout(() => {
          console.log('📤 [Test] Modal sending streaming message...');
          const testMessage = {
            type: 'streaming_update',
            content: 'Test progress update from modal',
            step: 1,
            stepName: 'Test Step',
            sessionId: sessionId
          };
          
          modalConnection.send(JSON.stringify(testMessage));
          console.log('📤 [Test] Message sent from Modal');
          
          // Wait for potential message reception
          setTimeout(() => {
            console.log('📊 [Test] Test Results:');
            console.log(`  - Modal connected: ${modalConnected}`);
            console.log(`  - ChatbotBase connected: ${chatbotConnected}`);
            console.log(`  - Messages received by ChatbotBase: ${messagesReceived.length}`);
            
            if (messagesReceived.length > 0) {
              console.log('✅ [Test] Broadcasting is working!');
              messagesReceived.forEach((msg, i) => {
                console.log(`  Message ${i + 1}: ${msg.type} - ${msg.content?.substring(0, 50)}...`);
              });
            } else {
              console.log('❌ [Test] No messages received by ChatbotBase - broadcasting issue confirmed');
            }
            
            // Cleanup
            modalConnection.close();
            chatbotConnection.close();
            resolve(messagesReceived);
          }, 2000);
          
        }, 500);
      });
      
      chatbotConnection.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          console.log('📨 [Test] ChatbotBase received message:', message.type);
          
          if (message.type !== 'connection_established') {
            messagesReceived.push(message);
            console.log('✅ [Test] Streaming message received by ChatbotBase!');
          }
        } catch (error) {
          console.error('❌ [Test] Error parsing message:', error);
        }
      });
      
      chatbotConnection.on('error', (error) => {
        console.error('❌ [Test] ChatbotBase connection error:', error);
        reject(error);
      });
    });
    
    modalConnection.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log('📨 [Test] Modal received message:', message.type);
      } catch (error) {
        console.error('❌ [Test] Modal message parse error:', error);
      }
    });
    
    modalConnection.on('error', (error) => {
      console.error('❌ [Test] Modal connection error:', error);
      reject(error);
    });
    
    // Timeout safety
    setTimeout(() => {
      console.log('⏰ [Test] Test timeout - cleaning up');
      if (modalConnection) modalConnection.close();
      if (chatbotConnection) chatbotConnection.close();
      resolve([]);
    }, 10000);
  });
}

// Run the test
testStreamingBroadcast()
  .then((results) => {
    console.log('🏁 [Test] Test completed');
    console.log('🏁 [Test] Results summary:', results.length, 'messages received');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 [Test] Test failed:', error);
    process.exit(1);
  });
