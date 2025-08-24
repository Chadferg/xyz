import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import "./01210-financial-chatbot.css"; // Page-specific CSS file

const FinancialChatbot = ({
  pageId,
  disciplineCode,
  userId,
  title = "Financial Assistant",
  welcomeTitle = "Welcome to Financial Assistant!",
  welcomeMessage = "Ask me anything about your invoices, payments, and financial documents. I can help you track expenses, analyze spending patterns, and answer questions about your financial data.",
  exampleQueries = [
    "What invoices were processed this month?",
    "Show me pending payments",
    "Analyze spending trends",
    "Find invoices from specific vendor"
  ],
  themeColor = "#FF8C00",
}) => {
  // Validate required props
  if (!pageId || !disciplineCode || !userId) {
    console.error(
      "FinancialChatbot: pageId, disciplineCode and userId are required"
    );
    return null;
  }
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [financialData, setFinancialData] = useState({
    totalInvoices: 0,
    processedInvoices: 0,
    pendingInvoices: 0,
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

  // Load accessible financial data
  useEffect(() => {
    const loadFinancialData = async () => {
      try {
        // TODO: Implement actual data loading from Supabase
        // This is placeholder data for demonstration
        setFinancialData({
          totalInvoices: 24,
          processedInvoices: 21,
          pendingInvoices: 3,
          totalAmount: 1250000
        });
      } catch (error) {
        console.error("Error loading financial data:", error);
      }
    };
    
    if (isOpen) {
      loadFinancialData();
    }
  }, [isOpen]);

  // Financial terminology lexicon
  const financialLexicon = {
    invoice: "A commercial document that itemizes a transaction between a buyer and a seller",
    payment: "Transfer of money in exchange for goods or services",
    reconciliation: "Process of comparing and matching financial records",
    expenditure: "Money spent on goods or services",
    revenue: "Income generated from business activities",
    budget: "Financial plan for expected income and expenses",
    accrual: "Revenue or expense recorded when incurred, not when paid",
    liability: "Financial obligation or debt",
    asset: "Valuable resource owned by a company",
    equity: "Owner's stake in a company's assets"
  };

  // Invoice status query handlers
  const handleInvoiceQuery = async (query) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes("status") || lowerQuery.includes("pending")) {
      return `I found ${financialData.pendingInvoices} pending invoices requiring attention. Would you like me to show you the details?`;
    } else if (lowerQuery.includes("processed") || lowerQuery.includes("completed")) {
      return `You have ${financialData.processedInvoices} processed invoices this period with a total value of R${financialData.totalAmount.toLocaleString()}.`;
    } else if (lowerQuery.includes("total") || lowerQuery.includes("amount")) {
      return `The total invoice value processed is R${financialData.totalAmount.toLocaleString()} across ${financialData.totalInvoices} invoices.`;
    }
    
    return null;
  };

  // Payment reconciliation workflows
  const handlePaymentReconciliation = async (query) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes("reconcile") || lowerQuery.includes("match")) {
      return "Starting payment reconciliation process...\n\nI can help you match payments to invoices by:\n1. Comparing payment dates with invoice due dates\n2. Verifying amounts match\n3. Identifying discrepancies\n\nWould you like me to run a full reconciliation report?";
    } else if (lowerQuery.includes("discrepancy") || lowerQuery.includes("mismatch")) {
      return "I can help identify payment discrepancies by:\n• Comparing invoice amounts with payment amounts\n• Checking payment dates against due dates\n• Flagging overdue payments\n\nWould you like me to generate a discrepancy report?";
    }
    
    return null;
  };

  // Multi-modal response system
  const generateMultiModalResponse = (query) => {
    const lowerQuery = query.toLowerCase();
    const responses = [];
    
    // Financial terminology responses
    Object.keys(financialLexicon).forEach(term => {
      if (lowerQuery.includes(term)) {
        responses.push(`**${term.toUpperCase()}:** ${financialLexicon[term]}`);
      }
    });
    
    // Data-driven responses
    if (lowerQuery.includes("invoice") && lowerQuery.includes("count")) {
      responses.push(`📊 **Invoice Statistics:**\n• Total Invoices: ${financialData.totalInvoices}\n• Processed: ${financialData.processedInvoices}\n• Pending: ${financialData.pendingInvoices}`);
    }
    
    // Action-oriented responses
    if (lowerQuery.includes("process") || lowerQuery.includes("upload")) {
      responses.push("📁 **Invoice Processing Available:**\nClick the 'Process Invoice' button to upload and analyze new invoices using LlamaParser technology.");
    }
    
    return responses;
  };

  // Simulate API call to financial assistant
  const sendFinancialMessage = async (message) => {
    setIsLoading(true);
    
    try {
      // Check for specific financial queries
      const invoiceResponse = await handleInvoiceQuery(message);
      if (invoiceResponse) {
        return invoiceResponse;
      }
      
      const reconciliationResponse = await handlePaymentReconciliation(message);
      if (reconciliationResponse) {
        return reconciliationResponse;
      }
      
      // Generate multi-modal responses
      const multiModalResponses = generateMultiModalResponse(message);
      if (multiModalResponses.length > 0) {
        return multiModalResponses.join("\n\n");
      }
      
      // Default financial assistant response
      const responses = [
        "I can help you process invoices, track payments, and analyze financial data. What would you like to know?",
        "For invoice processing, you can upload PDF files and I'll extract all the relevant financial information.",
        "I can provide summaries of your spending patterns and help identify cost-saving opportunities.",
        "Would you like me to help you process a new invoice or analyze existing financial data?"
      ];
      
      return responses[Math.floor(Math.random() * responses.length)];
      
    } catch (error) {
      console.error("Error in financial chatbot:", error);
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
      const response = await sendFinancialMessage(inputMessage);
      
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
    <div className="financial-chatbot-container">
      {!isOpen ? (
        <button
          className="chatbot-toggle-btn"
          onClick={toggleChat}
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            width: "60px",
            height: "60px",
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
            width: "400px",
            height: "600px",
            backgroundColor: "white",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
            display: "flex",
            flexDirection: "column",
            zIndex: 1000,
            border: "1px solid #e0e0e0",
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
                Financial Assistant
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
                placeholder="Ask about invoices, payments, or financial data..."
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
              Financial Assistant v1.0 • Powered by LlamaParser
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

FinancialChatbot.propTypes = {
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  title: PropTypes.string,
  welcomeTitle: PropTypes.string,
  welcomeMessage: PropTypes.string,
  exampleQueries: PropTypes.arrayOf(PropTypes.string),
  themeColor: PropTypes.string,
};

export default FinancialChatbot;
