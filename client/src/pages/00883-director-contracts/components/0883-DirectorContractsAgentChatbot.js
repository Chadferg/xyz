import React, { useRef, useEffect, useState } from 'react';

const DirectorContractsAgentChatbot = ({ pageId = "0883-director-contracts", state = "agents" }) => {
  const chatbotContainerRef = useRef(null);
  const chatbotInstanceRef = useRef(null);
  const resizeHandlerRef = useRef(null);

  const getChatbotDimensions = () => {
    if (typeof window === 'undefined') return { width: 800, height: 600 };
    const container = chatbotContainerRef.current?.parentElement;
    if (!container) return { width: 800, height: 600 };

    const rect = container.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(container);

    let width = rect.width;
    let height = rect.height;

    // Apply padding adjustments
    const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0;
    const paddingRight = parseFloat(computedStyle.paddingRight) || 0;
    const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
    const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;

    width = Math.max(400, width - paddingLeft - paddingRight);
    height = Math.max(300, height - paddingTop - paddingBottom);

    // Cap dimensions to prevent excessive size
    width = Math.min(width, 1200);
    height = Math.min(height, 800);

    console.log(`[${pageId}-${state}] Calculated dimensions:`, { width, height });
    return { width, height };
  };

  const getChatbotConfig = () => {
    return {
      chatflowid: "0883-agent-chatbot", // Placeholder ID for director contracts agents
      theme: {
        chatWindow: {
          welcomeMessage: `Hello! I'm your Director Contracts AI Agent. I specialize in:\n\n• Contract analysis and optimization\n• Procurement intelligence\n• Risk assessment\n• Negotiation strategies\n• Compliance monitoring\n• Contract lifecycle management\n\nI'm here to help you make informed decisions and streamline your contract processes. What can I assist you with today?`,
          backgroundColor: "#ffffff",
          fontSize: 16,
          botMessage: {
            backgroundColor: "#f0f0f0",
            textColor: "#303235",
            showAvatar: true,
            avatarSrc: "/assets/chatbot/agent-icon.png"
          },
          userMessage: {
            backgroundColor: "#FFE8CC",
            textColor: "#000000",
            showAvatar: true,
            avatarSrc: "/assets/chatbot/user-icon.png"
          },
          textInput: {
            placeholder: "Ask about contracts, procurement, risk analysis...",
            backgroundColor: "#ffffff",
            textColor: "#303235",
            sendButtonColor: "#FFA500",
            showInput: true
          }
        },
        button: {
          backgroundColor: "#FFA500",
          right: 25,
          bottom: 25,
          size: "small",
          iconColor: "white",
          autoWindowOpen: false
        }
      }
    };
  };

  const initChatbot = () => {
    if (chatbotContainerRef.current && !chatbotInstanceRef.current) {
      console.log(`🚀 [${pageId}-${state}] Initializing Flowise embed...`);

      try {
        if (!window.Chatbot || typeof window.Chatbot.init !== 'function') {
          console.warn(`⚠️ [${pageId}-${state}] Chatbot library not available, retrying in 1 second...`);
          setTimeout(initChatbot, 1000);
          return;
        }

        const config = getChatbotConfig();
        console.log(`🔧 [${pageId}-${state}] Using config:`, config);

        const dimensions = getChatbotDimensions();
        const styledConfig = {
          ...config,
          theme: {
            ...config.theme,
            chatWindow: {
              ...config.theme.chatWindow,
              width: dimensions.width,
              height: dimensions.height
            }
          }
        };

        chatbotInstanceRef.current = window.Chatbot.init(styledConfig);
        console.log(`✅ [${pageId}-${state}] Chatbot initialized successfully.`);

        // Set up resize handler
        setupResizeHandler();

      } catch (error) {
        console.error(`❌ [${pageId}-${state}] Error initializing chatbot:`, error);
      }
    }
  };

  const setupResizeHandler = () => {
    if (resizeHandlerRef.current) {
      window.removeEventListener('resize', resizeHandlerRef.current);
    }

    resizeHandlerRef.current = () => {
      if (chatbotInstanceRef.current && typeof chatbotInstanceRef.current.resize === 'function') {
        const dimensions = getChatbotDimensions();
        chatbotInstanceRef.current.resize(dimensions.width, dimensions.height);
        console.log(`🔄 [${pageId}-${state}] Chatbot resized to:`, dimensions);
      }
    };

    window.addEventListener('resize', resizeHandlerRef.current);
  };

  useEffect(() => {
    console.log(`🔄 [${pageId}-${state}] Component mounted, setting up chatbot...`);

    // Delay initialization to ensure DOM is ready
    const timerId = setTimeout(initChatbot, 100);

    return () => {
      clearTimeout(timerId);
      if (resizeHandlerRef.current) {
        window.removeEventListener('resize', resizeHandlerRef.current);
      }
      if (chatbotInstanceRef.current && typeof chatbotInstanceRef.current.destroy === 'function') {
        chatbotInstanceRef.current.destroy();
        chatbotInstanceRef.current = null;
        console.log(`🧹 [${pageId}-${state}] Chatbot instance cleaned up.`);
      }
    };
  }, [pageId, state]);

  return (
    <div
      ref={chatbotContainerRef}
      className="director-contracts-agent-chatbot-container"
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Chatbot will be initialized here */}
    </div>
  );
};

export default DirectorContractsAgentChatbot;
