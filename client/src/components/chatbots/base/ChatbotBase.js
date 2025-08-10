import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';

/**is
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
  try {
    if (typeof window !== 'undefined') {
      window.__CHATBOT_VERBOSE__ = true; // enable verbose mode flag
    }
  } catch (_) {}
  
  // Enhanced logging for Render debugging
  console.log('[ChatbotBase] RENDER DEBUG - Component instantiated');
  console.log('[ChatbotBase] RENDER DEBUG - Props received:', {
    pageId, disciplineCode, userId, chatType, hasTitle: !!title,
    theme: !!theme,
    apiEndpoint,
    enableCitations,
    enableDocumentCount,
    enableConversationHistory
  });
  console.log('[ChatbotBase] RENDER DEBUG - Window object available:', typeof window !== 'undefined');
  console.log('[ChatbotBase] RENDER DEBUG - React hooks available:', typeof useState === 'function');
  // Validate required props
  if (!pageId || !disciplineCode || !userId) {
    console.error('❌ ChatbotBase: Missing required props', { pageId, disciplineCode, userId });
    return null;
  }

  // State management
  const [isOpen, setIsOpen] = useState(false);
  console.log('[ChatbotBase] Initial state', { isOpenInitial: isOpen, chatType });
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [documentCount, setDocumentCount] = useState(0);
  const [error, setError] = useState(null);

  // Refs
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Default theme with discipline-specific colors (production-safe)
  const defaultTheme = {
    primary: "#FF8C00",
    secondary: "#FFA500",
    accent: "#FF4500",
    background: "#FFF8F0",
    border: "#FFE8CC",
    text: "#333",
    welcome: "#8B4513",
    // Avatar configuration - using CSS gradients instead of missing images
    botAvatarSrc: null, // Use CSS gradient
    userAvatarSrc: null, // Use CSS gradient
    ...theme
  };

  // Force enable verbose logging in all environments for debugging
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__CHATBOT_VERBOSE__ = true;
      console.log('[ChatbotBase] FORCED VERBOSE LOGGING ENABLED');
    }
  }, []);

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
    if (window.__CHATBOT_VERBOSE__) {
      console.log('[ChatbotBase] messages updated', { count: messages.length, last: messages[messages.length - 1] });
    }
    scrollToBottom();
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (window.__CHATBOT_VERBOSE__) {
      console.log('[ChatbotBase] isOpen changed', { isOpen, autoFocus });
    }
    if (isOpen && autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, autoFocus]);

  // Load accessible documents count when component mounts
  useEffect(() => {
    if (window.__CHATBOT_VERBOSE__) {
      console.log('[ChatbotBase] mount/useEffect documentCount check', { enableDocumentCount, chatType });
    }
    if (enableDocumentCount) {
      loadDocumentCount();
    }
  }, [enableDocumentCount]);

  const loadDocumentCount = async () => {
    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || '');
      
      // Skip if no valid API base URL is configured
      if (!apiBaseUrl || apiBaseUrl === '') {
        console.info('ChatbotBase: No API base URL configured, disabling document count');
        setDocumentCount(0);
        return;
      }
      
      // Skip document count for non-document chat types
      if (chatType !== 'document') {
        console.info(`ChatbotBase: Skipping document count for chatType: ${chatType}`);
        setDocumentCount(0);
        return;
      }

      if (window.__CHATBOT_VERBOSE__) {
        console.log('[ChatbotBase] Fetching document count', { apiBaseUrl, disciplineCode, userId });
      }
      const response = await fetch(
        `${apiBaseUrl}/api/chat/document/accessible/${disciplineCode}?userId=${userId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('jwt')}`
          }
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        setDocumentCount(data.data?.documentCount || 0);
      } else {
        console.info(`ChatbotBase: Document count API returned ${response.status}, disabling count`);
        setDocumentCount(0);
      }
      if (window.__CHATBOT_VERBOSE__) {
        console.log('[ChatbotBase] Document count resolved', { documentCount });
      }
    } catch (error) {
      console.info('ChatbotBase: Document count API not available, disabling count');
      setDocumentCount(0);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) {
      if (window.__CHATBOT_VERBOSE__) {
        console.log('[ChatbotBase] sendMessage early return', { inputMessage, isLoading });
      }
      return;
    }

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
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || '');
      const endpoint = apiEndpoint || `/api/chat/${chatType}/message`;
      
      if (window.__CHATBOT_VERBOSE__) {
        console.log('[ChatbotBase] sending message', { endpoint, apiBaseUrl, chatType, userId, disciplineCode, pageId, conversationId });
      }
      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('jwt')}`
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
        console.error('[ChatbotBase] HTTP error', { status: response.status });
        
        // Handle authentication errors
        if (response.status === 401) {
          console.warn('[ChatbotBase] Authentication failed, clearing session');
          localStorage.removeItem('jwt');
          sessionStorage.clear();
          // Optionally redirect to login or show auth error
          throw new Error('Authentication failed. Please log in again.');
        }
        
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (window.__CHATBOT_VERBOSE__) {
        console.log('[ChatbotBase] response received', { success: data.success, hasCitations: !!data.data?.citations?.length });
      }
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
      
      // Handle session recovery for auth errors
      if (error.message.includes('Authentication failed')) {
        const errorMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: 'Your session has expired. Please refresh the page and log in again.',
          isError: true,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, errorMessage]);
        
        // Auto-refresh after 3 seconds
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      } else {
        // Add generic error message to chat
        const errorMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: 'I apologize, but I encountered an error while processing your request. Please try again.',
          isError: true,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, errorMessage]);
      }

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
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || '');
      await fetch(`${apiBaseUrl}/api/chat/${chatType}/conversation/${conversationId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('jwt')}`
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
    const next = !isOpen;
    if (window.__CHATBOT_VERBOSE__) {
      console.log('[ChatbotBase] toggleChat', { from: isOpen, to: next });
    }
    setIsOpen(next);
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

  if (window.__CHATBOT_VERBOSE__) {
    console.log('[ChatbotBase] render() invoked', {
      pageId, chatType, hasWindow: typeof window !== 'undefined'
    });
  }
  console.log('[ChatbotBase] RENDER DEBUG - About to render JSX');
  console.log('[ChatbotBase] RENDER DEBUG - Theme style:', themeStyle);
  console.log('[ChatbotBase] RENDER DEBUG - Document count:', documentCount);
  console.log('[ChatbotBase] RENDER DEBUG - Is open:', isOpen);
  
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
                  <p>{welcomeMessage || `Ask me anything about your ${chatType === 'document' ? 'documents' : chatType === 'workspace' ? 'workspace' : chatType === 'agent' ? 'tasks' : 'data'}. I'm here to help! I can assist with finding information, answering questions, and providing insights based on the available data.`}</p>
                {exampleQueries.length === 0 && chatType === 'agent' && (
                  <div className="example-queries">
                    <p><strong>Try asking:</strong></p>
                    <ul>
                      <li>"What tasks are due this week?"</li>
                      <li>"Summarize the latest project updates"</li>
                      <li>"Create a task list for the upcoming milestone"</li>
                      <li>"What are the key action items from the last meeting?"</li>
                    </ul>
                  </div>
                )}
                {exampleQueries.length === 0 && chatType === 'upsert' && (
                  <div className="example-queries">
                    <p><strong>Try asking:</strong></p>
                    <ul>
                      <li>"Upload the new contract documents"</li>
                      <li>"Import files from the shared folder"</li>
                      <li>"Process the latest correspondence"</li>
                      <li>"Add these technical specifications to the knowledge base"</li>
                    </ul>
                  </div>
                )}
                {exampleQueries.length === 0 && chatType === 'workspace' && (
                  <div className="example-queries">
                    <p><strong>Try asking:</strong></p>
                    <ul>
                      <li>"Show me the current project status"</li>
                      <li>"What are the upcoming deadlines?"</li>
                      <li>"Display the team member assignments"</li>
                      <li>"Provide an overview of the budget allocation"</li>
                    </ul>
                  </div>
                )}
                {exampleQueries.length === 0 && chatType === 'document' && (
                  <div className="example-queries">
                    <p><strong>Try asking:</strong></p>
                    <ul>
                      <li>"Find contracts related to payment terms"</li>
                      <li>"Summarize the latest correspondence"</li>
                      <li>"What documents were uploaded today?"</li>
                      <li>"Search for technical specifications"</li>
                    </ul>
                  </div>
                )}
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
