import React, { useState, useCallback } from 'react';
import { useFinancialAgent } from '../llamaparser-processors/01210-invoice-processor.js';

const InvoiceUploadModal = ({ isOpen, onClose, onProcessComplete }) => {
  const [file, setFile] = useState(null);
  const [metadata, setMetadata] = useState({
    organizationName: '',
    projectName: '',
    projectNumber: ''
  });
  const [apiKey, setApiKey] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const { agent, initializeAgent, processInvoiceFromFile, saveApiKey } = useFinancialAgent();

  // Initialize agent when component mounts
  React.useEffect(() => {
    if (isOpen && !agent) {
      initializeAgent();
    }
    
    // Load saved API key
    const savedKey = localStorage.getItem('openai-api-key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, [isOpen, agent, initializeAgent]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
  };

  const handleMetadataChange = (field, value) => {
    setMetadata(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleApiKeyChange = (e) => {
    setApiKey(e.target.value);
  };

  const validateForm = () => {
    if (!file) {
      setError('Please upload an invoice file.');
      return false;
    }
    
    if (!metadata.organizationName) {
      setError('Please enter organization name.');
      return false;
    }
    
    if (!metadata.projectName) {
      setError('Please enter project name.');
      return false;
    }
    
    if (!metadata.projectNumber) {
      setError('Please enter project number.');
      return false;
    }
    
    if (!apiKey) {
      setError('Please enter your OpenAI API key.');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsProcessing(true);
    setError('');
    
    try {
      // Save API key
      saveApiKey(apiKey);
      
      // Process invoice
      const result = await processInvoiceFromFile(file, metadata);
      
      if (result) {
        setResults(result);
        if (onProcessComplete) {
          onProcessComplete(result);
        }
      } else {
        setError('Failed to process invoice. Please try again.');
      }
    } catch (err) {
      setError(`Error processing invoice: ${err.message}`);
      console.error('Invoice processing error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setMetadata({
      organizationName: '',
      projectName: '',
      projectNumber: ''
    });
    setResults(null);
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div className="modal-content" style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        maxWidth: '500px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div className="modal-header" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h2>Process Invoice</h2>
          <button 
            onClick={handleClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              padding: '0',
              margin: '0'
            }}
          >
            ×
          </button>
        </div>

        {error && (
          <div className="error-message" style={{
            backgroundColor: '#f8d7da',
            color: '#721c24',
            padding: '10px',
            borderRadius: '4px',
            marginBottom: '15px'
          }}>
            {error}
          </div>
        )}

        {results ? (
          <div className="results-section">
            <h3>Invoice Processing Results</h3>
            <div style={{ 
              backgroundColor: '#f8f9fa', 
              border: '1px solid #dee2e6', 
              borderRadius: '4px', 
              padding: '15px', 
              marginBottom: '15px' 
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Invoice Number:</td>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{results.invoiceNumber}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Service:</td>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{results.service}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Amount Due:</td>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{results.amountDue}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Invoice Date:</td>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{results.invoiceDate}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Due Date:</td>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{results.dueDate}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Status:</td>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{results.invoiceStatus}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Organization:</td>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{metadata.organizationName}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Project:</td>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{metadata.projectName}</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Project Number:</td>
                    <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>{metadata.projectNumber}</td>
                  </tr>
                  {results.storageUrl && (
                    <tr>
                      <td style={{ padding: '8px', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Storage URL:</td>
                      <td style={{ padding: '8px', border: '1px solid #dee2e6' }}>
                        <a href={results.storageUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#0066cc', textDecoration: 'none' }}>
                          View Document
                        </a>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {results.tableData && results.tableData.items && results.tableData.items.length > 0 && (
              <div style={{ 
                backgroundColor: '#f8f9fa', 
                border: '1px solid #dee2e6', 
                borderRadius: '4px', 
                padding: '15px', 
                marginTop: '15px' 
              }}>
                <h4>Itemized Details</h4>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#e9ecef' }}>
                        <th style={{ padding: '8px', border: '1px solid #dee2e6', textAlign: 'left' }}>Item Code</th>
                        <th style={{ padding: '8px', border: '1px solid #dee2e6', textAlign: 'left' }}>Description</th>
                        <th style={{ padding: '8px', border: '1px solid #dee2e6', textAlign: 'right' }}>Quantity</th>
                        <th style={{ padding: '8px', border: '1px solid #dee2e6', textAlign: 'right' }}>Unit Price</th>
                        <th style={{ padding: '8px', border: '1px solid #dee2e6', textAlign: 'right' }}>Discount</th>
                        <th style={{ padding: '8px', border: '1px solid #dee2e6', textAlign: 'right' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.tableData.items.map((item, index) => (
                        <tr key={index}>
                          <td style={{ padding: '6px', border: '1px solid #dee2e6' }}>{item.itemCode}</td>
                          <td style={{ padding: '6px', border: '1px solid #dee2e6' }}>{item.description}</td>
                          <td style={{ padding: '6px', border: '1px solid #dee2e6', textAlign: 'right' }}>{item.quantity}</td>
                          <td style={{ padding: '6px', border: '1px solid #dee2e6', textAlign: 'right' }}>{item.unitPrice}</td>
                          <td style={{ padding: '6px', border: '1px solid #dee2e6', textAlign: 'right' }}>{item.discount}</td>
                          <td style={{ padding: '6px', border: '1px solid #dee2e6', textAlign: 'right' }}>{item.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #dee2e6' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr>
                        <td style={{ padding: '4px', fontWeight: 'bold' }}>Subtotal:</td>
                        <td style={{ padding: '4px', textAlign: 'right' }}>{results.tableData.subtotal}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '4px', fontWeight: 'bold' }}>VAT (15%):</td>
                        <td style={{ padding: '4px', textAlign: 'right' }}>{results.tableData.vat}</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '4px', fontWeight: 'bold' }}>Grand Total:</td>
                        <td style={{ padding: '4px', textAlign: 'right' }}>{results.tableData.grandTotal}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="modal-actions" style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginTop: '20px' 
            }}>
              <button 
                onClick={() => setResults(null)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Process Another
              </button>
              <button 
                onClick={handleClose}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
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
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Invoice File (PDF/Image):
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                disabled={isProcessing}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px'
                }}
              />
              {file && (
                <div style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>
                  Selected: {file.name}
                </div>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Organization Name:
              </label>
              <input
                type="text"
                value={metadata.organizationName}
                onChange={(e) => handleMetadataChange('organizationName', e.target.value)}
                disabled={isProcessing}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px'
                }}
                placeholder="Enter organization name"
              />
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Project Name:
              </label>
              <input
                type="text"
                value={metadata.projectName}
                onChange={(e) => handleMetadataChange('projectName', e.target.value)}
                disabled={isProcessing}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px'
                }}
                placeholder="Enter project name"
              />
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                Project Number:
              </label>
              <input
                type="text"
                value={metadata.projectNumber}
                onChange={(e) => handleMetadataChange('projectNumber', e.target.value)}
                disabled={isProcessing}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px'
                }}
                placeholder="Enter project number"
              />
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                OpenAI API Key:
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={handleApiKeyChange}
                disabled={isProcessing}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ccc',
                  borderRadius: '4px'
                }}
                placeholder="Enter your OpenAI API key"
              />
              <div style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>
                Your API key is stored locally and never sent to any server.
              </div>
            </div>

            <div className="modal-actions" style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              marginTop: '20px' 
            }}>
              <button 
                type="button"
                onClick={handleClose}
                disabled={isProcessing}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  opacity: isProcessing ? 0.5 : 1
                }}
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={isProcessing}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  opacity: isProcessing ? 0.5 : 1
                }}
              >
                {isProcessing ? (
                  <span>
                    <span className="loading-spinner" style={{ 
                      display: 'inline-block',
                      width: '12px',
                      height: '12px',
                      border: '2px solid #fff',
                      borderLeftColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                      marginRight: '8px'
                    }}></span>
                    Processing...
                  </span>
                ) : 'Process Invoice'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default InvoiceUploadModal;
