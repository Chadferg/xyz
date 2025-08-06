// Simple test to verify server connection and API endpoints
const testServerConnection = async () => {
  const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060';
  
  console.log(`Testing server connection to: ${baseUrl}`);
  
  const endpoints = [
    '/api/chatbots',
    '/api/active-entities', 
    '/api/pages'
  ];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`Testing ${endpoint}...`);
      const response = await fetch(`${baseUrl}${endpoint}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ ${endpoint} - Success:`, data);
      } else {
        console.log(`❌ ${endpoint} - Error: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.log(`❌ ${endpoint} - Failed to fetch:`, error.message);
    }
  }
};

// Run the test
testServerConnection();
