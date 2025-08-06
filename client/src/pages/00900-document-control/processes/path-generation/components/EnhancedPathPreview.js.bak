import React, { useState, useEffect } from 'react';

const EnhancedPathPreview = ({ path, components, onLoadConfiguration }) => {
  const [savedConfigurations, setSavedConfigurations] = useState([]);
  const [selectedConfig, setSelectedConfig] = useState('');
  const [configName, setConfigName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load saved configurations on mount
  useEffect(() => {
    loadConfigurations();
  }, []);

  const loadConfigurations = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/path-configurations');
      if (!response.ok) throw new Error('Failed to load configurations');
      
      const configurations = await response.json();
      setSavedConfigurations(configurations);
    } catch (err) {
      console.error('Error loading configurations:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(path);
  };

  const saveConfiguration = async () => {
    if (!configName.trim()) {
      setError('Please enter a configuration name');
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      
      const response = await fetch('/api/path-configurations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: configName,
          components: components,
          is_default: false
        }),
      });

      if (!response.ok) throw new Error('Failed to save configuration');

      const newConfig = await response.json();
      setSavedConfigurations([...savedConfigurations, newConfig]);
      setConfigName('');
      
      // Reload configurations
      await loadConfigurations();
    } catch (err) {
      console.error('Error saving configuration:', err);
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const loadConfiguration = async (configId) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch(`/api/path-configurations/${configId}`);
      if (!response.ok) throw new Error('Failed to load configuration');
      
      const config = await response.json();
      
      if (onLoadConfiguration) {
        onLoadConfiguration(config.components);
      }
      
      setSelectedConfig(configId);
    } catch (err) {
      console.error('Error loading configuration:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const setAsDefault = async (configId) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch(`/api/path-configurations/${configId}/set-default`, {
        method: 'PATCH',
      });

      if (!response.ok) throw new Error('Failed to set as default');

      // Reload configurations to reflect changes
      await loadConfigurations();
    } catch (err) {
      console.error('Error setting default configuration:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteConfiguration = async (configId) => {
    if (!confirm('Are you sure you want to delete this configuration?')) return;

    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch(`/api/path-configurations/${configId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete configuration');

      // Remove from local state
      setSavedConfigurations(savedConfigurations.filter(c => c.id !== configId));
      
      if (selectedConfig === configId) {
        setSelectedConfig('');
      }
    } catch (err) {
      console.error('Error deleting configuration:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="enhanced-path-preview">
      <div className="preview-header">
        <h4>Path Preview & Configuration</h4>
        {path && (
          <button 
            className="copy-button"
            onClick={copyToClipboard}
            title="Copy path to clipboard"
          >
            📋 Copy
          </button>
        )}
      </div>

      <div className="preview-content">
        {path ? (
          <div className="generated-path">
            <div className="path-display">
              <code>{path}</code>
            </div>
            <div className="path-info">
              <span className="path-length">Length: {path.length} characters</span>
              <span className="component-count">{components.length} components</span>
            </div>
          </div>
        ) : (
          <div className="empty-preview">
            <div className="empty-icon">🔗</div>
            <p>Your generated path will appear here</p>
          </div>
        )}
      </div>

      {/* Configuration Management */}
      <div className="configuration-section">
        <h5>Save Configuration</h5>
        <div className="save-config-form">
          <input
            type="text"
            placeholder="Configuration name"
            value={configName}
            onChange={(e) => setConfigName(e.target.value)}
            className="config-name-input"
          />
          <button 
            onClick={saveConfiguration} 
            disabled={isSaving || !configName.trim()}
            className="save-button"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {savedConfigurations.length > 0 && (
          <div className="saved-configurations">
            <h5>Load Configuration</h5>
            {isLoading && <div className="loading">Loading configurations...</div>}
            
            <div className="config-list">
              {savedConfigurations.map((config) => (
                <div key={config.id} className="config-item">
                  <div className="config-info">
                    <span className="config-name">{config.name}</span>
                    {config.is_default && <span className="default-badge">Default</span>}
                    <span className="config-date">
                      {new Date(config.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="config-actions">
                    <button 
                      onClick={() => loadConfiguration(config.id)}
                      disabled={isLoading}
                      className="load-button"
                    >
                      Load
                    </button>
                    
                    {!config.is_default && (
                      <>
                        <button 
                          onClick={() => setAsDefault(config.id)}
                          disabled={isLoading}
                          className="default-button"
                        >
                          Set Default
                        </button>
                        
                        <button 
                          onClick={() => deleteConfiguration(config.id)}
                          disabled={isLoading}
                          className="delete-button"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {path && (
        <div className="preview-footer">
          <div className="usage-example">
            <strong>📁 Example usage:</strong>
            <code>{path}</code>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedPathPreview;
