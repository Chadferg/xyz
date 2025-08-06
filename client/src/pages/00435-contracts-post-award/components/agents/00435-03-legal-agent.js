import React, { useState } from 'react';
import { useModal } from '@components/modal/hooks/0170-useModal';

const LegalAgent = ({ contractId, documentContext }) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLegalAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/langchain/00435/legal', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          contractId,
          documentContext,
          agentType: 'legal'
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
      console.error('Legal analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="legal-agent-container">
      <h3>Legal Contract Analysis</h3>
      <p>Analyze contract terms, identify risks, and provide legal insights.</p>
      
      <button 
        onClick={handleLegalAnalysis} 
        disabled={loading}
        className="legal-analyze-btn"
      >
        {loading ? 'Analyzing...' : 'Analyze Contract'}
      </button>
      
      {error && (
        <div className="error-message">
          <p>Error: {error}</p>
        </div>
      )}
      
      {result && (
        <div className="legal-results">
          <h4>Analysis Results</h4>
          <div className="legal-summary">
            <strong>Summary:</strong> {result.summary}
          </div>
          {result.risks && (
            <div className="legal-risks">
              <strong>Identified Risks:</strong>
              <ul>
                {result.risks.map((risk, index) => (
                  <li key={index}>{risk}</li>
                ))}
              </ul>
            </div>
          )}
          {result.recommendations && (
            <div className="legal-recommendations">
              <strong>Recommendations:</strong>
              <ul>
                {result.recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LegalAgent;
