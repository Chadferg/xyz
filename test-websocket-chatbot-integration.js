/**
 * Test WebSocket-ChatbotBase Integration
 * This test verifies the exact integration point between WebSocket messages and ChatbotBase React state
 */

import fs from 'fs';

const testHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>WebSocket-ChatbotBase Integration Test</title>
    <script type="module">
        // Mock WebSocket Service (simplified version)
        class MockWebSocketService {
            constructor() {
                this.listeners = new Map();
            }
            
            subscribe(type, callback) {
                if (!this.listeners.has(type)) {
                    this.listeners.set(type, new Set());
                }
                this.listeners.get(type).add(callback);
                console.log('[MockWebSocketService] ✅ Subscribed to:', type);
                
                return () => {
                    const callbacks = this.listeners.get(type);
                    if (callbacks) {
                        callbacks.delete(callback);
                        console.log('[MockWebSocketService] 🔄 Unsubscribed from:', type);
                    }
                };
            }
            
            simulateMessage(message) {
                console.log('[MockWebSocketService] 📡 Simulating message:', message);
                
                if (this.listeners.has(message.type)) {
                    this.listeners.get(message.type).forEach(callback => {
                        console.log('[MockWebSocketService] 📤 Calling callback for:', message.type);
                        try {
                            callback(message);
                            console.log('[MockWebSocketService] ✅ Callback executed successfully');
                        } catch (error) {
                            console.error('[MockWebSocketService] ❌ Callback error:', error);
                        }
                    });
                } else {
                    console.warn('[MockWebSocketService] ⚠️ No listeners for:', message.type);
                }
            }
        }
        
        // Create mock service
        window.mockWebSocketService = new MockWebSocketService();
        
        // Mock React useState behavior
        let messagesState = [];
        let setMessagesFunction = null;
        
        function mockSetMessages(updaterFunction) {
            console.log('🔄 [MockReact] setMessages called');
            console.log('🔄 [MockReact] Current state:', messagesState.length, 'messages');
            
            if (typeof updaterFunction === 'function') {
                const newState = updaterFunction([...messagesState]);
                messagesState = newState;
                console.log('🔄 [MockReact] New state:', messagesState.length, 'messages');
                
                // Simulate React re-render
                updateDisplay();
                return newState;
            } else {
                messagesState = updaterFunction;
                updateDisplay();
                return updaterFunction;
            }
        }
        
        // Replicate ChatbotBase WebSocket message handler
        function handleWebSocketMessage(message) {
            console.log('🔌 [ChatbotBase] ========== WEBSOCKET MESSAGE HANDLER START ==========');
            console.log('🔌 [ChatbotBase] handleWebSocketMessage called with:', JSON.stringify(message, null, 2));
            
            try {
                if (message.type === 'streaming_update') {
                    console.log('📡 [ChatbotBase] Processing streaming_update message');
                    
                    mockSetMessages(prev => {
                        console.log('📝 [ChatbotBase] setMessages updater function called');
                        console.log('📝 [ChatbotBase] Previous messages:', prev.length);
                        
                        const lastMessage = prev[prev.length - 1];
                        
                        if (lastMessage && lastMessage.role === 'assistant' && lastMessage.isStreaming) {
                            console.log('📝 [ChatbotBase] ✅ Updating existing streaming message');
                            const updatedMessages = [...prev];
                            updatedMessages[updatedMessages.length - 1] = {
                                ...lastMessage,
                                content: message.content,
                                timestamp: new Date().toISOString()
                            };
                            return updatedMessages;
                        } else {
                            console.log('📝 [ChatbotBase] ✅ Creating new streaming message');
                            const newMessage = {
                                id: Date.now(),
                                role: 'assistant',
                                content: message.content,
                                isStreaming: true,
                                timestamp: new Date().toISOString()
                            };
                            return [...prev, newMessage];
                        }
                    });
                    
                } else if (message.type === 'streaming_complete') {
                    console.log('✅ [ChatbotBase] Processing streaming_complete message');
                    
                    mockSetMessages(prev => {
                        const lastMessage = prev[prev.length - 1];
                        
                        if (lastMessage && lastMessage.isStreaming) {
                            console.log('✅ [ChatbotBase] ✅ Marking streaming message as complete');
                            const updatedMessages = [...prev];
                            updatedMessages[updatedMessages.length - 1] = {
                                ...lastMessage,
                                isStreaming: false,
                                timestamp: new Date().toISOString()
                            };
                            return updatedMessages;
                        }
                        return prev;
                    });
                }
            } catch (error) {
                console.error('💥 [ChatbotBase] ❌ WebSocket message handler error:', error);
            }
            
            console.log('🔌 [ChatbotBase] ========== WEBSOCKET MESSAGE HANDLER END ==========');
        }
        
        function updateDisplay() {
            const display = document.getElementById('messagesDisplay');
            if (!display) return;
            
            if (messagesState.length === 0) {
                display.innerHTML = '<p><em>No messages</em></p>';
                return;
            }
            
            display.innerHTML = messagesState.map((msg, idx) => \`
                <div style="border: 1px solid #ccc; padding: 10px; margin: 5px 0; border-radius: 5px; background: #f9f9f9;">
                    <strong>[\${idx}] \${msg.role}</strong> 
                    \${msg.isStreaming ? '<span style="color: orange;">[STREAMING]</span>' : ''}
                    <br>
                    \${msg.content}
                    <br>
                    <small>ID: \${msg.id} | \${msg.timestamp}</small>
                </div>
            \`).join('');
        }
        
        // Initialize when page loads
        window.addEventListener('load', () => {
            console.log('🚀 WebSocket-ChatbotBase Integration Test initialized');
            
            // Subscribe to WebSocket messages (like ChatbotBase does)
            const unsubscribeStreaming = window.mockWebSocketService.subscribe('streaming_update', handleWebSocketMessage);
            const unsubscribeComplete = window.mockWebSocketService.subscribe('streaming_complete', handleWebSocketMessage);
            
            console.log('✅ Subscribed to WebSocket message types');
            updateDisplay();
        });
        
        // Test functions
        window.testStreamingUpdate = () => {
            console.log('🧪 === TESTING STREAMING UPDATE ===');
            window.mockWebSocketService.simulateMessage({
                type: 'streaming_update',
                content: 'Streaming content from WebSocket test... ' + new Date().toLocaleTimeString(),
                timestamp: new Date().toISOString()
            });
        };
        
        window.testStreamingComplete = () => {
            console.log('🧪 === TESTING STREAMING COMPLETE ===');
            window.mockWebSocketService.simulateMessage({
                type: 'streaming_complete',
                timestamp: new Date().toISOString()
            });
        };
        
        window.clearMessages = () => {
            console.log('🧪 === CLEARING MESSAGES ===');
            messagesState = [];
            updateDisplay();
        };
    </script>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            background: #f0f0f0;
        }
        .test-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 8px;
        }
        .test-button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 5px;
        }
        .test-button:hover {
            background: #0056b3;
        }
    </style>
</head>
<body>
    <div class="test-container">
        <h1>🔗 WebSocket-ChatbotBase Integration Test</h1>
        <p>This test replicates the exact integration between WebSocket messages and ChatbotBase React state.</p>
        
        <h2>🧪 Integration Tests</h2>
        <button class="test-button" onclick="testStreamingUpdate()">
            📡 Test streaming_update Message
        </button>
        <button class="test-button" onclick="testStreamingComplete()">
            ✅ Test streaming_complete Message  
        </button>
        <button class="test-button" onclick="clearMessages()">
            🗑️ Clear Messages
        </button>
        
        <h2>📱 Messages State Display</h2>
        <div id="messagesDisplay"></div>
        
        <h2>📋 Console Output</h2>
        <p>Open browser developer tools (F12) to see detailed logging output.</p>
    </div>
</body>
</html>
`;

fs.writeFileSync('test-websocket-chatbot-integration.html', testHTML);

console.log('🔗 WebSocket-ChatbotBase Integration Test created: test-websocket-chatbot-integration.html');
console.log('📝 This test replicates the exact integration between:');
console.log('   1. WebSocket message reception');
console.log('   2. ChatbotBase handleWebSocketMessage function');
console.log('   3. React useState setMessages calls');  
console.log('   4. UI rendering and display');
console.log('');
console.log('🚀 Open test-websocket-chatbot-integration.html in a browser to run the test');
