import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import MetadataCapture from './MetadataCapture';
import ProcessingOptions from './ProcessingOptions';
import FileDropZone from './FileDropZone';

const BaseFileUploaderModal = ({
  disciplineConfig,
  isOpen,
  onClose,
  onUpload,
  organizationId,
  companyId,
  projectId,
  projectName,
  projectPhaseOptions = []
}) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [metadata, setMetadata] = useState({});
  const [processingOptions, setProcessingOptions] = useState({});
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSelectedFile(null);
      setMetadata({});
      setProcessingOptions({});
      setIsUploading(false);
      setUploadProgress(0);
      setError(null);
    }
  }, [isOpen]);

  const handleFileSelect = useCallback((file) => {
    setSelectedFile(file);
    setError(null);
    
    // Set default processing options based on file type
    const defaultOptions = getDefaultProcessingOptions(file.type, disciplineConfig);
    setProcessingOptions(defaultOptions);
  }, [disciplineConfig]);

  const handleMetadataChange = useCallback((newMetadata) => {
    setMetadata(newMetadata);
  }, []);

  const handleProcessingOptionsChange = useCallback((newOptions) => {
    setProcessingOptions(newOptions);
  }, []);

  const getDefaultProcessingOptions = (fileType, config) => {
    const defaults = {
      extract_text: true,
      generate_embeddings: true,
      store_original: true
    };

    // Add discipline-specific defaults
    if (config.processingOptions) {
      Object.assign(defaults, config.processingOptions);
    }

    // File-type specific defaults
    if (fileType?.startsWith('video/')) {
      defaults.extract_audio = true;
      defaults.extract_frames = true;
      defaults.transcribe_audio = true;
    } else if (fileType?.startsWith('audio/')) {
      defaults.transcribe_audio = true;
    } else if (fileType === 'application/pdf') {
      defaults.ocr_enabled = true;
      defaults.extract_images = false;
    }

    return defaults;
  };

  const getLangChainLoaderType = (mimeType, fileExtension) => {
    const loaderMap = {
      'application/pdf': 'PyPDFLoader',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Docx2txtLoader',
      'text/csv': 'CSVLoader',
      'text/plain': 'TextLoader',
      'application/json': 'JSONLoader',
      'text/html': 'UnstructuredHTMLLoader'
    };
    
    return loaderMap[mimeType] || 'UnstructuredFileLoader';
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file to upload');
      return;
    }

    // Validate required metadata fields
    const requiredFields = Object.entries(disciplineConfig.customFields || {})
      .filter(([_, config]) => config.required)
      .map(([fieldName, _]) => fieldName);

    const missingFields = requiredFields.filter(field => !metadata[field]);
    if (missingFields.length > 0) {
      setError(`Please fill in required fields: ${missingFields.join(', ')}`);
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // Generate trace ID for LangSmith
      const traceId = uuidv4();
      const uploadSessionId = uuidv4();

      // Prepare unified metadata schema
      const unifiedMetadata = {
        // Base metadata
        id: uuidv4(),
        source: 'ui',
        timestamp: new Date().toISOString(),
        content_type: selectedFile.type,
        original_filename: selectedFile.name,
        size_bytes: selectedFile.size,
        
        // Processing context
        processing_options: processingOptions,
        
        // LangChain integration
        langchain: {
          loader_type: getLangChainLoaderType(selectedFile.type, selectedFile.name.split('.').pop()),
          chunking_strategy: 'recursive_character_text_splitter',
          embedding_model: 'text-embedding-3-small'
        },
        
        // System tracking
        trace_id: traceId,
        status: 'pending',
        
        // UI-specific metadata
        ui: {
          upload_session_id: uploadSessionId,
          user_id: 'current_user', // TODO: Get from auth context
          department: disciplineConfig.department,
          discipline_code: disciplineConfig.disciplineCode,
          ...metadata // Include all form metadata
        }
      };

      // Add media-specific metadata for video/audio files
      if (selectedFile.type.startsWith('video/') || selectedFile.type.startsWith('audio/')) {
        unifiedMetadata.media = {
          duration_seconds: null, // Will be populated during processing
          frame_rate: selectedFile.type.startsWith('video/') ? null : undefined,
          audio_transcribed: processingOptions.transcribe_audio || false,
          keyframes_extracted: processingOptions.extract_frames || false,
          transcription_confidence: null
        };
      }

      // Prepare form data for upload
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('metadata', JSON.stringify(unifiedMetadata));
      formData.append('companyId', companyId);
      formData.append('organizationId', organizationId);
      formData.append('projectId', projectId);
      formData.append('projectName', projectName);
      formData.append('discipline', disciplineConfig.disciplineCode);
      formData.append('department', disciplineConfig.department);

      // Call the upload API
      const response = await fetch('/api/process', {
        method: 'POST',
        body: formData,
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Upload failed');
      }

      const result = await response.json();
      
      // Call parent callback with result
      if (onUpload) {
        onUpload(result);
      }

      // Close modal on success
      onClose();

    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const modalStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  };

  const contentStyle = {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '24px',
    maxWidth: '600px',
    width: '90%',
    maxHeight: '90vh',
    overflow: 'auto',
    position: 'relative'
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    borderBottom: '1px solid #e9ecef',
    paddingBottom: '16px'
  };

  const titleStyle = {
    fontSize: '1.25rem',
    fontWeight: 'bold',
    color: '#333',
    margin: 0
  };

  const closeButtonStyle = {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#666',
    padding: '4px'
  };

  const errorStyle = {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '16px',
    border: '1px solid #f5c6cb'
  };

  const progressStyle = {
    width: '100%',
    height: '8px',
    backgroundColor: '#e9ecef',
    borderRadius: '4px',
    overflow: 'hidden',
    marginBottom: '16px'
  };

  const progressBarStyle = {
    height: '100%',
    backgroundColor: '#007bff',
    width: `${uploadProgress}%`,
    transition: 'width 0.3s ease'
  };

  const buttonContainerStyle = {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid #e9ecef'
  };

  const buttonStyle = {
    padding: '10px 20px',
    borderRadius: '4px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500'
  };

  const cancelButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#6c757d',
    color: 'white'
  };

  const uploadButtonStyle = {
    ...buttonStyle,
    backgroundColor: selectedFile && !isUploading ? '#007bff' : '#ccc',
    color: 'white',
    cursor: selectedFile && !isUploading ? 'pointer' : 'not-allowed'
  };

  if (!isOpen) return null;

  return (
    <div style={modalStyle} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={contentStyle}>
        <div style={headerStyle}>
          <h2 style={titleStyle}>
            Upload File - {disciplineConfig.department}
          </h2>
          <button 
            style={closeButtonStyle}
            onClick={onClose}
            disabled={isUploading}
          >
            ×
          </button>
        </div>

        {error && (
          <div style={errorStyle}>
            {error}
          </div>
        )}

        {isUploading && (
          <div style={progressStyle}>
            <div style={progressBarStyle}></div>
          </div>
        )}

        <FileDropZone
          onFileSelect={handleFileSelect}
          selectedFile={selectedFile}
          disabled={isUploading}
          acceptedTypes={disciplineConfig.acceptedFileTypes}
        />

        {selectedFile && (
          <>
            <MetadataCapture
              department={disciplineConfig.department}
              fileType={selectedFile.type}
              onMetadataChange={handleMetadataChange}
              initialMetadata={metadata}
              organizationId={organizationId}
              companyId={companyId}
              projectPhaseOptions={projectPhaseOptions}
              customFields={disciplineConfig.customFields}
              documentTypes={disciplineConfig.documentTypes}
            />

            <ProcessingOptions
              fileType={selectedFile.type}
              fileName={selectedFile.name}
              onOptionsChange={handleProcessingOptionsChange}
              initialOptions={processingOptions}
              disciplineOptions={disciplineConfig.processingOptions}
            />
          </>
        )}

        <div style={buttonContainerStyle}>
          <button
            style={cancelButtonStyle}
            onClick={onClose}
            disabled={isUploading}
          >
            Cancel
          </button>
          <button
            style={uploadButtonStyle}
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
          >
            {isUploading ? 'Uploading...' : 'Upload File'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BaseFileUploaderModal;
