import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";

// Import base chatbot CSS
import "../../../../components/chatbots/base/chatbot-base.css";

// Scope of Work specific chatbot component based on 00435 design
const ScopeOfWorkChatbot = ({
  pageId,
  disciplineCode,
  userId,
  title = "Scope of Work Assistant",
  welcomeTitle = "Document Management Support",
  welcomeMessage = "I'm here to help you manage scope of work documents, contracts, and project deliverables.",
  exampleQueries = [
    "Show me pending approvals",
    "Find critical priority scopes",
    "Summarize draft documents",
    "Track project progress",
  ],
  themeColor = "#FF8C00",
}) => {
  // Validate required props
  if (!pageId || !disciplineCode || !userId) {
    console.error("ScopeOfWorkChatbot: pageId, disciplineCode and userId are required");
    return null;
  }

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [documentCount, setDocumentCount] = useState(0);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Load accessible documents count when component mounts
  useEffect(() => {
    loadDocumentCount();
  }, []);

  const loadDocumentCount = async () => {
    // Mock data for demonstration - in real implementation, this would fetch from API
    setDocumentCount(8); // Example count based on sample scope data
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage("");
    setIsLoading(true);

    // Add user message to chat
    const newUserMessage = {
      id: Date.now(),
      role: "user",
      content: userMessage,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newUserMessage]);

    // Simulate AI response for demo purposes
    setTimeout(() => {
      const aiResponse = generateScopeResponse(userMessage);
      const aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: aiResponse,
        citations: [],
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1000);
  };

  // Generate contextual scope of work responses
  const generateScopeResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes("pending") || lowerMessage.includes("approval")) {
      return "Based on current scope data, I found:\n\n• 2 scopes are pending approval\n• 3 scopes are in draft status\n• 1 scope requires revision\n\nThe highest priority pending item is the 'Emergency Construction Work Order' which has been awaiting approval for 3 days.";
    }

    if (lowerMessage.includes("critical") || lowerMessage.includes("priority")) {
      return "Critical priority scopes requiring immediate attention:\n\n🔴 CRITICAL: Emergency Repair Work - 2 days until due date\n🔴 HIGH: Equipment Inspection Order - delinquent by 1 day\n🟡 MEDIUM: Monthly Maintenance Scope - due in 5 days\n\nI recommend reviewing these items immediately to ensure project timelines.";
    }

    if (lowerMessage.includes("draft") || lowerMessage.includes("new")) {
      return "Draft scopes available for review:\n\n• New Equipment Procurement Scope (drafted yesterday)\n• Facility Upgrade Order (drafted 3 days ago)\n• Preventive Maintenance Schedule (drafted last week)\n\nThese drafts are ready for your review and approval before assignment to appropriate personnel.";
    }

    if (lowerMessage.includes("progress") || lowerMessage.includes("track")) {
      return "Current project progress summary:\n\n📊 Project Status: 67% complete\n🔄 In Progress: 3 active scopes\n✅ Completed: 2 scopes this month\n⏰ Overdue: 1 scope needs immediate attention\n\nActive items: Security system installation (90% complete), HVAC maintenance (55% complete).";
    }

    if (lowerMessage.includes("project") || lowerMessage.includes("assignment")) {
      return "Project assignment overview:\n\n🏗️ Site Construction: 3 active scopes\n🛠️ Maintenance: 2 preventative scopes\n⚡ Electrical: 1 emergency repair scope\n🔧 Mechanical: 1 equipment upgrade\n\nUnassigned scopes: 1 pending contractor selection.";

    }

    return `Hi! I'm your Scope of Work Assistant. You asked about "${userMessage}".

I can help you with:
• Finding scopes by priority or status
• Tracking project progress and deadlines
• Managing approvals and assignments
• Creating summaries of active work
• Identifying overdue or critical items

What aspect of scope of work management would you like assistance with?`;
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearConversation = async () => {
    setMessages([]);
    setConversationId(null);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="document-chatbot-container">
      {/* Chat Toggle Button */}
      <button
        className="document-chat-toggle-button"
        onClick={toggleChat}
        title={`${title} (${documentCount} documents available)`}
      >
        <div className="chat-icon">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20l4-4h10c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9h-4v-1h4v1zm0-3h-4v-1h4v1H9z" />
          </svg>
        </div>
        <div className="document-count-badge">{documentCount}</div>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="document-chat-window">
          {/* Chat Header */}
          <div className="document-chat-header">
            <div className="chat-title">
              <h3>{title}</h3>
              <span className="document-count">
                {documentCount} scopes tracked
              </span>
            </div>
            <div className="chat-controls">
              <button
                className="clear-button"
                onClick={clearConversation}
                title="Clear conversation"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
              <button
                className="close-button"
                onClick={toggleChat}
                title="Close chat"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="document-chat-messages">
            {messages.length === 0 && (
              <div className="welcome-message">
                <div className="welcome-icon">📄</div>
                <h4>{welcomeTitle}</h4>
                <p>{welcomeMessage}</p>
                {exampleQueries.length > 0 && (
                  <div className="example-queries">
                    <p>
                      <strong>Try asking:</strong>
                    </p>
                    <ul>
                      {exampleQueries.map((query, i) => (
                        <li key={i}>"{query}"</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.role} ${message.isError ? "error" : ""}`}
              >
                <div className="message-avatar">
                  {message.role === 'user' ? (
                    <svg viewBox="0 0 32 32" fill="currentColor">
                      <circle cx="16" cy="16" r="16"/>
                      <circle cx="16" cy="13" r="5" fill="white"/>
                      <circle cx="16" cy="28" r="10" fill="white" opacity="0.8"/>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 32 32" fill="currentColor">
                      <circle cx="16" cy="16" r="16"/>
                      <rect x="10" y="18" width="12" height="8" rx="2" fill="white"/>
                      <circle cx="12" cy="12" r="2.5" fill="white"/>
                      <circle cx="16" cy="12" r="2.5" fill="white"/>
                      <circle cx="20" cy="12" r="2.5" fill="white"/>
                    </svg>
                  )}
                </div>
                <div className="message-wrapper">
                  <div className="message-content">
                    <div className="message-text">{message.content}</div>
                  </div>
                  <div className="message-timestamp">
                    {formatTimestamp(message.timestamp)}
                  </div>
                </div>
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="message assistant loading">
                <div className="message-avatar">
                  <svg viewBox="0 0 32 32" fill="currentColor">
                    <circle cx="16" cy="16" r="16"/>
                    <rect x="10" y="18" width="12" height="8" rx="2" fill="white"/>
                    <circle cx="12" cy="12" r="2.5" fill="white"/>
                    <circle cx="16" cy="12" r="2.5" fill="white"/>
                    <circle cx="20" cy="12" r="2.5" fill="white"/>
                  </svg>
                </div>
                <div className="message-wrapper">
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="document-chat-input">
            <div className="input-container">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about scope of work management..."
                rows="1"
                disabled={isLoading}
              />
              <button
                className="send-button"
                onClick={sendMessage}
                disabled={!inputMessage.trim() || isLoading}
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

ScopeOfWorkChatbot.propTypes = {
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  title: PropTypes.string,
  welcomeTitle: PropTypes.string,
  welcomeMessage: PropTypes.string,
  exampleQueries: PropTypes.arrayOf(PropTypes.string),
  themeColor: PropTypes.string,
};

export default ScopeOfWorkChatbot;
