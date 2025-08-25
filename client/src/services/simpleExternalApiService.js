/**
 * Simplified External API Configuration Service
 * A clean, straightforward service for managing external API configurations
 */

// Base API URL - in development, this will be proxied through webpack
const API_BASE_URL = '/api/simple-external-apis';

/**
 * Get all external API configurations
 * @returns {Promise<Array>} Array of API configurations
 */
export const getAllConfigurations = async () => {
  try {
    const response = await fetch(API_BASE_URL);
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch configurations');
    }
    
    return result.data;
  } catch (error) {
    console.error('Error fetching configurations:', error);
    throw error;
  }
};

/**
 * Create a new external API configuration
 * @param {Object} config - Configuration object with api_name, api_type, endpoint_url, api_key
 * @returns {Promise<Object>} Created configuration object
 */
export const createConfiguration = async (config) => {
  try {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config)
    });
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to create configuration');
    }
    
    return result.data;
  } catch (error) {
    console.error('Error creating configuration:', error);
    throw error;
  }
};

/**
 * Update an existing external API configuration
 * @param {string} id - Configuration ID
 * @param {Object} updates - Updated configuration data
 * @returns {Promise<Object>} Updated configuration object
 */
export const updateConfiguration = async (id, updates) => {
  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates)
    });
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to update configuration');
    }
    
    return result.data;
  } catch (error) {
    console.error('Error updating configuration:', error);
    throw error;
  }
};

/**
 * Delete an external API configuration
 * @param {string} id - Configuration ID
 * @returns {Promise<boolean>} True if successful
 */
export const deleteConfiguration = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE'
    });
    
    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete configuration');
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting configuration:', error);
    throw error;
  }
};
