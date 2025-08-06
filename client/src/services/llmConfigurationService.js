export const getLLMConfigurations = async () => {
  try {
    const response = await fetch('/api/llm-configurations');
    if (!response.ok) {
      throw new Error(`Failed to fetch LLM configurations: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const getLLMConfiguration = async (id) => {
  try {
    const response = await fetch(`/api/llm-configurations/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch LLM configuration: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const saveLLMConfiguration = async (config) => {
  try {
    const response = await fetch('/api/llm-configurations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...config,
        documentTypes: config.documentTypes || []
      })
    });
    if (!response.ok) {
      throw new Error(`Failed to save LLM configuration: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const updateLLMConfiguration = async (id, config) => {
  try {
    const response = await fetch(`/api/llm-configurations/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...config,
        documentTypes: config.documentTypes || []
      })
    });
    if (!response.ok) {
      throw new Error(`Failed to update LLM configuration: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const deleteLLMConfiguration = async (id) => {
  try {
    const response = await fetch(`/api/llm-configurations/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`Failed to delete LLM configuration: ${response.status}`);
    }
  } catch (error) {
    throw error;
  }
};

export const testLLMConfiguration = async (id) => {
  try {
    const response = await fetch(`/api/llm-configurations/${id}/test`, {
      method: 'POST'
    });
    if (!response.ok) {
      throw new Error(`Failed to test LLM configuration: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const getDocumentTypeMappings = async (llmConfigId) => {
  try {
    const response = await fetch(`/api/llm-configurations/${llmConfigId}/document-types`);
    if (!response.ok) {
      throw new Error(`Failed to fetch document type mappings: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const updateDocumentTypeMappings = async (llmConfigId, mappings) => {
  try {
    const response = await fetch(`/api/llm-configurations/${llmConfigId}/document-types`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mappings
      })
    });
    if (!response.ok) {
      throw new Error(`Failed to update document type mappings: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};
