export const getExternalApiConfigurations = async () => {
  try {
    const response = await fetch('/api/external-apis');
    if (!response.ok) {
      throw new Error(`Failed to fetch external API configurations: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const getExternalApiConfiguration = async (id) => {
  try {
    const response = await fetch(`/api/external-apis/${id}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch external API configuration: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const saveExternalApiConfiguration = async (config) => {
  try {
    const response = await fetch('/api/external-apis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config)
    });
    if (!response.ok) {
      throw new Error(`Failed to save external API configuration: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const updateExternalApiConfiguration = async (id, config) => {
  try {
    const response = await fetch(`/api/external-apis/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config)
    });
    if (!response.ok) {
      throw new Error(`Failed to update external API configuration: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const deleteExternalApiConfiguration = async (id) => {
  try {
    const response = await fetch(`/api/external-apis/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      throw new Error(`Failed to delete external API configuration: ${response.status}`);
    }
  } catch (error) {
    throw error;
  }
};

export const testExternalApiConfiguration = async (id) => {
  try {
    const response = await fetch(`/api/external-apis/${id}/test`, {
      method: 'POST'
    });
    if (!response.ok) {
      throw new Error(`Failed to test external API configuration: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

// Specific method to get Tavily API configuration
export const getTavilyApiConfiguration = async () => {
  try {
    const configs = await getExternalApiConfigurations();
    return configs.find(config => config.provider === 'Tavily' && config.isActive) || null;
  } catch (error) {
    console.warn('Failed to get Tavily API configuration:', error);
    return null;
  }
};

// Method to get any API configuration by provider name
export const getApiConfigurationByProvider = async (providerName) => {
  try {
    const configs = await getExternalApiConfigurations();
    return configs.find(config => config.provider === providerName && config.isActive) || null;
  } catch (error) {
    console.warn(`Failed to get ${providerName} API configuration:`, error);
    return null;
  }
};
