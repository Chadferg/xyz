import React, { useState, useEffect } from 'react';
import { 
  getAllConfigurations,
  createConfiguration,
  updateConfiguration,
  deleteConfiguration
} from '../../../../services/simpleExternalApiService.js';
import './DevSettings.css';

const SimpleExternalApiSettings = () => {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [formData, setFormData] = useState({
    api_name: '',
    api_type: '',
    endpoint_url: '',
    api_key: ''
  });
  const [errors, setErrors] = useState({});

  // Available API types
  const API_TYPES = [
    'OpenAI',
    'Claude',
    'Google Gemini',
    'Tavily',
    'Serper',
    'SerpAPI',
    'Hugging Face',
    'Custom REST API'
  ];

  useEffect(() => {
    loadConfigurations();
  }, []);

  const loadConfigurations = async () => {
    try {
      setLoading(true);
      const data = await getAllConfigurations();
      setConfigs(data);
    } catch (error) {
      console.error('Error loading configurations:', error);
      alert('Failed to load API configurations: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.api_name.trim()) {
      newErrors.api_name = 'API name is required';
    }

    if (!formData.api_type.trim()) {
      newErrors.api_type = 'API type is required';
    }

    if (!formData.endpoint_url.trim()) {
      newErrors.endpoint_url = 'Endpoint URL is required';
    } else {
      try {
        new URL(formData.endpoint_url);
      } catch {
        newErrors.endpoint_url = 'Please enter a valid URL';
      }
    }

    if (!formData.api_key.trim()) {
      newErrors.api_key = 'API key is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      
      if (editingConfig) {
        await updateConfiguration(editingConfig.id, formData);
        alert('API configuration updated successfully');
      } else {
        await createConfiguration(formData);
        alert('API configuration created successfully');
      }

      await loadConfigurations();
      resetForm();
    } catch (error) {
      console.error('Error saving configuration:', error);
      alert('Failed to save configuration: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (config) => {
    setEditingConfig(config);
    setFormData({
      api_name: config.api_name,
      api_type: config.api_type,
      endpoint_url: config.endpoint_url,
      api_key: config.api_key
    });
    setShowForm(true);
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this API configuration?')) {
      return;
    }

    try {
      setLoading(true);
      await deleteConfiguration(id);
      alert('API configuration deleted successfully');
      await loadConfigurations();
    } catch (error) {
      console.error('Error deleting configuration:', error);
      alert('Failed to delete configuration: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      api_name: '',
      api_type: '',
      endpoint_url: '',
      api_key: ''
    });
    setEditingConfig(null);
    setShowForm(false);
    setErrors({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  if (loading && configs.length === 0) {
    return (
      <div className="external-api-settings">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading API configurations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="external-api-settings">
      <div className="page-header">
        <h1>External API Configuration (Simplified)</h1>
        <p>Manage external API connections and credentials.</p>
      </div>

      <div className="page-actions">
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
          disabled={loading}
        >
          {showForm ? 'Cancel' : '+ Add New API Configuration'}
        </button>
      </div>

      {showForm && (
        <div className="form-container">
          <h2>{editingConfig ? 'Edit API Configuration' : 'Add New API Configuration'}</h2>
          
          <form onSubmit={handleSubmit} className="api-config-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="api_name">
                  API Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="api_name"
                  name="api_name"
                  value={formData.api_name}
                  onChange={handleInputChange}
                  placeholder="e.g., OpenAI GPT-4, Claude 3, Custom API"
                  className={errors.api_name ? 'error' : ''}
                />
                {errors.api_name && <span className="error-message">{errors.api_name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="api_type">
                  API Type <span className="required">*</span>
                </label>
                <select
                  id="api_type"
                  name="api_type"
                  value={formData.api_type}
                  onChange={handleInputChange}
                  className={errors.api_type ? 'error' : ''}
                >
                  <option value="">Select API Type</option>
                  {API_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.api_type && <span className="error-message">{errors.api_type}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="endpoint_url">
                Endpoint URL <span className="required">*</span>
              </label>
              <input
                type="url"
                id="endpoint_url"
                name="endpoint_url"
                value={formData.endpoint_url}
                onChange={handleInputChange}
                placeholder="https://api.example.com/v1"
                className={errors.endpoint_url ? 'error' : ''}
              />
              {errors.endpoint_url && <span className="error-message">{errors.endpoint_url}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="api_key">
                API Key <span className="required">*</span>
              </label>
              <input
                type="password"
                id="api_key"
                name="api_key"
                value={formData.api_key}
                onChange={handleInputChange}
                placeholder="Enter your API key"
                className={errors.api_key ? 'error' : ''}
              />
              {errors.api_key && <span className="error-message">{errors.api_key}</span>}
              <small className="form-help">Your API key will be stored securely.</small>
            </div>

            <div className="form-actions">
              <button type="button" onClick={resetForm} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : (editingConfig ? 'Update Configuration' : 'Create Configuration')}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="configurations-list">
        <h2>Configured APIs ({configs.length})</h2>
        
        {configs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔌</div>
            <h3>No API Configurations</h3>
            <p>You haven't configured any external APIs yet. Click "Add New API Configuration" to get started.</p>
          </div>
        ) : (
          <div className="configs-grid">
            {configs.map((config) => (
              <div key={config.id} className="config-card">
                <div className="config-header">
                  <h3>{config.api_name}</h3>
                  <span className={`api-type-badge ${config.api_type.toLowerCase().replace(/\s+/g, '-')}`}>
                    {config.api_type}
                  </span>
                </div>
                
                <div className="config-details">
                  <div className="config-field">
                    <label>Endpoint:</label>
                    <span className="endpoint-url">{config.endpoint_url}</span>
                  </div>
                  
                  <div className="config-field">
                    <label>API Key:</label>
                    <span className="api-key-masked">••••••••••••{config.api_key.slice(-4)}</span>
                  </div>
                  
                  <div className="config-field">
                    <label>Created:</label>
                    <span>{new Date(config.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="config-actions">
                  <button
                    onClick={() => handleEdit(config)}
                    className="btn btn-secondary"
                    disabled={loading}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(config.id)}
                    className="btn btn-danger"
                    disabled={loading}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="help-section">
        <h3>Simple & Secure</h3>
        <ul>
          <li>Direct database operations with clear error handling</li>
          <li>All API calls require authentication</li>
          <li>No complex fallback mechanisms that hide real issues</li>
          <li>Simple, predictable workflow</li>
        </ul>
      </div>
    </div>
  );
};

export default SimpleExternalApiSettings;
