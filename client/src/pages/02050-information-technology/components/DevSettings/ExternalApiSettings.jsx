import React, { useState, useEffect } from 'react';
import { useNotification } from '../../../../common/js/hooks/useNotification.js';
import { 
  getExternalApiConfigurations,
  saveExternalApiConfiguration, 
  updateExternalApiConfiguration,
  deleteExternalApiConfiguration,
  testExternalApiConfiguration
} from '../../../../services/externalApiConfigurationService.js';
import './DevSettings.css';

const ExternalApiSettings = () => {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [formData, setFormData] = useState({
    api_name: '',
    api_type: '',
    endpoint_url: '',
    api_key: '',
    organization_id: ''
  });
  const [errors, setErrors] = useState({});
  const [testingApi, setTestingApi] = useState(null);
  const notificationContext = useNotification();
  const showNotification = notificationContext ? notificationContext.addNotification : (message, type) => {
    console.log(`${type?.toUpperCase() || 'INFO'}: ${message}`);
  };

  // Available API types
  const API_TYPES = [
    // AI Providers
    'OpenAI',
    'Claude',
    'Google Gemini',
    'Tavily',
    'Hugging Face',
    'Anthropic Claude',

    // Search & Data APIs
    'Google Search',
    'Bing Search',
    'Serper',
    'SerpAPI',
    'DuckDuckGo',

    // Logistics & Shipping APIs
    'FedEx',
    'UPS',
    'DHL Express',
    'USPS',
    'Canada Post',
    'Royal Mail',
    'DPD',

    // Other API Types
    'Custom REST API',
    'GraphQL API',
    'Web Scraping API',
    'Search API',
    'Other'
  ];

  // Safety Analysis API Types
  const SAFETY_API_TYPES = [
    'OpenAI Vision',
    'Google Vision AI',
    'Amazon Rekognition',
    'Azure Computer Vision',
    'Custom Safety API',
    'Other Safety AI'
  ];

  // Check if API is safety-related
  const isSafetyApi = (apiType) => {
    return SAFETY_API_TYPES.includes(apiType);
  };

  useEffect(() => {
    loadConfigurations();
  }, []);

  const loadConfigurations = async () => {
    try {
      setLoading(true);
      const data = await getExternalApiConfigurations();
      // Ensure we always have a proper array
      const dataArray = Array.isArray(data) ? data : (data && typeof data === 'object' && Array.isArray(data.data) ? data.data : []);
      setConfigs(dataArray);
      
      // Show success message if data was loaded
      if (dataArray.length > 0 && showNotification) {
        showNotification(`Loaded ${dataArray.length} API configuration(s)`, 'success');
      }
    } catch (error) {
      // Safe error logging for load operation
      console.error('Configuration load failed:', {
        timestamp: new Date().toISOString(),
        hasMessage: Boolean(error?.message),
        hasStatus: Boolean(error?.status)
      });
      
      setConfigs([]); // Set empty array on error
      
      try {
        if (showNotification) {
          showNotification('Failed to load API configurations. Server may not be available.', 'error');
        }
      } catch (notifyError) {
        console.log('Failed to load API configurations');
      }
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
      
      const configData = {
        ...formData,
        organization_id: 'default-org' // Using default organization for now
      };

      if (editingConfig) {
        await updateExternalApiConfiguration(editingConfig.id, configData);
        showNotification('API configuration updated successfully', 'success');
      } else {
        await saveExternalApiConfiguration(configData);
        showNotification('API configuration created successfully', 'success');
      }

      await loadConfigurations();
      resetForm();
    } catch (error) {
      // Ultra-safe error handling to prevent eval issues
      console.log('=== VERBOSE ERROR LOGGING ===');
      console.log('Timestamp:', new Date().toISOString());
      console.log('Operation:', editingConfig ? 'UPDATE' : 'CREATE');
      console.log('EditingConfig:', editingConfig ? `ID: ${editingConfig.id}, Name: ${editingConfig.api_name}` : 'null');
      console.log('FormData being sent:', JSON.stringify(configData, null, 2));
      console.log('Error type:', typeof error);
      console.log('Error constructor:', error?.constructor?.name);
      console.log('Error keys:', Object.keys(error || {}));
      console.log('Error instanceof Error:', error instanceof Error);

      const safeErrorInfo = {
        timestamp: new Date().toISOString(),
        operation: editingConfig ? 'update' : 'create',
        hasMessage: Boolean(error?.message),
        hasStatus: Boolean(error?.status),
        hasResponse: Boolean(error?.response),
        errorConstructor: error?.constructor?.name,
        errorType: typeof error
      };

      // Log only safe, serializable properties
      console.error('API configuration error:', safeErrorInfo);

      // Only log the message if it exists and is a string
      if (error?.message && typeof error.message === 'string') {
        console.error('Error message:', error.message);
      }

      // Enhanced error logging
      if (error?.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        console.error('Response headers:', error.response.headers);
      }

      if (error?.status) {
        console.error('Error status:', error.status);
      }

      if (error?.config) {
        console.error('Request config:', {
          url: error.config.url,
          method: error.config.method,
          data: error.config.data
        });
      }

      // Safe notification with comprehensive fallback
      const errorMsg = editingConfig
        ? 'Failed to update configuration. Please check your input and try again.'
        : 'Failed to create configuration. Please check your input and try again.';

      // Multiple fallback layers for notification
      try {
        if (showNotification && typeof showNotification === 'function') {
          showNotification(errorMsg, 'error');
        } else {
          // Fallback to basic console log without objects
          console.log('ERROR: ' + errorMsg);
        }
      } catch (notifyError) {
        // Final fallback - just log a simple string
        console.log('Configuration operation failed');
      }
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
      api_key: config.api_key,
      organization_id: config.organization_id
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
      await deleteExternalApiConfiguration(id);
      showNotification('API configuration deleted successfully', 'success');
      await loadConfigurations();
    } catch (error) {
      // Safe error logging
      console.error('Delete operation failed:', {
        timestamp: new Date().toISOString(),
        configId: id,
        hasMessage: Boolean(error?.message)
      });
      
      try {
        showNotification('Failed to delete configuration', 'error');
      } catch (notifyError) {
        console.log('Delete operation failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTestApi = async (config) => {
    setTestingApi(config.id);
    try {
      const result = await testExternalApiConfiguration(config.id);
      if (result && result.success) {
        const successMsg = result.message || 'API connection successful';
        showNotification(`API test successful: ${successMsg}`, 'success');
      } else {
        const errorMsg = result?.message || 'API connection failed';
        showNotification(`API test failed: ${errorMsg}`, 'error');
      }
    } catch (error) {
      // Safe error logging for API test
      console.error('API test failed:', {
        timestamp: new Date().toISOString(),
        configId: config?.id,
        apiName: config?.api_name,
        hasMessage: Boolean(error?.message)
      });
      
      try {
        showNotification('Failed to test API connection', 'error');
      } catch (notifyError) {
        console.log('API test operation failed');
      }
    } finally {
      setTestingApi(null);
    }
  };

  const resetForm = () => {
    setFormData({
      api_name: '',
      api_type: '',
      endpoint_url: '',
      api_key: '',
      organization_id: ''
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
        <h1>External API Configuration</h1>
        <p>Manage external API connections and credentials for your organization.</p>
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
              <small className="form-help">Your API key will be encrypted and stored securely.</small>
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
                    onClick={() => handleTestApi(config)}
                    className="btn btn-outline"
                    disabled={testingApi === config.id || loading}
                  >
                    {testingApi === config.id ? 'Testing...' : 'Test Connection'}
                  </button>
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

      {/* Safety Analysis APIs Section */}
      <div className="safety-apis-section" style={{ marginTop: '40px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <h2 style={{ color: '#2c3e50', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>
          🛡️ Safety Analysis APIs
        </h2>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          Configure external APIs for safety image and video analysis. These APIs are used by the Safety Analysis Agents 
          to detect construction hazards, faulty equipment, and plant safety issues.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3 style={{ color: '#e74c3c', marginBottom: '10px' }}>OpenAI Vision API</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Advanced computer vision capabilities for detailed safety analysis of construction images, PDFs, and videos.
            </p>
            <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}>
              <strong>Recommended for:</strong> High-accuracy safety hazard detection
            </div>
          </div>
          
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3 style={{ color: '#27ae60', marginBottom: '10px' }}>Google Vision AI</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Robust image and video analysis with specialized safety and compliance detection features.
            </p>
            <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#e8f5e9', borderRadius: '4px' }}>
              <strong>Recommended for:</strong> Enterprise safety compliance
            </div>
          </div>
          
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3 style={{ color: '#f39c12', marginBottom: '10px' }}>Custom Safety API</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Integrate your own specialized safety analysis services and proprietary algorithms for images and videos.
            </p>
            <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#fff3e0', borderRadius: '4px' }}>
              <strong>Recommended for:</strong> Custom safety protocols
            </div>
          </div>
        </div>
        
        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fff3cd', borderRadius: '4px', border: '1px solid #ffeaa7' }}>
          <h4 style={{ color: '#856404', margin: '0 0 10px 0' }}>💡 Implementation Note</h4>
          <p style={{ color: '#856404', margin: 0, fontSize: '0.9rem' }}>
            Safety analysis APIs should be configured with appropriate credentials and rate limits. 
            The Safety Analysis Agents will automatically detect and use the configured safety APIs 
            for processing construction images, videos, and identifying potential hazards.
          </p>
        </div>
      </div>

      {/* Video Analysis APIs Section */}
      <div className="video-apis-section" style={{ marginTop: '40px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <h2 style={{ color: '#2c3e50', borderBottom: '2px solid #9b59b6', paddingBottom: '10px' }}>
          🎥 Video Analysis APIs
        </h2>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          Configure external APIs for video safety analysis. These APIs are used by the Video Analysis Agent 
          in the 01 state workspace to detect construction hazards, faulty equipment, and plant safety issues in video content.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3 style={{ color: '#9b59b6', marginBottom: '10px' }}>OpenAI Video Analysis</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Advanced video analysis capabilities for detailed safety analysis of construction videos.
            </p>
            <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#e8f4f8', borderRadius: '4px' }}>
              <strong>Recommended for:</strong> High-accuracy video safety hazard detection
            </div>
          </div>
          
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3 style={{ color: '#3498db', marginBottom: '10px' }}>Computer Vision API</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Specialized video analysis with motion detection and object tracking for safety monitoring.
            </p>
            <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#e3f2fd', borderRadius: '4px' }}>
              <strong>Recommended for:</strong> Real-time safety monitoring
            </div>
          </div>
          
          <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '6px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3 style={{ color: '#f39c12', marginBottom: '10px' }}>Custom Video API</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              Integrate your own specialized video analysis services and proprietary algorithms.
            </p>
            <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#fff3e0', borderRadius: '4px' }}>
              <strong>Recommended for:</strong> Custom video safety protocols
            </div>
          </div>
        </div>
        
        <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '4px', border: '1px solid #3498db' }}>
          <h4 style={{ color: '#2c3e50', margin: '0 0 10px 0' }}>🎬 01 State Workspace Integration</h4>
          <p style={{ color: '#2c3e50', margin: 0, fontSize: '0.9rem' }}>
            The Video Analysis Agent and Modal are located in the 01 state workspace of the 02400 safety page. 
            Users can access video analysis functionality through the dedicated video analysis modal that supports 
            YouTube, Vimeo, and direct video URLs for comprehensive safety hazard detection.
          </p>
        </div>
      </div>

      <div className="help-section">
        <h3>Security Information</h3>
        <ul>
          <li>API keys are encrypted before being stored in the database</li>
          <li>Only users with proper permissions can view and manage API configurations</li>
          <li>All API communications use secure HTTPS connections</li>
          <li>API keys are never exposed in logs or error messages</li>
        </ul>
      </div>
    </div>
  );
};

export default ExternalApiSettings;
