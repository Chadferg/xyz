// Final verification test for chatbot auto-open functionality
console.log('=== Final Chatbot Auto-Open Test ===');

// Test function to verify chatbot behavior
async function testChatbotAutoOpen() {
  console.log('Testing chatbot auto-open functionality...');
  
  // Find the document chatbot container
  const chatbotContainer = document.querySelector('.document-chatbot-container');
  console.log('Document chatbot container found:', !!chatbotContainer);
  
  if (!chatbotContainer) {
    console.error('❌ Document chatbot container not found');
    return;
  }
  
  // Check initial state
  console.log('Initial chatbot state check...');
  const initialToggle = document.querySelector('.document-chat-toggle-button');
  const initialWindow = document.querySelector('.document-chat-window');
  console.log('Initial toggle button found:', !!initialToggle);
  console.log('Initial chat window visible:', !!initialWindow);
  
  // Send a test message that should auto-open the chat
  console.log('Sending test message to trigger auto-open...');
  const testMessage = `## 🧪 Auto-Open Test
  
This message should automatically open the chatbot window.
  
**Expected Behavior:** 
- Chatbot window should open automatically
- Message should appear in the chat
- No manual intervention required
  
Testing auto-open functionality on port 3060...`;

  const testEvent = new CustomEvent('chatbotMessage', {
    detail: {
      message: testMessage,
      type: 'user'
    }
  });
  
  chatbotContainer.dispatchEvent(testEvent);
  console.log('✅ Test message dispatched');
  
  // Wait a moment for the auto-open to occur
  await new Promise(resolve => setTimeout(resolve, 200));
  
  // Check if chat is now open
  const updatedWindow = document.querySelector('.document-chat-window');
  const isVisible = !!updatedWindow && window.getComputedStyle(updatedWindow).display !== 'none';
  console.log('Chat window visibility after message:', isVisible);
  
  if (isVisible) {
    console.log('✅ SUCCESS: Chatbot auto-opened correctly!');
  } else {
    console.log('⚠️  WARNING: Chatbot did not auto-open. Trying manual toggle...');
    
    // Try manual toggle as fallback
    const toggleEvent = new CustomEvent('toggleChat');
    chatbotContainer.dispatchEvent(toggleEvent);
    
    await new Promise(resolve => setTimeout(resolve, 100));
    const finalWindow = document.querySelector('.document-chat-window');
    const finalVisible = !!finalWindow && window.getComputedStyle(finalWindow).display !== 'none';
    console.log('Chat window visibility after manual toggle:', finalVisible);
    
    if (finalVisible) {
      console.log('✅ SUCCESS: Chatbot opened with manual toggle');
    } else {
      console.log('❌ FAILURE: Chatbot did not open even with manual toggle');
    }
  }
  
  // Send completion message
  const completionMessage = `## ✅ Auto-Open Test Complete
  
**Result:** ${isVisible ? 'PASSED - Auto-open working' : 'FAILED - Auto-open not working'}
  
This test verifies that the chatbot automatically opens when receiving messages from external sources like the Correspondence Reply modal.`;

  const completionEvent = new CustomEvent('chatbotMessage', {
    detail: {
      message: completionMessage,
      type: 'assistant'
    }
  });
  
  chatbotContainer.dispatchEvent(completionEvent);
  console.log('✅ Completion message sent to chatbot');
  
  console.log('=== Test Complete ===');
}

// Run the test
testChatbotAutoOpen().catch(console.error);

// Export for potential reuse
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { testChatbotAutoOpen };
}
