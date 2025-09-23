// Placeholder SalesDashboardModal for sales page
// This is a temporary placeholder - needs proper implementation

import React from 'react';

export const SalesDashboardModal = ({ show, onHide, modalProps = {} }) => {
  if (!show) return null;
  
  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
      onClick={onHide}
    >
      <div 
        style={{
          background: 'white',
          padding: '20px',
          borderRadius: '8px',
          minWidth: '400px',
          maxWidth: '90vw'
        }}
        onClick={e => e.stopPropagation()}
      >
        <h3>Sales Dashboard</h3>
        <p>Sales Dashboard Modal - Coming Soon!</p>
        <button 
          onClick={onHide}
          style={{
            padding: '10px 20px',
            background: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
};
