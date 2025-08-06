import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

/**
 * Handles requests to interact with a Flowise chatbot.
 * Proxies the request to the specified Flowise instance.
 * Expects { flowiseId, prompt } in the request body.
 */
export const handleFlowiseChat = async (req, res) => {
  const logPrefix = `[${new Date().toISOString()}] [handleFlowiseChat]`;
  console.log(`${logPrefix} Function started.`);
  console.log(`${logPrefix} Received request for /api/flowise/chat`);
  console.log(`${logPrefix} Full request body:`, JSON.stringify(req.body, null, 2));

  // --- 1. Extract data and environment variables ---
  const { flowiseId, prompt, sessionId } = req.body;
  console.log(`${logPrefix} Extracted flowiseId: ${flowiseId}, prompt: ${prompt ? prompt.substring(0, 50) + '...' : 'N/A'}, sessionId: ${sessionId}`);

  const flowiseBaseUrl = process.env.FLOWISE_URL;
  const flowiseApiKey = process.env.FLOWISE_API_KEY;

  console.log(`${logPrefix} FLOWISE_URL: ${flowiseBaseUrl ? 'Loaded' : 'NOT LOADED'}`);
  console.log(`${logPrefix} FLOWISE_API_KEY: ${flowiseApiKey ? 'Loaded' : 'NOT LOADED'}`);

  // --- 2. Basic Input Validation ---
  if (!flowiseId) {
    return res.status(400).json({ error: 'Missing flowiseId in request body' });
  }
  if (!prompt) {
    return res.status(400).json({ error: 'Missing prompt in request body' });
  }
  if (!flowiseBaseUrl) {
    console.error(`${logPrefix} FLOWISE_URL environment variable is not set.`);
    return res.status(500).json({ error: 'Server configuration error: Flowise URL missing.' });
  }
  if (!flowiseApiKey) {
    console.error(`${logPrefix} FLOWISE_API_KEY environment variable is not set.`);
    return res.status(500).json({ error: 'Server configuration error: Flowise API Key missing.' });
  }

  // --- 3. Construct Flowise API URL ---
  // Standard Flowise prediction API endpoint structure
  const flowiseApiUrl = `${flowiseBaseUrl}/api/v1/prediction/${flowiseId}`;

  // --- 4. Prepare Request Body for Flowise ---
  // Assuming Flowise expects the user's message in a "question" field. Adjust if your Flowise setup differs.
  const requestBody = {
    question: prompt,
    // You might need to pass other parameters depending on your Flowise agent's configuration
    // e.g., overrideConfig: { ... }, history: [...]
  };
  if (sessionId) {
    requestBody.sessionId = sessionId; // Add sessionId if provided
  }

  // --- 5. Make the API Call using native fetch ---
  try {
    console.log(`${logPrefix} Attempting to proxy request to Flowise URL: ${flowiseApiUrl}`);
    console.log(`${logPrefix} Authorization Header: Bearer ${flowiseApiKey ? flowiseApiKey.substring(0, 5) + '...' : 'N/A'}`);
    console.log(`${logPrefix} Request body for Flowise:`, JSON.stringify(requestBody, null, 2));
    const response = await fetch(flowiseApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Assuming Bearer token authentication. Adjust if Flowise uses a different method.
        'Authorization': `Bearer ${flowiseApiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    // --- 6. Handle Flowise Response ---
    const responseData = await response.json();

    if (!response.ok) {
      console.error(`${logPrefix} Flowise API error (${response.status}):`, JSON.stringify(responseData, null, 2));
      return res.status(response.status).json({
        error: `Flowise API error: ${responseData.message || response.statusText}`,
        details: responseData
      });
    }

    // --- 7. Send Success Response to Client ---
    console.log(`${logPrefix} Successfully received response from Flowise.`);
    console.log(`${logPrefix} Full Flowise response:`, JSON.stringify(responseData, null, 2));
    
    const responseSessionId = responseData.sessionId || sessionId;
    const clientResponse = { ...responseData };

    if (responseSessionId) {
      clientResponse.sessionId = responseSessionId;
      console.log(`${logPrefix} Sending sessionId ${responseSessionId} back to client.`);
    } else {
       console.log(`${logPrefix} No sessionId found in Flowise response or request.`);
    }
    
    console.log(`${logPrefix} Final response to client:`, JSON.stringify(clientResponse, null, 2));
    res.json(clientResponse);

  } catch (error) {
    // --- 8. Handle Network/Fetch Errors ---
    console.error(`${logPrefix} Error calling Flowise API:`, error);
    res.status(500).json({ error: 'Failed to communicate with the Flowise service.' });
  }
};

// Add other Flowise-related controller functions here if needed in the future.
