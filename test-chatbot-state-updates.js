/**
 * Test ChatbotBase State Updates
 * This test verifies if React state updates are working properly in ChatbotBase
 */

import fs from 'fs';

// Create a test HTML page to verify ChatbotBase state updates
const testHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>ChatbotBase State Update Test</title>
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
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .test-section {
            margin: 20px 0;
            padding: 15px;
            border: 1px solid #ddd;
            border-radius: 5px;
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
        .log-output {
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 5px;
            padding: 10px;
            font-family: monospace;
            font-size: 12px;
            max-height: 300px;
            overflow-y: auto;
            margin: 10px 0;
        }
        .message-preview {
            border: 1px solid #ccc;
            padding: 10px;
            margin: 5px 0;
            border-radius: 5px;
            background: #f9f9f9;
        }
        .user-message { background: #e3f2fd; }
        .assistant-message { background: #f3e5f5; }
        .streaming-message { 
            background: #fff3e0; 
            border-left: 4px solid #ff9800;
        }
    </style>
</head>
<body>
    <div class="test-container">
        <h1>🔍 ChatbotBase State Update Test</h1>
        <p>This test simulates the ChatbotBase state update issue by directly testing React state management patterns.</p>
        
        <div class="test-section">
            <h2>📊 State Update Simulation</h2>
            <p>Testing the same state update patterns used in ChatbotBase:</p>
            <button class="test-button" onclick="simulateStreamingMessage()">
                📡 Simulate Streaming Message
            </button>
            <button class="test-button" onclick="simulateCompleteMessage()">
                ✅ Simulate Complete Message
            </button>
            <button class="test-button" onclick="clearMessages()">
                🗑️ Clear Messages
            </button>
            
            <div class="log-output" id="logOutput"></div>
            
            <h3>Current Messages State:</h3>
            <div id="messagesDisplay"></div>
        </div>
        
        <div class="test-section">
            <h2>🔌 WebSocket Event Simulation</h2>
            <p>Testing ChatbotBase CustomEvent handling:</p>
            <button class="test-button" onclick="simulateWebSocketConnection()">
                🔗 Simulate WebSocket Connect
            </button>
            <button class="test-button" onclick="simulateStreamingUpdate()">
                📨 Simulate streaming_update Event
            </button>
            <button class="test-button" onclick="simulateStreamingComplete()">
                🏁 Simulate streaming_complete Event
            </button>
        </div>
        
        <div class="test-section">
            <h2>🎯 Direct State Inspection</h2>
            <p>Inspect what happens when we manually trigger the same state updates as ChatbotBase:</p>
            <button class="test-button" onclick="inspectReactState()">
                🔍 Inspect React State Behavior
            </button>
            <button class="test-button" onclick="testForceReRender()">
                🔄 Test Force Re-render
            </button>
        </div>
    </div>

    <script>
        // Simulate ChatbotBase messages state
        let messagesState = [];
        let renderCount = 0;
        
        function log(message) {
            const output = document.getElementById('logOutput');
            const timestamp = new Date().toLocaleTimeString();
            output.innerHTML += \`[\${timestamp}] \${message}<br>\`;
            output.scrollTop = output.scrollHeight;
            console.log(\`[ChatbotTest] \${message}\`);
        }
        
        function updateMessagesDisplay() {
            const display = document.getElementById('messagesDisplay');
            if (messagesState.length === 0) {
                display.innerHTML = '<p><em>No messages</em></p>';
                return;
            }
            
            display.innerHTML = messagesState.map((msg, idx) => \`
                <div class="message-preview \${msg.role}-message \${msg.isStreaming ? 'streaming-message' : ''}">
                    <strong>[\${idx}] \${msg.role}</strong> 
                    \${msg.isStreaming ? '<span style="color: orange;">[STREAMING]</span>' : ''}
                    <br>
                    \${msg.content.substring(0, 100)}\${msg.content.length > 100 ? '...' : ''}
                    <br>
                    <small>ID: \${msg.id} | \${msg.timestamp}</small>
                </div>
            \`).join('');
        }
        
        function simulateSetMessages(updateFunction) {
            renderCount++;
            log(\`🔄 Render #\${renderCount}: Simulating setMessages call\`);
            
            const prevMessages = [...messagesState];
            log(\`📝 Previous messages count: \${prevMessages.length}\`);
            
            // This simulates the React useState setter function
            const newMessages = updateFunction(prevMessages);
            messagesState = newMessages;
            
            log(\`📝 New messages count: \${newMessages.length}\`);
            log(\`✅ State updated, triggering display refresh\`);
            
            // Update display (this simulates React re-render)
            updateMessagesDisplay();
        }
        
        function simulateStreamingMessage() {
            log(\`🚀 === SIMULATING STREAMING MESSAGE ===\`);
            
            // This replicates the exact logic from ChatbotBase handleWebSocketMessage
            simulateSetMessages(prev => {
                log(\`📊 Analyzing previous messages for streaming update\`);
                
                const lastMessage = prev[prev.length - 1];
                log(\`📊 Last message: \${lastMessage ? \`\${lastMessage.role} [\${lastMessage.isStreaming ? 'STREAMING' : 'COMPLETE'}]\` : 'NONE'}\`);
                
                if (lastMessage && lastMessage.role === 'assistant' && lastMessage.isStreaming) {
                    log(\`✏️ Updating existing streaming message\`);
                    const updatedMessages = [...prev];
                    updatedMessages[updatedMessages.length - 1] = {
                        ...lastMessage,
                        content: lastMessage.content + ' Additional streaming content...',
                        timestamp: new Date().toISOString()
                    };
                    return updatedMessages;
                } else {
                    log(\`➕ Creating new streaming message\`);
                    const newMessage = {
                        id: Date.now(),
                        role: 'assistant',
                        content: 'This is a streaming message with initial content...',
                        isStreaming: true,
                        timestamp: new Date().toISOString()
                    };
                    return [...prev, newMessage];
                }
            });
        }
        
        function simulateCompleteMessage() {
            log(\`🏁 === SIMULATING STREAMING COMPLETE ===\`);
            
            simulateSetMessages(prev => {
                const lastMessage = prev[prev.length - 1];
                
                if (lastMessage && lastMessage.isStreaming) {
                    log(\`✅ Marking streaming message as complete\`);
                    const updatedMessages = [...prev];
                    updatedMessages[updatedMessages.length - 1] = {
                        ...lastMessage,
                        isStreaming: false,
                        timestamp: new Date().toISOString()
                    };
                    return updatedMessages;
                } else {
                    log(\`⚠️ No streaming message found to mark complete\`);
                    return prev;
                }
            });
        }
        
        function clearMessages() {
            log(\`🗑️ Clearing all messages\`);
            messagesState = [];
            updateMessagesDisplay();
        }
        
        function simulateWebSocketConnection() {
            log(\`🔌 Simulating WebSocket connection event\`);
            
            // Simulate the CustomEvent that ChatbotBase listens for
            const event = new CustomEvent('connectToStreamingSession', {
                detail: { sessionId: 'test-session-' + Date.now() }
            });
            
            log(\`📡 Dispatching connectToStreamingSession event\`);
            document.dispatchEvent(event);
            log(\`✅ Event dispatched - ChatbotBase should receive this\`);
        }
        
        function simulateStreamingUpdate() {
            log(\`📨 Simulating streaming_update CustomEvent\`);
            
            const event = new CustomEvent('chatbotMessage', {
                detail: {
                    message: 'Streaming update from WebSocket test',
                    type: 'streaming_update',
                    source: 'streaming'
                }
            });
            
            document.dispatchEvent(event);
            log(\`📡 Dispatched chatbotMessage with streaming_update\`);
        }
        
        function simulateStreamingComplete() {
            log(\`🏁 Simulating streaming_complete CustomEvent\`);
            
            const event = new CustomEvent('chatbotMessage', {
                detail: {
                    message: '',
                    type: 'streaming_complete',
                    source: 'streaming'
                }
            });
            
            document.dispatchEvent(event);
            log(\`📡 Dispatched chatbotMessage with streaming_complete\`);
        }
        
        function inspectReactState() {
            log(\`🔍 === REACT STATE INSPECTION ===\`);
            log(\`Current messages state length: \${messagesState.length}\`);
            log(\`Render count: \${renderCount}\`);
            log(\`DOM messages display elements: \${document.querySelectorAll('.message-preview').length}\`);
            
            messagesState.forEach((msg, idx) => {
                log(\`Message [\${idx}]: \${msg.role} - \${msg.content.substring(0, 30)}... [streaming: \${msg.isStreaming}]\`);
            });
        }
        
        function testForceReRender() {
            log(\`🔄 Testing force re-render\`);
            
            // Add a dummy message to force state change
            simulateSetMessages(prev => {
                const testMessage = {
                    id: Date.now(),
                    role: 'user',  
                    content: 'Test message to force re-render',
                    isStreaming: false,
                    timestamp: new Date().toISOString()
                };
                return [...prev, testMessage];
            });
        }
        
        // Initialize
        log(\`🚀 ChatbotBase State Update Test initialized\`);
        log(\`Ready to test React state management patterns\`);
        updateMessagesDisplay();
    </script>
</body>
</html>
`;

// Write the test file
fs.writeFileSync('test-chatbot-state-debug.html', testHTML);

console.log('🔍 ChatbotBase State Update Test created: test-chatbot-state-debug.html');
console.log('📝 This test will help identify if the issue is:');
console.log('   1. React state management problems');
console.log('   2. CustomEvent handling issues');  
console.log('   3. DOM rendering problems');
console.log('   4. State update timing issues');
console.log('');
console.log('🚀 Open test-chatbot-state-debug.html in a browser to run the tests');
