import { useState, useEffect } from 'react';

export const useLocalAgentTesting = () => {
  const [isTestMode, setIsTestMode] = useState(false);
  const [testResponses, setTestResponses] = useState([]);

  // Mock API call that mimics production behavior
  const callAgent = async (agentName, inputData) => {
    if (!isTestMode) {
      throw new Error('Test mode must be enabled for local testing');
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate mock response based on agent type
    const mockResponse = {
      agent: agentName,
      input: inputData,
      result: `Mock response for ${agentName}`,
      timestamp: new Date().toISOString()
    };

    setTestResponses(prev => [...prev, mockResponse]);
    return mockResponse;
  };

  return {
    isTestMode,
    toggleTestMode: () => setIsTestMode(!isTestMode),
    testResponses,
    callAgent,
    clearResponses: () => setTestResponses([])
  };
};
