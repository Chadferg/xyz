import React, { useState, useRef, useEffect, useImperativeHandle, forwardRef } from "react";
import PropTypes from "prop-types";
import websocketService from "../../../lib/streaming/websocketService.js";
import ChunkedMessageRenderer from "../streaming/ChunkedMessageRenderer.jsx";
import MarkdownRenderer from "../renderers/MarkdownRenderer.jsx";

/**
 * Base Chatbot Component
 * Provides common functionality for all custom chatbots across disciplines
 * Replaces Flowise with custom LangChain implementation
 */
const ChatbotBase = forwardRef((props, ref) => {
  const {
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
    children,
  } = props;

  // Validate required props
  if (!pageId || !disciplineCode || !userId) {
    console.error("❌ ChatbotBase: Missing required props", {
      pageId,
      disciplineCode,
      userId,
    });
    return null;
  }

  // Expose methods to parent components for external message sending
  useImperativeHandle(ref, () => ({
    sendMessage: async (message) => {
      if (!message.trim() || isLoading) {
        console.log("ChatbotBase: sendMessage early return", {
          message,
          isLoading,
        });
        return;
      }

      const userMessage = message.trim();
      setIsLoading(true);
      setError(null);
      setIsOpen(true); // Auto-open chat when sending external message

      // Add user message to chat
      const newUserMessage = {
        id: Date.now(),
        role: "user",
        content: userMessage,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, newUserMessage]);

      // Call custom handler if provided
      if (onMessageSent) {
        onMessageSent(userMessage);
      }

      try {
        const apiBaseUrl =
          typeof window !== "undefined" && window.location
            ? `${window.location.protocol}//${window.location.host}`
            : process.env.REACT_APP_API_BASE_URL || "";
        const endpoint = apiEndpoint || `/api/chat/${chatType}/message`;

        if (window.__CHATBOT_VERBOSE__) {
          console.log("[ChatbotBase] External message sending", {
            endpoint,
            apiBaseUrl,
            chatType,
            userId,
            disciplineCode,
            pageId,
            conversationId,
            message,
          });
        }

        const response = await fetch(`${apiBaseUrl}${endpoint}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("jwt")}`,
          },
          body: JSON.stringify({
            message: userMessage,
            userId,
            disciplineCode,
            pageId,
            conversationId,
            chatType,
            // Request streaming mode
            stream: true,
          }),
        });

        if (!response.ok) {
          console.error("[ChatbotBase] HTTP error", { status: response.status });

          // Handle authentication errors
          if (response.status === 401) {
            console.warn("[ChatbotBase] Authentication failed, clearing session");
            localStorage.removeItem("jwt");
            sessionStorage.clear();
            // Optionally redirect to login or show auth error
            throw new Error("Authentication failed. Please log in again.");
          }

          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (window.__CHATBOT_VERBOSE__) {
          console.log("[ChatbotBase] External message response received", {
            success: data.success,
            hasCitations: !!data.data?.citations?.length,
          });
        }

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

          // ✅ CRITICAL FIX: Do NOT immediately add AI response to chat
          // Let WebSocket streaming system handle it to avoid duplicates
          console.log("[ChatbotBase] ⚠️ AI response received, letting WebSocket handle display");

          // Call custom handler if provided
          if (onResponseReceived) {
            onResponseReceived(aiResponse, citations);
          }
        } else {
          throw new Error(data.error || "Unknown error occurred");
        }
      } catch (error) {
        console.error("[ChatbotBase] External message error:", error);
        setError(error.message);

        // Handle session recovery for auth errors
        if (error.message.includes("Authentication failed")) {
          const errorMessage = {
            id: Date.now() + 1,
            role: "assistant",
            content:
              "Your session has expired. Please refresh the page and log in again.",
            isError: true,
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, errorMessage]);

          // Auto-refresh after 3 seconds
          setTimeout(() => {
            window.location.reload();
          }, 3000);
        } else {
          // Add generic error message to chat
          const errorMessage = {
            id: Date.now() + 1,
            role: "assistant",
            content:
              "I apologize, but I encountered an error while processing your request. Please try again.",
            isError: true,
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, errorMessage]);
        }

        // Call custom error handler if provided
        if (onError) {
          onError(error);
        }
      } finally {
        setIsLoading(false);
      }
    },
    // Additional methods that can be useful for external control
    toggle: () => setIsOpen(prev => !prev),
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    clearConversation: clearConversation,
  }));

  // State management
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [documentCount, setDocumentCount] = useState(0);
  const [error, setError] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState({});

  // Refs
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const chatbotRef = useRef(null);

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
    ...theme,
  };

  // Handle CustomEvents for external communication and WebSocket streaming
  useEffect(() => {
    const handleChatbotMessage = (event) => {
      console.log(
        "📢 [ChatbotBase] ========== CUSTOM EVENT MESSAGE HANDLER START =========="
      );
      console.log(
        "📢 [ChatbotBase] Received chatbotMessage CustomEvent:",
        event.detail
      );

      if (window.__CHATBOT_VERBOSE__) {
        console.log(
          "[ChatbotBase] Received chatbotMessage event:",
          event.detail
        );
      }

      const { message, type, source, autoOpen } = event.detail;
      console.log("📢 [ChatbotBase] Extracted message details:", {
        message: message?.substring(0, 100),
        type,
        source,
        autoOpen
      });

      // Check if this is a streaming message
      if (source === "streaming" || type === "streaming_update") {
        console.log(
          "📢 [ChatbotBase] Processing streaming CustomEvent message"
        );

        // Create separate message for each streaming step instead of overwriting
        setMessages((prev) => {
          console.log(
            "📢 [ChatbotBase] CustomEvent setMessages updater called, prev length:",
            prev.length
          );

          // Always create a new streaming message for each step
          const newMessage = {
            id: Date.now() + Math.random(), // Ensure unique ID
            role: "assistant",
            content: message,
            isStreaming: false, // Mark as complete immediately since each step is final
            timestamp: new Date().toISOString(),
          };

          return [...prev, newMessage];
        });
      } else {
        console.log("📢 [ChatbotBase] Processing regular CustomEvent message");

        // Handle regular messages
        const newMessage = {
          id: Date.now(),
          role: type === "agent_result" || type === "agent_progress" || type === "agent_start" ? "assistant" : "user",
          content: message,
          timestamp: new Date().toISOString(),
          isError: type === "error"
        };

        console.log("📢 [ChatbotBase] Adding regular message:", newMessage);
        setMessages((prev) => {
          console.log(
            "📢 [ChatbotBase] Regular message setMessages updater called, prev length:",
            prev.length
          );
          return [...prev, newMessage];
        });
      }

      // Auto-open chat if explicitly requested or if it's closed and this is an important message
      if (autoOpen || (!isOpen && (type === "agent_start" || type === "error"))) {
        console.log(
          "📢 [ChatbotBase] Auto-opening chat for CustomEvent message"
        );
        setIsOpen(true);
      }

      console.log(
        "📢 [ChatbotBase] ========== CUSTOM EVENT MESSAGE HANDLER END =========="
      );
    };

    const handleToggleChat = (event) => {
      if (window.__CHATBOT_VERBOSE__) {
        console.log("[ChatbotBase] Received toggleChat event");
      }
      setIsOpen((prev) => !prev);
    };

    const handleConnectToStreamingSession = async (event) => {
      const { sessionId } = event.detail;
      console.log(
        "🎯 [ChatbotBase] ========== STREAMING SESSION CONNECTION =========="
      );
      console.log(
        "🎯 [ChatbotBase] Received connectToStreamingSession event:",
        sessionId
      );
      console.log("🎯 [ChatbotBase] Event source:", event.target);
      console.log("🎯 [ChatbotBase] Event type:", event.type);
      console.log("🎯 [ChatbotBase] Event detail:", event.detail);

      try {
        console.log(
          "🎯 [ChatbotBase] Attempting WebSocket connection to session:",
          sessionId
        );
        await websocketService.connect(sessionId);
        console.log(
          "✅ [ChatbotBase] ✅ Successfully connected to streaming session:",
          sessionId
        );

        const status = websocketService.getStatus();
        console.log(
          "✅ [ChatbotBase] WebSocket status after connection:",
          status
        );
      } catch (error) {
        console.error(
          "❌ [ChatbotBase] ❌ Failed to connect to streaming session:",
          error
        );
        console.error(
          "❌ [ChatbotBase] Connection error details:",
          error.stack
        );
      }

      console.log(
        "🎯 [ChatbotBase] ========== STREAMING SESSION CONNECTION END =========="
      );
    };

    // WebSocket streaming message handler
    const handleWebSocketMessage = (message) => {
      console.log(
        "🔌 [ChatbotBase] ========== WEBSOCKET MESSAGE HANDLER START =========="
      );
      console.log(
        "🔌 [ChatbotBase] handleWebSocketMessage called with message:",
        JSON.stringify(message, null, 2)
      );
      console.log("🔌 [ChatbotBase] Message type:", message.type);
      console.log("🔌 [ChatbotBase] Current execution stack:");
      console.trace("WebSocket message handler call stack");

      if (window.__CHATBOT_VERBOSE__) {
        console.log(
          "[ChatbotBase] Received WebSocket streaming message:",
          message
        );
      }

      try {
        // Handle different types of WebSocket messages
        if (message.type === "streaming_update") {
          console.log("📡 [ChatbotBase] Processing streaming_update message");
          console.log(
            "📡 [ChatbotBase] Message content length:",
            message.content?.length
          );
          console.log(
            "📡 [ChatbotBase] Message content preview:",
            message.content?.substring(0, 100) + "..."
          );

          // Handle streaming updates by updating the last assistant message
          setMessages((prev) => {
            console.log("📝 [ChatbotBase] Current messages before update:");
            prev.forEach((msg, idx) => {
              console.log(
                `  ${idx}: ${msg.role} - ${msg.content?.substring(
                  0,
                  50
                )}... [streaming: ${msg.isStreaming}]`
              );
            });

            // ✅ FIX: Handle undefined/null content properly
            const cleanContent = message.content || "";
            if (!cleanContent) {
              console.log(
                "⚠️ [ChatbotBase] WARNING: Message content is empty/undefined, skipping update"
              );
              return prev; // Don't update if content is empty
            }

            const lastMessage = prev[prev.length - 1];
            console.log("📝 [ChatbotBase] Last message analysis:", {
              exists: !!lastMessage,
              role: lastMessage?.role,
              isStreaming: lastMessage?.isStreaming,
              contentLength: lastMessage?.content?.length,
              newContentLength: cleanContent.length,
            });

            if (
              lastMessage &&
              lastMessage.role === "assistant" &&
              lastMessage.isStreaming
            ) {
              console.log(
                "📝 [ChatbotBase] ✅ Updating existing streaming message"
              );
              // Update the streaming message content
              const updatedMessages = [...prev];
              updatedMessages[updatedMessages.length - 1] = {
                ...lastMessage,
                content: cleanContent, // Use cleaned content
                timestamp: new Date().toISOString(),
              };
              console.log(
                "📝 [ChatbotBase] Updated message content preview:",
                updatedMessages[updatedMessages.length - 1].content?.substring(
                  0,
                  100
                ) + "..."
              );
              return updatedMessages;
            } else {
              console.log("📝 [ChatbotBase] ✅ Creating new streaming message");
              // Create new streaming message
              const newMessage = {
                id: Date.now(),
                role: "assistant",
                content: cleanContent, // Use cleaned content
                isStreaming: true,
                timestamp: new Date().toISOString(),
              };
              console.log("📝 [ChatbotBase] New message created:", {
                id: newMessage.id,
                role: newMessage.role,
                contentLength: newMessage.content?.length,
                isStreaming: newMessage.isStreaming,
              });
              return [...prev, newMessage];
            }
          });

          // Auto-open chat if it's closed
          if (!isOpen) {
            console.log(
              "🔓 [ChatbotBase] Auto-opening chat for streaming update"
            );
            setIsOpen(true);
          } else {
            console.log("🔓 [ChatbotBase] Chat already open");
          }
        } else if (message.type === "streaming_complete") {
          console.log("✅ [ChatbotBase] Processing streaming_complete message");

          // Mark the last streaming message as complete
          setMessages((prev) => {
            console.log(
              "✅ [ChatbotBase] Completing streaming - current messages:",
              prev.length
            );
            const lastMessage = prev[prev.length - 1];

            if (lastMessage && lastMessage.isStreaming) {
              console.log(
                "✅ [ChatbotBase] ✅ Marking streaming message as complete"
              );
              const updatedMessages = [...prev];
              updatedMessages[updatedMessages.length - 1] = {
                ...lastMessage,
                isStreaming: false,
                timestamp: new Date().toISOString(),
              };
              return updatedMessages;
            }
            console.log(
              "⚠️ [ChatbotBase] ⚠️ No streaming message found to mark as complete"
            );
            return prev;
          });
        } else if (message.type === "connection_established") {
          console.log(
            "🔌 [ChatbotBase] ✅ WebSocket streaming connection established"
          );
          console.log("🔌 [ChatbotBase] Connection details:", {
            sessionId: message.sessionId,
            timestamp: message.timestamp,
            message: message.message,
          });
        } else {
          console.log(
            "❓ [ChatbotBase] ⚠️ Unknown message type:",
            message.type
          );
          console.log("❓ [ChatbotBase] Full unknown message:", message);
        }
      } catch (handlerError) {
        console.error(
          "💥 [ChatbotBase] ❌ WebSocket message handler error:",
          handlerError
        );
        console.error(
          "💥 [ChatbotBase] Handler error stack:",
          handlerError.stack
        );
      }

      console.log(
        "🔌 [ChatbotBase] ========== WEBSOCKET MESSAGE HANDLER END =========="
      );
    };

    // Subscribe to WebSocket streaming messages
    const unsubscribeStreaming = websocketService.subscribe(
      "streaming_update",
      handleWebSocketMessage
    );
    const unsubscribeComplete = websocketService.subscribe(
      "streaming_complete",
      handleWebSocketMessage
    );
    const unsubscribeConnection = websocketService.subscribe(
      "connection_established",
      handleWebSocketMessage
    );

    // Add event listeners with detailed logging
    console.log("[ChatbotBase] Adding global event listeners...");

    const wrappedHandleChatbotMessage = (event) => {
      console.log("📢 [ChatbotBase] GLOBAL EVENT LISTENER - chatbotMessage received:", {
        eventType: event.type,
        detail: event.detail,
        target: event.target,
        timestamp: new Date().toISOString()
      });
      return handleChatbotMessage(event);
    };

    const wrappedHandleToggleChat = (event) => {
      console.log("📢 [ChatbotBase] GLOBAL EVENT LISTENER - toggleChat received:", {
        eventType: event.type,
        target: event.target,
        timestamp: new Date().toISOString()
      });
      return handleToggleChat(event);
    };

    const wrappedHandleConnectToStreamingSession = (event) => {
      console.log("📢 [ChatbotBase] GLOBAL EVENT LISTENER - connectToStreamingSession received:", {
        eventType: event.type,
        detail: event.detail,
        target: event.target,
        timestamp: new Date().toISOString()
      });
      return handleConnectToStreamingSession(event);
    };

    document.addEventListener("chatbotMessage", wrappedHandleChatbotMessage);
    document.addEventListener("toggleChat", wrappedHandleToggleChat);
    document.addEventListener(
      "connectToStreamingSession",
      wrappedHandleConnectToStreamingSession
    );

    // ✅ CRITICAL FIX: Use the same wrapped handlers in cleanup to actually remove them!
    return () => {
      console.log("[ChatbotBase] CLEANUP: Removing event listeners...");
      document.removeEventListener("chatbotMessage", wrappedHandleChatbotMessage);
      document.removeEventListener("toggleChat", wrappedHandleToggleChat);
      document.removeEventListener(
        "connectToStreamingSession",
        wrappedHandleConnectToStreamingSession
      );

      // Unsubscribe from WebSocket messages
      if (unsubscribeStreaming) unsubscribeStreaming();
      if (unsubscribeComplete) unsubscribeComplete();
      if (unsubscribeConnection) unsubscribeConnection();

      console.log("[ChatbotBase] CLEANUP: Event listeners removed successfully");
    };
  }, []); // ✅ FIX: Remove isOpen dependency to prevent event listener recreation during React lifecycle

  // Force enable verbose logging in all environments for debugging
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.__CHATBOT_VERBOSE__ = true;
      console.log("[ChatbotBase] FORCED VERBOSE LOGGING ENABLED");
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
      console.log("[ChatbotBase] messages updated", {
        count: messages.length,
        last: messages[messages.length - 1],
      });
    }
    scrollToBottom();
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (window.__CHATBOT_VERBOSE__) {
      console.log("[ChatbotBase] isOpen changed", { isOpen, autoFocus });
    }
    if (isOpen && autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, autoFocus]);

  // Load accessible documents count when component mounts
  useEffect(() => {
    if (window.__CHATBOT_VERBOSE__) {
      console.log("[ChatbotBase] mount/useEffect documentCount check", {
        enableDocumentCount,
        chatType,
      });
    }
    if (enableDocumentCount) {
      loadDocumentCount();
    }
  }, [enableDocumentCount]);

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        !event.target.closest(".export-button") &&
        !event.target.closest(".export-menu")
      ) {
        setShowExportMenu({});
      }
    };

    if (Object.keys(showExportMenu).length > 0) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showExportMenu]);

  const loadDocumentCount = async () => {
    try {
      const apiBaseUrl =
        typeof window !== "undefined" && window.location
          ? `${window.location.protocol}//${window.location.host}`
          : process.env.REACT_APP_API_BASE_URL || "";

      // Skip if no valid API base URL is configured
      if (!apiBaseUrl || apiBaseUrl === "") {
        console.info(
          "ChatbotBase: No API base URL configured, disabling document count"
        );
        setDocumentCount(0);
        return;
      }

      // Skip document count for non-document chat types
      if (chatType !== "document") {
        console.info(
          `ChatbotBase: Skipping document count for chatType: ${chatType}`
        );
        setDocumentCount(0);
        return;
      }

      if (window.__CHATBOT_VERBOSE__) {
        console.log("[ChatbotBase] Fetching document count", {
          apiBaseUrl,
          disciplineCode,
          userId,
        });
      }
      const response = await fetch(
        `${apiBaseUrl}/api/chat/document/accessible/${disciplineCode}?userId=${userId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("jwt")}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setDocumentCount(data.data?.documentCount || 0);
      } else {
        console.info(
          `ChatbotBase: Document count API returned ${response.status}, disabling count`
        );
        setDocumentCount(0);
      }
      if (window.__CHATBOT_VERBOSE__) {
        console.log("[ChatbotBase] Document count resolved", { documentCount });
      }
    } catch (error) {
      console.info(
        "ChatbotBase: Document count API not available, disabling count"
      );
      setDocumentCount(0);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) {
      if (window.__CHATBOT_VERBOSE__) {
        console.log("[ChatbotBase] sendMessage early return", {
          inputMessage,
          isLoading,
        });
      }
      return;
    }

    const userMessage = inputMessage.trim();
    setInputMessage("");
    setIsLoading(true);
    setError(null);

    // Add user message to chat
    const newUserMessage = {
      id: Date.now(),
      role: "user",
      content: userMessage,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newUserMessage]);

    // Call custom handler if provided
    if (onMessageSent) {
      onMessageSent(userMessage);
    }

    try {
      const apiBaseUrl =
        typeof window !== "undefined" && window.location
          ? `${window.location.protocol}//${window.location.host}`
          : process.env.REACT_APP_API_BASE_URL || "";
      const endpoint = apiEndpoint || `/api/chat/${chatType}/message`;

      if (window.__CHATBOT_VERBOSE__) {
        console.log("[ChatbotBase] sending message", {
          endpoint,
          apiBaseUrl,
          chatType,
          userId,
          disciplineCode,
          pageId,
          conversationId,
        });
      }
      const response = await fetch(`${apiBaseUrl}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("jwt")}`,
        },
        body: JSON.stringify({
          message: userMessage,
          userId,
          disciplineCode,
          pageId,
          conversationId,
          chatType,
        }),
      });

      if (!response.ok) {
        console.error("[ChatbotBase] HTTP error", { status: response.status });

        // Handle authentication errors
        if (response.status === 401) {
          console.warn("[ChatbotBase] Authentication failed, clearing session");
          localStorage.removeItem("jwt");
          sessionStorage.clear();
          // Optionally redirect to login or show auth error
          throw new Error("Authentication failed. Please log in again.");
        }

        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (window.__CHATBOT_VERBOSE__) {
        console.log("[ChatbotBase] response received", {
          success: data.success,
          hasCitations: !!data.data?.citations?.length,
        });
      }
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
          citations: enableCitations ? citations || [] : [],
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, aiMessage]);

        // Call custom handler if provided
        if (onResponseReceived) {
          onResponseReceived(aiResponse, citations);
        }
      } else {
        throw new Error(data.error || "Unknown error occurred");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setError(error.message);

      // Handle session recovery for auth errors
      if (error.message.includes("Authentication failed")) {
        const errorMessage = {
          id: Date.now() + 1,
          role: "assistant",
          content:
            "Your session has expired. Please refresh the page and log in again.",
          isError: true,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMessage]);

        // Auto-refresh after 3 seconds
        setTimeout(() => {
          window.location.reload();
        }, 3000);
      } else {
        // Add generic error message to chat
        const errorMessage = {
          id: Date.now() + 1,
          role: "assistant",
          content:
            "I apologize, but I encountered an error while processing your request. Please try again.",
          isError: true,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, errorMessage]);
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
    if (e.key === "Enter" && !e.shiftKey) {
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
      const apiBaseUrl =
        typeof window !== "undefined" && window.location
          ? `${window.location.protocol}//${window.location.host}`
          : process.env.REACT_APP_API_BASE_URL || "";
      await fetch(
        `${apiBaseUrl}/api/chat/${chatType}/conversation/${conversationId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("jwt")}`,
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
    const next = !isOpen;
    if (window.__CHATBOT_VERBOSE__) {
      console.log("[ChatbotBase] toggleChat", { from: isOpen, to: next });
    }
    setIsOpen(next);
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Export functions for different formats
  const exportAsText = (content) => {
    navigator.clipboard.writeText(content);
  };

  const exportAsJSON = (message) => {
    const jsonData = {
      content: message.content,
      role: message.role,
      timestamp: message.timestamp,
      citations: message.citations || [],
    };
    const blob = new Blob([JSON.stringify(jsonData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `message-${message.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportAsPDF = async (content) => {
    // Simple PDF export using jsPDF (would need to install jsPDF)
    // For now, we'll copy to clipboard and show instructions
    navigator.clipboard.writeText(content);
    alert(
      "Content copied to clipboard. You can paste it into a document and save as PDF."
    );
  };

  const exportAsDOCX = async (content) => {
    // Simple DOCX export (would need to install docx library)
    // For now, we'll copy to clipboard and show instructions
    navigator.clipboard.writeText(content);
    alert(
      "Content copied to clipboard. You can paste it into Word and save as DOCX."
    );
  };

  const exportAsHTML = async (content) => {
    // Simple HTML export - wrap content in basic HTML structure
    const htmlContent = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Exported Content</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        pre { white-space: pre-wrap; word-wrap: break-word; }
    </style>
</head>
<body>
    <pre>${content}</pre>
</body>
</html>`;

    // Create blob and download
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "exported-content.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleExportMenu = (messageId) => {
    setShowExportMenu((prev) => ({
      ...prev,
      [messageId]: !prev[messageId],
    }));
  };

  const handleExport = (message, format) => {
    switch (format) {
      case "text":
        exportAsText(message.content);
        break;
      case "json":
        exportAsJSON(message);
        break;
      case "pdf":
        exportAsPDF(message.content);
        break;
      case "docx":
        exportAsDOCX(message.content);
        break;
      case "html":
        exportAsHTML(message.content);
        break;
      default:
        exportAsText(message.content);
    }
    // Close the export menu after selection
    setShowExportMenu((prev) => ({
      ...prev,
      [message.id]: false,
    }));
  };

  // Generate dynamic CSS variables for theming
  const themeStyle = {
    "--chat-primary-color": defaultTheme.primary,
    "--chat-secondary-color": defaultTheme.secondary,
    "--chat-accent-color": defaultTheme.accent,
    "--chat-bg-color": defaultTheme.background,
    "--chat-border-color": defaultTheme.border,
    "--chat-text-color": defaultTheme.text,
    "--chat-welcome-color": defaultTheme.welcome,
  };

  if (window.__CHATBOT_VERBOSE__) {
    console.log("[ChatbotBase] render() invoked", {
      pageId,
      chatType,
      hasWindow: typeof window !== "undefined",
    });
  }
  console.log("[ChatbotBase] RENDER DEBUG - About to render JSX");
  console.log("[ChatbotBase] RENDER DEBUG - Theme style:", themeStyle);
  console.log("[ChatbotBase] RENDER DEBUG - Document count:", documentCount);
  console.log("[ChatbotBase] RENDER DEBUG - Is open:", isOpen);

  return (
    <div className="document-chatbot-container" style={themeStyle}>
      {/* Chat Toggle Button */}
      <button
        className="document-chat-toggle-button"
        onClick={toggleChat}
        title={`${title || "Chat"} ${
          enableDocumentCount ? `(${documentCount} documents available)` : ""
        }`}
      >
        <div className="chat-icon">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" />
          </svg>
        </div>
        {enableDocumentCount && (
          <div className="document-count-badge">{documentCount}</div>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="document-chat-window">
          {/* Chat Header */}
          <div className="document-chat-header">
            <div className="chat-title">
              <h3>
                {title ||
                  `${
                    chatType.charAt(0).toUpperCase() + chatType.slice(1)
                  } Chat`}
              </h3>
              {enableDocumentCount && (
                <span className="document-count">
                  {documentCount} documents available
                </span>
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
                    <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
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
                <div className="welcome-icon">
                  {chatType === "document" && "📄"}
                  {chatType === "workspace" && "🏢"}
                  {chatType === "agent" && "🤖"}
                  {chatType === "upsert" && "📝"}
                </div>
                <h4>
                  {welcomeTitle ||
                    `Welcome to ${
                      chatType.charAt(0).toUpperCase() + chatType.slice(1)
                    } Chat!`}
                </h4>
                <p>
                  {welcomeMessage ||
                    `Ask me anything about your ${
                      chatType === "document"
                        ? "documents"
                        : chatType === "workspace"
                        ? "workspace"
                        : chatType === "agent"
                        ? "tasks"
                        : "data"
                    }. I'm here to help! I can assist with finding information, answering questions, and providing insights based on the available data.`}
                </p>
                {exampleQueries.length === 0 && chatType === "agent" && (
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
                {exampleQueries.length === 0 && chatType === "upsert" && (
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
                {exampleQueries.length === 0 && chatType === "workspace" && (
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
                {exampleQueries.length === 0 && chatType === "document" && (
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

            {messages.map((message, index) => (
              <div
                key={`${message.id}-${index}-${message.timestamp}`}
                className={`message ${message.role} ${
                  message.isError ? "error" : ""
                }`}
              >
                <div className="message-avatar"></div>
                <div className="message-wrapper">
                  <div className="message-content" style={{ position: "relative" }}>
                    <div className="message-text">
                      <MarkdownRenderer content={message.content} />
                    </div>
                    {message.content && (
                      <div style={{ position: "absolute", top: "8px", right: "8px" }}>
                        <button
                          className="export-button"
                          onClick={() => toggleExportMenu(message.id)}
                          style={{
                            background: "rgba(255, 255, 255, 0.8)",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            padding: "4px 8px",
                            fontSize: "12px",
                            cursor: "pointer",
                            opacity: 0.7,
                            display: "flex",
                            alignItems: "center",
                            gap: "4px"
                          }}
                          onMouseOver={(e) => (e.target.style.opacity = 1)}
                          onMouseOut={(e) => (e.target.style.opacity = 0.7)}
                        >
                          Export
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M7 10l5 5 5-5z" />
                          </svg>
                        </button>

                        {showExportMenu[message.id] && (
                          <div
                            className="export-menu"
                            style={{
                              position: "absolute",
                              top: "100%",
                              right: "0",
                              background: "white",
                              border: "1px solid #ccc",
                              borderRadius: "4px",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                              zIndex: 1000,
                              minWidth: "120px",
                              marginTop: "2px"
                            }}
                          >
                            <button onClick={() => handleExport(message, "text")} style={{ display: "block", width: "100%", padding: "8px 12px", border: "none", background: "none", textAlign: "left", cursor: "pointer", fontSize: "12px", borderBottom: "1px solid #eee" }} onMouseOver={(e) => (e.target.style.background = "#f5f5f5")} onMouseOut={(e) => (e.target.style.background = "none")}>📄 TXT</button>
                            <button onClick={() => handleExport(message, "json")} style={{ display: "block", width: "100%", padding: "8px 12px", border: "none", background: "none", textAlign: "left", cursor: "pointer", fontSize: "12px", borderBottom: "1px solid #eee" }} onMouseOver={(e) => (e.target.style.background = "#f5f5f5")} onMouseOut={(e) => (e.target.style.background = "none")}>📋 JSON</button>
                            <button onClick={() => handleExport(message, "pdf")} style={{ display: "block", width: "100%", padding: "8px 12px", border: "none", background: "none", textAlign: "left", cursor: "pointer", fontSize: "12px", borderBottom: "1px solid #eee" }} onMouseOver={(e) => (e.target.style.background = "#f5f5f5")} onMouseOut={(e) => (e.target.style.background = "none")}>📃 PDF</button>
                                                        <button onClick={() => handleExport(message, "docx")} style={{ display: "block", width: "100%", padding: "8px 12px", border: "none", background: "none", textAlign: "left", cursor: "pointer", fontSize: "12px", borderBottom: "1px solid #eee" }} onMouseOver={(e) => (e.target.style.background = "#f5f5f5")} onMouseOut={(e) => (e.target.style.background = "none")}>📝 DOCX</button>
                            <button onClick={() => handleExport(message, "html")} style={{ display: "block", width: "100%", padding: "8px 12px", border: "none", background: "none", textAlign: "left", cursor: "pointer", fontSize: "12px" }} onMouseOver={(e) => (e.target.style.background = "#f5f5f5")} onMouseOut={(e) => (e.target.style.background = "none")}>🌐 HTML</button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Document Citations */}
                    {enableCitations &&
                      message.citations &&
                      message.citations.length > 0 && (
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
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default ChatbotBase;

// Define propTypes separately (not attached to exported component)
const ChatbotPropTypes = {
  // Required
  pageId: PropTypes.string.isRequired,
  disciplineCode: PropTypes.string.isRequired,
  userId: PropTypes.string.isRequired,

  // Configuration
  chatType: PropTypes.oneOf(["document", "workspace", "agent", "upsert"]),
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
  children: PropTypes.node,
};
