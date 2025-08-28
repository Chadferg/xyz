// Financial Chatbot Implementation
// Reusable chatbot component for displaying agent interactions

class FinancialChatbot {
    constructor() {
        this.messages = [];
        this.container = null;
        this.messagesContainer = null;
        this.inputContainer = null;
        this.isInitialized = false;
    }

    // Initialize chatbot
    initialize() {
        if (this.isInitialized) return;
        
        this.container = document.getElementById('chatbotContainer');
        this.messagesContainer = document.getElementById('chatMessages');
        this.inputContainer = document.getElementById('chatInput');
        
        if (this.container && this.messagesContainer) {
            this.isInitialized = true;
            console.log('Financial Chatbot initialized');
        }
    }

    // Add message to chat
    addMessage(sender, content, type = 'agent') {
        if (!this.isInitialized) {
            this.initialize();
        }
        
        const message = {
            id: Date.now() + Math.random(),
            sender: sender,
            content: content,
            type: type,
            timestamp: new Date()
        };
        
        this.messages.push(message);
        this.renderMessage(message);
        this.scrollToBottom();
    }

    // Add streaming message (for real-time updates)
    addStreamingMessage(sender, content) {
        if (!this.isInitialized) {
            this.initialize();
        }
        
        // Remove any existing streaming message from this sender
        const existingStreaming = document.querySelector(`.message[data-sender="${sender}"][data-streaming="true"]`);
        if (existingStreaming) {
            existingStreaming.remove();
        }
        
        const messageElement = this.createMessageElement({
            sender: sender,
            content: content,
            type: 'agent',
            isStreaming: true
        });
        
        this.messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
    }

    // Complete streaming message
    completeStreamingMessage(sender, finalContent) {
        const streamingMessage = document.querySelector(`.message[data-sender="${sender}"][data-streaming="true"]`);
        if (streamingMessage) {
            streamingMessage.remove();
        }
        
        this.addMessage(sender, finalContent, 'agent');
    }

    // Render a single message
    renderMessage(message) {
        const messageElement = this.createMessageElement(message);
        this.messagesContainer.appendChild(messageElement);
        this.scrollToBottom();
    }

    // Create message element
    createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.type}-message`;
        messageDiv.setAttribute('data-sender', message.sender);
        if (message.isStreaming) {
            messageDiv.setAttribute('data-streaming', 'true');
        }
        
        const headerDiv = document.createElement('div');
        headerDiv.className = 'message-header';
        headerDiv.textContent = message.sender;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        if (message.isStreaming) {
            contentDiv.className += ' streaming-content';
        }
        contentDiv.textContent = message.content;
        
        messageDiv.appendChild(headerDiv);
        messageDiv.appendChild(contentDiv);
        
        return messageDiv;
    }

    // Scroll to bottom of chat
    scrollToBottom() {
        if (this.messagesContainer) {
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }
    }

    // Clear all messages
    clearMessages() {
        this.messages = [];
        if (this.messagesContainer) {
            this.messagesContainer.innerHTML = '';
        }
    }

    // Get all messages
    getMessages() {
        return this.messages;
    }

    // Add user message
    addUserMessage(content) {
        this.addMessage('User', content, 'user');
    }
}

// Global chatbot instance
let financialChatbot = null;

// Initialize chatbot
function initializeChatbot() {
    financialChatbot = new FinancialChatbot();
    financialChatbot.initialize();
    
    // Expose function globally for other components
    window.addChatMessage = financialChatbot.addMessage.bind(financialChatbot);
    window.addStreamingMessage = financialChatbot.addStreamingMessage.bind(financialChatbot);
    window.completeStreamingMessage = financialChatbot.completeStreamingMessage.bind(financialChatbot);
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FinancialChatbot, initializeChatbot };
}
