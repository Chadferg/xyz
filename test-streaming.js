// Test script to verify streaming functionality
console.log('=== Streaming Test ===');

// Test if we can find the document chatbot
const chatbotContainer = document.querySelector('.document-chatbot-container');
console.log('Document chatbot container found:', !!chatbotContainer);

if (chatbotContainer) {
  // Test sending a message to the chatbot
  console.log('Testing chatbot message dispatch...');
  
  const testMessage = `## 🧪 Streaming Test Message

This is a test message to verify that streaming is working properly on port 3060.

**Test Status:** ✅ Streaming test in progress
**Expected Result:** This message should appear in the chatbot immediately
**Next Step:** Verify that the message appears in the chat interface`;

  const testEvent = new CustomEvent('chatbotMessage', {
    detail: {
      message: testMessage,
      type: 'user'
    }
  });
  
  chatbotContainer.dispatchEvent(testEvent);
  console.log('Test message dispatched to chatbot');
  
  // Test toggle event
  setTimeout(() => {
    const toggleEvent = new CustomEvent('toggleChat');
    chatbotContainer.dispatchEvent(toggleEvent);
    console.log('Chat toggle event dispatched');
  }, 500);
  
  console.log('✅ Streaming test completed - check the chatbot interface');
} else {
  console.log('❌ Document chatbot container not found');
}

console.log('=== Test Complete ===');
