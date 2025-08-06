/**
 * LangChain Settings Component
 * 
 * Simple, clean interface for configuring LangChain processing settings
 * Designed to work within the existing UI Settings tab structure
 */

import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Form, 
  Button, 
  Alert, 
  Row,
  Col,
  Badge,
  Spinner,
  InputGroup
} from 'react-bootstrap';
import langchainSettingsService from '../../../services/langchainSettingsService.js';

export const LangChainSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [testResults, setTestResults] = useState({});
  const [showApiKeys, setShowApiKeys] = useState({});

  // Initialize component
  useEffect(() => {
    initializeSettings();
  }, []);

  const initializeSettings = async () => {
    try {
      setLoading(true);
      
      if (!langchainSettingsService.isInitialized) {
        await langchainSettingsService.initialize();
      }
      
      const currentSettings = langchainSettingsService.getSettings();
      setSettings(currentSettings);
      
    } catch (error) {
      console.error('Error loading LangChain settings:', error);
      setMessage({ type: 'danger', text: 'Failed to load settings. Using defaults.' });
      
      // Try to use defaults as fallback
      const defaultSettings = langchainSettingsService.getDefaultSettings();
      setSettings(defaultSettings);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      const result = await langchainSettingsService.saveSettings(settings);
      
      if (result.success) {
        setMessage({ type: 'success', text: 'Settings saved successfully!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        throw new Error(result.error || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving LangChain settings:', error);
      setMessage({ type: 'danger', text: `Failed to save settings: ${error.message}` });
    } finally {
      setSaving(false);
    }
  };

  const testConnection = async (type) => {
    try {
      setTestResults(prev => ({ 
        ...prev, 
        [type]: { status: 'testing', message: 'Testing connection...' } 
      }));

      const testSettings = settings[type];
      const result = await langchainSettingsService.testConnection(type, testSettings);

      setTestResults(prev => ({ 
        ...prev, 
        [type]: { 
          status: result.success ? 'success' : 'error', 
          message: result.message || (result.success ? 'Connection successful!' : 'Connection failed')
        } 
      }));
    } catch (error) {
      setTestResults(prev => ({ 
        ...prev, 
        [type]: { 
          status: 'error', 
          message: `Connection test failed: ${error.message}`
        } 
      }));
    }
  };

  const updateSetting = (category, field, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  const toggleApiKeyVisibility = (type) => {
    setShowApiKeys(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  const resetToDefaults = async () => {
    if (window.confirm('Are you sure you want to reset all settings to defaults? This cannot be undone.')) {
      try {
        setLoading(true);
        const result = await langchainSettingsService.resetToDefaults();
        
        if (result.success) {
          const defaultSettings = langchainSettingsService.getSettings();
          setSettings(defaultSettings);
          setTestResults({});
          setMessage({ type: 'info', text: 'Settings reset to defaults successfully!' });
          setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } else {
          throw new Error(result.error || 'Failed to reset settings');
        }
      } catch (error) {
        console.error('Error resetting settings:', error);
        setMessage({ type: 'danger', text: 'Failed to reset settings' });
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading LangChain Configuration...</div>
        </div>
      </div>
    );
  }

  if (!settings) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error</Alert.Heading>
        <p>Failed to load LangChain settings. Please refresh the page and try again.</p>
      </Alert>
    );
  }

  return (
    <div className="container" style={{ 
      maxWidth: '1200px', 
      padding: '0 24px',
      '--primary-color': '#2563eb',
      '--secondary-color': '#1e40af',
      '--text-color': '#1f2937',
      '--bg-color': '#f9fafb',
      '--card-bg': '#ffffff',
      '--border-color': '#e5e7eb'
    }}>
      {/* Modern Design System */}
      <style>{`
        .settings-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          transition: all 0.2s ease;
        }
        .settings-card:hover {
          box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        }
        .settings-header {
          background: var(--primary-color);
          color: white;
          border-radius: 8px 8px 0 0;
        }
        .form-label {
          font-weight: 500;
          color: var(--text-color);
          margin-bottom: 8px;
        }
        .btn-primary {
          background: var(--primary-color);
          border-color: var(--primary-color);
        }
        .btn-primary:hover {
          background: var(--secondary-color);
          border-color: var(--secondary-color);
        }
      `}</style>

      {/* Header - Modern Design */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 settings-card">
        <div>
          <h4 className="mb-0" style={{ 
            color: 'var(--text-color)',
            fontWeight: '600'
          }}>
            <i className="bi bi-robot me-2"></i>AI Configuration
          </h4>
          <p className="mb-0 text-muted small">
            Configure language models and document processing settings
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button 
            variant="outline-danger" 
            onClick={resetToDefaults} 
            disabled={loading || saving}
            title="Restore all settings to their default values"
          >
            <i className="bi bi-arrow-counterclockwise me-2"></i>Reset Defaults
          </Button>
          <Button 
            variant="success" 
            onClick={saveSettings} 
            disabled={loading || saving}
            title="Save all current configuration settings"
          >
            {saving ? (
              <>
                <Spinner size="sm" className="me-2" />
                Saving...
              </>
            ) : (
              <>
                <i className="bi bi-save me-2"></i>Save Settings
              </>
            )}
          </Button>
        </div>
      </div>
      {/* Status Messages */}
      {message.text && (
        <Alert variant={message.type} dismissible onClose={() => setMessage({ type: '', text: '' })} className="mb-4">
          {message.text}
        </Alert>
      )}

      {/* Configuration Status */}
      <div className="settings-card mb-4">
        <div className="settings-header p-3">
          <h5 className="mb-0">
            <i className="bi bi-speedometer2 me-2"></i>Current Configuration
          </h5>
        </div>
        <div className="p-4">
          <Row className="g-3">
            <Col md={6}>
              <div className="settings-card h-100 p-3">
                <div className="d-flex flex-column h-100">
                  <div className="d-flex align-items-center mb-2">
                    <i className="bi bi-robot fs-4 text-primary me-2"></i>
                    <h6 className="mb-0">Language Model</h6>
                  </div>
                  <div className="mb-2 small text-muted">
                    {settings.llm?.provider || 'Not configured'} - {settings.llm?.model || 'No model selected'}
                  </div>
                  <div className="mt-auto">
                    <Badge 
                      pill 
                      bg={settings.llm?.apiKey || settings.llm?.provider === 'local' ? 'success' : 'warning'}
                      className="align-self-start"
                    >
                      {settings.llm?.apiKey || settings.llm?.provider === 'local' ? 'Ready' : 'Setup Required'}
                    </Badge>
                  </div>
                </div>
              </div>
            </Col>
            <Col md={6}>
              <div className="settings-card h-100 p-3">
                <div className="d-flex flex-column h-100">
                  <div className="d-flex align-items-center mb-2">
                    <i className="bi bi-link-45deg fs-4 text-primary me-2"></i>
                    <h6 className="mb-0">Embeddings Model</h6>
                  </div>
                  <div className="mb-2 small text-muted">
                    {settings.embeddings?.provider || 'Not configured'} - {settings.embeddings?.model || 'No model selected'}
                  </div>
                  <div className="mt-auto">
                    <Badge 
                      pill 
                      bg={settings.embeddings?.apiKey || settings.embeddings?.provider === 'local' ? 'success' : 'warning'}
                      className="align-self-start"
                    >
                      {settings.embeddings?.apiKey || settings.embeddings?.provider === 'local' ? 'Ready' : 'Setup Required'}
                    </Badge>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </div>
      </div>
      {/* Main Settings Grid - 2 Column Layout */}
      <div 
        style={{ 
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
          gap: '2rem',
          width: '100%'
        }}
      >
        {/* Language Model Settings */}
        <div className="settings-card h-100">
          <div className="settings-header p-4">
            <h5 className="mb-0">
              <i className="bi bi-robot me-2"></i>Language Model
            </h5>
          </div>
          <div className="p-4">
              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-building me-1"></i>Provider
                </Form.Label>
                <Form.Select 
                  value={settings.llm?.provider || 'openai'}
                  onChange={(e) => updateSetting('llm', 'provider', e.target.value)}
                  className="mb-3"
                >
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="local">Local/Ollama</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-cpu me-1"></i>Model
                </Form.Label>
                <Form.Select 
                  value={settings.llm?.model || ''}
                  onChange={(e) => updateSetting('llm', 'model', e.target.value)}
                  className="mb-3"
                >
                  {settings.llm?.provider === 'openai' && (
                    <>
                      <option value="gpt-4o">GPT-4o</option>
                      <option value="gpt-4o-mini">GPT-4o Mini</option>
                      <option value="gpt-4-turbo">GPT-4 Turbo</option>
                      <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                    </>
                  )}
                  {settings.llm?.provider === 'anthropic' && (
                    <>
                      <option value="claude-3-5-sonnet-20241022">Claude 3.5 Sonnet</option>
                      <option value="claude-3-haiku-20240307">Claude 3 Haiku</option>
                      <option value="claude-3-opus-20240229">Claude 3 Opus</option>
                    </>
                  )}
                  {settings.llm?.provider === 'local' && (
                    <>
                      <option value="llama3.1:8b">Llama 3.1 8B</option>
                      <option value="llama3.1:70b">Llama 3.1 70B</option>
                      <option value="mistral:7b">Mistral 7B</option>
                      <option value="codellama:7b">Code Llama 7B</option>
                    </>
                  )}
                </Form.Select>
              </Form.Group>

              {settings.llm?.provider !== 'local' && (
                <Form.Group className="mb-3">
                  <Form.Label>
                    <i className="bi bi-key me-1"></i>API Key
                    <small className="text-muted ms-2">(required for cloud providers)</small>
                  </Form.Label>
                  <InputGroup className="mb-3">
                    <Form.Control
                      type={showApiKeys.llm ? "text" : "password"}
                      value={settings.llm?.apiKey || ''}
                      onChange={(e) => updateSetting('llm', 'apiKey', e.target.value)}
                      placeholder="Enter your API key"
                      style={{ padding: '8px 12px' }}
                    />
                    <InputGroup.Text className="d-flex align-items-center" style={{ 
                      padding: '0 8px',
                      gap: '8px'
                    }}>
                      <Button 
                        variant="outline-secondary" 
                        onClick={() => toggleApiKeyVisibility('llm')}
                        title={showApiKeys.llm ? 'Hide API Key' : 'Show API Key'}
                        style={{ 
                          width: '36px', 
                          height: '36px',
                          padding: '0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <i className={`bi ${showApiKeys.llm ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                      </Button>
                      <Button 
                        variant={testResults.llm?.status === 'success' ? 'outline-success' : 
                                testResults.llm?.status === 'error' ? 'outline-danger' : 'outline-primary'}
                        onClick={() => testConnection('llm')}
                        disabled={!settings.llm?.apiKey || testResults.llm?.status === 'testing'}
                        title="Test connection to API"
                        style={{ 
                          minWidth: '80px',
                          height: '36px',
                          padding: '0 12px'
                        }}
                      >
                        {testResults.llm?.status === 'testing' ? (
                          <Spinner size="sm" />
                        ) : (
                          'Test'
                        )}
                      </Button>
                    </InputGroup.Text>
                  </InputGroup>
                  {testResults.llm && (
                    <div className={`mt-2 small text-${testResults.llm.status === 'success' ? 'success' : testResults.llm.status === 'error' ? 'danger' : 'info'}`}>
                      {testResults.llm.message}
                    </div>
                  )}
                </Form.Group>
              )}

              <Row className="mt-3">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>
                      <i className="bi bi-thermometer-half me-1"></i>Temperature
                      <small className="text-muted ms-2">(creativity vs consistency)</small>
                    </Form.Label>
                    <Form.Range
                      className="mb-2"
                      min="0"
                      max="2"
                      step="0.1"
                      value={settings.llm?.temperature || 0.1}
                      onChange={(e) => updateSetting('llm', 'temperature', parseFloat(e.target.value))}
                    />
                    <div className="small text-muted">Current: {settings.llm?.temperature || 0.1}</div>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>
                      <i className="bi bi-rulers me-1"></i>Max Tokens
                      <small className="text-muted ms-2">(response length)</small>
                    </Form.Label>
                    <Form.Control
                      className="mb-2"
                      type="number"
                      value={settings.llm?.maxTokens || 4096}
                      onChange={(e) => updateSetting('llm', 'maxTokens', parseInt(e.target.value))}
                      min="1"
                      max="8192"
                    />
                    <div className="small text-muted">Max: {settings.llm?.maxTokens || 4096}</div>
                  </Form.Group>
                </Col>
              </Row>
            </div>
          </div>

        {/* Embeddings Model Settings */}
        <div className="settings-card h-100">
          <div className="settings-header p-4">
            <h5 className="mb-0">
              <i className="bi bi-link-45deg me-2"></i>Embeddings Model
            </h5>
          </div>
          <div className="p-4">
            <Form.Group className="mb-3">
              <Form.Label>
                <i className="bi bi-building me-1"></i>Provider
              </Form.Label>
              <Form.Select 
                value={settings.embeddings?.provider || 'openai'}
                onChange={(e) => updateSetting('embeddings', 'provider', e.target.value)}
                className="mb-3"
              >
                <option value="openai">OpenAI</option>
                <option value="cohere">Cohere</option>
                <option value="local">Local/Ollama</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                <i className="bi bi-cpu me-1"></i>Model
              </Form.Label>
              <Form.Select 
                value={settings.embeddings?.model || ''}
                onChange={(e) => updateSetting('embeddings', 'model', e.target.value)}
                className="mb-3"
              >
                {settings.embeddings?.provider === 'openai' && (
                  <>
                    <option value="text-embedding-3-large">Text Embedding 3 Large</option>
                    <option value="text-embedding-3-small">Text Embedding 3 Small</option>
                    <option value="text-embedding-ada-002">Text Embedding Ada 002</option>
                  </>
                )}
                {settings.embeddings?.provider === 'cohere' && (
                  <>
                    <option value="embed-english-v3.0">Embed English v3.0</option>
                    <option value="embed-multilingual-v3.0">Embed Multilingual v3.0</option>
                  </>
                )}
                {settings.embeddings?.provider === 'local' && (
                  <>
                    <option value="nomic-embed-text">Nomic Embed Text</option>
                    <option value="all-minilm">All MiniLM</option>
                  </>
                )}
              </Form.Select>
            </Form.Group>

            {settings.embeddings?.provider !== 'local' && (
              <Form.Group className="mb-3">
                <Form.Label>
                  <i className="bi bi-key me-1"></i>API Key
                  <small className="text-muted ms-2">(required for cloud providers)</small>
                </Form.Label>
                <InputGroup className="mb-3">
                  <Form.Control
                    type={showApiKeys.embeddings ? "text" : "password"}
                    value={settings.embeddings?.apiKey || ''}
                    onChange={(e) => updateSetting('embeddings', 'apiKey', e.target.value)}
                    placeholder="Enter your API key"
                    style={{ padding: '8px 12px' }}
                  />
                  <InputGroup.Text className="d-flex align-items-center" style={{ 
                    padding: '0 8px',
                    gap: '8px'
                  }}>
                    <Button 
                      variant="outline-secondary" 
                      onClick={() => toggleApiKeyVisibility('embeddings')}
                      title={showApiKeys.embeddings ? 'Hide API Key' : 'Show API Key'}
                      style={{ 
                        width: '36px', 
                        height: '36px',
                        padding: '0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <i className={`bi ${showApiKeys.embeddings ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                    </Button>
                    <Button 
                      variant={testResults.embeddings?.status === 'success' ? 'outline-success' : 
                              testResults.embeddings?.status === 'error' ? 'outline-danger' : 'outline-primary'}
                      onClick={() => testConnection('embeddings')}
                      disabled={!settings.embeddings?.apiKey || testResults.embeddings?.status === 'testing'}
                      title="Test connection to API"
                      style={{ 
                        minWidth: '80px',
                        height: '36px',
                        padding: '0 12px'
                      }}
                    >
                      {testResults.embeddings?.status === 'testing' ? (
                        <Spinner size="sm" />
                      ) : (
                        'Test'
                      )}
                    </Button>
                  </InputGroup.Text>
                </InputGroup>
                {testResults.embeddings && (
                  <div className={`mt-2 small text-${testResults.embeddings.status === 'success' ? 'success' : testResults.embeddings.status === 'error' ? 'danger' : 'info'}`}>
                    {testResults.embeddings.message}
                  </div>
                )}
              </Form.Group>
            )}

            <Form.Group className="mb-3">
              <Form.Label>
                <i className="bi bi-rulers me-1"></i>Dimensions
                <small className="text-muted ms-2">(vector size)</small>
              </Form.Label>
              <Form.Control
                type="number"
                value={settings.embeddings?.dimensions || 1536}
                onChange={(e) => updateSetting('embeddings', 'dimensions', parseInt(e.target.value))}
                min="128"
                max="3072"
                className="mb-2"
              />
              <div className="small text-muted">Current: {settings.embeddings?.dimensions || 1536}</div>
            </Form.Group>
          </div>
        </div>
      </div>
    </div>
  );
};
