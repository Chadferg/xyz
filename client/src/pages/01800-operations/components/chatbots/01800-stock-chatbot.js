import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";

// Import base chatbot CSS
import "../../../../components/chatbots/base/chatbot-base.css";

// Stock Management specific chatbot component based on 00435 design
const StockChatbot = ({
  pageId,
  disciplineCode,
  userId,
  title = "Stock Management Assistant",
  welcomeTitle = "Stock Management Support",
  welcomeMessage = "I'm here to help you manage your inventory, track stock levels, and optimize your supply chain operations.",
  exampleQueries = [
    "Show me items with critical stock levels",
    "What items need reordering this month?",
    "Find all equipment in Warehouse A",
    "Generate stock movement report",
  ],
  themeColor = "#FF8C00",
}) => {
  // Validate required props
  if (!pageId || !disciplineCode || !userId) {
    console.error("StockChatbot: pageId, disciplineCode and userId are required");
    return null;
  }

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [itemCount, setItemCount] = useState(0);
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

  // Load accessible items count when component mounts
  useEffect(() => {
    loadItemCount();
  }, []);

  const loadItemCount = async () => {
    // Mock data for demonstration - in real implementation, this would fetch from API
    setItemCount(12); // Example count based on our sample data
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
      const aiResponse = generateStockResponse(userMessage);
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

  // Generate contextual stock management responses
  const generateStockResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes("critical") || lowerMessage.includes("low stock")) {
      return "I found 2 items with critical stock levels (below 20 units):\n\n• 18\" Truck Tyres - 18 units remaining (Yard 2)\n• Excavator Tyres - 5 units remaining (Yard 1)\n\nThese items should be reordered immediately to avoid project delays.";
    }

    if (lowerMessage.includes("reorder") || lowerMessage.includes("restock")) {
      return "Based on current usage patterns, I recommend reordering:\n\n• Engine Oil 10W-40 - Current: 150 units (needs 100 more)\n• Hydraulic Oil - Current: 100 units (needs 75 more)\n• Brake Fluid - Current: 200 units (needs 50 more)\n\nEstimated reorder cost: $3,250.00";
    }

    if (lowerMessage.includes("warehouse") || lowerMessage.includes("location")) {
      return "Inventory distribution across locations:\n\n• Warehouse A: 3 items (Lubricants primarily)\n• Warehouse B: 3 items (Safety & Lubricants)\n• Warehouse C: 1 item (Formwork)\n• Equipment Yard: 1 item (Heavy equipment)\n• Various Storage Yards: 4 items (Tyres & Materials)";
    }

    if (lowerMessage.includes("supplier") || lowerMessage.includes("vendor")) {
      return "Primary suppliers by category:\n\n🛢️ Lubricants: OilSupplies Ltd (3 products)\n🔧 Tools: ToolMart (2 products)\n⚙️ Equipment: MachineCo (1 product)\n🏗️ Construction Materials: BuildEquip (2 products)\n\nLet me help you contact a specific supplier.";
    }

    if (lowerMessage.includes("report") || lowerMessage.includes("movement")) {
      return "Stock movement analytics:\n\n📈 Items with highest turnover: Safety Helmets, Brake Fluid\n📉 Lowest turnover: Excavator Tyres, Concrete Mixer\n💰 Highest value items: Heavy Equipment category\n🎯 Most critical: Items with less than 20 units remaining";
    }

    return `Hi! I'm your Stock Management Assistant. You asked about "${userMessage}". 

I can help you with:
• Finding items by location or supplier
• Identifying critical and low stock levels  
• Generating reordering recommendations
• Creating movement and financial reports
• Analyzing stock trends and forecasts

What specific aspect of your inventory would you like assistance with?`;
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
        title={`${title} (${itemCount} items in inventory)`}
      >
        <div className="chat-icon">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
          </svg>
        </div>
        <div className="document-count-badge">{itemCount}</div>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="document-chat-window">
          {/* Chat Header */}
          <div className="document-chat-header">
            <div className="chat-title">
              <h3>{title}</h3>
              <span className="document-count">
                {itemCount} items in inventory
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
                <div className="welcome-icon">📦</div>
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
                placeholder="Ask about inventory management..."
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

StockChatbot.propTypes = {
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  title: PropTypes.string,
  welcomeTitle: PropTypes.string,
  welcomeMessage: PropTypes.string,
  exampleQueries: PropTypes.arrayOf(PropTypes.string),
  themeColor: PropTypes.string,
};

export default StockChatbot;
