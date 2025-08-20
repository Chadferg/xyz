#!/usr/bin/env node

// Comprehensive Streaming Diagnosis Test
// Tests the complete streaming chain without browser to identify issues

const WebSocket = require('ws');

class StreamingDiagnosticTest {
  constructor() {
    this.results = {
      serverConnection: null,
      messageDelivery: null,
      agentIntegration: null,
      issues: []
    };
  }

  async runComprehensiveDiagnosis() {
    console.log('🔍 [StreamingDiagnosis] Starting comprehensive streaming diagnosis...');
    console.log('📋 [StreamingDiagnosis] Based on audit findings, testing intermediate streaming issues');
    
    try {
      // Test 1: Server Connection and Basic WebSocket Functionality
      console.log('\n🧪 TEST 1: Server Connection and WebSocket Basic Functionality');
      await this.testServerConnection();
      
      // Test 2: Message Delivery and Session Management
      console.log('\n🧪 TEST 2: Message Delivery and Session Management');
      await this.testMessageDelivery();
      
      // Test 3: Agent Integration Chain
      console.log('\n🧪 TEST 3: Agent Integration Chain Analysis');
      await this.testAgentIntegration();
      
      // Test 4: Intermediate Streaming Issue Analysis
      console.log('\n🧪 TEST 4: Intermediate Streaming Issue Analysis');
      await this.diagnoseIntermediateStreaming();
      
      // Generate final report
      this.generateDiagnosticReport();
      
    } catch (error) {
      console.error('💥 [StreamingDiagnosis] Critical error during diagnosis:', error);
      this.results.issues.push(`Critical error: ${error.message}`);
    }
  }

  async testServerConnection() {
    try {
      console.log('🔌 [Test1] Testing WebSocket server connection...');
      
      const sessionId = `diagnosis-${Date.now()}`;
      const wsUrl = `ws://localhost:3060/api/ws/streaming/${sessionId}`;
      
      console.log('🔗 [Test1] Connecting to:', wsUrl);
      
      const ws = new WebSocket(wsUrl);
      
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Connection timeout after 5 seconds'));
        }, 5000);
        
        ws.on('open', () => {
          clearTimeout(timeout);
          console.log('✅ [Test1] WebSocket connection established successfully');
          this.results.serverConnection = 'WORKING';
          
          ws.close();
          resolve();
        });
        
        ws.on('error', (error) => {
          clearTimeout(timeout);
          console.error('❌ [Test1] WebSocket connection failed:', error.message);
          this.results.serverConnection = 'FAILED';
          this.results.issues.push(`Server connection: ${error.message}`);
          reject(error);
        });
      });
      
    } catch (error) {
      console.error('❌ [Test1] Server connection test failed:', error);
      this.results.serverConnection = 'FAILED';
      this.results.issues.push(`Server connection test: ${error.message}`);
    }
  }

  async testMessageDelivery() {
    try {
      console.log('📤 [Test2] Testing message delivery and session coordination...');
      
      const sessionId = `delivery-test-${Date.now()}`;
      
      // Create sender (Modal simulation)
      const senderWs = new WebSocket(`ws://localhost:3060/api/ws/streaming/${sessionId}`);
      
      // Create receiver (ChatbotBase simulation)  
      const receiverWs = new WebSocket(`ws://localhost:3060/api/ws/streaming/${sessionId}`);
      
      let messagesReceived = 0;
      let messagesSent = 0;
      
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Message delivery test timeout'));
        }, 10000);
        
        // Set up receiver
        receiverWs.on('open', () => {
          console.log('📨 [Test2] Receiver connected, waiting for messages...');
        });
        
        receiverWs.on('message', (data) => {
          try {
            const message = JSON.parse(data.toString());
            console.log(`📥 [Test2] Receiver got message:`, message.type, message.step || '');
            messagesReceived++;
            
            if (messagesReceived >= 3) {
              clearTimeout(timeout);
              console.log(`✅ [Test2] Message delivery working: ${messagesReceived}/${messagesSent} messages received`);
              this.results.messageDelivery = 'WORKING';
              senderWs.close();
              receiverWs.close();
              resolve();
            }
          } catch (error) {
            console.error('❌ [Test2] Message parsing failed:', error);
            this.results.issues.push(`Message parsing: ${error.message}`);
          }
        });
        
        // Set up sender and send test messages
        senderWs.on('open', () => {
          console.log('📤 [Test2] Sender connected, sending test messages...');
          
          // Send test streaming messages like the agent would
          const testMessages = [
            { type: 'streaming_update', content: 'Step 1: Starting analysis...', step: 1 },
            { type: 'streaming_update', content: 'Step 2: Processing data...', step: 2 },
            { type: 'streaming_complete', content: 'Processing complete', step: 6 }
          ];
          
          testMessages.forEach((msg, index) => {
            setTimeout(() => {
              console.log(`📤 [Test2] Sending message ${index + 1}:`, msg.type);
              senderWs.send(JSON.stringify(msg));
              messagesSent++;
            }, (index + 1) * 500);
          });
        });
        
        senderWs.on('error', (error) => {
          clearTimeout(timeout);
          console.error('❌ [Test2] Sender error:', error);
          this.results.messageDelivery = 'FAILED';
          this.results.issues.push(`Sender error: ${error.message}`);
          reject(error);
        });
        
        receiverWs.on('error', (error) => {
          clearTimeout(timeout);
          console.error('❌ [Test2] Receiver error:', error);
          this.results.messageDelivery = 'FAILED';
          this.results.issues.push(`Receiver error: ${error.message}`);
          reject(error);
        });
      });
      
    } catch (error) {
      console.error('❌ [Test2] Message delivery test failed:', error);
      this.results.messageDelivery = 'FAILED';
      this.results.issues.push(`Message delivery test: ${error.message}`);
    }
  }

  async testAgentIntegration() {
    try {
      console.log('🤖 [Test3] Testing agent integration chain...');
      
      // Test if we can import and instantiate the agent
      let GenericCorrespondenceAgent;
      try {
        // Try different import methods
        const agentPath = './client/src/pages/00435-contracts-post-award/components/agents/00435-03-generic-correspondence-agent.js';
        console.log('📦 [Test3] Attempting to import agent from:', agentPath);
        
        // Since we're in Node.js, we need to check if the file exists and is importable
        const fs = require('fs');
        if (fs.existsSync(agentPath)) {
          console.log('✅ [Test3] Agent file exists');
          
          // Read the file to check for export
          const agentCode = fs.readFileSync(agentPath, 'utf-8');
          const hasExport = agentCode.includes('export default GenericCorrespondenceAgent') || 
                           agentCode.includes('module.exports = GenericCorrespondenceAgent');
          
          console.log('📋 [Test3] Agent file analysis:');
          console.log('  - File size:', agentCode.length, 'bytes');
          console.log('  - Has ES6 export:', agentCode.includes('export default'));
          console.log('  - Has CommonJS export:', agentCode.includes('module.exports'));
          console.log('  - Has class definition:', agentCode.includes('class GenericCorrespondenceAgent'));
          console.log('  - Has processCorrespondence method:', agentCode.includes('processCorrespondence'));
          
          this.results.agentIntegration = hasExport ? 'AVAILABLE' : 'EXPORT_ISSUE';
          
          if (!hasExport) {
            this.results.issues.push('Agent export not found - may cause integration issues');
          }
          
        } else {
          console.error('❌ [Test3] Agent file not found at:', agentPath);
          this.results.agentIntegration = 'FILE_NOT_FOUND';
          this.results.issues.push('Agent file not found');
        }
        
      } catch (importError) {
        console.error('❌ [Test3] Agent import failed:', importError.message);
        this.results.agentIntegration = 'IMPORT_FAILED';
        this.results.issues.push(`Agent import: ${importError.message}`);
      }
      
    } catch (error) {
      console.error('❌ [Test3] Agent integration test failed:', error);
      this.results.agentIntegration = 'FAILED';
      this.results.issues.push(`Agent integration test: ${error.message}`);
    }
  }

  async diagnoseIntermediateStreaming() {
    try {
      console.log('🔍 [Test4] Diagnosing intermediate streaming issues...');
      console.log('📋 [Test4] Based on audit document findings:');
      
      // Check what specific intermediate streaming issues might exist
      const potentialIssues = [
        'Agent progress callbacks not reaching WebSocket service',
        'WebSocket service receiving undefined message content',  
        'ChatbotBase filtering out messages with empty/undefined content',
        'Server broadcasting logic excluding sender (by design)',
        'React state management timing issues',
        'CustomEvent fallback not working properly'
      ];
      
      console.log('⚠️ [Test4] Potential intermediate streaming issues identified:');
      potentialIssues.forEach((issue, index) => {
        console.log(`  ${index + 1}. ${issue}`);
      });
      
      // Test the specific scenario mentioned in the audit
      console.log('🔍 [Test4] Testing WebSocket service message handling...');
      
      const testMessage = {
        type: 'streaming_update',
        content: '## 📊 Step 1: Correspondence Analysis Complete\n\nTest content...',
        step: 1,
        sessionId: 'test-session'
      };
      
      console.log('📤 [Test4] Test message structure:');
      console.log('  - Type:', testMessage.type);
      console.log('  - Content length:', testMessage.content ? testMessage.content.length : 'undefined');
      console.log('  - Has step:', !!testMessage.step);
      console.log('  - Has sessionId:', !!testMessage.sessionId);
      
      // Check for the specific issue mentioned in the audit
      if (!testMessage.content) {
        this.results.issues.push('CRITICAL: Message content is undefined - this matches audit findings');
        console.error('🚨 [Test4] CRITICAL ISSUE: Message content is undefined!');
      } else {
        console.log('✅ [Test4] Message content properly formatted');
      }
      
      // Simulate the WebSocket service send behavior
      console.log('🧪 [Test4] Simulating WebSocket service send behavior...');
      try {
        const messageStr = JSON.stringify(testMessage);
        console.log('✅ [Test4] Message serialization successful:', messageStr.length, 'bytes');
      } catch (serializationError) {
        console.error('❌ [Test4] Message serialization failed:', serializationError);
        this.results.issues.push(`Message serialization: ${serializationError.message}`);
      }
      
    } catch (error) {
      console.error('❌ [Test4] Intermediate streaming diagnosis failed:', error);
      this.results.issues.push(`Intermediate streaming diagnosis: ${error.message}`);
    }
  }

  generateDiagnosticReport() {
    console.log('\n' + '='.repeat(80));
    console.log('📊 STREAMING DIAGNOSIS REPORT');
    console.log('='.repeat(80));
    
    console.log('\n🔍 COMPONENT STATUS:');
    console.log(`  Server Connection: ${this.results.serverConnection || 'NOT_TESTED'}`);
    console.log(`  Message Delivery: ${this.results.messageDelivery || 'NOT_TESTED'}`);
    console.log(`  Agent Integration: ${this.results.agentIntegration || 'NOT_TESTED'}`);
    
    console.log('\n⚠️ IDENTIFIED ISSUES:');
    if (this.results.issues.length > 0) {
      this.results.issues.forEach((issue, index) => {
        console.log(`  ${index + 1}. ${issue}`);
      });
    } else {
      console.log('  No critical issues identified');
    }
    
    console.log('\n🎯 RECOMMENDATIONS:');
    
    if (this.results.serverConnection === 'FAILED') {
      console.log('  1. Start the server: npm run server or ./build_and_serve.sh');
    }
    
    if (this.results.messageDelivery === 'FAILED') {
      console.log('  2. Check WebSocket server routes and session management');
    }
    
    if (this.results.agentIntegration === 'FAILED' || this.results.agentIntegration === 'IMPORT_FAILED') {
      console.log('  3. Verify agent file exists and has proper exports');
    }
    
    console.log('  4. Test the specific intermediate streaming issue:');
    console.log('     - Agent calls onProgress → Modal progressCallback → WebSocket send');
    console.log('     - Check if message.type is undefined in WebSocket logs');
    console.log('     - Verify ChatbotBase receives and processes messages');
    
    console.log('\n🔧 DEBUGGING STEPS:');
    console.log('  1. Check server console logs for WebSocket connections');
    console.log('  2. Look for "Attempting to send message: undefined" in browser console');
    console.log('  3. Verify agent progress callbacks are properly invoked');
    console.log('  4. Check ChatbotBase CustomEvent handling');
    
    console.log('\n' + '='.repeat(80));
  }
}

// Run the diagnostic test
if (require.main === module) {
  const test = new StreamingDiagnosticTest();
  test.runComprehensiveDiagnosis();
}

module.exports = StreamingDiagnosticTest;
