import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import "../../../components/chatbots/base/chatbot-base.css"; // Use common chatbot CSS

const DocumentChatbot = ({
  pageId,
  disciplineCode,
  userId,
  title = "Document Chat",
  welcomeTitle = "Welcome to Document Chat!",
  welcomeMessage = "Ask me anything about your documents. I can help you find information, summarize content, and answer questions about your uploaded files.",
  exampleQueries = [
    "What documents were uploaded today?",
    "Find documents about important terms",
    "Summarize the latest document",
  ],
  themeColor = "#FF8C00",
}) => {
  // Validate required props
  if (!pageId || !disciplineCode || !userId) {
    console.error(
      "DocumentChatbot: pageId, disciplineCode and userId are required"
    );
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
    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || "");
      const response = await fetch(
        `${apiBaseUrl}/api/chat/document/accessible/${disciplineCode}?userId=${userId}`
      );

      if (response.ok) {
        const data = await response.json();
        setDocumentCount(data.data.documentCount);
      }
    } catch (error) {
      console.error("Error loading document count:", error);
    }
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

    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || "");
      const response = await fetch(`${apiBaseUrl}/api/chat/document/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          userId,
          disciplineCode,
          conversationId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        const {
          response: aiResponse,
          citations,
          conversationId: newConversationId,
        } = data.data;

        // Update conversation ID if new
        if (newConversationId && !conversationId) {
          setConversationId(newConversationId);
        }

        // Add AI response to chat
        const aiMessage = {
          id: Date.now() + 1,
          role: "assistant",
          content: aiResponse,
          citations: citations || [],
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, aiMessage]);
      } else {
        throw new Error(data.error || "Unknown error occurred");
      }
    } catch (error) {
      console.error("Error sending message:", error);

      // Add error message to chat
      const errorMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content:
          "I apologize, but I encountered an error while processing your request. Please try again.",
        isError: true,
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
      sendMessage();
    }
  };

  const clearConversation = async () => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || "");
      await fetch(
        `${apiBaseUrl}/api/chat/document/conversation/${conversationId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId }),
        }
      );

      setMessages([]);
      setConversationId(null);
    } catch (error) {
      console.error("Error clearing conversation:", error);
    }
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
        title={`Document Chat (${documentCount} documents available)`}
      >
        <div className="chat-icon">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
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
                {documentCount} documents available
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
                <div className="message-content">
                  <div className="message-text">{message.content}</div>

                  {/* Document Citations */}
                  {message.citations && message.citations.length > 0 && (
                    <div className="message-citations">
                      <h5>Referenced Documents:</h5>
                      <div className="citations-list">
                        {message.citations.map((citation, index) => (
                          <div key={index} className="citation-item">
                            <div className="citation-icon">📄</div>
                            <div className="citation-details">
                              <div className="citation-title">
                                {citation.title}
                              </div>
                              <div className="citation-filename">
                                {citation.file_name}
                              </div>
                              {citation.url && (
                                <a
                                  href={citation.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="citation-link"
                                >
                                  View Document
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="message-timestamp">
                  {formatTimestamp(message.timestamp)}
                </div>
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="message assistant loading">
                <div className="message-content">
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

          {/* Chat Input */}
          <div className="document-chat-input">
            <div className="input-container">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about your contract documents..."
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

DocumentChatbot.propTypes = {
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  title: PropTypes.string,
  welcomeTitle: PropTypes.string,
  welcomeMessage: PropTypes.string,
  exampleQueries: PropTypes.arrayOf(PropTypes.string),
  themeColor: PropTypes.string,
};

export default DocumentChatbot;
