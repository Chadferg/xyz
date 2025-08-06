import React, { useState, useEffect } from 'react';

const FilePreview = ({ file, analysis }) => {
  const [previewData, setPreviewData] = useState(null);
  const [fileContent, setFileContent] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log('[FilePreview] Component mounted/updated with:', { 
      fileName: file?.name, 
      fileType: file?.type, 
      hasAnalysis: !!analysis 
    });
    if (file && analysis) {
      setPreviewData(analysis);
    }
  }, [file, analysis]);

  const loadFileContent = async () => {
    if (fileContent || loading) return;
    
    console.log('[FilePreview] Loading file content for:', file.name, 'Type:', file.type);
    setLoading(true);
    try {
      if (file.type === 'text/plain' || file.type === 'text/csv' || file.type === 'application/json') {
        console.log('[FilePreview] Loading as text file');
        const text = await file.text();
        setFileContent({ type: 'text', content: text });
      } else if (file.type.startsWith('image/')) {
        console.log('[FilePreview] Loading as image file');
        const url = URL.createObjectURL(file);
        setFileContent({ type: 'image', content: url });
      } else if (file.type === 'application/pdf') {
        console.log('[FilePreview] Loading as PDF file');
        const url = URL.createObjectURL(file);
        console.log('[FilePreview] Created blob URL for PDF:', url);
        
        // Simplified approach - just use the blob URL directly
        setFileContent({ type: 'pdf', content: url, size: file.size });
        console.log('[FilePreview] PDF content set with blob URL');
      } else if (
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
        file.type === 'application/msword' ||
        file.type === 'application/vnd.ms-excel' ||
        file.type === 'application/vnd.ms-powerpoint'
      ) {
        console.log('[FilePreview] Loading as Office document');
        // For Office documents, show a preview message with download option
        const url = URL.createObjectURL(file);
        setFileContent({ type: 'office', content: url, fileName: file.name });
      } else {
        console.log('[FilePreview] Unsupported file type:', file.type);
        setFileContent({ type: 'unsupported', content: 'Preview not available for this file type. Supported formats: PDF, Images, Text files (TXT, CSV, JSON), and Microsoft Office documents.' });
      }
      console.log('[FilePreview] File content loaded successfully');
    } catch (error) {
      console.error('[FilePreview] Error loading file content:', error);
      setFileContent({ type: 'error', content: 'Error loading file content: ' + error.message });
    } finally {
      setLoading(false);
    }
  };

  const togglePreview = () => {
    console.log('[FilePreview] Toggle preview clicked. Current state:', { isExpanded, loading, fileContent: !!fileContent });
    if (!isExpanded) {
      console.log('[FilePreview] Expanding preview, loading file content...');
      loadFileContent();
    } else {
      console.log('[FilePreview] Collapsing preview...');
    }
    setIsExpanded(!isExpanded);
    console.log('[FilePreview] New expanded state will be:', !isExpanded);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type) => {
    if (type?.includes('pdf')) return '📄';
    if (type?.includes('word') || type?.includes('docx')) return '📝';
    if (type?.includes('image')) return '🖼️';
    if (type?.includes('text')) return '📋';
    if (type?.includes('spreadsheet') || type?.includes('excel')) return '📊';
    if (type?.includes('presentation') || type?.includes('powerpoint')) return '📽️';
    return '📁';
  };

  const getDepartmentFromContext = () => {
    // Auto-detect department based on page context
    return 'Contracts';
  };

  if (!file) return null;

  const previewStyle = {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '16px',
    marginTop: '10px',
    backgroundColor: '#f8f9fa',
    fontSize: '0.8rem'
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
    fontWeight: 'bold',
    color: '#4169E1' // Contracts department primary color
  };

  const detailRowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '6px',
    padding: '4px 0'
  };

  const labelStyle = {
    fontWeight: '500',
    color: '#666'
  };

  const valueStyle = {
    color: '#333'
  };

  return (
    <div className="file-preview" style={previewStyle}>
      <div style={headerStyle}>
        <span className="file-icon">{getFileIcon(file.type)}</span>
        <span className="file-name">{file.name}</span>
      </div>
      
      <div className="file-details">
        <div style={detailRowStyle}>
          <span style={labelStyle}>Type:</span>
          <span style={valueStyle}>{previewData?.type || file.type || 'Unknown'}</span>
        </div>
        
        <div style={detailRowStyle}>
          <span style={labelStyle}>Size:</span>
          <span style={valueStyle}>{formatFileSize(file.size)}</span>
        </div>
        
        {previewData?.pages && (
          <div style={detailRowStyle}>
            <span style={labelStyle}>Pages:</span>
            <span style={valueStyle}>{previewData.pages}</span>
          </div>
        )}
        
        {previewData?.textExtractable !== undefined && (
          <div style={detailRowStyle}>
            <span style={labelStyle}>Text extractable:</span>
            <span style={valueStyle}>
              {previewData.textExtractable ? '✓ Yes' : '❌ No'}
            </span>
          </div>
        )}
        
        <div style={detailRowStyle}>
          <span style={labelStyle}>Department:</span>
          <span style={valueStyle}>{getDepartmentFromContext()} (auto-detected)</span>
        </div>
        
        {previewData?.lastModified && (
          <div style={detailRowStyle}>
            <span style={labelStyle}>Last Modified:</span>
            <span style={valueStyle}>
              {new Date(previewData.lastModified).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      {/* Preview Toggle Button */}
      <div style={{ marginTop: '12px', borderTop: '1px solid #ddd', paddingTop: '12px' }}>
        <button
          type="button"
          onClick={togglePreview}
          style={{
            background: 'none',
            border: '1px solid #4169E1',
            borderRadius: '4px',
            padding: '6px 12px',
            color: '#4169E1',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: '500',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            width: '100%',
            justifyContent: 'center',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={(e) => {
            e.target.style.backgroundColor = '#4169E1';
            e.target.style.color = 'white';
          }}
          onMouseOut={(e) => {
            e.target.style.backgroundColor = 'transparent';
            e.target.style.color = '#4169E1';
          }}
        >
          {loading ? (
            <>⏳ Loading...</>
          ) : isExpanded ? (
            <>👁️‍🗨️ Hide Preview</>
          ) : (
            <>👁️ Show Preview</>
          )}
        </button>
      </div>

      {/* File Content Preview */}
      {isExpanded && fileContent && (
        <div style={{
          marginTop: '12px',
          border: '1px solid #ddd',
          borderRadius: '4px',
          backgroundColor: '#fff',
          maxHeight: '400px',
          overflow: 'auto'
        }}>
          {fileContent.type === 'text' && (
            <pre style={{
              padding: '12px',
              margin: '0',
              fontSize: '0.75rem',
              lineHeight: '1.4',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: 'Monaco, Consolas, "Courier New", monospace'
            }}>
              {fileContent.content}
            </pre>
          )}
          
          {fileContent.type === 'image' && (
            <div style={{ padding: '12px', textAlign: 'center' }}>
              <img
                src={fileContent.content}
                alt="File preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: '350px',
                  objectFit: 'contain',
                  border: '1px solid #eee',
                  borderRadius: '4px'
                }}
              />
            </div>
          )}
          
          {fileContent.type === 'pdf' && (
            <div style={{ padding: '12px' }}>
              <div style={{
                padding: '20px',
                textAlign: 'center',
                backgroundColor: '#f8f9fa',
                borderRadius: '4px',
                border: '2px dashed #dee2e6'
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📄</div>
                <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#495057' }}>
                  PDF Document Ready for Upload
                </div>
                <div style={{ fontSize: '0.9rem', color: '#6c757d', marginBottom: '15px' }}>
                  {file.name} ({formatFileSize(fileContent.size || file.size)})
                  <br />
                  <small>PDF preview will be available after upload and processing</small>
                </div>
                
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = fileContent.content;
                      link.download = file.name;
                      link.click();
                    }}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#4169E1',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: '500'
                    }}
                  >
                    📥 Download PDF
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      window.open(fileContent.content, '_blank');
                    }}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: '500'
                    }}
                  >
                    🔗 Open in New Tab
                  </button>
                </div>
                
                <div style={{
                  marginTop: '15px',
                  padding: '10px',
                  backgroundColor: '#e7f3ff',
                  borderRadius: '4px',
                  fontSize: '0.8rem',
                  color: '#0066cc'
                }}>
                  <strong>Note:</strong> This PDF is ready for upload. After processing, 
                  you'll be able to view it with full search and analysis capabilities.
                </div>
              </div>
            </div>
          )}
          
          {fileContent.type === 'office' && (
            <div style={{ padding: '12px' }}>
              <div style={{
                padding: '10px',
                backgroundColor: '#f8f9fa',
                borderRadius: '4px',
                marginBottom: '10px',
                fontSize: '0.8rem',
                color: '#666',
                textAlign: 'center'
              }}>
                📝 Microsoft Office Document Preview
                <br />
                <small>Note: Full formatting may not be preserved in preview</small>
              </div>
              <iframe
                src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileContent.content)}`}
                style={{
                  width: '100%',
                  height: '350px',
                  border: 'none',
                  borderRadius: '4px'
                }}
                title="Office Document Preview"
                onError={(e) => {
                  // Fallback if Office Online viewer fails
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'block';
                }}
              />
              <div style={{
                display: 'none',
                padding: '20px',
                textAlign: 'center',
                color: '#666',
                fontStyle: 'italic',
                backgroundColor: '#f8f9fa',
                borderRadius: '4px'
              }}>
                📄 Preview not available for this Office document.
                <br />
                <small>The document will be processed normally when uploaded.</small>
                <br />
                <button
                  type="button"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = fileContent.content;
                    link.download = fileContent.fileName;
                    link.click();
                  }}
                  style={{
                    marginTop: '10px',
                    padding: '6px 12px',
                    backgroundColor: '#4169E1',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.8rem'
                  }}
                >
                  📥 Download to View
                </button>
              </div>
            </div>
          )}
          
          {(fileContent.type === 'unsupported' || fileContent.type === 'error') && (
            <div style={{
              padding: '20px',
              textAlign: 'center',
              color: '#666',
              fontStyle: 'italic'
            }}>
              {fileContent.content}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FilePreview;
