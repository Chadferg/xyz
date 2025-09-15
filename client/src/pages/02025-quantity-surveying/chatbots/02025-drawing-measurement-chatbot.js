/**
 * Drawing Measurement Chatbot Component
 * Custom chatbot for drawing measurement and analysis functionality
 * Follows patterns from 00900 document control chatbot
 */

import React, { useState, useEffect, useRef } from "react";
import "../../css/02025-drawing-measurement-style.css";

// Import chatbot styling
import "../../../00900-document-control/components/css/00900-document-control-chatbot.css";

const DrawingMeasurementChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "bot",
      content: "Hello! I'm your Drawing Measurement Assistant. I can help you with:\n\n📏 Measurement calculations\n📊 Drawing analysis\n📝 Recording measurements\n🔍 Finding existing drawings\n📈 Generating reports\n\nHow can I assist you today?",
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const [pendingOperation, setPendingOperation] = useState(null);

  // Scroll to bottom when new message is added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Predefined drawing measurement responses
  const drawingResponses = {
    "calculate area": "To calculate the area of a rectangle: length × width. For a circle: π × radius². Would you like me to help you with a specific calculation?",

    "measurement help": "I can help you with measurements in multiple ways:\n\n📏 Linear measurements (length, width, height)\n📐 Angles and dimensions\n📊 Areas and volumes\n🔄 Unit conversions\n📝 Recording data",

    "find drawing": "I can help you locate drawings in several ways:\n\n🏷️ By drawing number or name\n🗂️ By project or location\n🔍 By measurement type\n📅 By date range",

    "generate report": "I can generate various reports:\n\n📊 Measurement summary reports\n📈 Drawing analysis reports\n📋 Quality control reports\n📋 Compliance reports\n📝 Export formats: PDF, CSV, Excel",

    "record measurement": "I'll guide you through recording a new measurement:\n\n1. 📐 Choose measurement type\n2. 📏 Enter dimensions\n3. 📝 Add notes\n4. ✅ Save and verify\n\nWhat type of measurement would you like to record?",

    "conversion": "I can help with unit conversions:\n\n📏 Length: mm, cm, m, km, inches, feet, yards\n📐 Angles: degrees, radians\n📊 Area: mm², cm², m², km², acres\n🧱 Volume: mm³, cm³, m³, liters\n\nWhat conversion do you need?",

    "analysis": "For drawing analysis, I can assist with:\n\n🔍 Feature identification\n📊 Dimension verification\n🔧 Quality assessment\n📋 Standard compliance\n📈 Trend analysis\n📝 Report generation",

    "troubleshoot": "Common drawing measurement issues:\n\n❌ Scale problems → Check drawing scale\n❌ Unit confusion → Verify measurement units\n❌ Accuracy issues → Calibrate tools\n❌ Data entry errors → Double-check input values\n\nWhat issue are you experiencing?"
  };

  const handleSendMessage = (content) => {
    if (!content.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      type: "user",
      content: content.trim(),
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    // Generate bot response based on content
    setTimeout(() => {
      generateBotResponse(content);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000); // Simulated delay
  };

  const generateBotResponse = (input) => {
    const lowerInput = input.toLowerCase();
    let responseContent = "";
    let suggestions = [];

    // Check for specific measurement keywords
    if (lowerInput.includes("area") || lowerInput.includes("calculate area")) {
      responseContent = drawingResponses["calculate area"];
      suggestions = ["Rectangle area", "Circle area", "Irregular shape"];
    } else if (lowerInput.includes("help") || lowerInput.includes("measurement")) {
      responseContent = drawingResponses["measurement help"];
      suggestions = ["Record measurement", "Find drawing", "Generate report"];
    } else if (lowerInput.includes("find") || lowerInput.includes("locate")) {
      responseContent = drawingResponses["find drawing"];
      suggestions = ["Search by number", "Search by project", "Browse all"];
    } else if (lowerInput.includes("report") || lowerInput.includes("generate")) {
      responseContent = drawingResponses["generate report"];
      suggestions = ["Summary report", "Detailed report", "Export data"];
    } else if (lowerInput.includes("record") || lowerInput.includes("save")) {
      responseContent = drawingResponses["record measurement"];
      suggestions = ["Linear measurement", "Area measurement", "Volume measurement"];
    } else if (lowerInput.includes("convert") || lowerInput.includes("unit")) {
      responseContent = drawingResponses["conversion"];
      suggestions = ["Length conversion", "Area conversion", "Volume conversion"];
    } else if (lowerInput.includes("analyze") || lowerInput.includes("analysis")) {
      responseContent = drawingResponses["analysis"];
      suggestions = ["Feature analysis", "Quality check", "Compliance review"];
    } else if (lowerInput.includes("problem") || lowerInput.includes("issue") || lowerInput.includes("error")) {
      responseContent = drawingResponses["troubleshoot"];
      suggestions = ["Scale problem", "Unit confusion", "Accuracy issue"];
    } else {
      // Generic or unrecognized input
      responseContent = `Sorry, I didn't quite understand "${input}". I specialize in drawing measurement assistance.\n\nI can help with:\n\n📏 Making measurements and calculations\n🏗️ Finding and managing drawings\n📊 Generating measurement reports\n🛠️ Troubleshooting measurement issues`;

      suggestions = ["Help with measurements", "Locate drawing", "Generate report"];
    }

    // Check for potential operations that need user confirmation
    if (lowerInput.includes("delete") || lowerInput.includes("remove")) {
      setPendingOperation({ type: "delete", input });
      responseContent += "\n\n⚠️ Are you sure you want to delete something? This action cannot be undone.";
      suggestions = ["Yes, delete", "Cancel", "Show details"];
    } else if (lowerInput.includes("export") || lowerInput.includes("download")) {
      setPendingOperation({ type: "export", input });
      responseContent += "\n\n📁 What format would you like to export to?";
      suggestions = ["PDF", "CSV", "Excel"];
    }

    const botMessage = {
      id: messages.length + 2,
      type: "bot",
      content: responseContent,
      suggestions: suggestions,
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, botMessage]);
  };

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 1,
        type: "bot",
        content: "Chat cleared! How can I help you with drawing measurements today?",
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
  };

  if (!isOpen) {
    return (
      <div className="chatbot-toggle" onClick={() => setIsOpen(true)}>
        💬
      </div>
    );
  }

  return (
    <div className="drawing-measurement-chatbot">
      {/* Chat Window */}
      <div className="chatbot-window">
        {/* Header */}
        <div className="chatbot-header">
          <div className="chatbot-header-content">
            <div className="chatbot-avatar">
              📐
            </div>
            <div className="chatbot-info">
              <h4>Drawing Measurement Assistant</h4>
              <span className="status-online">
                <span className="status-dot"></span>
                Online - Ready to help
              </span>
            </div>
          </div>
          <div className="chatbot-controls">
            <button
              className="chatbot-button-icon"
              onClick={clearChat}
              title="Clear chat"
            >
              🗑️
            </button>
            <button
              className="chatbot-button-icon"
              onClick={() => setIsOpen(false)}
              title="Minimize"
            >
              −
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="chatbot-messages">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`message ${message.type === "user" ? "user-message" : "bot-message"}`}
            >
              {message.type === "bot" && (
                <div className="bot-avatar">📐</div>
              )}
              <div className="message-content">
                <div className="message-text">
                  {message.content.split('\n').map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < message.content.split('\n').length - 1 && <br />}
                    </span>
                  ))}
                </div>
                {message.suggestions && message.suggestions.length > 0 && (
                  <div className="message-suggestions">
                    {message.suggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        className="suggestion-button"
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
                <span className="message-time">{message.timestamp}</span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="message bot-message">
              <div className="bot-avatar">📐</div>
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

        {/* Input Area */}
        <div className="chatbot-input-area">
          <div className="input-container">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about drawing measurements..."
              rows="1"
              className="chatbot-input"
            />
            <button
              onClick={() => handleSendMessage(inputValue)}
              className="send-button"
              disabled={!inputValue.trim()}
            >
              📤
            </button>
          </div>
          <div className="input-help">
            Press Enter to send • Shift+Enter for new line
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <button
          className="quick-action-button"
          onClick={() => handleSendMessage("Help with measurements")}
        >
          📏 Measure
        </button>
        <button
          className="quick-action-button"
          onClick={() => handleSendMessage("Find drawing")}
        >
          🔍 Find
        </button>
        <button
          className="quick-action-button"
          onClick={() => handleSendMessage("Generate report")}
        >
          📊 Report
        </button>
      </div>
    </div>
  );
};

export default DrawingMeasurementChatbot;
