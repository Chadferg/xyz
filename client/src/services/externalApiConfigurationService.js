export const getExternalApiConfigurations = async () => {
  try {
    const response = await fetch('/api/external-apis');
    if (!response.ok) {
      console.warn(`Failed to fetch external API configurations: ${response.status}`);
      // Return empty array instead of throwing error to prevent UI crash
      return [];
    }
    const result = await response.json();
    
    // Handle different response formats
    let dataArray = [];
    if (Array.isArray(result)) {
      dataArray = result;
    } else if (result && typeof result === 'object') {
      if (result.success === true) {
        dataArray = Array.isArray(result.data) ? result.data : [];
      } else if (result.data) {
        dataArray = Array.isArray(result.data) ? result.data : [];
      }
    }
    
    // Return data as-is since field names now match
    return dataArray;
  } catch (error) {
    console.warn('Error fetching external API configurations:', error);
    return []; // Return empty array to prevent UI crash
  }
};

export const getExternalApiConfiguration = async (id) => {
  try {
    const response = await fetch(`/api/external-apis/${id}`);
    if (!response.ok) {
      console.warn(`Failed to fetch external API configuration: ${response.status}`);
      return null;
    }
    const result = await response.json();
    
    if (result && typeof result === 'object') {
      if (result.success === true) {
        return result.data || null;
      } else if (result.data) {
        return result.data;
      }
    }
    
    return result;
  } catch (error) {
    console.warn('Error fetching external API configuration:', error);
    return null;
  }
};

export const saveExternalApiConfiguration = async (config) => {
  try {
    // Send config directly since field names now match
    const response = await fetch('/api/external-apis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config)
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to save external API configuration: ${response.status} - ${errorText}`);
    }
    const result = await response.json();
    
    if (result && typeof result === 'object') {
      if (result.success === true) {
        return result.data || result;
      } else if (result.data) {
        return result.data;
      }
    }
    
    return result;
  } catch (error) {
    console.warn('Error saving external API configuration:', error);
    throw error;
  }
};

export const updateExternalApiConfiguration = async (id, config) => {
  try {
    // Send config directly since field names now match
    const response = await fetch(`/api/external-apis/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config)
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update external API configuration: ${response.status} - ${errorText}`);
    }
    const result = await response.json();
    
    if (result && typeof result === 'object') {
      if (result.success === true) {
        return result.data || result;
      } else if (result.data) {
        return result.data;
      }
    }
    
    return result;
  } catch (error) {
    console.warn('Error updating external API configuration:', error);
    throw error;
  }
};

export const deleteExternalApiConfiguration = async (id) => {
  try {
    const response = await fetch(`/api/external-apis/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete external API configuration: ${response.status} - ${errorText}`);
    }
    return true;
  } catch (error) {
    console.warn('Error deleting external API configuration:', error);
    throw error;
  }
};

export const testExternalApiConfiguration = async (id) => {
  try {
    const response = await fetch(`/api/external-apis/${id}/test`, {
      method: 'POST'
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to test external API configuration: ${response.status} - ${errorText}`);
    }
    const result = await response.json();
    
    if (result && typeof result === 'object') {
      if (result.success === true) {
        return result.test_result || { success: true, message: result.message || 'Test successful' };
      } else if (result.test_result) {
        return result.test_result;
      }
    }
    
    return result;
  } catch (error) {
    console.warn('Error testing external API configuration:', error);
    throw error;
  }
};

// Specific method to get Tavily API configuration
export const getTavilyApiConfiguration = async () => {
  try {
    const configs = await getExternalApiConfigurations();
    return configs.find(config => config.api_type === 'Tavily' && config.is_active) || null;
  } catch (error) {
    console.warn('Failed to get Tavily API configuration:', error);
    return null;
  }
};

// Method to get any API configuration by provider name
export const getApiConfigurationByProvider = async (providerName) => {
  try {
    const configs = await getExternalApiConfigurations();
    return configs.find(config => config.api_type === providerName && config.is_active) || null;
  } catch (error) {
    console.warn(`Failed to get ${providerName} API configuration:`, error);
    return null;
  }
};
