import React, { useState, useEffect } from 'react';

const OCRSettingsConfig = () => {
  const [ocrSettings, setOcrSettings] = useState({
    googleCloudVision: {
      enabled: false,
      apiKey: '',
      projectId: '',
      region: 'us-central1'
    },
    awsTextract: {
      enabled: false,
      accessKeyId: '',
      secretAccessKey: '',
      region: 'us-east-1'
    },
    tesseractJs: {
      enabled: true,
      language: 'eng',
      workerPath: '/tesseract/worker.min.js',
      corePath: '/tesseract/tesseract-core.wasm.js'
    },
    general: {
      defaultProvider: 'googleCloudVision',
      confidenceThreshold: 0.8,
      maxFileSize: 50, // MB
      enableBatchProcessing: true,
      retryAttempts: 3,
      timeoutSeconds: 120
    }
  });

  const [testResults, setTestResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  // Load settings from localStorage on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('ocrSettings');
    if (savedSettings) {
      try {
        setOcrSettings(JSON.parse(savedSettings));
      } catch (error) {
        console.error('Error loading OCR settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = () => {
    try {
      localStorage.setItem('ocrSettings', JSON.stringify(ocrSettings));
      setSaveStatus('Settings saved successfully!');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error('Error saving OCR settings:', error);
      setSaveStatus('Error saving settings');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  // Test API connection
  const testConnection = async (provider) => {
    setIsLoading(true);
    setTestResults(prev => ({ ...prev, [provider]: 'Testing...' }));

    try {
      const response = await fetch(`${(typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || '')}/api/ocr/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          provider,
          settings: ocrSettings[provider]
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setTestResults(prev => ({ 
          ...prev, 
          [provider]: `✅ Connection successful! Response time: ${result.responseTime}ms` 
        }));
      } else {
        setTestResults(prev => ({ 
          ...prev, 
          [provider]: `❌ Connection failed: ${result.error}` 
        }));
      }
    } catch (error) {
      setTestResults(prev => ({ 
        ...prev, 
        [provider]: `❌ Connection failed: ${error.message}` 
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // Update settings handler
  const updateSettings = (provider, field, value) => {
    setOcrSettings(prev => ({
      ...prev,
      [provider]: {
        ...prev[provider],
        [field]: value
      }
    }));
  };

  const sectionStyle = {
    marginBottom: '30px',
    padding: '20px',
    border: '1px solid #e9ecef',
    borderRadius: '8px',
    backgroundColor: '#ffffff'
  };

  const headerStyle = {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: '15px',
    borderLeft: '4px solid #FF8C00',
    paddingLeft: '12px'
  };

  const inputStyle = {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '0.9rem',
    marginBottom: '10px'
  };

  const buttonStyle = {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    marginRight: '10px',
    marginBottom: '10px'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#000000',
    color: '#ffffff'
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#6c757d',
    color: '#ffffff'
  };

  const testButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#17a2b8',
    color: '#ffffff'
  };

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '1200px', 
      margin: '0 auto',
      marginTop: '2rem',
      paddingTop: '1rem',
      position: 'relative',
      zIndex: 1
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        padding: '20px',
        border: '1px solid #e9ecef',
        borderRadius: '8px',
        backgroundColor: '#ffffff'
      }}>
        <div>
          <h1 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            color: '#000000',
            marginBottom: '5px'
          }}>
            🔍 OCR Configuration Settings
          </h1>
          <p style={{ 
            margin: '0', 
            color: '#6c757d', 
            fontSize: '0.9rem' 
          }}>
            Manage and configure Optical Character Recognition services
          </p>
        </div>
      </div>

      {/* OCR Summary Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <div style={{
          padding: '20px',
          border: '1px solid #e9ecef',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🔍</div>
          <h6 style={{ marginBottom: '5px', fontSize: '0.9rem', color: '#6c757d' }}>Active Providers</h6>
          <h4 style={{ margin: '0', color: '#FFA500', fontSize: '1.5rem', fontWeight: 'bold' }}>
            {[ocrSettings.googleCloudVision.enabled, ocrSettings.awsTextract.enabled, ocrSettings.tesseractJs.enabled].filter(Boolean).length}
          </h4>
        </div>
        <div style={{
          padding: '20px',
          border: '1px solid #e9ecef',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📄</div>
          <h6 style={{ marginBottom: '5px', fontSize: '0.9rem', color: '#6c757d' }}>Documents Processed</h6>
          <h4 style={{ margin: '0', color: '#28a745', fontSize: '1.5rem', fontWeight: 'bold' }}>0</h4>
        </div>
        <div style={{
          padding: '20px',
          border: '1px solid #e9ecef',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>💰</div>
          <h6 style={{ marginBottom: '5px', fontSize: '0.9rem', color: '#6c757d' }}>Monthly Cost</h6>
          <h4 style={{ margin: '0', color: '#ffc107', fontSize: '1.5rem', fontWeight: 'bold' }}>$0.00</h4>
        </div>
        <div style={{
          padding: '20px',
          border: '1px solid #e9ecef',
          borderRadius: '8px',
          backgroundColor: '#ffffff',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🎯</div>
          <h6 style={{ marginBottom: '5px', fontSize: '0.9rem', color: '#6c757d' }}>Average Accuracy</h6>
          <h4 style={{ margin: '0', color: '#17a2b8', fontSize: '1.5rem', fontWeight: 'bold' }}>95%</h4>
        </div>
      </div>

      {/* Usage Statistics */}
      <div style={{
        marginBottom: '30px',
        padding: '20px',
        border: '1px solid #e9ecef',
        borderRadius: '8px',
        backgroundColor: '#ffffff'
      }}>
        <h5 style={{
          marginBottom: '20px',
          fontSize: '1.1rem',
          fontWeight: 'bold',
          color: '#000000'
        }}>
          📊 Usage Statistics
        </h5>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px'
        }}>
          <div style={{
            textAlign: 'center',
            padding: '15px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            backgroundColor: '#f8f9fa'
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#28a745' }}>📄</div>
            <h6 style={{ marginBottom: '5px', fontSize: '0.9rem', color: '#6c757d' }}>Documents Processed</h6>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#000000' }}>0</div>
            <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>This month</div>
          </div>
          <div style={{
            textAlign: 'center',
            padding: '15px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            backgroundColor: '#f8f9fa'
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#ffc107' }}>💰</div>
            <h6 style={{ marginBottom: '5px', fontSize: '0.9rem', color: '#6c757d' }}>This Month's Cost</h6>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#000000' }}>$0.00</div>
            <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>API usage</div>
          </div>
          <div style={{
            textAlign: 'center',
            padding: '15px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            backgroundColor: '#f8f9fa'
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#17a2b8' }}>🎯</div>
            <h6 style={{ marginBottom: '5px', fontSize: '0.9rem', color: '#6c757d' }}>Average Accuracy</h6>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#000000' }}>95%</div>
            <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>Last 30 days</div>
          </div>
          <div style={{
            textAlign: 'center',
            padding: '15px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            backgroundColor: '#f8f9fa'
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#dc3545' }}>⏱️</div>
            <h6 style={{ marginBottom: '5px', fontSize: '0.9rem', color: '#6c757d' }}>Avg Processing Time</h6>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#000000' }}>12s</div>
            <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>Per document</div>
          </div>
        </div>
      </div>

      {/* Provider Types Summary */}
      <div style={{
        marginBottom: '30px',
        padding: '20px',
        border: '1px solid #e9ecef',
        borderRadius: '8px',
        backgroundColor: '#ffffff'
      }}>
        <h5 style={{
          marginBottom: '20px',
          fontSize: '1.1rem',
          fontWeight: 'bold',
          color: '#000000'
        }}>
          🔧 Provider Status Summary
        </h5>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '15px'
        }}>
          <div style={{
            textAlign: 'center',
            padding: '15px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            backgroundColor: ocrSettings.googleCloudVision.enabled ? '#d4edda' : '#f8f9fa'
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>☁️</div>
            <h6 style={{ marginBottom: '5px', fontSize: '0.9rem' }}>Google Cloud Vision</h6>
            <span style={{
              padding: '4px 8px',
              borderRadius: '12px',
              fontSize: '0.8rem',
              backgroundColor: ocrSettings.googleCloudVision.enabled ? '#28a745' : '#6c757d',
              color: '#ffffff'
            }}>
              {ocrSettings.googleCloudVision.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          <div style={{
            textAlign: 'center',
            padding: '15px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            backgroundColor: ocrSettings.awsTextract.enabled ? '#d4edda' : '#f8f9fa'
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🔶</div>
            <h6 style={{ marginBottom: '5px', fontSize: '0.9rem' }}>AWS Textract</h6>
            <span style={{
              padding: '4px 8px',
              borderRadius: '12px',
              fontSize: '0.8rem',
              backgroundColor: ocrSettings.awsTextract.enabled ? '#28a745' : '#6c757d',
              color: '#ffffff'
            }}>
              {ocrSettings.awsTextract.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          <div style={{
            textAlign: 'center',
            padding: '15px',
            border: '1px solid #dee2e6',
            borderRadius: '6px',
            backgroundColor: ocrSettings.tesseractJs.enabled ? '#d4edda' : '#f8f9fa'
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🔤</div>
            <h6 style={{ marginBottom: '5px', fontSize: '0.9rem' }}>Tesseract.js</h6>
            <span style={{
              padding: '4px 8px',
              borderRadius: '12px',
              fontSize: '0.8rem',
              backgroundColor: ocrSettings.tesseractJs.enabled ? '#28a745' : '#6c757d',
              color: '#ffffff'
            }}>
              {ocrSettings.tesseractJs.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
        </div>
      </div>

      {/* Google Cloud Vision Settings */}
      <div style={sectionStyle}>
        <div style={headerStyle}>
          <span>☁️ Google Cloud Vision API</span>
          <label style={{ 
            marginLeft: '20px', 
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <input
              type="checkbox"
              checked={ocrSettings.googleCloudVision.enabled}
              onChange={(e) => updateSettings('googleCloudVision', 'enabled', e.target.checked)}
              style={{ transform: 'scale(1.2)' }}
            />
            Enable Google Cloud Vision
          </label>
        </div>

        {ocrSettings.googleCloudVision.enabled && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                API Key *
              </label>
              <input
                type="password"
                style={inputStyle}
                value={ocrSettings.googleCloudVision.apiKey}
                onChange={(e) => updateSettings('googleCloudVision', 'apiKey', e.target.value)}
                placeholder="Enter your Google Cloud Vision API key"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Project ID *
              </label>
              <input
                type="text"
                style={inputStyle}
                value={ocrSettings.googleCloudVision.projectId}
                onChange={(e) => updateSettings('googleCloudVision', 'projectId', e.target.value)}
                placeholder="your-gcp-project-id"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Region
              </label>
              <select
                style={inputStyle}
                value={ocrSettings.googleCloudVision.region}
                onChange={(e) => updateSettings('googleCloudVision', 'region', e.target.value)}
              >
                <option value="us-central1">US Central (us-central1)</option>
                <option value="us-east1">US East (us-east1)</option>
                <option value="us-west1">US West (us-west1)</option>
                <option value="europe-west1">Europe West (europe-west1)</option>
                <option value="asia-east1">Asia East (asia-east1)</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'end' }}>
              <button
                style={testButtonStyle}
                onClick={() => testConnection('googleCloudVision')}
                disabled={isLoading || !ocrSettings.googleCloudVision.apiKey || !ocrSettings.googleCloudVision.projectId}
              >
                Test Connection
              </button>
            </div>
          </div>
        )}

        {testResults.googleCloudVision && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            backgroundColor: testResults.googleCloudVision.includes('✅') ? '#d4edda' : '#f8d7da',
            borderRadius: '4px',
            fontSize: '0.9rem'
          }}>
            {testResults.googleCloudVision}
          </div>
        )}
      </div>

      {/* AWS Textract Settings */}
      <div style={sectionStyle}>
        <div style={headerStyle}>
          <span>🔶 AWS Textract</span>
          <label style={{ 
            marginLeft: '20px', 
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <input
              type="checkbox"
              checked={ocrSettings.awsTextract.enabled}
              onChange={(e) => updateSettings('awsTextract', 'enabled', e.target.checked)}
              style={{ transform: 'scale(1.2)' }}
            />
            Enable AWS Textract
          </label>
        </div>

        {ocrSettings.awsTextract.enabled && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Access Key ID *
              </label>
              <input
                type="password"
                style={inputStyle}
                value={ocrSettings.awsTextract.accessKeyId}
                onChange={(e) => updateSettings('awsTextract', 'accessKeyId', e.target.value)}
                placeholder="AKIA..."
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Secret Access Key *
              </label>
              <input
                type="password"
                style={inputStyle}
                value={ocrSettings.awsTextract.secretAccessKey}
                onChange={(e) => updateSettings('awsTextract', 'secretAccessKey', e.target.value)}
                placeholder="Enter your AWS secret access key"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Region
              </label>
              <select
                style={inputStyle}
                value={ocrSettings.awsTextract.region}
                onChange={(e) => updateSettings('awsTextract', 'region', e.target.value)}
              >
                <option value="us-east-1">US East (us-east-1)</option>
                <option value="us-west-2">US West (us-west-2)</option>
                <option value="eu-west-1">Europe West (eu-west-1)</option>
                <option value="ap-southeast-1">Asia Pacific (ap-southeast-1)</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'end' }}>
              <button
                style={testButtonStyle}
                onClick={() => testConnection('awsTextract')}
                disabled={isLoading || !ocrSettings.awsTextract.accessKeyId || !ocrSettings.awsTextract.secretAccessKey}
              >
                Test Connection
              </button>
            </div>
          </div>
        )}

        {testResults.awsTextract && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            backgroundColor: testResults.awsTextract.includes('✅') ? '#d4edda' : '#f8d7da',
            borderRadius: '4px',
            fontSize: '0.9rem'
          }}>
            {testResults.awsTextract}
          </div>
        )}
      </div>

      {/* Tesseract.js Settings */}
      <div style={sectionStyle}>
        <div style={headerStyle}>
          <span>🔤 Tesseract.js (Client-side)</span>
          <label style={{ 
            marginLeft: '20px', 
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <input
              type="checkbox"
              checked={ocrSettings.tesseractJs.enabled}
              onChange={(e) => updateSettings('tesseractJs', 'enabled', e.target.checked)}
              style={{ transform: 'scale(1.2)' }}
            />
            Enable Tesseract.js (Fallback)
          </label>
        </div>

        {ocrSettings.tesseractJs.enabled && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Language
              </label>
              <select
                style={inputStyle}
                value={ocrSettings.tesseractJs.language}
                onChange={(e) => updateSettings('tesseractJs', 'language', e.target.value)}
              >
                <option value="eng">English</option>
                <option value="fra">French</option>
                <option value="deu">German</option>
                <option value="spa">Spanish</option>
                <option value="chi_sim">Chinese Simplified</option>
                <option value="jpn">Japanese</option>
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'end' }}>
              <button
                style={testButtonStyle}
                onClick={() => testConnection('tesseractJs')}
                disabled={isLoading}
              >
                Test Tesseract.js
              </button>
            </div>
          </div>
        )}

        {testResults.tesseractJs && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            backgroundColor: testResults.tesseractJs.includes('✅') ? '#d4edda' : '#f8d7da',
            borderRadius: '4px',
            fontSize: '0.9rem'
          }}>
            {testResults.tesseractJs}
          </div>
        )}
      </div>

      {/* General Settings */}
      <div style={sectionStyle}>
        <div style={headerStyle}>⚙️ General OCR Settings</div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Default Provider
            </label>
            <select
              style={inputStyle}
              value={ocrSettings.general.defaultProvider}
              onChange={(e) => updateSettings('general', 'defaultProvider', e.target.value)}
            >
              <option value="googleCloudVision">Google Cloud Vision</option>
              <option value="awsTextract">AWS Textract</option>
              <option value="tesseractJs">Tesseract.js</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Confidence Threshold (0.0 - 1.0)
            </label>
            <input
              type="number"
              min="0"
              max="1"
              step="0.1"
              style={inputStyle}
              value={ocrSettings.general.confidenceThreshold}
              onChange={(e) => updateSettings('general', 'confidenceThreshold', parseFloat(e.target.value))}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Max File Size (MB)
            </label>
            <input
              type="number"
              min="1"
              max="100"
              style={inputStyle}
              value={ocrSettings.general.maxFileSize}
              onChange={(e) => updateSettings('general', 'maxFileSize', parseInt(e.target.value))}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Timeout (seconds)
            </label>
            <input
              type="number"
              min="30"
              max="300"
              style={inputStyle}
              value={ocrSettings.general.timeoutSeconds}
              onChange={(e) => updateSettings('general', 'timeoutSeconds', parseInt(e.target.value))}
            />
          </div>
        </div>

        <div style={{ marginTop: '15px' }}>
          <label style={{ 
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.9rem'
          }}>
            <input
              type="checkbox"
              checked={ocrSettings.general.enableBatchProcessing}
              onChange={(e) => updateSettings('general', 'enableBatchProcessing', e.target.checked)}
              style={{ transform: 'scale(1.2)' }}
            />
            Enable batch processing for multiple files
          </label>
        </div>
      </div>


      {/* Action Buttons */}
      <div style={{ 
        textAlign: 'center', 
        marginTop: '30px',
        padding: '20px',
        borderTop: '1px solid #e9ecef'
      }}>
        <button
          style={primaryButtonStyle}
          onClick={saveSettings}
        >
          💾 Save Settings
        </button>
        <button
          style={secondaryButtonStyle}
          onClick={() => {
            if (confirm('Are you sure you want to reset all OCR settings to defaults?')) {
              setOcrSettings({
                googleCloudVision: {
                  enabled: false,
                  apiKey: '',
                  projectId: '',
                  region: 'us-central1'
                },
                awsTextract: {
                  enabled: false,
                  accessKeyId: '',
                  secretAccessKey: '',
                  region: 'us-east-1'
                },
                tesseractJs: {
                  enabled: true,
                  language: 'eng',
                  workerPath: '/tesseract/worker.min.js',
                  corePath: '/tesseract/tesseract-core.wasm.js'
                },
                general: {
                  defaultProvider: 'googleCloudVision',
                  confidenceThreshold: 0.8,
                  maxFileSize: 50,
                  enableBatchProcessing: true,
                  retryAttempts: 3,
                  timeoutSeconds: 120
                }
              });
            }
          }}
        >
          🔄 Reset to Defaults
        </button>
      </div>

      {/* Save Status */}
      {saveStatus && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '10px 20px',
          backgroundColor: saveStatus.includes('Error') ? '#f8d7da' : '#d4edda',
          color: saveStatus.includes('Error') ? '#721c24' : '#155724',
          borderRadius: '4px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          zIndex: 1000
        }}>
          {saveStatus}
        </div>
      )}

      {/* Help Section */}
      <div style={{
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#e3f2fd',
        borderRadius: '8px',
        border: '1px solid #bbdefb'
      }}>
        <h3 style={{ color: '#1976d2', marginBottom: '15px' }}>💡 Setup Help</h3>
        <div style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
          <p><strong>Google Cloud Vision:</strong></p>
          <ul>
            <li>Create a project in Google Cloud Console</li>
            <li>Enable the Vision API</li>
            <li>Create a service account and download the JSON key</li>
            <li>Use the private key as your API key</li>
          </ul>
          
          <p><strong>AWS Textract:</strong></p>
          <ul>
            <li>Create an IAM user with Textract permissions</li>
            <li>Generate access keys for the user</li>
            <li>Ensure the user has AmazonTextractFullAccess policy</li>
          </ul>
          
          <p><strong>Cost Estimates:</strong></p>
          <ul>
            <li>Google Cloud Vision: $1.50 per 1,000 pages</li>
            <li>AWS Textract: $1.50 per 1,000 pages (text detection)</li>
            <li>Tesseract.js: Free (client-side processing)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default OCRSettingsConfig;
