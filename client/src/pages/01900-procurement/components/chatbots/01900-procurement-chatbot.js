import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const ProcurementChatbot = ({ 
  pageId, 
  disciplineCode, 
  userId, 
  chatType = 'agent',
  title = 'Procurement Chat',
  welcomeMessage = 'Ask me anything about procurement. I\'m here to help!',
  enableCitations = true,
  enableDocumentCount = false,
  autoFocus = false,
  theme = {}
}) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialize with welcome message
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        type: 'welcome',
        content: welcomeMessage,
        timestamp: new Date().toISOString()
      }
    ]);
  }, [welcomeMessage]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setError(null);

    try {
      // Simulate API call to procurement chatbot endpoint
      const response = await fetch(`/api/chat/${chatType}/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputValue,
          pageId,
          disciplineCode,
          userId,
          context: messages.slice(-5) // Send last 5 messages as context
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      const botMessage = {
        id: `bot-${Date.now()}`,
        type: 'assistant',
        content: data.response || data.message || 'I understand your request. Let me help you with that.',
        timestamp: new Date().toISOString(),
        citations: data.citations || [],
        documentCount: data.documentCount
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      console.error('Chatbot error:', err);
      setError('Sorry, I\'m having trouble responding right now. Please try again.');
      
      const errorMessage = {
        id: `error-${Date.now()}`,
        type: 'error',
        content: 'Sorry, I\'m having trouble responding right now. Please try again.',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearConversation = () => {
    setMessages([
      {
        id: 'welcome',
        type: 'welcome',
        content: welcomeMessage,
        timestamp: new Date().toISOString()
      }
    ]);
  };

  // Theme styles
  const themeStyles = {
    '--chat-primary-color': theme.primary || '#FF8C00',
    '--chat-secondary-color': theme.secondary || '#FFA500',
    '--chat-accent-color': theme.accent || '#FF4500',
    '--chat-bg-color': theme.background || '#FFF8F0',
    '--chat-border-color': theme.border || '#FFE8CC',
    '--chat-text-color': theme.text || '#333',
    '--chat-welcome-color': theme.welcome || '#8B4513'
  };

  return (
    <div className="document-chatbot-container" style={themeStyles}>
      <div className="document-chat-toggle-button" onClick={() => console.log('Toggle chat window')}>
        💬
      </div>
      
      <div className="document-chat-window" style={{ display: 'none' }}>
        <div className="document-chat-header">
          <div className="chat-title">
            <h3>{title}</h3>
            {enableDocumentCount && (
              <span className="document-count">0 documents</span>
            )}
          </div>
          <div className="chat-controls">
            <button className="clear-button" onClick={clearConversation} title="Clear conversation">
              🗑️
            </button>
            <button className="close-button" onClick={() => console.log('Close chat')} title="Close chat">
              ✕
            </button>
          </div>
        </div>
        
        <div className="document-chat-messages">
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.type}`}>
              <div className="message-avatar">
                {message.type === 'user' ? '👤' : message.type === 'welcome' ? '🤖' : '📎'}
              </div>
              <div className="message-wrapper">
                <div className="message-content">
                  <div className="message-text">{message.content}</div>
                  {message.citations && message.citations.length > 0 && enableCitations && (
                    <div className="message-citations">
                      <h5>References:</h5>
                      <div className="citations-list">
                        {message.citations.map((citation, index) => (
                          <div key={index} className="citation-item">
                            <span className="citation-icon">📄</span>
                            <div className="citation-details">
                              <div className="citation-title">{citation.title}</div>
                              <div className="citation-filename">{citation.filename}</div>
                              <a href={citation.url} className="citation-link" target="_blank" rel="noopener noreferrer">
                                View Document
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="message-timestamp">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="message loading">
              <div className="message-avatar">🤖</div>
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
          
          {error && (
            <div className="message error">
              <div className="message-avatar">⚠️</div>
              <div className="message-wrapper">
                <div className="message-content">
                  <div className="message-text">{error}</div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="document-chat-input">
          <div className="input-container">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about procurement..."
              disabled={isLoading}
              autoFocus={autoFocus}
              rows={1}
            />
            <button 
              className="send-button" 
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
              title="Send message"
            >
              ↵
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

ProcurementChatbot.propTypes = {
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  chatType: PropTypes.oneOf(['document', 'workspace', 'agent', 'upsert']),
  title: PropTypes.string,
  welcomeMessage: PropTypes.string,
  enableCitations: PropTypes.bool,
  enableDocumentCount: PropTypes.bool,
  autoFocus: PropTypes.bool,
  theme: PropTypes.shape({
    primary: PropTypes.string,
    secondary: PropTypes.string,
    accent: PropTypes.string,
    background: PropTypes.string,
    border: PropTypes.string,
    text: PropTypes.string,
    welcome: PropTypes.string
  })
};

export default ProcurementChatbot;
