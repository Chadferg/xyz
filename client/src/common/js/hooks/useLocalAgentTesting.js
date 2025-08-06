import { useState, useCallback } from 'react';

export const useLocalAgentTesting = () => {
  const [isTestMode, setIsTestMode] = useState(false);
  const [testResponses, setTestResponses] = useState([]);

  const toggleTestMode = useCallback(() => {
    setIsTestMode(prev => !prev);
  }, []);

  const callAgent = useCallback(async (agentName, input) => {
    // Simulate agent call with mock responses
    const mockResponses = [
      `Hello! I'm the ${agentName} agent. I received your input: "${input}". How can I help you today?`,
      `As a ${agentName} specialist, I understand you're asking about "${input}". Let me provide some insights...`,
      `Based on my analysis of "${input}", I recommend the following approach for ${agentName} tasks...`,
      `Thanks for your query about "${input}". As a ${agentName} agent, I suggest considering these factors...`
    ];
    
    const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
    
    const newResponse = {
      id: Date.now(),
      agent: agentName,
      input: input,
      response: randomResponse,
      timestamp: new Date().toISOString()
    };
    
    setTestResponses(prev => [newResponse, ...prev.slice(0, 9)]); // Keep only last 10 responses
    return newResponse;
  }, []);

  const clearResponses = useCallback(() => {
    setTestResponses([]);
  }, []);

  return {
    isTestMode,
    toggleTestMode,
    testResponses,
    callAgent,
    clearResponses
  };
};

export default useLocalAgentTesting;
