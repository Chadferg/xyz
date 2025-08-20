/**
 * Comprehensive Streaming Functionality Test via Logs
 * 
 * This script sets up verbose logging for all streaming components
 * Run this in the browser console, then manually trigger the correspondence modal
 */

console.log('🚀 STREAMING TEST SETUP - Starting comprehensive log monitoring...');

// Enable verbose logging for all streaming components
window.__CHATBOT_VERBOSE__ = true;

// 1. Monitor WebSocket Service
const originalWebSocketService = window.websocketService || {};
if (originalWebSocketService.connect) {
    const originalConnect = originalWebSocketService.connect;
    originalWebSocketService.connect = function(sessionId) {
        console.log('🔌 [STREAMING TEST] WebSocket connect called with sessionId:', sessionId);
        return originalConnect.call(this, sessionId).then(result => {
            console.log('✅ [STREAMING TEST] WebSocket connected successfully');
            return result;
        }).catch(error => {
            console.error('❌ [STREAMING TEST] WebSocket connect failed:', error);
            throw error;
        });
    };
}

// 2. Monitor ChatbotBase WebSocket event handling
document.addEventListener('connectToStreamingSession', function(event) {
    console.log('📡 [STREAMING TEST] connectToStreamingSession event received:', event.detail);
});

// 3. Monitor chatbot messages
document.addEventListener('chatbotMessage', function(event) {
    console.log('💬 [STREAMING TEST] chatbotMessage event received:', {
        type: event.detail.type,
        source: event.detail.source,
        messageLength: event.detail.message ? event.detail.message.length : 0,
        messagePreview: event.detail.message ? event.detail.message.substring(0, 100) + '...' : 'No message'
    });
});

// 4. Monitor streaming updates
document.addEventListener('streaming_update', function(event) {
    console.log('🔄 [STREAMING TEST] streaming_update received:', event.detail);
});

// 5. Monitor streaming completion
document.addEventListener('streaming_complete', function(event) {
    console.log('🎯 [STREAMING TEST] streaming_complete received:', event.detail);
});

// 6. Monitor WebSocket messages if available
if (window.websocketService && window.websocketService.send) {
    const originalSend = window.websocketService.send;
    window.websocketService.send = function(message) {
        console.log('📤 [STREAMING TEST] WebSocket message sent:', message);
        return originalSend.call(this, message);
    };
}

// 7. Check for ChatbotBase component
const chatbotContainers = document.querySelectorAll('.document-chatbot-container');
console.log('🤖 [STREAMING TEST] ChatBot containers found:', chatbotContainers.length);

// 8. Monitor modal opening
const originalOpenModal = window.openModal;
if (originalOpenModal) {
    window.openModal = function(...args) {
        console.log('🚪 [STREAMING TEST] Modal opening with args:', args);
        return originalOpenModal.apply(this, args);
    };
}

// 9. Test correspondence agent availability
console.log('🕵️ [STREAMING TEST] Correspondence agent integration available:', 
    typeof window.correspondenceAgentIntegration !== 'undefined');
console.log('🕵️ [STREAMING TEST] Correspondence agent modal available:', 
    typeof window.correspondenceAgentModal !== 'undefined');

// 10. Monitor form submissions
document.addEventListener('submit', function(event) {
    if (event.target.id === 'correspondenceReplyForm') {
        console.log('📝 [STREAMING TEST] Correspondence form submitted');
        // Log form data
        const formData = new FormData(event.target);
        for (let [key, value] of formData.entries()) {
            console.log(`📝 [STREAMING TEST] Form field ${key}:`, value);
        }
    }
});

// 11. Monitor agent processing
const originalProcessCorrespondence = window.GenericCorrespondenceAgent?.prototype?.processCorrespondence;
if (originalProcessCorrespondence) {
    window.GenericCorrespondenceAgent.prototype.processCorrespondence = function(text, options) {
        console.log('🔧 [STREAMING TEST] Agent processing started:', {
            textLength: text.length,
            hasProgressCallback: typeof options?.onProgress === 'function'
        });
        return originalProcessCorrespondence.call(this, text, options).then(result => {
            console.log('✅ [STREAMING TEST] Agent processing completed:', result);
            return result;
        }).catch(error => {
            console.error('❌ [STREAMING TEST] Agent processing failed:', error);
            throw error;
        });
    };
}

console.log('✅ STREAMING TEST SETUP COMPLETE');
console.log('📋 MANUAL TEST INSTRUCTIONS:');
console.log('1. Navigate to Contracts Post-Award page');
console.log('2. Click on Agents tab'); 
console.log('3. Click on "Correspondence Reply" button');
console.log('4. Enter test correspondence text');
console.log('5. Click "Process with Agent" button');
console.log('6. Observe the streaming logs below');
console.log('');
console.log('🔍 Expected log sequence:');
console.log('  → Modal opening');
console.log('  → Form submitted');
console.log('  → connectToStreamingSession event');
console.log('  → WebSocket connect');
console.log('  → Agent processing started');
console.log('  → Multiple streaming_update events');
console.log('  → chatbotMessage events');
console.log('  → streaming_complete event');
console.log('');
console.log('Ready for manual testing! 🎯');
