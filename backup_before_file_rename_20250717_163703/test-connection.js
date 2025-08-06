/**
 * LangChain Connection Testing API
 * 
 * Tests connections to various LLM and embedding providers
 * Used by the LangChain Settings UI for validation
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { type, settings } = req.body;

    if (!type || !settings) {
      return res.status(400).json({ error: 'Missing type or settings' });
    }

    console.log(`Testing ${type} connection with settings:`, { 
      ...settings, 
      apiKey: settings.apiKey ? '[REDACTED]' : 'none' 
    });

    let testResult = { success: false, message: '', details: {} };

    switch (type) {
      case 'llm':
        testResult = await testLLMConnection(settings);
        break;
      case 'embeddings':
        testResult = await testEmbeddingConnection(settings);
        break;
      case 'langsmith':
        testResult = await testLangSmithConnection(settings);
        break;
      default:
        return res.status(400).json({ error: 'Invalid connection type' });
    }

    if (testResult.success) {
      return res.status(200).json({
        success: true,
        message: testResult.message,
        details: testResult.details
      });
    } else {
      return res.status(400).json({
        success: false,
        message: testResult.message,
        details: testResult.details
      });
    }

  } catch (error) {
    console.error('Connection test error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error.message 
    });
  }
}

async function testLLMConnection(settings) {
  const { provider, model, apiKey, baseUrl, temperature = 0.1, maxTokens = 100 } = settings;

  try {
    switch (provider) {
      case 'openai':
        return await testOpenAILLM({ model, apiKey, baseUrl, temperature, maxTokens });
      case 'anthropic':
        return await testAnthropicLLM({ model, apiKey, baseUrl, temperature, maxTokens });
      case 'cohere':
        return await testCohereLLM({ model, apiKey, baseUrl, temperature, maxTokens });
      case 'local':
        return await testLocalLLM({ model, baseUrl, temperature, maxTokens });
      default:
        return { success: false, message: `Unsupported LLM provider: ${provider}` };
    }
  } catch (error) {
    return { success: false, message: error.message };
  }
}

async function testEmbeddingConnection(settings) {
  const { provider, model, apiKey, baseUrl, dimensions } = settings;

  try {
    switch (provider) {
      case 'openai':
        return await testOpenAIEmbeddings({ model, apiKey, baseUrl, dimensions });
      case 'cohere':
        return await testCohereEmbeddings({ model, apiKey, baseUrl, dimensions });
      case 'huggingface':
        return await testHuggingFaceEmbeddings({ model, apiKey, baseUrl, dimensions });
      case 'local':
        return await testLocalEmbeddings({ model, baseUrl, dimensions });
      default:
        return { success: false, message: `Unsupported embedding provider: ${provider}` };
    }
  } catch (error) {
    return { success: false, message: error.message };
  }
}

async function testLangSmithConnection(settings) {
  const { apiKey, endpoint, projectName } = settings;

  if (!apiKey) {
    return { success: false, message: 'LangSmith API key is required' };
  }

  try {
    const response = await fetch(`${endpoint}/sessions`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      return { 
        success: true, 
        message: 'LangSmith connection successful',
        details: { endpoint, projectName }
      };
    } else {
      return { 
        success: false, 
        message: `LangSmith connection failed: ${response.status} ${response.statusText}` 
      };
    }
  } catch (error) {
    return { success: false, message: `LangSmith connection error: ${error.message}` };
  }
}

// OpenAI LLM Test
async function testOpenAILLM({ model, apiKey, baseUrl, temperature, maxTokens }) {
  if (!apiKey) {
    return { success: false, message: 'OpenAI API key is required' };
  }

  const url = `${baseUrl || 'https://api.openai.com/v1'}/chat/completions`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: 'Test connection. Respond with "OK".' }],
        temperature: temperature,
        max_tokens: Math.min(maxTokens, 10)
      })
    });

    if (response.ok) {
      const data = await response.json();
      return { 
        success: true, 
        message: 'OpenAI LLM connection successful',
        details: { model, response: data.choices?.[0]?.message?.content }
      };
    } else {
      const errorData = await response.json().catch(() => ({}));
      return { 
        success: false, 
        message: `OpenAI API error: ${errorData.error?.message || response.statusText}` 
      };
    }
  } catch (error) {
    return { success: false, message: `OpenAI connection error: ${error.message}` };
  }
}

// OpenAI Embeddings Test
async function testOpenAIEmbeddings({ model, apiKey, baseUrl, dimensions }) {
  if (!apiKey) {
    return { success: false, message: 'OpenAI API key is required' };
  }

  const url = `${baseUrl || 'https://api.openai.com/v1'}/embeddings`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        input: 'Test embedding connection',
        ...(dimensions && { dimensions })
      })
    });

    if (response.ok) {
      const data = await response.json();
      const embedding = data.data?.[0]?.embedding;
      return { 
        success: true, 
        message: 'OpenAI embeddings connection successful',
        details: { 
          model, 
          dimensions: embedding?.length || 'unknown',
          usage: data.usage
        }
      };
    } else {
      const errorData = await response.json().catch(() => ({}));
      return { 
        success: false, 
        message: `OpenAI API error: ${errorData.error?.message || response.statusText}` 
      };
    }
  } catch (error) {
    return { success: false, message: `OpenAI connection error: ${error.message}` };
  }
}

// Anthropic LLM Test
async function testAnthropicLLM({ model, apiKey, baseUrl, temperature, maxTokens }) {
  if (!apiKey) {
    return { success: false, message: 'Anthropic API key is required' };
  }

  const url = `${baseUrl || 'https://api.anthropic.com'}/v1/messages`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: 'Test connection. Respond with "OK".' }],
        temperature: temperature,
        max_tokens: Math.min(maxTokens, 10)
      })
    });

    if (response.ok) {
      const data = await response.json();
      return { 
        success: true, 
        message: 'Anthropic LLM connection successful',
        details: { model, response: data.content?.[0]?.text }
      };
    } else {
      const errorData = await response.json().catch(() => ({}));
      return { 
        success: false, 
        message: `Anthropic API error: ${errorData.error?.message || response.statusText}` 
      };
    }
  } catch (error) {
    return { success: false, message: `Anthropic connection error: ${error.message}` };
  }
}

// Cohere LLM Test
async function testCohereLLM({ model, apiKey, baseUrl, temperature, maxTokens }) {
  if (!apiKey) {
    return { success: false, message: 'Cohere API key is required' };
  }

  const url = `${baseUrl || 'https://api.cohere.ai'}/v1/chat`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        message: 'Test connection. Respond with "OK".',
        temperature: temperature,
        max_tokens: Math.min(maxTokens, 10)
      })
    });

    if (response.ok) {
      const data = await response.json();
      return { 
        success: true, 
        message: 'Cohere LLM connection successful',
        details: { model, response: data.text }
      };
    } else {
      const errorData = await response.json().catch(() => ({}));
      return { 
        success: false, 
        message: `Cohere API error: ${errorData.message || response.statusText}` 
      };
    }
  } catch (error) {
    return { success: false, message: `Cohere connection error: ${error.message}` };
  }
}

// Local/Ollama LLM Test
async function testLocalLLM({ model, baseUrl, temperature, maxTokens }) {
  const url = `${baseUrl || 'http://localhost:11434'}/api/generate`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        prompt: 'Test connection. Respond with "OK".',
        stream: false,
        options: {
          temperature: temperature,
          num_predict: Math.min(maxTokens, 10)
        }
      })
    });

    if (response.ok) {
      const data = await response.json();
      return { 
        success: true, 
        message: 'Local LLM connection successful',
        details: { model, response: data.response }
      };
    } else {
      return { 
        success: false, 
        message: `Local LLM error: ${response.status} ${response.statusText}` 
      };
    }
  } catch (error) {
    return { success: false, message: `Local LLM connection error: ${error.message}` };
  }
}

// Cohere Embeddings Test
async function testCohereEmbeddings({ model, apiKey, baseUrl, dimensions }) {
  if (!apiKey) {
    return { success: false, message: 'Cohere API key is required' };
  }

  const url = `${baseUrl || 'https://api.cohere.ai'}/v1/embed`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        texts: ['Test embedding connection'],
        input_type: 'search_document'
      })
    });

    if (response.ok) {
      const data = await response.json();
      const embedding = data.embeddings?.[0];
      return { 
        success: true, 
        message: 'Cohere embeddings connection successful',
        details: { 
          model, 
          dimensions: embedding?.length || 'unknown'
        }
      };
    } else {
      const errorData = await response.json().catch(() => ({}));
      return { 
        success: false, 
        message: `Cohere API error: ${errorData.message || response.statusText}` 
      };
    }
  } catch (error) {
    return { success: false, message: `Cohere connection error: ${error.message}` };
  }
}

// Hugging Face Embeddings Test
async function testHuggingFaceEmbeddings({ model, apiKey, baseUrl, dimensions }) {
  if (!apiKey) {
    return { success: false, message: 'Hugging Face API key is required' };
  }

  const url = `${baseUrl || 'https://api-inference.huggingface.co'}/pipeline/feature-extraction/${model}`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: 'Test embedding connection'
      })
    });

    if (response.ok) {
      const data = await response.json();
      const embedding = Array.isArray(data) ? data : data[0];
      return { 
        success: true, 
        message: 'Hugging Face embeddings connection successful',
        details: { 
          model, 
          dimensions: embedding?.length || 'unknown'
        }
      };
    } else {
      const errorData = await response.json().catch(() => ({}));
      return { 
        success: false, 
        message: `Hugging Face API error: ${errorData.error || response.statusText}` 
      };
    }
  } catch (error) {
    return { success: false, message: `Hugging Face connection error: ${error.message}` };
  }
}

// Local Embeddings Test
async function testLocalEmbeddings({ model, baseUrl, dimensions }) {
  const url = `${baseUrl || 'http://localhost:11434'}/api/embeddings`;
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        prompt: 'Test embedding connection'
      })
    });

    if (response.ok) {
      const data = await response.json();
      const embedding = data.embedding;
      return { 
        success: true, 
        message: 'Local embeddings connection successful',
        details: { 
          model, 
          dimensions: embedding?.length || 'unknown'
        }
      };
    } else {
      return { 
        success: false, 
        message: `Local embeddings error: ${response.status} ${response.statusText}` 
      };
    }
  } catch (error) {
    return { success: false, message: `Local embeddings connection error: ${error.message}` };
  }
}
