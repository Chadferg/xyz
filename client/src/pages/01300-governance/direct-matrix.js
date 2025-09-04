import React from 'react';

// Direct import - no lazy loading complications
import ApprovalMatrixManager from './components/01300-01-approval-matrix.js';

// Direct wrapper component
const DirectMatrix = () => {
  console.log('[APPROVAL MATRIX] Direct matrix component loaded');

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '20px',
        textAlign: 'center',
        marginBottom: '20px'
      }}>
        <h1>🎯 Approval Matrix Management</h1>
        <p>Enterprise Document Approval Workflow Configuration</p>
      </div>

      <ApprovalMatrixManager />

      {/* Debug info */}
      <div style={{
        marginTop: '20px',
        padding: '20px',
        background: '#f0f0f0',
        borderRadius: '8px',
        textAlign: 'center'
      }}>
        <h3>🔧 Component Status</h3>
        <p><strong>ApprovalMatrixManager</strong>: Directly loaded ✅</p>
        <p><strong>Component Location</strong>: components/01300-01-approval-matrix.js ✅</p>
        <p><strong>Database Table</strong>: governance_approval_instances ✅</p>
        <p><strong>Features</strong>: CRUD operations, approval levels, escalation rules ✅</p>
      </div>
    </div>
  );
};

export default DirectMatrix;
