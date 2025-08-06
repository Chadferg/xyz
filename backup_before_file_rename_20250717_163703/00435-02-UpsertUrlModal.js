import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Import shared components
import ValidationIndicator from './shared/ValidationIndicator.js';
import MetadataCapture from './shared/MetadataCapture.js';

const UpsertUrlModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";

  // URL handling state
  const [url, setUrl] = useState('');
  const [urlAnalysis, setUrlAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [validation, setValidation] = useState(null);

  // Content preview state
  const [contentPreview, setContentPreview] = useState(null);

  // Metadata state
  const [metadata, setMetadata] = useState({});
  const [processingOptions, setProcessingOptions] = useState({
    downloadAndStore: true,
    monitorForUpdates: false,
    extractLinkedDocuments: false
  });

  // Supabase state
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [companyOptions, setCompanyOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);

  // Styles following the design plan
  const contractsTheme = {
    primary: '#4169E1',
    secondary: '#F0F8FF',
    success: '#155724',
    danger: '#721c24',
    warning: '#856404'
  };

  const sectionStyle = {
    marginBottom: '25px',
    padding: '20px',
    border: '1px solid #e9ecef',
    borderRadius: '8px',
    backgroundColor: '#ffffff'
  };

  const sectionHeaderStyle = {
    fontSize: '1rem',
    fontWeight: 'bold',
    color: contractsTheme.primary,
    marginBottom: '15px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '1rem',
    boxSizing: 'border-box'
  };

  const buttonStyle = {
    padding: '10px 20px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '0.9rem',
    transition: 'all 0.2s ease'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: contractsTheme.primary,
    color: '#ffffff'
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#6c757d',
    color: '#ffffff',
    marginRight: '10px'
  };

  const analyzeButtonStyle = {
    ...buttonStyle,
    backgroundColor: contractsTheme.warning,
    color: '#ffffff',
    marginLeft: '10px'
  };

  // Initialize Supabase
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === 'function' && isMounted) {
          setSupabaseClient(client);
        }
      } catch (error) {
        console.error("[UpsertUrlModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  // Fetch dropdown options
  useEffect(() => {
    if (!supabaseClient) return;

    const fetchOptions = async () => {
      try {
        const [companiesRes, projectsRes] = await Promise.all([
          supabaseClient.from('companies').select('id, name'),
          supabaseClient.from('projects').select('id, name')
        ]);

        if (companiesRes.data) {
          setCompanyOptions(companiesRes.data.map(item => ({ id: item.id, name: item.name })));
        }
        if (projectsRes.data) {
          setProjectOptions(projectsRes.data.map(item => ({ id: item.id, name: item.name })));
        }
      } catch (error) {
        console.error("Error fetching options:", error);
      }
    };

    fetchOptions();
  }, [supabaseClient]);

  // URL validation
  const validateUrl = (urlString) => {
    try {
      const urlObj = new URL(urlString);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return { status: 'invalid', message: 'URL must use HTTP or HTTPS protocol' };
      }
      return { status: 'valid', message: 'URL format is valid' };
    } catch (error) {
      return { status: 'invalid', message: 'Invalid URL format' };
    }
  };

  // URL analysis simulation
  const analyzeUrl = async (urlString) => {
    setIsAnalyzing(true);
    setValidation({ status: 'checking', message: 'Analyzing URL...' });

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate URL analysis results
      const analysis = {
        accessible: Math.random() > 0.1, // 90% success rate
        contentType: 'application/pdf',
        size: Math.floor(Math.random() * 5000000) + 100000, // Random size between 100KB and 5MB
        lastModified: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString(),
        title: 'Contract Amendment #5',
        description: 'This amendment modifies the terms of the master service agreement...',
        domain: new URL(urlString).hostname
      };

      if (!analysis.accessible) {
        setValidation({ status: 'invalid', message: 'URL is not accessible or requires authentication' });
        return null;
      }

      setUrlAnalysis(analysis);
      setValidation({ status: 'valid', message: 'URL is accessible and ready for processing' });

      // Auto-populate metadata from URL analysis
      setMetadata(prev => ({
        ...prev,
        title: analysis.title,
        description: analysis.description,
        source_url: urlString
      }));

      // Set content preview
      setContentPreview({
        title: analysis.title,
        domain: analysis.domain,
        description: analysis.description,
        contentType: analysis.contentType,
        size: analysis.size,
        lastModified: analysis.lastModified
      });

      return analysis;

    } catch (error) {
      setValidation({ status: 'invalid', message: `Error analyzing URL: ${error.message}` });
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle URL input change
  const handleUrlChange = (e) => {
    const newUrl = e.target.value;
    setUrl(newUrl);
    
    if (newUrl) {
      const urlValidation = validateUrl(newUrl);
      setValidation(urlValidation);
    } else {
      setValidation(null);
    }
    
    // Reset analysis when URL changes
    setUrlAnalysis(null);
    setContentPreview(null);
  };

  // Handle URL analysis
  const handleAnalyzeUrl = () => {
    if (url && validation?.status === 'valid') {
      analyzeUrl(url);
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Submit handler
  const handleSubmit = useCallback(async () => {
    if (!url) {
      alert("Please enter a URL.");
      return;
    }

    if (!urlAnalysis) {
      alert("Please analyze the URL first.");
      return;
    }

    if (!company || !project) {
      alert("Please select both company and project.");
      return;
    }

    try {
      // Prepare request data
      const requestData = {
        url: url,
        companyId: company,
        projectId: project,
        metadata: {
          ...metadata,
          ...processingOptions,
          urlAnalysis: urlAnalysis
        }
      };

      console.log("Submitting URL processing request:", requestData);

      // Use actual URL import API endpoint
      const response = await fetch("/api/url/import", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('URL import successful:', result);
        alert(`URL import initiated successfully! Document: ${result.title || url}`);
        closeModal();
      } else {
        const errorText = await response.text();
        throw new Error(`Import failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

    } catch (error) {
      console.error("Error processing URL:", error);
      alert(`An error occurred during processing: ${error.message}`);
    }
  }, [url, urlAnalysis, company, project, metadata, processingOptions, closeModal]);

  return (
    <Modal>
      <h2 style={{ color: contractsTheme.primary, marginBottom: '20px', fontSize: '1.5rem' }}>
        🌐 Upload from URL - Contracts
      </h2>

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        {/* URL Input Section */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            🔗 URL Input
          </div>
          
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '15px' }}>
            <input
              type="url"
              style={{ ...inputStyle, flex: 1 }}
              value={url}
              onChange={handleUrlChange}
              placeholder="https://example.com/document.pdf"
              required
            />
            <button
              type="button"
              style={analyzeButtonStyle}
              onClick={handleAnalyzeUrl}
              disabled={!url || validation?.status !== 'valid' || isAnalyzing}
            >
              {isAnalyzing ? '🔄 Analyzing...' : '🔍 Analyze'}
            </button>
          </div>

          <ValidationIndicator {...validation} />
        </div>

        {/* URL Analysis Results */}
        {urlAnalysis && (
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>
              🔍 URL Analysis
            </div>
            
            <div style={{
              backgroundColor: '#f8f9fa',
              border: '1px solid #e9ecef',
              borderRadius: '6px',
              padding: '15px'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.9rem' }}>
                <div><strong>Status:</strong> <span style={{ color: contractsTheme.success }}>✓ Accessible</span></div>
                <div><strong>Content-Type:</strong> {urlAnalysis.contentType}</div>
                <div><strong>Size:</strong> {formatFileSize(urlAnalysis.size)}</div>
                <div><strong>Last-Modified:</strong> {new Date(urlAnalysis.lastModified).toLocaleDateString()}</div>
              </div>
            </div>
          </div>
        )}

        {/* Content Preview */}
        {contentPreview && (
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>
              📄 Content Preview
            </div>
            
            <div style={{
              backgroundColor: '#f8f9fa',
              border: '1px solid #e9ecef',
              borderRadius: '6px',
              padding: '15px'
            }}>
              <h4 style={{ margin: '0 0 10px 0', color: contractsTheme.primary }}>
                📄 {contentPreview.title}
              </h4>
              <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: '#6c757d' }}>
                <strong>Domain:</strong> {contentPreview.domain}
              </p>
              <p style={{ margin: '0 0 15px 0', fontSize: '0.9rem' }}>
                {contentPreview.description}
              </p>
              <button
                type="button"
                style={{
                  ...buttonStyle,
                  backgroundColor: '#f8f9fa',
                  color: contractsTheme.primary,
                  border: `1px solid ${contractsTheme.primary}`,
                  fontSize: '0.8rem',
                  padding: '6px 12px'
                }}
                onClick={() => {/* TODO: Implement preview expansion */}}
              >
                📖 More Details
              </button>
            </div>
          </div>
        )}

        {/* Basic Information */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            ℹ️ Basic Information
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                Company *
              </label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.9rem'
                }}
              >
                <option value="">Select Company...</option>
                {companyOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                Project *
              </label>
              <select
                value={project}
                onChange={(e) => setProject(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.9rem'
                }}
              >
                <option value="">Select Project...</option>
                {projectOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Document Details */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            📝 Document Details
          </div>
          <MetadataCapture
            department="Contracts"
            fileType={urlAnalysis?.contentType}
            onMetadataChange={setMetadata}
            initialMetadata={metadata}
          />
        </div>

        {/* Processing Options */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            ⚙️ Processing Options
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={processingOptions.downloadAndStore}
                onChange={(e) => setProcessingOptions(prev => ({ ...prev, downloadAndStore: e.target.checked }))}
              />
              <span>Download and store locally</span>
            </label>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={processingOptions.monitorForUpdates}
                onChange={(e) => setProcessingOptions(prev => ({ ...prev, monitorForUpdates: e.target.checked }))}
              />
              <span>Monitor for updates</span>
            </label>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={processingOptions.extractLinkedDocuments}
                onChange={(e) => setProcessingOptions(prev => ({ ...prev, extractLinkedDocuments: e.target.checked }))}
              />
              <span>Extract all linked documents</span>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div style={{ marginTop: '30px', textAlign: 'right' }}>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={closeModal}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={primaryButtonStyle}
            disabled={!url || !urlAnalysis || !company || !project}
          >
            Process URL
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UpsertUrlModal;
