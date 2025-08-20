// Debug Streaming Issue - Identify exact failure point
import WebSocket from 'ws';

console.log('🔍 STREAMING ISSUE DEBUG - Step by Step Analysis');
console.log('===============================================');

async function debugStreamingIssue() {
    const sessionId = 'debug-stream-' + Date.now();
    console.log(`\n1. Testing WebSocket Connection to session: ${sessionId}`);
    
    try {
        const ws = new WebSocket(`ws://localhost:3060/api/ws/streaming/${sessionId}`);
        
        ws.on('open', () => {
            console.log('✅ WebSocket connection established');
            
            console.log('\n2. Testing message sending...');
            const testMessage = {
                type: 'streaming_update',
                content: 'Test streaming message',
                step: 1,
                stepName: 'Test Step',
                sessionId: sessionId,
                timestamp: new Date().toISOString()
            };
            
            ws.send(JSON.stringify(testMessage));
            console.log('📤 Test message sent:', testMessage);
            
            // Wait for response
            setTimeout(() => {
                console.log('\n3. Testing if message was received by server...');
                ws.close();
            }, 2000);
        });
        
        ws.on('message', (data) => {
            console.log('📥 Received message from server:', data.toString());
        });
        
        ws.on('error', (error) => {
            console.error('❌ WebSocket error:', error);
        });
        
        ws.on('close', (code, reason) => {
            console.log(`🔌 WebSocket closed: ${code} - ${reason}`);
            
            console.log('\n===============================================');
            console.log('🎯 DIAGNOSIS QUESTIONS:');
            console.log('1. Did WebSocket connect successfully? (Check above)');
            console.log('2. Was test message sent without errors? (Check above)');
            console.log('3. Did server receive and process message? (Check server logs)');
            console.log('4. Are there any errors in browser console during agent processing?');
            console.log('5. Is ChatbotBase actually subscribed to WebSocket messages?');
            console.log('===============================================');
            
            process.exit(0);
        });
        
    } catch (error) {
        console.error('❌ Failed to create WebSocket connection:', error);
        process.exit(1);
    }
}

debugStreamingIssue();
