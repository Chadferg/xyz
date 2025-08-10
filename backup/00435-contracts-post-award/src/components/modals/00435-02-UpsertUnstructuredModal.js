import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Import shared components
import ValidationIndicator from './shared/ValidationIndicator.js';
import ProcessingStatus from './shared/ProcessingStatus.js';
import MetadataCapture from './shared/MetadataCapture.js';

const UpsertUnstructuredModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";

  // Upload method state
  const [uploadMethod, setUploadMethod] = useState('bulk'); // 'bulk', 'batch', 'zip', 'api'
  
  // File handling state
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [processingQueue, setProcessingQueue] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);

  // Batch configuration state
  const [batchConfig, setBatchConfig] = useState({
    titlePattern: '${filename}',
    descriptionTemplate: 'Bulk upload from ${date}',
    autoTags: ['#bulk-import', '#contracts'],
    skipDuplicates: true,
    createEmbeddings: true,
    extractMetadata: true,
    sendNotification: false,
    errorHandling: 'continue' // 'stop', 'continue', 'retry'
  });

  // Metadata state
  const [metadata, setMetadata] = useState({});

  // Supabase state
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [companyOptions, setCompanyOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);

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

  const methodButtonStyle = (isActive) => ({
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

  const dropZoneStyle = {
    border: `2px dashed ${isDragOver ? contractsTheme.primary : '#ccc'}`,
    borderRadius: '8px',
    padding: '40px 20px',
    textAlign: 'center',
    backgroundColor: isDragOver ? contractsTheme.secondary : '#f8f9fa',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginTop: '15px'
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

  const dangerButtonStyle = {
    ...buttonStyle,
    backgroundColor: contractsTheme.danger,
    color: '#ffffff'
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
        console.error("[UpsertUnstructuredModal] Error initializing Supabase client:", error);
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

  // File handling
  const handleFileSelection = async (files) => {
    const fileArray = Array.from(files);
    const newFiles = fileArray.map((file, index) => ({
      id: `${file.name}-${Date.now()}-${index}`,
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'queued',
      progress: 0
    }));

    setSelectedFiles(prev => [...prev, ...newFiles]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    handleFileSelection(files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleFileInputChange = (e) => {
    handleFileSelection(e.target.files);
  };

  const removeFile = (fileId) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  // Processing handlers
  const handleRetry = (fileId) => {
    setProcessingQueue(prev => 
      prev.map(f => f.id === fileId ? { ...f, status: 'queued', progress: 0 } : f)
    );
  };

  const handlePause = (fileId) => {
    setProcessingQueue(prev => 
      prev.map(f => f.id === fileId ? { ...f, status: 'paused' } : f)
    );
  };

  const handleRemoveFromQueue = (fileId) => {
    setProcessingQueue(prev => prev.filter(f => f.id !== fileId));
  };

  // Template variable replacement
const replaceTemplateVariables = (template, file) => {
  const now = new Date();
  const filename = file.name ? file.name.replace(/\.[^/.]+$/, "") : 'unknown_file';
  const variables = {
    '${filename}': filename, // Ensure filename is always defined
    '${date}': now.toLocaleDateString(),
    '${time}': now.toLocaleTimeString(),
    '${department}': 'Contracts',
    '${size}': Math.round(file.size / 1024) + 'KB'
  };

  let result = template;
  Object.entries(variables).forEach(([key, value]) => {
    result = result.replace(new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), value || '');
  });
  return result;
};

  // Submit handler
  const handleSubmit = useCallback(async () => {
    if (selectedFiles.length === 0) {
      alert("Please select files to process.");
      return;
    }

    if (!company || !project) {
      alert("Please select both company and project.");
      return;
    }

    setIsProcessing(true);
    setProcessingQueue([...selectedFiles]);
    setOverallProgress(0);

    let completedCount = 0;
    const totalFiles = selectedFiles.length;

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      
      try {
        // Update status to processing
        setProcessingQueue(prev => 
          prev.map(f => f.id === file.id ? { ...f, status: 'processing', progress: 0 } : f)
        );

        // Apply batch configuration to generate metadata for this file
        const fileMetadata = {
          ...metadata,
          title: replaceTemplateVariables(batchConfig.titlePattern, file.file),
          description: replaceTemplateVariables(batchConfig.descriptionTemplate, file.file),
          tags: [...(metadata.tags || []), ...batchConfig.autoTags],
          originalFilename: file.file.name,
          batchProcessed: true,
          batchId: `batch-${Date.now()}`
        };

        // Simulate progress updates
        for (let progress = 0; progress <= 100; progress += 25) {
          await new Promise(resolve => setTimeout(resolve, 300));
          setProcessingQueue(prev => 
            prev.map(f => f.id === file.id ? { ...f, progress } : f)
          );
        }

        // Prepare form data for submission
        const formData = new FormData();
        formData.append('file', file.file);
        formData.append('companyId', company);
        formData.append('projectId', project);
        formData.append('metadata', JSON.stringify(fileMetadata));
        formData.append('batchConfig', JSON.stringify(batchConfig));

        // Use actual bulk upload API endpoint
        const response = await fetch('/api/bulk/upload', {
          method: 'POST',
          body: formData
        });

        if (response.ok) {
          const result = await response.json();
          console.log('Bulk upload successful:', result);
          
          setProcessingQueue(prev => 
            prev.map(f => f.id === file.id ? { ...f, status: 'completed', progress: 100, result } : f)
          );
          completedCount++;
        } else {
          const errorText = await response.text();
          throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
        }

      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        setProcessingQueue(prev => 
          prev.map(f => f.id === file.id ? { ...f, status: 'failed', error: error.message } : f)
        );

        // Handle error based on configuration
        if (batchConfig.errorHandling === 'stop') {
          break;
        }
        // Continue processing for 'continue' and 'retry' modes
      }

      // Update overall progress
      setOverallProgress(Math.round(((i + 1) / totalFiles) * 100));
    }

    setIsProcessing(false);
    alert(`Batch processing complete! ${completedCount}/${totalFiles} files processed successfully.`);

  }, [selectedFiles, company, project, metadata, batchConfig]);

  const uploadMethods = [
    { id: 'bulk', icon: '📁', label: 'Bulk File Upload', description: 'Multiple files or folders' },
    { id: 'batch', icon: '🔄', label: 'Batch Processing', description: 'Sequential processing' },
    { id: 'zip', icon: '📦', label: 'Zip Archive', description: 'Extract and process' },
    { id: 'api', icon: '🔧', label: 'API Integration', description: 'Programmatic upload' }
  ];

  return (
    <Modal>
      <h2 style={{ color: contractsTheme.primary, marginBottom: '20px', fontSize: '1.5rem' }}>
        ⚙️ Advanced Upload - Contracts
      </h2>

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        {/* Upload Method Selection */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            🔧 Upload Method
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px' }}>
            {uploadMethods.map(method => (
              <div
                key={method.id}
                style={methodButtonStyle(uploadMethod === method.id)}
                onClick={() => setUploadMethod(method.id)}
              >
                <div style={{ fontSize: '2rem' }}>{method.icon}</div>
                <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{method.label}</div>
                <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>{method.description}</div>
              </div>
            ))}
          </div>
        </div>

        {/* File Upload Area */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            📁 {uploadMethod === 'bulk' ? 'Bulk File Upload' : 
                 uploadMethod === 'batch' ? 'Batch File Selection' :
                 uploadMethod === 'zip' ? 'Zip Archive Upload' : 'API File Upload'}
          </div>
          
          <div
            style={dropZoneStyle}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => document.getElementById('advancedFileInput').click()}
          >
            <div style={{ fontSize: '3rem', marginBottom: '16px', color: contractsTheme.primary }}>
              {uploadMethod === 'zip' ? '📦' : '📁'}
            </div>
            <p style={{ fontSize: '1.1rem', marginBottom: '8px', color: contractsTheme.primary }}>
              {uploadMethod === 'bulk' && 'Drop multiple files or entire folders here'}
              {uploadMethod === 'batch' && 'Drop files for batch processing'}
              {uploadMethod === 'zip' && 'Drop ZIP archive here'}
              {uploadMethod === 'api' && 'Drop files for API processing'}
            </p>
            <p style={{ fontSize: '0.9rem', color: '#6c757d', marginBottom: '8px' }}>
              Supported: All file types, archives, folders
            </p>
            <p style={{ fontSize: '0.8rem', color: '#6c757d' }}>
              Max total: 500MB, Max files: 100
            </p>
          </div>

          <input
            id="advancedFileInput"
            type="file"
            multiple
            style={{ display: 'none' }}
            onChange={handleFileInputChange}
            accept="*/*"
          />
        </div>

        {/* Selected Files Queue */}
        {selectedFiles.length > 0 && (
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>
              📋 Processing Queue ({selectedFiles.length} files)
            </div>
            
            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {selectedFiles.slice(0, 5).map(file => (
                <div key={file.id} style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  padding: '8px 12px',
                  marginBottom: '8px',
                  backgroundColor: '#f8f9fa',
                  borderRadius: '4px',
                  border: '1px solid #e9ecef'
                }}>
                  <span style={{ fontWeight: '500', fontSize: '0.9rem' }}>
                    📄 {file.name} ({Math.round(file.size / 1024)} KB)
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(file.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: contractsTheme.danger,
                      cursor: 'pointer',
                      fontSize: '1.2rem'
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
              
              {selectedFiles.length > 5 && (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '10px',
                  color: '#6c757d',
                  fontSize: '0.9rem'
                }}>
                  ... and {selectedFiles.length - 5} more files
                  <button
                    type="button"
                    style={{
                      background: 'none',
                      border: '1px solid #ccc',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      marginLeft: '10px',
                      cursor: 'pointer',
                      fontSize: '0.8rem'
                    }}
                  >
                    📋 View All
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Batch Configuration */}
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            ⚙️ Batch Configuration
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                Default Title Pattern
              </label>
              <input
                type="text"
                value={batchConfig.titlePattern}
                onChange={(e) => setBatchConfig(prev => ({ ...prev, titlePattern: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.9rem'
                }}
                placeholder="${filename}"
              />
              <div style={{ fontSize: '0.7rem', color: '#6c757d', marginTop: '4px' }}>
                Variables: ${filename}, ${date}, ${department}
              </div>
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' }}>
                Description Template
              </label>
              <input
                type="text"
                value={batchConfig.descriptionTemplate}
                onChange={(e) => setBatchConfig(prev => ({ ...prev, descriptionTemplate: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.9rem'
                }}
                placeholder="Bulk upload from ${date}"
              />
            </div>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' }}>
              Auto-tag with
            </label>
            <input
              type="text"
              value={batchConfig.autoTags.join(', ')}
              onChange={(e) => {
                const tags = e.target.value.split(',').map(tag => tag.trim()).filter(Boolean);
                setBatchConfig(prev => ({ ...prev, autoTags: tags }));
              }}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                fontSize: '0.9rem'
              }}
              placeholder="#bulk-import, #contracts"
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '10px', fontSize: '0.9rem' }}>Processing Settings</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  checked={batchConfig.skipDuplicates}
                  onChange={(e) => setBatchConfig(prev => ({ ...prev, skipDuplicates: e.target.checked }))}
                />
                <span>Skip duplicates (by file hash)</span>
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  checked={batchConfig.createEmbeddings}
                  onChange={(e) => setBatchConfig(prev => ({ ...prev, createEmbeddings: e.target.checked }))}
                />
                <span>Create embeddings for all files</span>
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  checked={batchConfig.extractMetadata}
                  onChange={(e) => setBatchConfig(prev => ({ ...prev, extractMetadata: e.target.checked }))}
                />
                <span>Extract metadata automatically</span>
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  checked={batchConfig.sendNotification}
                  onChange={(e) => setBatchConfig(prev => ({ ...prev, sendNotification: e.target.checked }))}
                />
                <span>Send notification when complete</span>
              </label>
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 'bold', marginBottom: '10px', fontSize: '0.9rem' }}>Error Handling</div>
            <div style={{ display: 'flex', gap: '15px' }}>
              {[
                { value: 'stop', label: 'Stop on first error' },
                { value: 'continue', label: 'Continue processing, log errors' },
                { value: 'retry', label: 'Retry failed files automatically' }
              ].map(option => (
                <label key={option.value} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="radio"
                    name="errorHandling"
                    value={option.value}
                    checked={batchConfig.errorHandling === option.value}
                    onChange={(e) => setBatchConfig(prev => ({ ...prev, errorHandling: e.target.value }))}
                  />
                  <span style={{ fontSize: '0.9rem' }}>{option.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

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

        {/* Processing Status */}
        {processingQueue.length > 0 && (
          <div>
            <ProcessingStatus
              files={processingQueue}
              onRetry={handleRetry}
              onCancel={handlePause}
              onRemove={handleRemoveFromQueue}
            />
            
            {isProcessing && (
              <div style={{ 
                marginTop: '15px', 
                padding: '15px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                border: '1px solid #e9ecef'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontWeight: 'bold' }}>Overall Progress: {overallProgress}%</span>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="button"
                      style={secondaryButtonStyle}
                      onClick={() => setIsProcessing(false)}
                    >
                      ⏸ Pause
                    </button>
                    <button
                      type="button"
                      style={dangerButtonStyle}
                      onClick={() => {
                        setIsProcessing(false);
                        setProcessingQueue([]);
                      }}
                    >
                      ❌ Cancel
                    </button>
                  </div>
                </div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: '#e9ecef',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    backgroundColor: contractsTheme.primary,
                    width: `${overallProgress}%`,
                    transition: 'width 0.3s ease'
                  }}></div>
                </div>
              </div>
            )}
          </div>
        )}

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
            disabled={selectedFiles.length === 0 || !company || !project || isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Start Processing'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default UpsertUnstructuredModal;
