import React from 'react';
import ChatbotBase from '../base/ChatbotBase.js';

/**
 * Standardized wrapper for hybrid chatbot implementation
 * Provides consistent configuration while allowing customization
 */
const HybridChatbotWrapper = ({
  pageId,
  disciplineCode,
  userId,
  chatType,
  // Standard configuration
  title,
  theme = {},
  // Custom components
  CustomAgentChatbot,
  CustomWorkspaceChatbot, 
  CustomUpsertChatbot,
  // Children for additional customization
  children
}) => {
  // Use custom component if provided, otherwise fall back to ChatbotBase
  const getChatbotComponent = () => {
    switch(chatType) {
      case 'agent':
        return CustomAgentChatbot || ChatbotBase;
      case 'workspace':
        return CustomWorkspaceChatbot || ChatbotBase;
      case 'upsert':
        return CustomUpsertChatbot || ChatbotBase;
      default:
        return ChatbotBase;
    }
  };

  const ChatComponent = getChatbotComponent();
  const isCustom = ChatComponent !== ChatbotBase;

  return (
    <div className={`hybrid-chatbot-wrapper ${isCustom ? 'custom' : 'base'}`}>
      <ChatComponent
        pageId={pageId}
        disciplineCode={disciplineCode}
        userId={userId}
        chatType={chatType}
        title={title}
        theme={theme}
      >
        {children}
      </ChatComponent>
    </div>
  );
};

export default HybridChatbotWrapper;
