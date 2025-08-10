import React from 'react';

const ProcessingStatus = ({ files, onRetry, onCancel, onRemove }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '✓';
      case 'processing': return '🔄';
      case 'queued': return '⏳';
      case 'failed': return '❌';
      case 'paused': return '⏸';
      default: return '📄';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#155724';
      case 'processing': return '#856404';
      case 'queued': return '#6c757d';
      case 'failed': return '#721c24';
      case 'paused': return '#495057';
      default: return '#6c757d';
    }
  };

  const containerStyle = {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '16px',
    marginTop: '15px',
    backgroundColor: '#f8f9fa'
  };

  const headerStyle = {
    fontSize: '0.9rem',
    fontWeight: 'bold',
    marginBottom: '12px',
    color: '#4169E1' // Contracts department primary color
  };

  const fileItemStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    marginBottom: '8px',
    backgroundColor: '#ffffff',
    border: '1px solid #e9ecef',
    borderRadius: '4px',
    fontSize: '0.8rem'
  };

  const fileInfoStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flex: 1
  };

  const progressBarStyle = {
    width: '100px',
    height: '6px',
    backgroundColor: '#e9ecef',
    borderRadius: '3px',
    overflow: 'hidden',
    marginRight: '10px'
  };

  const progressFillStyle = (progress) => ({
    height: '100%',
    backgroundColor: '#4169E1',
    width: `${progress}%`,
    transition: 'width 0.3s ease'
  });

  const buttonStyle = {
    padding: '4px 8px',
    fontSize: '0.7rem',
    border: '1px solid #ccc',
    borderRadius: '3px',
    backgroundColor: '#f8f9fa',
    cursor: 'pointer',
    marginLeft: '4px'
  };

  const dangerButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
    color: '#721c24'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#4169E1',
    borderColor: '#4169E1',
    color: '#ffffff'
  };

  if (!files || files.length === 0) return null;

  const completedCount = files.filter(f => f.status === 'completed').length;
  const totalCount = files.length;

  return (
    <div className="processing-status" style={containerStyle}>
      <div style={headerStyle}>
        Processing Queue: ({completedCount}/{totalCount} files)
      </div>
      
      <div className="file-list">
        {files.map((file, index) => (
          <div key={file.id || index} style={fileItemStyle}>
            <div style={fileInfoStyle}>
              <span 
                className="status-icon" 
                style={{ color: getStatusColor(file.status) }}
              >
                {getStatusIcon(file.status)}
              </span>
              <span className="file-name" style={{ fontWeight: '500' }}>
                {file.name}
              </span>
              <span className="file-status" style={{ color: getStatusColor(file.status) }}>
                {file.status === 'processing' ? 'Processing...' : 
                 file.status === 'completed' ? 'Completed' :
                 file.status === 'failed' ? 'Failed' :
                 file.status === 'queued' ? 'Queued' :
                 file.status === 'paused' ? 'Paused' : file.status}
              </span>
            </div>
            
            {file.status === 'processing' && (
              <div style={progressBarStyle}>
                <div style={progressFillStyle(file.progress || 0)}></div>
              </div>
            )}
            
            <div className="file-actions">
              {file.status === 'failed' && (
                <button 
                  style={primaryButtonStyle}
                  onClick={() => onRetry && onRetry(file.id)}
                  title="Retry processing"
                >
                  🔄 Retry
                </button>
              )}
              
              {file.status === 'processing' && (
                <button 
                  style={buttonStyle}
                  onClick={() => onCancel && onCancel(file.id)}
                  title="Pause processing"
                >
                  ⏸ Pause
                </button>
              )}
              
              {(file.status === 'queued' || file.status === 'failed') && (
                <button 
                  style={dangerButtonStyle}
                  onClick={() => onRemove && onRemove(file.id)}
                  title="Remove from queue"
                >
                  ❌ Remove
                </button>
              )}
              
              {file.status === 'completed' && (
                <button 
                  style={buttonStyle}
                  onClick={() => {/* TODO: Implement view details */}}
                  title="View details"
                >
                  📊 Details
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {files.some(f => f.status === 'processing') && (
        <div style={{ marginTop: '12px', fontSize: '0.8rem', color: '#6c757d' }}>
          Overall Progress: {Math.round((completedCount / totalCount) * 100)}%
        </div>
      )}
    </div>
  );
};

export default ProcessingStatus;
