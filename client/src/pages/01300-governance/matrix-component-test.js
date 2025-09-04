// ============================================================================
// MATRIX COMPONENT DIRECT TEST
// Direct component test to bypass routing issues
// ============================================================================

import React from 'react';

// Directly import the ApprovalMatrixManager component
const ApprovalMatrixManager = React.lazy(() =>
  import('./components/01300-01-approval-matrix.js').catch(() => {
    return {
      default: () => (
        <div style={{padding: '20px', textAlign: 'center'}}>
          <h2>❌ Component Import Failed</h2>
          <p>Could not load ApprovalMatrixManager component</p>
          <p>Location: client/src/pages/01300-governance/components/01300-01-approval-matrix.js</p>
          <a href="/#/governance" style={{color: 'blue'}}>← Back to Governance</a>
        </div>
      )
    };
  })
);

const MatrixTestComponent = () => {
  return (
    <React.Suspense fallback={
      <div style={{padding: '20px', textAlign: 'center'}}>
        <h2>Loading Approval Matrix...</h2>
        <div style={{border: '4px solid #f3f3f3', borderTop: '4px solid #3498db', borderRadius: '50%', width: '50px', height: '50px', animation: 'spin 2s linear infinite', display: 'inline-block'}}></div>
      </div>
    }>
      <ApprovalMatrixManager />
    </React.Suspense>
  );
};

export default MatrixTestComponent;
