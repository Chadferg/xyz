/**
 * Test to identify the exact point where streaming breaks after clicking "Process with Agent"
 * This tests the full chain: Agent Processing → Progress Callbacks → WebSocket → ChatbotBase
 */

const WebSocket = require('ws');
const { GenericCorrespondenceAgent } = require('./client/src/pages/00435-contracts-post-award/components/agents/00435-03-generic-correspondence-agent.js');

async function testActualStreamingIssue() {
    console.log('🔧 TESTING ACTUAL STREAMING ISSUE AFTER "Process with Agent" CLICK');
    console.log('=========================================================');
    
    // Step 1: Start the WebSocket server connection simulation
    const sessionId = 'test-streaming-' + Date.now();
    console.log('📡 1. Testing WebSocket Connection to:', `ws://localhost:3060/api/ws/streaming/${sessionId}`);
    
    let wsConnection;
    try {
        wsConnection = new WebSocket(`ws://localhost:3060/api/ws/streaming/${sessionId}`);
        
        await new Promise((resolve, reject) => {
            wsConnection.on('open', () => {
                console.log('✅ WebSocket connection established');
                resolve();
            });
            wsConnection.on('error', (error) => {
                console.log('❌ WebSocket connection failed:', error.message);
                reject(error);
            });
            setTimeout(() => reject(new Error('Connection timeout')), 5000);
        });
    } catch (error) {
        console.log('💥 ISSUE FOUND: WebSocket server not available');
        console.log('   This means streaming will fail because server is down');
        return;
    }
    
    // Step 2: Test agent initialization and progress callback integration
    console.log('\n📊 2. Testing Agent Initialization and Progress Callbacks');
    
    let progressCallbackCount = 0;
    let progressCallbacks = [];
    
    // Mock progress callback that should mirror what the modal does
    const progressCallback = (step, stepName, data = {}) => {
        progressCallbackCount++;
        progressCallbacks.push({ step, stepName, data, timestamp: Date.now() });
        console.log(`🔄 Progress Callback ${progressCallbackCount}: Step ${step} - ${stepName}`);
        
        // This is what the modal should do - send WebSocket message
        const message = {
            type: 'streaming_update',
            content: `## Processing Step ${step}: ${stepName}`,
            step: step,
            stepName: stepName,
            sessionId: sessionId
        };
        
        console.log('📤 Sending WebSocket message:', JSON.stringify(message, null, 2));
        
        if (wsConnection && wsConnection.readyState === WebSocket.OPEN) {
            wsConnection.send(JSON.stringify(message));
        } else {
            console.log('❌ ISSUE: WebSocket not ready for sending');
        }
    };
    
    // Step 3: Test actual agent processing
    console.log('\n🤖 3. Testing Agent Processing with Progress Callbacks');
    
    try {
        const agent = new GenericCorrespondenceAgent({
            pageId: '00435',
            disciplineCode: 'CONTRACTS',
            projectName: 'test project',
            projectContext: 'test context'
        });
        
        await agent.initialize();
        console.log('✅ Agent initialized successfully');
        
        // Test correspondence processing with progress callback
        const testCorrespondence = "Test correspondence for streaming validation";
        console.log('\n🚀 Starting agent processing...');
        
        const result = await agent.processCorrespondence(testCorrespondence, {
            onProgress: progressCallback
        });
        
        console.log('✅ Agent processing completed');
        console.log('📊 Total progress callbacks received:', progressCallbackCount);
        
        if (progressCallbackCount === 0) {
            console.log('💥 ISSUE FOUND: No progress callbacks were invoked!');
            console.log('   This means the agent is not calling onProgress during processing');
        } else if (progressCallbackCount < 12) {
            console.log('⚠️  ISSUE FOUND: Expected 12 progress callbacks, only got', progressCallbackCount);
            console.log('   Some workflow steps may not be calling onProgress');
        } else {
            console.log('✅ Progress callbacks working correctly');
        }
        
        // Step 4: Verify what should be visible in chatbot
        console.log('\n🔍 4. Expected ChatbotBase Updates:');
        progressCallbacks.forEach((callback, index) => {
            console.log(`   ${index + 1}. ${callback.stepName} (Step ${callback.step})`);
        });
        
    } catch (error) {
        console.log('💥 ISSUE FOUND: Agent processing failed:', error.message);
        console.log('Stack:', error.stack);
    }
    
    // Step 5: Listen for any WebSocket messages that should go to ChatbotBase
    console.log('\n👂 5. Listening for WebSocket messages that ChatbotBase should receive...');
    
    let receivedMessages = 0;
    wsConnection.on('message', (data) => {
        receivedMessages++;
        try {
            const message = JSON.parse(data);
            console.log(`📨 Message ${receivedMessages} received:`, message.type, message.content?.substring(0, 50) + '...');
        } catch (e) {
            console.log(`📨 Message ${receivedMessages} received (raw):`, data.toString());
        }
    });
    
    // Wait a bit to see if any messages arrive
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('\n📋 SUMMARY OF FINDINGS:');
    console.log('- Progress callbacks invoked:', progressCallbackCount);
    console.log('- WebSocket messages received by test client:', receivedMessages);
    
    if (progressCallbackCount > 0 && receivedMessages === 0) {
        console.log('💥 IDENTIFIED ISSUE: Progress callbacks working but WebSocket messages not being sent/received');
        console.log('   The problem is in the WebSocket message transmission between modal and chatbot');
    } else if (progressCallbackCount === 0) {
        console.log('💥 IDENTIFIED ISSUE: Agent not invoking progress callbacks');
        console.log('   The problem is in the agent\'s onProgress callback integration');
    } else if (receivedMessages > 0) {
        console.log('✅ WebSocket streaming appears to be working');
        console.log('   The issue may be in ChatbotBase not displaying the messages');
    }
    
    wsConnection.close();
}

// Run the test
if (require.main === module) {
    testActualStreamingIssue().catch(console.error);
}

module.exports = { testActualStreamingIssue };
