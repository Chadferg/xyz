import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import "./01900-procurement-chatbot.css"; // Page-specific CSS file

const ProcurementChatbot = ({
  pageId,
  disciplineCode,
  userId,
  title = "Procurement Assistant",
  welcomeTitle = "Welcome to Procurement Assistant!",
  welcomeMessage = "Ask me anything about your procurement processes, vendor management, and purchasing documents. I can help you track orders, analyze spending patterns, and answer questions about your procurement data.",
  exampleQueries = [
    "What purchase orders were created this month?",
    "Show me pending vendor approvals",
    "Analyze procurement spending trends",
    "Find purchase orders from specific vendor"
  ],
  themeColor = "#FF8C00",
}) => {
  // Validate required props
  if (!pageId || !disciplineCode || !userId) {
    console.error(
      "ProcurementChatbot: pageId, disciplineCode and userId are required"
    );
    return null;
  }
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [procurementData, setProcurementData] = useState({
    totalOrders: 0,
    processedOrders: 0,
    pendingOrders: 0,
    totalAmount: 0
  });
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

  // Load accessible procurement data
  useEffect(() => {
    const loadProcurementData = async () => {
      try {
        // TODO: Implement actual data loading from Supabase
        // This is placeholder data for demonstration
        setProcurementData({
          totalOrders: 18,
          processedOrders: 15,
          pendingOrders: 3,
          totalAmount: 850000
        });
      } catch (error) {
        console.error("Error loading procurement data:", error);
      }
    };
    
    if (isOpen) {
      loadProcurementData();
    }
  }, [isOpen]);

  // Procurement terminology lexicon
  const procurementLexicon = {
    "purchase order": "A commercial document issued by a buyer to a seller, indicating types, quantities, and agreed prices for products or services",
    "vendor": "A company or individual that supplies goods or services to another company",
    "rfp": "Request for Proposal - a document that solicits proposals from prospective suppliers",
    "rfq": "Request for Quotation - a document that solicits quotes from prospective suppliers",
    "contract": "A legally binding agreement between a buyer and seller for goods or services",
    "requisition": "A formal request for goods or services to be purchased",
    "invoice": "A commercial document that itemizes a transaction between a buyer and seller",
    "payment": "Transfer of money in exchange for goods or services",
    "reconciliation": "Process of comparing and matching procurement records",
    "expenditure": "Money spent on goods or services",
    "budget": "Financial plan for expected procurement spending",
    "procurement": "The process of finding, agreeing terms and acquiring goods, services or works from an external source"
  };

  // Purchase order status query handlers
  const handlePurchaseOrderQuery = async (query) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes("status") || lowerQuery.includes("pending")) {
      return `I found ${procurementData.pendingOrders} pending purchase orders requiring attention. Would you like me to show you the details?`;
    } else if (lowerQuery.includes("processed") || lowerQuery.includes("completed")) {
      return `You have ${procurementData.processedOrders} processed purchase orders this period with a total value of R${procurementData.totalAmount.toLocaleString()}.`;
    } else if (lowerQuery.includes("total") || lowerQuery.includes("amount")) {
      return `The total purchase order value processed is R${procurementData.totalAmount.toLocaleString()} across ${procurementData.totalOrders} orders.`;
    }
    
    return null;
  };

  // Vendor management workflows
  const handleVendorManagement = async (query) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes("vendor") && (lowerQuery.includes("approve") || lowerQuery.includes("approval"))) {
      return "Starting vendor approval process...\n\nI can help you manage vendor approvals by:\n1. Reviewing vendor documentation and credentials\n2. Checking compliance requirements\n3. Tracking approval status\n\nWould you like me to show you the pending vendor approvals?";
    } else if (lowerQuery.includes("vendor") && lowerQuery.includes("performance")) {
      return "I can help analyze vendor performance by:\n• Tracking delivery times and quality\n• Monitoring compliance with contract terms\n• Evaluating cost-effectiveness\n• Identifying top-performing vendors\n\nWould you like me to generate a vendor performance report?";
    }
    
    return null;
  };

  // Multi-modal response system
  const generateMultiModalResponse = (query) => {
    const lowerQuery = query.toLowerCase();
    const responses = [];
    
    // Procurement terminology responses
    Object.keys(procurementLexicon).forEach(term => {
      if (lowerQuery.includes(term)) {
        responses.push(`**${term.toUpperCase()}:** ${procurementLexicon[term]}`);
      }
    });
    
    // Data-driven responses
    if (lowerQuery.includes("order") && lowerQuery.includes("count")) {
      responses.push(`📊 **Procurement Statistics:**\n• Total Orders: ${procurementData.totalOrders}\n• Processed: ${procurementData.processedOrders}\n• Pending: ${procurementData.pendingOrders}`);
    }
    
    // Action-oriented responses
    if (lowerQuery.includes("process") || lowerQuery.includes("create")) {
      responses.push("📁 **Purchase Order Processing Available:**\nClick the 'Create Purchase Order' button to generate new purchase orders and track procurement activities.");
    }
    
    return responses;
  };

  // Simulate API call to procurement assistant
  const sendProcurementMessage = async (message) => {
    setIsLoading(true);
    
    try {
      // Check for specific procurement queries
      const orderResponse = await handlePurchaseOrderQuery(message);
      if (orderResponse) {
        return orderResponse;
      }
      
      const vendorResponse = await handleVendorManagement(message);
      if (vendorResponse) {
        return vendorResponse;
      }
      
      // Generate multi-modal responses
      const multiModalResponses = generateMultiModalResponse(message);
      if (multiModalResponses.length > 0) {
        return multiModalResponses.join("\n\n");
      }
      
      // Default procurement assistant response
      const responses = [
        "I can help you process purchase orders, track vendor performance, and analyze procurement data. What would you like to know?",
        "For purchase order processing, you can create new orders and I'll help track their status.",
        "I can provide summaries of your procurement spending patterns and help identify cost-saving opportunities.",
        "Would you like me to help you create a new purchase order or analyze existing procurement data?"
      ];
      
      return responses[Math.floor(Math.random() * responses.length)];
      
    } catch (error) {
      console.error("Error in procurement chatbot:", error);
      return "I'm having trouble processing your request. Please try again or contact support.";
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: "user",
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await sendProcurementMessage(inputMessage);
      
      const botMessage = {
        id: Date.now() + 1,
        text: response,
        sender: "bot",
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        text: "Sorry, I encountered an error processing your request.",
        sender: "bot",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearConversation = () => {
    setMessages([]);
    setConversationId(null);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="procurement-chatbot-container">
      {!isOpen ? (
      <button
        className="chatbot-toggle-btn"
        onClick={toggleChat}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          width: "50px",
          height: "50px",
          borderRadius: "50%",
          backgroundColor: themeColor,
          color: "white",
          border: "none",
          cursor: "pointer",
          fontSize: "24px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        💬
      </button>
      ) : (
        <div
          className="chatbot-window"
          style={{
            position: "fixed",
            bottom: "100px",
            right: "20px",
            width: "calc(100vw - 30px)",
            height: "85vh",
            backgroundColor: "white",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
            display: "flex",
            flexDirection: "column",
            zIndex: 1000,
            border: "1px solid #e0e0e0",
            maxWidth: "400px",
          }}
        >
          {/* Header */}
          <div
            className="chatbot-header"
            style={{
              backgroundColor: themeColor,
              color: "white",
              padding: "16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTopLeftRadius: "12px",
              borderTopRightRadius: "12px",
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: "18px" }}>{title}</h3>
              <p style={{ margin: "4px 0 0 0", fontSize: "12px", opacity: 0.9 }}>
                Procurement Assistant
              </p>
            </div>
            <div>
              <button
                onClick={clearConversation}
                style={{
                  background: "none",
                  border: "none",
                  color: "white",
                  cursor: "pointer",
                  fontSize: "14px",
                  marginRight: "12px",
                  padding: "4px 8px",
                }}
                title="Clear conversation"
              >
                🗑️
              </button>
              <button
                onClick={toggleChat}
                style={{
                  background: "none",
                  border: "none",
                  color: "white",
                  cursor: "pointer",
                  fontSize: "20px",
                  padding: "4px 8px",
                }}
                title="Close chat"
              >
                ×
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            className="chatbot-messages"
            style={{
              flex: 1,
              padding: "16px",
              overflowY: "auto",
              backgroundColor: "#f8f9fa",
            }}
          >
            {messages.length === 0 ? (
              <div
                className="welcome-message"
                style={{
                  textAlign: "center",
                  color: "#666",
                  padding: "20px",
                  fontStyle: "italic",
                }}
              >
                <h4>{welcomeTitle}</h4>
                <p>{welcomeMessage}</p>
                <div style={{ marginTop: "16px" }}>
                  <p>
                    <strong>Try asking:</strong>
                  </p>
                  <ul
                    style={{
                      textAlign: "left",
                      fontSize: "14px",
                      paddingLeft: "20px",
                    }}
                  >
                    {exampleQueries.map((query, index) => (
                      <li key={index} style={{ marginBottom: "8px" }}>
                        "{query}"
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`message ${message.sender}`}
                  style={{
                    marginBottom: "12px",
                    display: "flex",
                    flexDirection:
                      message.sender === "user" ? "row-reverse" : "row",
                  }}
                >
                  <div
                    className="message-avatar"
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      backgroundColor:
                        message.sender === "user" ? "#007bff" : themeColor,
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "14px",
                      fontWeight: "bold",
                      marginRight: message.sender === "user" ? "0" : "12px",
                      marginLeft: message.sender === "user" ? "12px" : "0",
                    }}
                  >
                    {message.sender === "user" ? "U" : "🤖"}
                  </div>
                  <div
                    className="message-content"
                    style={{
                      maxWidth: "70%",
                      padding: "12px 16px",
                      borderRadius: "18px",
                      backgroundColor:
                        message.sender === "user" ? "#007bff" : "#e9ecef",
                      color: message.sender === "user" ? "white" : "#333",
                      fontSize: "14px",
                      lineHeight: "1.4",
                    }}
                  >
                    {message.text}
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div
                className="message bot"
                style={{
                  marginBottom: "12px",
                  display: "flex",
                  flexDirection: "row",
                }}
              >
                <div
                  className="message-avatar"
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    backgroundColor: themeColor,
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "14px",
                    fontWeight: "bold",
                    marginRight: "12px",
                  }}
                >
                  🤖
                </div>
                <div
                  className="message-content"
                  style={{
                    maxWidth: "70%",
                    padding: "12px 16px",
                    borderRadius: "18px",
                    backgroundColor: "#e9ecef",
                    color: "#333",
                    fontSize: "14px",
                  }}
                >
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div
            className="chatbot-input"
            style={{
              padding: "16px",
              borderTop: "1px solid #e0e0e0",
              backgroundColor: "white",
              borderBottomLeftRadius: "12px",
              borderBottomRightRadius: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "flex-end",
              }}
            >
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about purchase orders, vendors, or procurement data..."
                style={{
                  flex: 1,
                  padding: "12px",
                  border: "1px solid #ddd",
                  borderRadius: "20px",
                  resize: "none",
                  fontSize: "14px",
                  minHeight: "24px",
                  maxHeight: "120px",
                  outline: "none",
                }}
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isLoading}
                style={{
                  padding: "12px 20px",
                  backgroundColor: themeColor,
                  color: "white",
                  border: "none",
                  borderRadius: "20px",
                  cursor: isLoading ? "not-allowed" : "pointer",
                  opacity: !inputMessage.trim() || isLoading ? 0.5 : 1,
                  fontSize: "14px",
                  fontWeight: "600",
                }}
              >
                {isLoading ? "..." : "Send"}
              </button>
            </div>
            <div
              style={{
                marginTop: "8px",
                fontSize: "12px",
                color: "#666",
                textAlign: "center",
              }}
            >
              Procurement Assistant v1.0
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

ProcurementChatbot.propTypes = {
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  title: PropTypes.string,
  welcomeTitle: PropTypes.string,
  welcomeMessage: PropTypes.string,
  exampleQueries: PropTypes.arrayOf(PropTypes.string),
  themeColor: PropTypes.string,
};

export default ProcurementChatbot;
