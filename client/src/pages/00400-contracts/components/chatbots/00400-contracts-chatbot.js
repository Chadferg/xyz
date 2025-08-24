import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import "./00400-contracts-chatbot.css"; // Page-specific CSS file

const ContractsChatbot = ({
  pageId,
  disciplineCode,
  userId,
  title = "Contracts Assistant",
  welcomeTitle = "Welcome to Contracts Assistant!",
  welcomeMessage = "Ask me anything about your contracts, agreements, and legal documents. I can help you track contract milestones, analyze terms, and answer questions about your contract data.",
  exampleQueries = [
    "What contracts are expiring this quarter?",
    "Show me pending contract reviews",
    "Analyze contract terms and conditions",
    "Find contracts with specific vendor"
  ],
  themeColor = "#FF8C00",
}) => {
  // Validate required props
  if (!pageId || !disciplineCode || !userId) {
    console.error(
      "ContractsChatbot: pageId, disciplineCode and userId are required"
    );
    return null;
  }
  
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [contractsData, setContractsData] = useState({
    totalContracts: 0,
    activeContracts: 0,
    pendingContracts: 0,
    totalValue: 0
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

  // Load accessible contracts data
  useEffect(() => {
    const loadContractsData = async () => {
      try {
        // TODO: Implement actual data loading from Supabase
        // This is placeholder data for demonstration
        setContractsData({
          totalContracts: 18,
          activeContracts: 15,
          pendingContracts: 3,
          totalValue: 8500000
        });
      } catch (error) {
        console.error("Error loading contracts data:", error);
      }
    };
    
    if (isOpen) {
      loadContractsData();
    }
  }, [isOpen]);

  // Contracts terminology lexicon
  const contractsLexicon = {
    contract: "A legally binding agreement between two or more parties",
    milestone: "A key event or deliverable in a contract timeline",
    indemnity: "Protection against financial loss or liability",
    liability: "Legal responsibility for something, typically financial",
    warranty: "A written guarantee promising to repair or replace a product",
    termination: "The ending of a contract before its natural expiration",
    breach: "Failure to perform any of the agreed-upon promises",
    arbitration: "A method of resolving disputes outside of court",
    force: "A clause that excuses performance due to unforeseen events",
    confidentiality: "An agreement to keep sensitive information private"
  };

  // Contract status query handlers
  const handleContractQuery = async (query) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes("status") || lowerQuery.includes("pending")) {
      return `I found ${contractsData.pendingContracts} pending contracts requiring attention. Would you like me to show you the details?`;
    } else if (lowerQuery.includes("active") || lowerQuery.includes("current")) {
      return `You have ${contractsData.activeContracts} active contracts this period with a total value of R${contractsData.totalValue.toLocaleString()}.`;
    } else if (lowerQuery.includes("total") || lowerQuery.includes("value")) {
      return `The total contract value is R${contractsData.totalValue.toLocaleString()} across ${contractsData.totalContracts} contracts.`;
    }
    
    return null;
  };

  // Contract milestone tracking workflows
  const handleMilestoneTracking = async (query) => {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes("milestone") || lowerQuery.includes("deadline")) {
      return "Starting contract milestone tracking...\n\nI can help you monitor contract milestones by:\n1. Tracking key dates and deliverables\n2. Monitoring performance metrics\n3. Identifying upcoming deadlines\n\nWould you like me to show upcoming milestones?";
    } else if (lowerQuery.includes("expiring") || lowerQuery.includes("renewal")) {
      return "I can help identify expiring contracts by:\n• Checking contract end dates\n• Flagging renewal opportunities\n• Highlighting termination clauses\n\nWould you like me to generate an expiration report?";
    }
    
    return null;
  };

  // Multi-modal response system
  const generateMultiModalResponse = (query) => {
    const lowerQuery = query.toLowerCase();
    const responses = [];
    
    // Contracts terminology responses
    Object.keys(contractsLexicon).forEach(term => {
      if (lowerQuery.includes(term)) {
        responses.push(`**${term.toUpperCase()}:** ${contractsLexicon[term]}`);
      }
    });
    
    // Data-driven responses
    if (lowerQuery.includes("contract") && lowerQuery.includes("count")) {
      responses.push(`📊 **Contract Statistics:**\n• Total Contracts: ${contractsData.totalContracts}\n• Active: ${contractsData.activeContracts}\n• Pending: ${contractsData.pendingContracts}`);
    }
    
    // Action-oriented responses
    if (lowerQuery.includes("process") || lowerQuery.includes("upload")) {
      responses.push("📁 **Contract Processing Available:**\nClick the 'Process Contract' button to upload and analyze new contracts using LlamaParser technology.");
    }
    
    return responses;
  };

  // Simulate API call to contracts assistant
  const sendContractsMessage = async (message) => {
    setIsLoading(true);
    
    try {
      // Check for specific contracts queries
      const contractResponse = await handleContractQuery(message);
      if (contractResponse) {
        return contractResponse;
      }
      
      const milestoneResponse = await handleMilestoneTracking(message);
      if (milestoneResponse) {
        return milestoneResponse;
      }
      
      // Generate multi-modal responses
      const multiModalResponses = generateMultiModalResponse(message);
      if (multiModalResponses.length > 0) {
        return multiModalResponses.join("\n\n");
      }
      
      // Default contracts assistant response
      const responses = [
        "I can help you process contracts, track milestones, and analyze contract data. What would you like to know?",
        "For contract processing, you can upload PDF files and I'll extract all the relevant contract information.",
        "I can provide summaries of your contract terms and help identify key dates and obligations.",
        "Would you like me to help you process a new contract or analyze existing contract data?"
      ];
      
      return responses[Math.floor(Math.random() * responses.length)];
      
    } catch (error) {
      console.error("Error in contracts chatbot:", error);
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
      const response = await sendContractsMessage(inputMessage);
      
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
    <div className="contracts-chatbot-container">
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
                Contracts Assistant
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
                placeholder="Ask about contracts, milestones, or legal documents..."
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
              Contracts Assistant v1.0 • Powered by LlamaParser
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

ContractsChatbot.propTypes = {
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  title: PropTypes.string,
  welcomeTitle: PropTypes.string,
  welcomeMessage: PropTypes.string,
  exampleQueries: PropTypes.arrayOf(PropTypes.string),
  themeColor: PropTypes.string,
};

export default ContractsChatbot;
