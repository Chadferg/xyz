import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';

/**
 * Base Chatbot Component
 * Provides common functionality for all custom chatbots across disciplines
 * Replaces Flowise with custom LangChain implementation
 */
const ChatbotBase = ({ 
  // Required props
  pageId,
  disciplineCode,
  userId,
  chatType = "document", // document, workspace, agent, upsert
  
  // UI Configuration
  title,
  welcomeTitle,
  welcomeMessage,
  exampleQueries = [],
  placeholder = "Type your message...",
  
  // Theme Configuration
  theme = {},
  
  // API Configuration
  apiEndpoint,
  
  // Behavior Configuration
  enableCitations = true,
  enableDocumentCount = true,
  enableConversationHistory = true,
  autoFocus = true,
  
  // Custom handlers
  onMessageSent,
  onResponseReceived,
  onError,
  
  // Children for custom content
  children
}) => {
  // Validate required props
  if (!pageId || !disciplineCode || !userId) {
    console.error('ChatbotBase: pageId, disciplineCode and userId are required');
    return null;
  }

  // State management
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [documentCount, setDocumentCount] = useState(0);
  const [error, setError] = useState(null);

  // Refs
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Default theme with discipline-specific colors (matching Flowise config)
  const defaultTheme = {
    primary: "#FF8C00",
    secondary: "#FFA500",
    accent: "#FF4500",
    background: "#FFF8F0",
    border: "#FFE8CC",
    text: "#333",
    welcome: "#8B4513",
    // Avatar configuration matching Flowise
    botAvatarSrc: "/assets/chatbot/orange-chatbot-3.png",
    userAvatarSrc: "/assets/chatbot/50s_enamel_sign_of_an_light_or.jpeg",
    ...theme
  };

  // Calculate dynamic dimensions like Flowise
  const getChatbotDimensions = () => {
    if (typeof window === "undefined") {
      return { width: 800, height: 600 }; // Default dimensions
    }
    return {
      width: Math.round(window.innerWidth * 0.9),
      height: Math.round(window.innerHeight * 0.8),
    };
  };

  // Get current dimensions
  const dimensions = getChatbotDimensions();

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, autoFocus]);

  // Load accessible documents count when component mounts
  useEffect(() => {
    if (enableDocumentCount) {
      loadDocumentCount();
    }
  }, [enableDocumentCount]);

  const loadDocumentCount = async () => {
    try {
      const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000';
      
      // Skip if no valid API base URL is configured
      if (!apiBaseUrl || apiBaseUrl === '') {
        console.warn('ChatbotBase: No API base URL configured, skipping document count');
        setDocumentCount(0);
        return;
      }
      
      // Check if the API server is running by making a simple request first
      try {
        const healthCheck = await fetch(`${apiBaseUrl}/health`, { 
          method: 'GET',
          timeout: 5000 // 5 second timeout
        });
        
        if (!healthCheck.ok) {
          throw new Error('API server not responding');
        }
      } catch (healthError) {
        console.warn('ChatbotBase: API server not available, using default document count');
        setDocumentCount(0);
        return;
      }
      
      const response = await fetch(
        `${apiBaseUrl}/api/chat/document/accessible/${disciplineCode}?userId=${userId}`,
        {
          method: 'GET',
          timeout: 10000, // 10 second timeout
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        setDocumentCount(data.data?.documentCount || 0);
      } else if (response.status === 404) {
        console.warn('ChatbotBase: Document count API endpoint not found, using default count');
        setDocumentCount(0);
      } else {
        console.warn(`ChatbotBase: Document count API returned ${response.status}, using default count`);
        setDocumentCount(0);
      }
    } catch (error) {
      // Don't log as error since this is expected when API server is not running
      console.info('ChatbotBase: Document count API not available, using default count of 0');
      setDocumentCount(0);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);
    setError(null);

    // Add user message to chat
    const newUserMessage = {
      id: Date.now(),
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newUserMessage]);

    // Call custom handler if provided
    if (onMessageSent) {
      onMessageSent(userMessage);
    }

    try {
      const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || '';
      const endpoint = apiEndpoint || `/api/chat/${chatType}/message`;
      
      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          userId,
          disciplineCode,
          pageId,
          conversationId,
          chatType
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        const { response: aiResponse, citations, conversationId: newConversationId } = data.data;
        
        // Update conversation ID if new
        if (newConversationId && !conversationId) {
          setConversationId(newConversationId);
        }

        // Add AI response to chat
        const aiMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: aiResponse,
          citations: enableCitations ? (citations || []) : [],
          timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, aiMessage]);

        // Call custom handler if provided
        if (onResponseReceived) {
          onResponseReceived(aiResponse, citations);
        }
      } else {
        throw new Error(data.error || 'Unknown error occurred');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setError(error.message);
      
      // Add error message to chat
      const errorMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'I apologize, but I encountered an error while processing your request. Please try again.',
        isError: true,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, errorMessage]);

      // Call custom error handler if provided
      if (onError) {
        onError(error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearConversation = async () => {
    if (!enableConversationHistory) {
      setMessages([]);
      return;
    }

    if (!conversationId) {
      setMessages([]);
      return;
    }

    try {
      const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || '';
      await fetch(`${apiBaseUrl}/api/chat/${chatType}/conversation/${conversationId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      setMessages([]);
      setConversationId(null);
    } catch (error) {
      console.error('Error clearing conversation:', error);
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Generate dynamic CSS variables for theming
  const themeStyle = {
    '--chat-primary-color': defaultTheme.primary,
    '--chat-secondary-color': defaultTheme.secondary,
    '--chat-accent-color': defaultTheme.accent,
    '--chat-bg-color': defaultTheme.background,
    '--chat-border-color': defaultTheme.border,
    '--chat-text-color': defaultTheme.text,
    '--chat-welcome-color': defaultTheme.welcome,
  };

  return (
    <div className="document-chatbot-container" style={themeStyle}>
      {/* Chat Toggle Button */}
      <button 
        className="document-chat-toggle-button"
        onClick={toggleChat}
        title={`${title || 'Chat'} ${enableDocumentCount ? `(${documentCount} documents available)` : ''}`}
      >
        <div className="chat-icon">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
          </svg>
        </div>
        {enableDocumentCount && <div className="document-count-badge">{documentCount}</div>}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="document-chat-window">
          {/* Chat Header */}
          <div className="document-chat-header">
            <div className="chat-title">
              <h3>{title || `${chatType.charAt(0).toUpperCase() + chatType.slice(1)} Chat`}</h3>
              {enableDocumentCount && (
                <span className="document-count">{documentCount} documents available</span>
              )}
            </div>
            <div className="chat-controls">
              {enableConversationHistory && (
                <button 
                  className="clear-button"
                  onClick={clearConversation}
                  title="Clear conversation"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                  </svg>
                </button>
              )}
              <button 
                className="close-button"
                onClick={toggleChat}
                title="Close chat"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="document-chat-messages">
            {messages.length === 0 && (
              <div className="welcome-message">
                <div className="welcome-icon">
                  {chatType === 'document' && '📄'}
                  {chatType === 'workspace' && '🏢'}
                  {chatType === 'agent' && '🤖'}
                  {chatType === 'upsert' && '📝'}
                </div>
                <h4>{welcomeTitle || `Welcome to ${chatType.charAt(0).toUpperCase() + chatType.slice(1)} Chat!`}</h4>
                <p>{welcomeMessage || `Ask me anything about your ${chatType === 'document' ? 'documents' : chatType === 'workspace' ? 'workspace' : chatType === 'agent' ? 'tasks' : 'data'}. I'm here to help!`}</p>
                {exampleQueries.length > 0 && (
                  <div className="example-queries">
                    <p><strong>Try asking:</strong></p>
                    <ul>
                      {exampleQueries.map((query, i) => (
                        <li key={i}>"{query}"</li>
                      ))}
                    </ul>
                  </div>
                )}
                {children}
              </div>
            )}

            {messages.map((message) => (
              <div 
                key={message.id} 
                className={`message ${message.role} ${message.isError ? 'error' : ''}`}
              >
                <div className="message-avatar"></div>
                <div className="message-wrapper">
                  <div className="message-content">
                    <div className="message-text">{message.content}</div>
                    
                    {/* Document Citations */}
                    {enableCitations && message.citations && message.citations.length > 0 && (
                      <div className="message-citations">
                        <h5>Referenced Documents:</h5>
                        <div className="citations-list">
                          {message.citations.map((citation, index) => (
                            <div key={index} className="citation-item">
                              <div className="citation-icon">📄</div>
                              <div className="citation-details">
                                <div className="citation-title">{citation.title}</div>
                                <div className="citation-filename">{citation.file_name}</div>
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
              </div>
            ))}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="message assistant loading">
                <div className="message-avatar"></div>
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
                placeholder={placeholder}
                rows="1"
                disabled={isLoading}
              />
              <button 
                className="send-button"
                onClick={sendMessage}
                disabled={!inputMessage.trim() || isLoading}
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

ChatbotBase.propTypes = {
  // Required
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  
  // Configuration
  chatType: PropTypes.oneOf(['document', 'workspace', 'agent', 'upsert']),
  title: PropTypes.string,
  welcomeTitle: PropTypes.string,
  welcomeMessage: PropTypes.string,
  exampleQueries: PropTypes.arrayOf(PropTypes.string),
  placeholder: PropTypes.string,
  
  // Theme
  theme: PropTypes.object,
  
  // API
  apiEndpoint: PropTypes.string,
  
  // Features
  enableCitations: PropTypes.bool,
  enableDocumentCount: PropTypes.bool,
  enableConversationHistory: PropTypes.bool,
  autoFocus: PropTypes.bool,
  
  // Handlers
  onMessageSent: PropTypes.func,
  onResponseReceived: PropTypes.func,
  onError: PropTypes.func,
  
  // Custom content
  children: PropTypes.node
};

export default ChatbotBase;
