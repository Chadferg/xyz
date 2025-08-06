import axios from 'axios';

const API_BASE = '/api/path-generation';

export const generatePath = (components) => {
  return components.map(component => {
    switch(component.type) {
      case 'folder': return component.config.name;
      case 'bucket-name': return component.config.name;
      case 'storage-path': return component.config.path;
      case 'year': return new Date().getFullYear();
      case 'month': return String(new Date().getMonth() + 1).padStart(2, '0');
      case 'separator': return '/';
      default: return '';
    }
  }).join('');
};

export const validatePath = (path) => {
  if (!path) return { valid: false, message: 'Path cannot be empty' };
  if (path.includes('//')) return { valid: false, message: 'Path cannot contain consecutive separators' };
  if (path.startsWith('/')) return { valid: false, message: 'Path cannot start with separator' };
  if (path.endsWith('/')) return { valid: false, message: 'Path cannot end with separator' };
  return { valid: true };
};

export const savePathConfiguration = async (config) => {
  try {
    const response = await axios.post(`${API_BASE}/configurations`, config);
    return response.data;
  } catch (error) {
    console.error('Error saving path configuration:', error);
    throw error;
  }
};

export const loadPathConfiguration = async (id) => {
  try {
    const response = await axios.get(`${API_BASE}/configurations/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error loading path configuration:', error);
    throw error;
  }
};

export const listPathConfigurations = async () => {
  try {
    const response = await axios.get(`${API_BASE}/configurations`);
    return response.data;
  } catch (error) {
    console.error('Error listing path configurations:', error);
    throw error;
  }
};

export const getDefaultPathConfiguration = () => {
  return {
    name: 'Default Path',
    components: [
      {
        type: 'bucket-name',
        config: { name: 'documents' }
      },
      {
        type: 'separator'
      },
      {
        type: 'year'
      },
      {
        type: 'separator'
      },
      {
        type: 'month'
      }
    ]
  };
};
