import WebSocket from 'ws';

/**
 * Test Script: Session Coordination Investigation
 * 
 * This test simulates the real-world timing scenario:
 * 1. CorrespondenceReplyModal creates session and connects immediately
 * 2. CorrespondenceReplyModal sends "connectToStreamingSession" event
 * 3. ChatbotBase connects to session (with delay like in real browser)
 * 4. CorrespondenceReplyModal starts sending messages
 * 5. Check if ChatbotBase receives them
 */

async function testSessionCoordination() {
  console.log('🧪 [Test] Testing Session Coordination & Timing');
  console.log('🧪 [Test] =============================================');
  
  const sessionId = 'stream-' + Date.now(); // Match actual session ID format
  const serverUrl = 'ws://localhost:3060/api/ws/streaming/' + sessionId;
  
  console.log(`🧪 [Test] Session ID: ${sessionId}`);
  console.log(`🧪 [Test] Server URL: ${serverUrl}`);
  
  let modalConnection = null;
  let chatbotConnection = null;
  
  return new Promise((resolve, reject) => {
    let messagesReceived = [];
    let messagesSent = [];
    
    // Phase 1: Modal connects immediately (like CorrespondenceReplyModal)
    console.log('📱 [Test] Phase 1: Modal connects immediately...');
    modalConnection = new WebSocket(serverUrl);
    
    modalConnection.on('open', () => {
      console.log('✅ [Test] Modal connected to session');
      
      // Phase 2: Simulate the "connectToStreamingSession" event delay
      console.log('📱 [Test] Phase 2: Simulating ChatbotBase connection delay...');
      setTimeout(() => {
        
        // Phase 3: ChatbotBase connects (delayed, like in browser)
        console.log('📱 [Test] Phase 3: ChatbotBase connecting...');
        chatbotConnection = new WebSocket(serverUrl);
        
        chatbotConnection.on('open', () => {
          console.log('✅ [Test] ChatbotBase connected to session');
          
          // Phase 4: Start sending streaming messages (like agent processing)
          console.log('📱 [Test] Phase 4: Starting streaming message sequence...');
          
          const sendMessage = (step, stepName, delay = 500) => {
            setTimeout(() => {
              const message = {
                type: 'streaming_update',
                content: `## 🔄 Processing Step ${step}: ${stepName}\n\nWorkflow progress: ${step}/6 steps completed`,
                step: step,
                stepName: stepName,
                sessionId: sessionId
              };
              
              modalConnection.send(JSON.stringify(message));
              messagesSent.push(message);
              console.log(`📤 [Test] Sent message ${step}: ${stepName}`);
              
              if (step >= 6) {
                // End test after all messages sent
                setTimeout(() => {
                  console.log('📊 [Test] Final Results:');
                  console.log(`  - Messages sent: ${messagesSent.length}`);
                  console.log(`  - Messages received: ${messagesReceived.length}`);
                  console.log(`  - Success rate: ${Math.round((messagesReceived.length / messagesSent.length) * 100)}%`);
                  
                  if (messagesReceived.length === messagesSent.length) {
                    console.log('✅ [Test] Perfect session coordination!');
                  } else if (messagesReceived.length > 0) {
                    console.log('⚠️ [Test] Partial message delivery - timing issue detected');
                  } else {
                    console.log('❌ [Test] No messages delivered - session coordination failed');
                  }
                  
                  modalConnection.close();
                  chatbotConnection.close();
                  resolve(messagesReceived);
                }, 1000);
              }
              
            }, delay);
          };
          
          // Send sequence of messages (like agent workflow)
          sendMessage(1, 'Correspondence Analysis', 100);
          sendMessage(2, 'Identifier Extraction', 200);
          sendMessage(3, 'Document Retrieval', 300);
          sendMessage(4, 'Specialist Agents', 400);
          sendMessage(5, 'Contracts Manager', 500);
          sendMessage(6, 'Response Formatting', 600);
          
        });
        
        chatbotConnection.on('message', (data) => {
          try {
            const message = JSON.parse(data.toString());
            
            if (message.type === 'streaming_update') {
              messagesReceived.push(message);
              console.log(`📨 [Test] ChatbotBase received: Step ${message.step} - ${message.stepName}`);
            } else if (message.type === 'connection_established') {
              console.log('🔌 [Test] ChatbotBase confirmed connection');
            }
          } catch (error) {
            console.error('❌ [Test] Message parse error:', error);
          }
        });
        
        chatbotConnection.on('error', (error) => {
          console.error('❌ [Test] ChatbotBase error:', error);
          reject(error);
        });
        
      }, 200); // 200ms delay to simulate browser event handling
      
    });
    
    modalConnection.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === 'connection_established') {
          console.log('🔌 [Test] Modal confirmed connection');
        }
      } catch (error) {
        console.error('❌ [Test] Modal message parse error:', error);
      }
    });
    
    modalConnection.on('error', (error) => {
      console.error('❌ [Test] Modal connection error:', error);
      reject(error);
    });
    
    // Safety timeout
    setTimeout(() => {
      console.log('⏰ [Test] Safety timeout reached');
      if (modalConnection) modalConnection.close();
      if (chatbotConnection) chatbotConnection.close();
      resolve(messagesReceived);
    }, 15000);
  });
}

// Run the test
testSessionCoordination()
  .then((results) => {
    console.log('🏁 [Test] Session coordination test completed');
    console.log('🏁 [Test] Final results:', results.length, 'messages received');
    
    if (results.length > 0) {
      console.log('🎯 [Test] Session coordination is working properly!');
    } else {
      console.log('🚨 [Test] Session coordination issue detected!');
    }
    
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 [Test] Session coordination test failed:', error);
    process.exit(1);
  });
