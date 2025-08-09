import React from 'react';

const ValidationIndicator = ({ status, message }) => {
  const styles = {
    valid: { 
      color: '#155724', 
      backgroundColor: '#d4edda',
      border: '1px solid #c3e6cb',
      borderRadius: '4px',
      padding: '8px 12px',
      fontSize: '0.8rem',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginTop: '5px'
    },
    invalid: { 
      color: '#721c24', 
      backgroundColor: '#f8d7da',
      border: '1px solid #f5c6cb',
      borderRadius: '4px',
      padding: '8px 12px',
      fontSize: '0.8rem',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginTop: '5px'
    },
    checking: { 
      color: '#856404', 
      backgroundColor: '#fff3cd',
      border: '1px solid #ffeaa7',
      borderRadius: '4px',
      padding: '8px 12px',
      fontSize: '0.8rem',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginTop: '5px'
    }
  };

  const getIcon = () => {
    switch (status) {
      case 'valid': return '✓';
      case 'invalid': return '❌';
      case 'checking': return '🔄';
      default: return '';
    }
  };

  if (!status || !message) return null;

  return (
    <div className="validation-indicator" style={styles[status]}>
      <span className="validation-icon">{getIcon()}</span>
      <span className="validation-message">{message}</span>
    </div>
  );
};

export default ValidationIndicator;
