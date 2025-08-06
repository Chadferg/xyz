import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Import shared components
import ValidationIndicator from './shared/ValidationIndicator.js';
import MetadataCapture from './shared/MetadataCapture.js';

const UpsertCloudModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";

  // Cloud service state
  const [selectedService, setSelectedService] = useState(''); // 'drive', 'sheets', 'onedrive', 'dropbox', 'sharepoint'
  const [authStatus, setAuthStatus] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [currentPath, setCurrentPath] = useState('/');
  const [files, setFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Sync options state
  const [syncOptions, setSyncOptions] = useState({
    syncType: 'one-time', // 'one-time', 'continuous', 'scheduled'
    maintainFolderStructure: true,
    preservePermissions: true,
    importComments: false
  });

  // Metadata state
  const [metadata, setMetadata] = useState({});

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

  const serviceButtonStyle = (isActive) => ({
    padding: '15px',
    border: `2px solid ${isActive ? contractsTheme.primary : '#e9ecef'}`,
    borderRadius: '8px',
    backgroundColor: isActive ? contractsTheme.secondary : '#ffffff',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'all 0.2s ease',
    minHeight: '80px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  });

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
        console.error("[UpsertCloudModal] Error initializing Supabase client:", error);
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

  // Simulate cloud service authentication
  const handleAuthenticate = async (service) => {
    setIsLoading(true);
    try {
      // Simulate OAuth flow
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setAuthStatus({
        service,
        connected: true,
        email: 'user@company.com',
        name: 'John Doe'
      });

      // Load initial file list
      await loadFiles('/');
      
    } catch (error) {
      console.error('Authentication failed:', error);
      setAuthStatus({ service, connected: false, error: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  // Simulate loading files from cloud service
  const loadFiles = async (path) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock file data
      const mockFiles = [
        { id: '1', name: 'Contract_Template_v2.docx', type: 'file', size: 2100000, mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
        { id: '2', name: 'Budget_Analysis_Q4.xlsx', type: 'file', size: 1800000, mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
        { id: '3', name: 'Archive', type: 'folder', size: 0 },
        { id: '4', name: 'Policy_Manual_2025.pdf', type: 'file', size: 5200000, mimeType: 'application/pdf' },
        { id: '5', name: 'Meeting_Notes.txt', type: 'file', size: 100000, mimeType: 'text/plain' }
      ];
      
      setFiles(mockFiles);
      setCurrentPath(path);
      
    } catch (error) {
      console.error('Failed to load files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (file) => {
    if (file.type === 'folder') {
      loadFiles(`${currentPath}${file.name}/`);
      return;
    }

    setSelectedFiles(prev => {
      const isSelected = prev.some(f => f.id === file.id);
      if (isSelected) {
        return prev.filter(f => f.id !== file.id);
      } else {
        return [...prev, file];
      }
    });
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Submit handler
  const handleSubmit = useCallback(async () => {
    if (!selectedService || !authStatus?.connected) {
      alert("Please select and authenticate with a cloud service.");
      return;
    }

    if (selectedFiles.length === 0) {
      alert("Please select files to import.");
      return;
    }

    if (!company || !project) {
      alert("Please select both company and project.");
      return;
    }

    try {
      // Prepare request data
      const requestData = {
        cloudService: selectedService,
        files: selectedFiles,
        companyId: company,
        projectId: project,
        syncOptions: syncOptions,
        metadata: metadata
      };

      console.log("Submitting cloud import request:", requestData);

      // Use actual cloud import API endpoint
      const response = await fetch('/api/cloud/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Cloud import successful:', result);
        alert(`Cloud import initiated successfully! Processing ${selectedFiles.length} files from ${selectedService}.`);
        closeModal();
      } else {
        const errorText = await response.text();
        throw new Error(`Import failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

    } catch (error) {
      console.error("Error importing from cloud:", error);
      alert(`An error occurred during import: ${error.message}`);
    }
  }, [selectedService, authStatus, selectedFiles, company, project, syncOptions, metadata, closeModal]);

  const cloudServices = [
    { id: 'drive', icon: '📁', label: 'Google Drive', color: '#4285f4' },
    { id: 'sheets', icon: '📊', label: 'Google Sheets', color: '#34a853' },
    { id: 'onedrive', icon: '📘', label: 'OneDrive', color: '#0078d4' },
    { id: 'dropbox', icon: '📦', label: 'Dropbox', color: '#0061ff' },
    { id: 'sharepoint', icon: '🔗', label: 'SharePoint', color: '#0078d4' }
  ];

  return (
    <Modal>
      <h2 style={{ color: contractsTheme.primary, marginBottom: '20px', fontSize: '1.5rem' }}>
        ☁️ Upload from Cloud - Contracts
      </h2>

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        {/* Cloud Service Selection */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            ☁️ Cloud Service Selection
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px' }}>
            {cloudServices.map(service => (
              <div
                key={service.id}
                style={serviceButtonStyle(selectedService === service.id)}
                onClick={() => setSelectedService(service.id)}
              >
                <div style={{ fontSize: '2rem' }}>{service.icon}</div>
                <div style={{ fontWeight: 'bold', fontSize: '0.8rem' }}>{service.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Authentication Status */}
        {selectedService && (
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>
              🔐 Authentication
            </div>
            
            {!authStatus ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <p style={{ marginBottom: '15px', color: '#6c757d' }}>
                  Connect to {cloudServices.find(s => s.id === selectedService)?.label} to browse files
                </p>
                <button
                  type="button"
                  style={primaryButtonStyle}
                  onClick={() => handleAuthenticate(selectedService)}
                  disabled={isLoading}
                >
                  {isLoading ? '🔄 Connecting...' : '🔗 Connect'}
                </button>
              </div>
            ) : authStatus.connected ? (
              <div style={{
                backgroundColor: '#d4edda',
                border: '1px solid #c3e6cb',
                borderRadius: '6px',
                padding: '15px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: 'bold', color: contractsTheme.success }}>
                    ✓ Connected as {authStatus.email}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                    {authStatus.name}
                  </div>
                </div>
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
                  onClick={() => setAuthStatus(null)}
                >
                  🔄 Reconnect
                </button>
              </div>
            ) : (
              <ValidationIndicator 
                status="invalid" 
                message={`Failed to connect: ${authStatus.error}`} 
              />
            )}
          </div>
        )}

        {/* File Browser */}
        {authStatus?.connected && (
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>
              📁 File Browser
            </div>
            
            <div style={{ marginBottom: '15px', fontSize: '0.9rem', color: '#6c757d' }}>
              📁 {currentPath}
            </div>
            
            <div style={{
              border: '1px solid #e9ecef',
              borderRadius: '6px',
              maxHeight: '300px',
              overflowY: 'auto'
            }}>
              {isLoading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#6c757d' }}>
                  🔄 Loading files...
                </div>
              ) : (
                files.map(file => (
                  <div
                    key={file.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderBottom: '1px solid #f8f9fa',
                      cursor: 'pointer',
                      backgroundColor: selectedFiles.some(f => f.id === file.id) ? contractsTheme.secondary : 'transparent'
                    }}
                    onClick={() => handleFileSelect(file)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                      {file.type === 'file' && (
                        <input
                          type="checkbox"
                          checked={selectedFiles.some(f => f.id === file.id)}
                          onChange={() => {}}
                          style={{ marginRight: '8px' }}
                        />
                      )}
                      <span style={{ fontSize: '1.2rem' }}>
                        {file.type === 'folder' ? '📁' : '📄'}
                      </span>
                      <div>
                        <div style={{ fontWeight: '500' }}>{file.name}</div>
                        {file.type === 'file' && (
                          <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                            {formatFileSize(file.size)}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {file.type === 'file' && selectedFiles.some(f => f.id === file.id) && (
                      <span style={{ color: contractsTheme.success, fontWeight: 'bold' }}>☑</span>
                    )}
                  </div>
                ))
              )}
            </div>
            
            {selectedFiles.length > 0 && (
              <div style={{ 
                marginTop: '15px', 
                padding: '10px', 
                backgroundColor: '#f8f9fa', 
                borderRadius: '4px',
                fontSize: '0.9rem'
              }}>
                Selected: {selectedFiles.length} files ({formatFileSize(selectedFiles.reduce((sum, f) => sum + f.size, 0))} total)
              </div>
            )}
          </div>
        )}

        {/* Sync Options */}
        {authStatus?.connected && (
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>
              🔄 Sync Options
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '10px', fontSize: '0.9rem' }}>Sync Type</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { value: 'one-time', label: 'One-time import' },
                  { value: 'continuous', label: 'Continuous sync (monitor for changes)' },
                  { value: 'scheduled', label: 'Scheduled sync (daily/weekly)' }
                ].map(option => (
                  <label key={option.value} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="radio"
                      name="syncType"
                      value={option.value}
                      checked={syncOptions.syncType === option.value}
                      onChange={(e) => setSyncOptions(prev => ({ ...prev, syncType: e.target.value }))}
                    />
                    <span style={{ fontSize: '0.9rem' }}>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 'bold', marginBottom: '10px', fontSize: '0.9rem' }}>Processing Options</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={syncOptions.maintainFolderStructure}
                    onChange={(e) => setSyncOptions(prev => ({ ...prev, maintainFolderStructure: e.target.checked }))}
                  />
                  <span>Maintain folder structure</span>
                </label>
                
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={syncOptions.preservePermissions}
                    onChange={(e) => setSyncOptions(prev => ({ ...prev, preservePermissions: e.target.checked }))}
                  />
                  <span>Preserve sharing permissions</span>
                </label>
                
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={syncOptions.importComments}
                    onChange={(e) => setSyncOptions(prev => ({ ...prev, importComments: e.target.checked }))}
                  />
                  <span>Import comments and revision history</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Basic Information */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            ℹ️ Basic Information
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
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
            disabled={!selectedService || !authStatus?.connected || selectedFiles.length === 0 || !company || !project}
          >
            Import Selected
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UpsertCloudModal;
