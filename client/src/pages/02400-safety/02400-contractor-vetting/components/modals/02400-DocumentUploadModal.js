import React, { useState, useRef, useEffect } from "react";
import documentUploadService from "../services/02400-document-upload-service.js";

/**
 * @component DocumentUploadModal
 * @description Modal component for uploading documents in the Contractor Vetting System
 * 
 * Features:
 * - Drag and drop file upload
 * - File validation with detailed feedback
 * - Progress tracking
 * - Multiple file support
 * - Comprehensive logging
 * - Responsive design
 */

const DocumentUploadModal = ({ 
  show, 
  onHide, 
  onUploadComplete, 
  sectionName, 
  contractorName,
  projectId 
}) => {
  const [files, setFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResults, setUploadResults] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Initialize document upload service
  useEffect(() => {
    const initService = async () => {
      try {
        console.log('[DocumentUploadModal] Initializing document upload service...');
        await documentUploadService.initialize();
        console.log('[DocumentUploadModal] Document upload service initialized');
      } catch (error) {
        console.error('[DocumentUploadModal] Failed to initialize document upload service:', error);
      }
    };

    if (show) {
      initService();
    }
  }, [show]);

  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  // Handle file selection
  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  // Process selected files
  const handleFiles = (fileList) => {
    console.log(`[DocumentUploadModal] Processing ${fileList.length} files`);
    
    const newFiles = Array.from(fileList).map(file => ({
      file: file,
      id: `${file.name}-${file.size}-${Date.now()}`,
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'pending', // pending, uploading, completed, error
      progress: 0,
      error: null
    }));

    setFiles(prev => [...prev, ...newFiles]);
  };

  // Remove file from list
  const removeFile = (fileId) => {
    console.log(`[DocumentUploadModal] Removing file: ${fileId}`);
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  // Upload all files
  const uploadFiles = async () => {
    if (files.length === 0) {
      console.warn('[DocumentUploadModal] No files to upload');
      return;
    }

    console.log(`[DocumentUploadModal] Starting upload of ${files.length} files`);
    setIsUploading(true);
    setUploadProgress(0);
    setUploadResults([]);

    try {
      const results = [];
      
      for (let i = 0; i < files.length; i++) {
        const fileObj = files[i];
        console.log(`[DocumentUploadModal] Uploading file ${i + 1}/${files.length}: ${fileObj.name}`);
        
        // Update file status
        setFiles(prev => prev.map(f => 
          f.id === fileObj.id 
            ? { ...f, status: 'uploading', progress: 0 }
            : f
        ));

        // Upload file with metadata
        const metadata = {
          sectionName: sectionName,
          contractorName: contractorName,
          projectId: projectId,
          originalName: fileObj.name
        };

        const result = await documentUploadService.uploadDocument(fileObj.file, metadata);
        
        // Update file status based on result
        if (result.success) {
          setFiles(prev => prev.map(f => 
            f.id === fileObj.id 
              ? { ...f, status: 'completed', progress: 100, result: result.data }
              : f
          ));
          
          results.push({
            fileName: fileObj.name,
            success: true,
            data: result.data
          });
          
          console.log(`[DocumentUploadModal] File uploaded successfully: ${fileObj.name}`);
        } else {
          setFiles(prev => prev.map(f => 
            f.id === fileObj.id 
              ? { ...f, status: 'error', error: result.error }
              : f
          ));
          
          results.push({
            fileName: fileObj.name,
            success: false,
            error: result.error
          });
          
          console.error(`[DocumentUploadModal] File upload failed: ${fileObj.name}`, result.error);
        }

        // Update overall progress
        const progress = Math.round(((i + 1) / files.length) * 100);
        setUploadProgress(progress);
      }

      setUploadResults(results);
      
      // Call completion callback
      if (onUploadComplete) {
        onUploadComplete(results);
      }
      
      console.log('[DocumentUploadModal] All files uploaded');
      
    } catch (error) {
      console.error('[DocumentUploadModal] Upload process failed:', error);
      // Update all remaining files as failed
      setFiles(prev => prev.map(f => 
        f.status === 'pending' || f.status === 'uploading'
          ? { ...f, status: 'error', error: error.message }
          : f
      ));
    } finally {
      setIsUploading(false);
    }
  };

  // Clear all files
  const clearFiles = () => {
    console.log('[DocumentUploadModal] Clearing all files');
    setFiles([]);
    setUploadResults([]);
    setUploadProgress(0);
  };

  // Close modal and reset state
  const handleClose = () => {
    console.log('[DocumentUploadModal] Closing modal');
    clearFiles();
    if (onHide) onHide();
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get file status icon
  const getFileStatusIcon = (status) => {
    switch (status) {
      case 'uploading':
        return '⏳';
      case 'completed':
        return '✅';
      case 'error':
        return '❌';
      default:
        return '📄';
    }
  };

  // Get file status text
  const getFileStatusText = (status) => {
    switch (status) {
      case 'uploading':
        return 'Uploading...';
      case 'completed':
        return 'Uploaded';
      case 'error':
        return 'Failed';
      default:
        return 'Pending';
    }
  };

  if (!show) {
    return null;
  }

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}
    >
      <div 
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          maxWidth: '600px',
          width: '90%',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
        onDragEnter={handleDrag}
      >
        {/* Modal Header */}
        <div 
          style={{
            padding: '16px 24px',
            borderBottom: '1px solid #eee',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <h5 style={{ margin: 0, fontSize: '18px', fontWeight: '500' }}>
            Upload Documents - {sectionName}
          </h5>
          <button
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#999'
            }}
          >
            ×
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px' }}>
          {/* Drag and Drop Area */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${dragActive ? '#007bff' : '#ddd'}`,
              borderRadius: '4px',
              padding: '32px',
              textAlign: 'center',
              backgroundColor: dragActive ? '#f8f9fa' : '#fafafa',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              marginBottom: '24px'
            }}
          >
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>
              {dragActive ? '📂' : '📁'}
            </div>
            <p style={{ margin: '0 0 16px 0', color: '#666' }}>
              <strong>Drag and drop files here</strong>
            </p>
            <p style={{ margin: '0 0 16px 0', color: '#999', fontSize: '14px' }}>
              or click to browse files
            </p>
            <p style={{ margin: 0, color: '#999', fontSize: '12px' }}>
              Supports PDF, Word, images. Max 10MB per file.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '12px'
              }}>
                <h6 style={{ margin: 0, fontSize: '14px', color: '#333' }}>
                  Selected Files ({files.length})
                </h6>
                <button
                  onClick={clearFiles}
                  style={{
                    background: 'none',
                    border: '1px solid #6c757d',
                    borderRadius: '4px',
                    padding: '4px 8px',
                    fontSize: '12px',
                    color: '#6c757d',
                    cursor: 'pointer'
                  }}
                >
                  Clear All
                </button>
              </div>
              
              <div style={{ 
                maxHeight: '200px', 
                overflowY: 'auto',
                border: '1px solid #eee',
                borderRadius: '4px'
              }}>
                {files.map((fileObj) => (
                  <div
                    key={fileObj.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '12px',
                      borderBottom: '1px solid #f5f5f5',
                      backgroundColor: fileObj.status === 'error' ? '#fff5f5' : 'white'
                    }}
                  >
                    <div style={{ 
                      fontSize: '20px', 
                      marginRight: '12px',
                      color: fileObj.status === 'error' ? '#dc3545' : '#666'
                    }}>
                      {getFileStatusIcon(fileObj.status)}
                    </div>
                    
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '4px'
                      }}>
                        <div style={{ 
                          fontSize: '14px', 
                          fontWeight: '500',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {fileObj.name}
                        </div>
                        <div style={{ 
                          fontSize: '12px', 
                          color: fileObj.status === 'error' ? '#dc3545' : '#666'
                        }}>
                          {getFileStatusText(fileObj.status)}
                        </div>
                      </div>
                      
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          {formatFileSize(fileObj.size)}
                        </div>
                        {fileObj.status !== 'completed' && (
                          <button
                            onClick={() => removeFile(fileObj.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#dc3545',
                              fontSize: '16px',
                              cursor: 'pointer',
                              padding: '2px'
                            }}
                          >
                            ×
                          </button>
                        )}
                      </div>
                      
                      {fileObj.error && (
                        <div style={{ 
                          fontSize: '12px', 
                          color: '#dc3545',
                          marginTop: '4px'
                        }}>
                          {fileObj.error}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upload Progress */}
          {isUploading && (
            <div style={{ marginBottom: '24px' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <span style={{ fontSize: '14px', color: '#333' }}>
                  Uploading files...
                </span>
                <span style={{ fontSize: '14px', color: '#333' }}>
                  {uploadProgress}%
                </span>
              </div>
              <div style={{
                width: '100%',
                height: '8px',
                backgroundColor: '#e9ecef',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div
                  style={{
                    width: `${uploadProgress}%`,
                    height: '100%',
                    backgroundColor: '#007bff',
                    transition: 'width 0.3s ease'
                  }}
                ></div>
              </div>
            </div>
          )}

          {/* Upload Results */}
          {uploadResults.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h6 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#333' }}>
                Upload Results
              </h6>
              <div style={{ 
                maxHeight: '150px', 
                overflowY: 'auto',
                border: '1px solid #eee',
                borderRadius: '4px'
              }}>
                {uploadResults.map((result, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '12px',
                      borderBottom: '1px solid #f5f5f5'
                    }}
                  >
                    <div style={{ 
                      fontSize: '16px', 
                      marginRight: '12px',
                      color: result.success ? '#28a745' : '#dc3545'
                    }}>
                      {result.success ? '✅' : '❌'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ 
                        fontSize: '14px', 
                        fontWeight: '500',
                        marginBottom: '4px'
                      }}>
                        {result.fileName}
                      </div>
                      <div style={{ 
                        fontSize: '12px', 
                        color: result.success ? '#28a745' : '#dc3545'
                      }}>
                        {result.success ? 'Successfully uploaded' : result.error}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: '12px'
          }}>
            <button
              onClick={handleClose}
              disabled={isUploading}
              style={{
                padding: '8px 16px',
                borderRadius: '4px',
                border: '1px solid #6c757d',
                backgroundColor: '#6c757d',
                color: 'white',
                cursor: isUploading ? 'not-allowed' : 'pointer',
                fontSize: '14px'
              }}
            >
              Cancel
            </button>
            
            <button
              onClick={uploadFiles}
              disabled={files.length === 0 || isUploading}
              style={{
                padding: '8px 16px',
                borderRadius: '4px',
                border: '1px solid #007bff',
                backgroundColor: files.length === 0 || isUploading ? '#6c757d' : '#007bff',
                color: 'white',
                cursor: files.length === 0 || isUploading ? 'not-allowed' : 'pointer',
                fontSize: '14px'
              }}
            >
              {isUploading ? `Uploading... (${uploadProgress}%)` : 'Upload Files'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentUploadModal;
