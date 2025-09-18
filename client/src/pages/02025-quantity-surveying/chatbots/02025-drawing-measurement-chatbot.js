/**
 * Drawing Measurement Chatbot Component
 * Langchain-powered chatbot for drawing measurement and analysis functionality
 * Follows patterns from 00435 document chatbot
 */

import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";
import "./02025-drawing-measurement-chatbot.css";

const DrawingMeasurementChatbot = ({
  pageId,
  disciplineCode,
  userId,
  title = "Drawing Measurement Assistant",
  welcomeTitle = "Welcome to Drawing Measurement Chat!",
  welcomeMessage = "I can help you with drawing measurements, analysis, and calculations. Ask me questions about scale, dimensions, areas, volumes, and drawing comparisons.",
  exampleQueries = [
    "Calculate area of room A-101",
    "Convert this dimension to meters",
    "Find all linear measurements over 5m",
  ],
  themeColor = "#FFA500",
}) => {
  // Validate required props
  console.log("🤖 [DrawingMeasurementChatbot] Component mounting with props:", { pageId, disciplineCode, userId, title });

  if (!pageId || !disciplineCode || !userId) {
    console.error("❌ [DrawingMeasurementChatbot] Missing required props:", { pageId, disciplineCode, userId });
    return null;
  }

  console.log("✅ [DrawingMeasurementChatbot] Props validation passed");

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [drawingCount, setDrawingCount] = useState(0);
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

  // Load accessible drawings count when component mounts
  useEffect(() => {
    loadDrawingCount();

    // Add event listener for external messages (like from drawing analysis)
    const handleExternalMessage = (event) => {
      console.log("📨 [DrawingMeasurementChatbot] Received external message event:", event.detail);

      if (event.detail && event.detail.message) {
        console.log("💬 [DrawingMeasurementChatbot] Processing external message");

        // Auto-open chat if requested
        if (event.detail.autoOpen) {
          console.log("🔄 [DrawingMeasurementChatbot] Auto-opening chat");
          setIsOpen(true);
        }

        // Add the message to chat
        const externalMessage = {
          id: Date.now(),
          role: "user",
          content: event.detail.message,
          timestamp: new Date().toISOString(),
          external: true, // Mark as external
          analysisData: event.detail.analysisData // Include analysis data
        };

        console.log("📝 [DrawingMeasurementChatbot] Adding external message to chat:", externalMessage.content.substring(0, 100) + "...");
        setMessages(prev => [...prev, externalMessage]);

        // If this is an analysis request, prepare to send to API
        if (event.detail.analysisData) {
          console.log("🔄 [DrawingMeasurementChatbot] Analysis data detected, preparing API call");
          handleAnalysisRequest(event.detail.analysisData);
        }
      }
    };

    console.log("🎧 [DrawingMeasurementChatbot] Adding event listener for 'chatbotMessage'");
    document.addEventListener("chatbotMessage", handleExternalMessage);

    // Cleanup
    return () => {
      console.log("🔇 [DrawingMeasurementChatbot] Removing event listener for 'chatbotMessage'");
      document.removeEventListener("chatbotMessage", handleExternalMessage);
    };
  }, []);

  // Handle analysis request with file upload (following working DrawingsAnalysisAgent pattern)
  const handleAnalysisRequest = async (analysisData) => {
    console.log("🏗️ [DrawingMeasurementChatbot] Handling analysis request with data:", analysisData);
    setIsLoading(true);

    let newConversationId = null;

    try {
      console.log("📡 [DrawingMeasurementChatbot] Preparing API request with FormData...");

      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || "");

      console.log("🌐 [DrawingMeasurementChatbot] API Base URL:", apiBaseUrl);
      console.log("🎯 [DrawingMeasurementChatbot] API Endpoint: /api/chat/drawing/analyze");

      // Use FormData approach like the working DrawingsAnalysisAgent
      const formData = new FormData();

      // Add file data as FormData (this is how the working agent sends files)
      if (analysisData.drawings && analysisData.drawings.length > 0) {
        console.log("📁 [DrawingMeasurementChatbot] Attaching drawing files to FormData");
        analysisData.drawings.forEach((file, index) => {
          console.log(`   File ${index}:`, file.name, `(size: ${file.size || 0})`);
          // Ensure file is actually a File/Blob object before appending
          if (file instanceof File || file instanceof Blob) {
            formData.append(`file${index + 1}`, file); // Match working agent pattern
            console.log(`   ✅ Appended file ${index + 1}:`, file.name);
          } else {
            console.log(`   ⚠️ File ${index + 1} is not a File/Blob object, creating blob from metadata:`, typeof file);
            // Create a simple text file with file metadata for debugging
            const fileContent = `File: ${file.name}\nSize: ${file.size}\nType: ${file.type}\nLast Modified: ${file.lastModified}`;
            const blob = new Blob([fileContent], { type: 'text/plain' });
            formData.append(`file${index + 1}`, blob, file.name);
            console.log(`   ✅ Created blob and appended file ${index + 1}:`, file.name);
          }
        });
      }

      // Add text data as individual fields
      const jsonData = {
        message: `BOQ Analysis Request: ${analysisData.drawings?.length || 0} drawings uploaded for ${analysisData.projectInfo?.name || 'Project'}`,
        userId,
        disciplineCode,
        conversationId,
        analysisData: {
          drawings: analysisData.drawings.map(file => ({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
          })),
          specifications: analysisData.specifications?.map(file => ({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified
          })) || [],
          projectInfo: analysisData.projectInfo,
          measurementPrompt: analysisData.measurementPrompt,
          currency: analysisData.currency,
          additionalInstructions: analysisData.additionalInstructions,
          promptType: analysisData.measurementPrompt || "Quantity surveying BOQ"
        }
      };

      formData.append('jsonRequest', JSON.stringify(jsonData));
      console.log("📦 [DrawingMeasurementChatbot] FormData prepared with files and JSON data:", jsonData);

      const response = await fetch(`${apiBaseUrl}/api/chat/drawing/analyze`, {
        method: "POST",
        body: formData, // Send as FormData instead of JSON
      });

      console.log("📡 [DrawingMeasurementChatbot] API response status:", response.status);

      // Always try to parse response, even for error status codes
      const responseText = await response.text();
      let responseData;
      
      try {
        responseData = JSON.parse(responseText);
      } catch (parseError) {
        console.error("❌ [DrawingMeasurementChatbot] Failed to parse API response as JSON:", responseText);
        throw new Error(`API response parsing failed: ${parseError.message}. Raw response: ${responseText.substring(0, 200)}`);
      }

      console.log("📋 [DrawingMeasurementChatbot] API response data:", responseData);

      if (!response.ok) {
        console.error("❌ [DrawingMeasurementChatbot] API HTTP error:", response.status, responseData);
        throw new Error(`HTTP error! status: ${response.status}, message: ${responseData.error || responseData.message || 'Unknown error'}`);
      }

      if (responseData.success) {
        const {
          response: aiResponse,
          citations,
          conversationId: newConvId,
          aiSource,
          note
        } = responseData.data;

        newConversationId = newConvId;
        console.log("✅ [DrawingMeasurementChatbot] Analysis response received");
        console.log("📝 [DrawingMeasurementChatbot] AI Response:", aiResponse?.substring(0, 100) + "...");
        console.log("🔗 [DrawingMeasurementChatbot] Citations count:", citations?.length || 0);
        console.log("🎯 [DrawingMeasurementChatbot] AI Source:", aiSource);
        console.log("📋 [DrawingMeasurementChatbot] Note:", note);

        // Update conversation ID if new
        if (newConversationId && !conversationId) {
          console.log("🎯 [DrawingMeasurementChatbot] Setting new conversation ID:", newConversationId);
          setConversationId(newConversationId);
        }

        // Add AI response to chat
        const aiMessage = {
          id: Date.now() + 1,
          role: "assistant",
          content: aiResponse || "BOQ analysis completed successfully.",
          citations: citations || [],
          timestamp: new Date().toISOString(),
          aiSource
        };

        console.log("💾 [DrawingMeasurementChatbot] Adding AI response to chat");
        setMessages(prev => [...prev, aiMessage]);
      } else {
        console.error("❌ [DrawingMeasurementChatbot] API returned error:", responseData.error);
        throw new Error(responseData.error || "Analysis failed");
      }
    } catch (error) {
      console.error("❌ [DrawingMeasurementChatbot] Error during analysis:", error);
      console.error("❌ [DrawingMeasurementChatbot] Error details:", {
        message: error.message,
        stack: error.stack,
        analysisData: analysisData
      });

      // Add error message to chat with more detailed information
      const errorMessage = {
        id: Date.now() + 2,
        role: "assistant",
        content: `⚠️ Analysis Error: ${error.message}\n\nDrawing files received: ${analysisData.drawings?.length || 0}\nPlease try again or contact support if the issue persists.`,
        isError: true,
        timestamp: new Date().toISOString(),
      };

      console.log("💾 [DrawingMeasurementChatbot] Adding error message to chat");
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      console.log("🔄 [DrawingMeasurementChatbot] Analysis complete, setting loading to false");
      setIsLoading(false);
    }
  };

  const loadDrawingCount = async () => {
    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || "");
      const response = await fetch(
        `${apiBaseUrl}/api/chat/drawing/accessible/${disciplineCode}?userId=${userId}`
      );

      if (response.ok) {
        const data = await response.json();
        setDrawingCount(data.data.drawingCount);
      }
    } catch (error) {
      console.error("Error loading drawing count:", error);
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
      const response = await fetch(`${apiBaseUrl}/api/chat/drawing/message`, {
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

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
    sendMessage();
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
        `${apiBaseUrl}/api/chat/drawing/conversation/${conversationId}`,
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

  if (!isOpen) {
    return (
      <div className="drawing-measurement-chatbot-container">
        {/* Chat Toggle Button */}
        <button
          className="drawing-measurement-chat-toggle-button"
          onClick={toggleChat}
          title={`Drawing Measurement Chat (${drawingCount} drawings available)`}
        >
          <div className="chat-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
            </svg>
          </div>
          <div className="drawing-count-badge">{drawingCount}</div>
        </button>
      </div>
    );
  }

  return (
    <div className="drawing-measurement-chatbot-container">
      {/* Chat Window */}
      {isOpen && (
        <div className="drawing-measurement-chat-window">
          {/* Chat Header */}
          <div className="drawing-measurement-chat-header">
            <div className="chat-title">
              <h3>{title}</h3>
              <span className="drawing-count">
                {drawingCount} drawings available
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
          <div className="drawing-measurement-chat-messages">
            {messages.length === 0 && (
              <div className="welcome-message">
                <div className="welcome-icon">📐</div>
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
                      <h5>Referenced Drawings:</h5>
                      <div className="citations-list">
                        {message.citations.map((citation, index) => (
                          <div key={index} className="citation-item">
                            <div className="citation-icon">📐</div>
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
                                  View Drawing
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
          <div className="drawing-measurement-chat-input">
            <div className="input-container">
              <textarea
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about drawing measurements..."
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

DrawingMeasurementChatbot.propTypes = {
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,
  title: PropTypes.string,
  welcomeTitle: PropTypes.string,
  welcomeMessage: PropTypes.string,
  exampleQueries: PropTypes.arrayOf(PropTypes.string),
  themeColor: PropTypes.string,
};

export default DrawingMeasurementChatbot;
