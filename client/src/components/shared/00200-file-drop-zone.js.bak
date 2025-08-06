import React, { useState, useCallback } from 'react';

const FileDropZone = ({ 
  onFileSelect, 
  selectedFile, 
  disabled = false,
  acceptedTypes = []
}) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      const file = files[0];
      if (isFileTypeAccepted(file, acceptedTypes)) {
        onFileSelect(file);
      } else {
        alert(`File type not supported. Accepted types: ${getAcceptedTypesString(acceptedTypes)}`);
      }
    }
  }, [onFileSelect, disabled, acceptedTypes]);

  const handleFileInputChange = useCallback((e) => {
    if (disabled) return;

    const files = Array.from(e.target.files);
    if (files.length > 0) {
      const file = files[0];
      if (isFileTypeAccepted(file, acceptedTypes)) {
        onFileSelect(file);
      } else {
        alert(`File type not supported. Accepted types: ${getAcceptedTypesString(acceptedTypes)}`);
      }
    }
  }, [onFileSelect, disabled, acceptedTypes]);

  const isFileTypeAccepted = (file, acceptedTypes) => {
    if (!acceptedTypes || acceptedTypes.length === 0) {
      return true; // Accept all types if none specified
    }

    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    const mimeType = file.type.toLowerCase();

    return acceptedTypes.some(type => {
      if (type.startsWith('.')) {
        return fileExtension === type.toLowerCase();
      } else if (type.includes('/')) {
        return mimeType === type.toLowerCase() || mimeType.startsWith(type.toLowerCase());
      } else {
        return mimeType.includes(type.toLowerCase());
      }
    });
  };

  const getAcceptedTypesString = (acceptedTypes) => {
    if (!acceptedTypes || acceptedTypes.length === 0) {
      return 'All file types';
    }
    return acceptedTypes.join(', ');
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName) => {
    const extension = fileName.split('.').pop().toLowerCase();
    const iconMap = {
      pdf: '📄',
      doc: '📝',
      docx: '📝',
      txt: '📄',
      csv: '📊',
      xls: '📊',
      xlsx: '📊',
      jpg: '🖼️',
      jpeg: '🖼️',
      png: '🖼️',
      gif: '🖼️',
      mp4: '🎥',
      avi: '🎥',
      mov: '🎥',
      mp3: '🎵',
      wav: '🎵',
      json: '📋',
      html: '🌐',
      zip: '📦',
      rar: '📦'
    };
    return iconMap[extension] || '📄';
  };

  const containerStyle = {
    border: `2px dashed ${isDragOver ? '#007bff' : disabled ? '#ccc' : '#dee2e6'}`,
    borderRadius: '8px',
    padding: '40px 20px',
    textAlign: 'center',
    backgroundColor: isDragOver ? '#f8f9fa' : disabled ? '#f8f9fa' : 'white',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.3s ease',
    marginBottom: '20px',
    position: 'relative'
  };

  const iconStyle = {
    fontSize: '48px',
    marginBottom: '16px',
    opacity: disabled ? 0.5 : 1
  };

  const textStyle = {
    fontSize: '16px',
    color: disabled ? '#6c757d' : '#495057',
    marginBottom: '8px'
  };

  const subtextStyle = {
    fontSize: '14px',
    color: '#6c757d',
    marginBottom: '16px'
  };

  const buttonStyle = {
    backgroundColor: disabled ? '#6c757d' : '#007bff',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: '14px',
    fontWeight: '500'
  };

  const hiddenInputStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0,
    cursor: disabled ? 'not-allowed' : 'pointer'
  };

  const selectedFileStyle = {
    backgroundColor: '#e7f3ff',
    border: '1px solid #007bff',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  };

  const fileInfoStyle = {
    flex: 1,
    textAlign: 'left'
  };

  const fileNameStyle = {
    fontSize: '14px',
    fontWeight: '500',
    color: '#333',
    marginBottom: '4px'
  };

  const fileSizeStyle = {
    fontSize: '12px',
    color: '#6c757d'
  };

  const removeButtonStyle = {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    padding: '4px 8px',
    cursor: 'pointer',
    fontSize: '12px'
  };

  if (selectedFile) {
    return (
      <div style={selectedFileStyle}>
        <div style={{ fontSize: '24px' }}>
          {getFileIcon(selectedFile.name)}
        </div>
        <div style={fileInfoStyle}>
          <div style={fileNameStyle}>{selectedFile.name}</div>
          <div style={fileSizeStyle}>
            {formatFileSize(selectedFile.size)} • {selectedFile.type || 'Unknown type'}
          </div>
        </div>
        {!disabled && (
          <button
            style={removeButtonStyle}
            onClick={() => onFileSelect(null)}
            type="button"
          >
            Remove
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      style={containerStyle}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        style={hiddenInputStyle}
        onChange={handleFileInputChange}
        disabled={disabled}
        accept={acceptedTypes.length > 0 ? acceptedTypes.join(',') : undefined}
      />
      
      <div style={iconStyle}>📁</div>
      
      <div style={textStyle}>
        {isDragOver ? 'Drop file here' : 'Drag and drop a file here'}
      </div>
      
      <div style={subtextStyle}>
        or
      </div>
      
      <button
        type="button"
        style={buttonStyle}
        disabled={disabled}
        onClick={(e) => {
          e.preventDefault();
          if (!disabled) {
            e.target.parentElement.querySelector('input[type="file"]').click();
          }
        }}
      >
        Choose File
      </button>
      
      {acceptedTypes.length > 0 && (
        <div style={{ ...subtextStyle, marginTop: '12px' }}>
          Accepted types: {getAcceptedTypesString(acceptedTypes)}
        </div>
      )}
    </div>
  );
};

export default FileDropZone;
