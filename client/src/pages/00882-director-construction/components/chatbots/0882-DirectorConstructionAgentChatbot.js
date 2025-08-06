import React from 'react';
import ChatbotBase from '@components/chatbots/base/ChatbotBase';

const DirectorConstructionAgentChatbot = ({ userId }) => {
  return (
    <ChatbotBase
      pageId="0882-director-construction"
      disciplineCode="0882"
      userId={userId}
      chatType="agent"
      title="Director Construction Agent"
      welcomeTitle="Director Construction Agent Assistance"
      welcomeMessage="I can help with agent-related tasks for director construction projects."
      exampleQueries={[
        "Show me active agents for current projects",
        "What are the key responsibilities of construction agents?",
        "List upcoming agent meetings"
      ]}
      theme={{
        primary: "#2E7D32", // Dark green
        secondary: "#4CAF50", // Green
        accent: "#8BC34A", // Light green
        background: "#F1F8E9", // Very light green
        border: "#C8E6C9" // Pale green
      }}
    />
  );
};

export default DirectorConstructionAgentChatbot;
