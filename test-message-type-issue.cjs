#!/usr/bin/env node

// Test to reproduce the exact issue where message.type is undefined
// This will help us identify where the message object is getting malformed

console.log('🔍 [MessageTypeTest] Testing message.type undefined issue...');

// Test 1: Simulate the exact message structure from CorrespondenceReplyModal
function testModalMessageStructure() {
  console.log('\n🧪 TEST 1: Modal Message Structure');
  
  const sessionId = 'test-session-123';
  const step = 1;
  const cleanStepName = 'Test Step';
  const progressMessage = '## 🔄 Processing Step 1: Test Step';
  
  const wsMessage = {
    type: 'streaming_update',
    content: progressMessage,
    step: step,
    stepName: cleanStepName,
    sessionId: sessionId,
    timestamp: new Date().toISOString()
  };
  
  console.log('📤 [Test1] Created message object:');
  console.log('  - message:', wsMessage);
  console.log('  - message.type:', wsMessage.type);
  console.log('  - typeof message.type:', typeof wsMessage.type);
  console.log('  - message.type === undefined:', wsMessage.type === undefined);
  
  // Simulate WebSocket service send method logging
  console.log('📤 [Test1] Simulating WebSocket service log:');
  console.log('📤 [Test1] Attempting to send message:', wsMessage.type);
  
  if (wsMessage.type === undefined) {
    console.error('❌ [Test1] FOUND THE ISSUE: message.type is undefined!');
    return false;
  } else {
    console.log('✅ [Test1] Message type is properly defined');
    return true;
  }
}

// Test 2: Check for potential serialization/deserialization issues
function testMessageSerialization() {
  console.log('\n🧪 TEST 2: Message Serialization');
  
  const originalMessage = {
    type: 'streaming_update',
    content: 'Test content',
    step: 1,
    sessionId: 'test-123'
  };
  
  console.log('📤 [Test2] Original message.type:', originalMessage.type);
  
  try {
    // Simulate JSON serialization/deserialization
    const serialized = JSON.stringify(originalMessage);
    console.log('📦 [Test2] Serialized message:', serialized);
    
    const deserialized = JSON.parse(serialized);
    console.log('📦 [Test2] Deserialized message.type:', deserialized.type);
    
    if (deserialized.type === undefined) {
      console.error('❌ [Test2] ISSUE: Serialization broke message.type!');
      return false;
    } else {
      console.log('✅ [Test2] Serialization preserved message.type');
      return true;
    }
  } catch (error) {
    console.error('❌ [Test2] Serialization failed:', error);
    return false;
  }
}

// Test 3: Check for variable scope or closure issues
function testVariableScope() {
  console.log('\n🧪 TEST 3: Variable Scope Issues');
  
  // Simulate the progressCallback function structure
  const progressCallback = (step, stepName, data = {}) => {
    console.log('🔄 [Test3] progressCallback called with:', { step, stepName, data });
    
    const cleanStepName = stepName || `Step ${step}`;
    const progressMessage = `Processing ${cleanStepName}`;
    const sessionId = 'test-session';
    
    // Create message object exactly like in the modal
    const wsMessage = {
      type: 'streaming_update',
      content: progressMessage,
      step: step,
      stepName: cleanStepName,
      sessionId: sessionId,
      timestamp: new Date().toISOString()
    };
    
    console.log('📤 [Test3] Created wsMessage.type:', wsMessage.type);
    
    // Simulate websocketService.send call
    mockWebSocketSend(wsMessage);
  };
  
  const mockWebSocketSend = (message) => {
    console.log('📤 [Test3] mockWebSocketSend called with message.type:', message.type);
    
    if (message.type === undefined) {
      console.error('❌ [Test3] ISSUE: message.type is undefined in send method!');
      return false;
    } else {
      console.log('✅ [Test3] message.type properly passed to send method');
      return true;
    }
  };
  
  // Test the callback
  progressCallback(1, 'Test Analysis', { completed: true });
}

// Test 4: Check for object destructuring issues
function testObjectDestructuring() {
  console.log('\n🧪 TEST 4: Object Destructuring Issues');
  
  const originalMessage = {
    type: 'streaming_update',
    content: 'Test content',
    step: 1
  };
  
  console.log('📤 [Test4] Original message.type:', originalMessage.type);
  
  // Check if there's any destructuring that might cause issues
  const { type, content, step } = originalMessage;
  console.log('📤 [Test4] Destructured type:', type);
  
  const reconstructedMessage = { type, content, step };
  console.log('📤 [Test4] Reconstructed message.type:', reconstructedMessage.type);
  
  if (reconstructedMessage.type === undefined) {
    console.error('❌ [Test4] ISSUE: Destructuring broke message.type!');
    return false;
  } else {
    console.log('✅ [Test4] Destructuring preserved message.type');
    return true;
  }
}

// Test 5: Check for async/await timing issues
async function testAsyncTiming() {
  console.log('\n🧪 TEST 5: Async/Await Timing Issues');
  
  const createMessage = async () => {
    // Simulate some async operation
    await new Promise(resolve => setTimeout(resolve, 10));
    
    return {
      type: 'streaming_update',
      content: 'Async content',
      step: 1
    };
  };
  
  const message = await createMessage();
  console.log('📤 [Test5] Async created message.type:', message.type);
  
  // Simulate immediate send
  console.log('📤 [Test5] Attempting to send message:', message.type);
  
  if (message.type === undefined) {
    console.error('❌ [Test5] ISSUE: Async operation broke message.type!');
    return false;
  } else {
    console.log('✅ [Test5] Async operation preserved message.type');
    return true;
  }
}

// Run all tests
async function runAllTests() {
  console.log('🔍 [MessageTypeTest] Running comprehensive message.type diagnostics...');
  
  const results = [];
  
  results.push(testModalMessageStructure());
  results.push(testMessageSerialization());
  results.push(testVariableScope());
  results.push(testObjectDestructuring());
  results.push(await testAsyncTiming());
  
  console.log('\n' + '='.repeat(80));
  console.log('📊 MESSAGE TYPE TEST RESULTS');
  console.log('='.repeat(80));
  
  const passed = results.filter(r => r === true).length;
  const failed = results.filter(r => r === false).length;
  
  console.log(`✅ Tests Passed: ${passed}`);
  console.log(`❌ Tests Failed: ${failed}`);
  
  if (failed > 0) {
    console.log('\n🚨 CRITICAL ISSUES FOUND:');
    console.log('The message.type undefined issue has been reproduced!');
    console.log('Check the failing tests above for root cause analysis.');
  } else {
    console.log('\n✅ ALL TESTS PASSED:');
    console.log('Message structure appears correct in isolation.');
    console.log('The issue may be in the WebSocket service implementation or browser environment.');
  }
  
  console.log('\n🔧 NEXT STEPS:');
  console.log('1. Check WebSocket service send method implementation');
  console.log('2. Verify browser console logs for actual message.type values');
  console.log('3. Add debug logging to WebSocket service before send operation');
  console.log('='.repeat(80));
}

// Run the tests
if (require.main === module) {
  runAllTests().catch(error => {
    console.error('💥 Test runner failed:', error);
  });
}

module.exports = { testModalMessageStructure, testMessageSerialization };
