import React, { useState, useEffect } from 'react';

const VoiceCallModal = ({ show, onHide, supplier, onCallComplete }) => {
  const [callPurpose, setCallPurpose] = useState('');
  const [callNotes, setCallNotes] = useState('');
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [availableDocuments, setAvailableDocuments] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [documentSearchTerm, setDocumentSearchTerm] = useState('');

  useEffect(() => {
    if (show) {
      resetForm();
      loadAvailableDocuments();
    }
  }, [show]);

  const resetForm = () => {
    setCallPurpose('');
    setCallNotes('');
    setSelectedDocuments([]);
    setUploadedFiles([]);
    setError('');
    setSuccess('');
    setDocumentSearchTerm('');
  };

  const loadAvailableDocuments = async () => {
    try {
      setIsLoading(true);
      const mockDocuments = [
        { id: 'doc1', title: 'Contract Agreement', type: 'PDF', date: '2024-01-15' },
        { id: 'doc2', title: 'Supplier Evaluation', type: 'DOCX', date: '2024-02-20' },
        { id: 'doc3', title: 'Quality Standards', type: 'PDF', date: '2024-03-10' },
        { id: 'doc4', title: 'Payment Terms', type: 'PDF', date: '2024-01-20' },
        { id: 'doc5', title: 'Delivery Schedule', type: 'DOCX', date: '2024-02-15' },
        { id: 'doc6', title: 'Service Level Agreement', type: 'PDF', date: '2024-03-05' },
        { id: 'doc7', title: 'Warranty Terms', type: 'DOCX', date: '2024-01-25' },
        { id: 'doc8', title: 'Technical Specifications', type: 'PDF', date: '2024-02-10' },
        { id: 'doc9', title: 'Compliance Certificate', type: 'PDF', date: '2024-03-15' },
        { id: 'doc10', title: 'Insurance Documentation', type: 'DOCX', date: '2024-01-30' },
      ];
      setAvailableDocuments(mockDocuments);
    } catch (error) {
      setError('Failed to load documents');
      console.error('Document load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDocuments = availableDocuments.filter(doc =>
    doc.title.toLowerCase().includes(documentSearchTerm.toLowerCase()) ||
    doc.type.toLowerCase().includes(documentSearchTerm.toLowerCase()) ||
    doc.date.toLowerCase().includes(documentSearchTerm.toLowerCase())
  );

  const handleDocumentSelection = (docId, isSelected) => {
    if (isSelected) {
      setSelectedDocuments(prev => [...prev, docId]);
    } else {
      setSelectedDocuments(prev => prev.filter(id => id !== docId));
    }
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    const newFiles = files.map(file => ({
      id: `upload_${Date.now()}_${Math.random()}`,
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'pending'
    }));
    setUploadedFiles(prev => [...prev, ...newFiles]);
  };

  const removeUploadedFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!callPurpose) {
      setError('Please select a call purpose');
      return;
    }

    try {
      setIsLoading(true);
      
      const callData = {
        supplierId: supplier?.id,
        supplierName: supplier?.name,
        callPurpose,
        callNotes,
        selectedDocuments,
        uploadedFiles: uploadedFiles.map(f => ({
          name: f.name,
          size: f.size,
          type: f.type
        }))
      };

      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const response = {
        success: true,
        callId: `call_${Date.now()}`,
        duration: Math.floor(Math.random() * 300) + 60
      };

      setSuccess('Voice call initiated successfully');
      
      if (onCallComplete) {
        onCallComplete({
          ...response,
          supplierName: supplier?.name
        });
      }

      setTimeout(() => {
        onHide();
      }, 2000);

    } catch (error) {
      setError('Failed to initiate voice call');
      console.error('Voice call error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div style={{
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
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '24px',
        width: '90%',
        maxWidth: '600px',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          paddingBottom: '16px',
          borderBottom: '1px solid #eee'
        }}>
          <h3 style={{ margin: 0 }}>Initiate Voice Call</h3>
          <button
            onClick={onHide}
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

        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 8px 0' }}>Supplier Details</h4>
          <div style={{ padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
            <p style={{ margin: '4px 0' }}>
              <strong>Name:</strong> {supplier?.name || 'N/A'}
            </p>
            <p style={{ margin: '4px 0' }}>
              <strong>Contact:</strong> {supplier?.contact_person || 'N/A'}
            </p>
            <p style={{ margin: '4px 0' }}>
              <strong>Phone:</strong> {supplier?.phone ? (
                <a href={`tel:${supplier.phone}`} style={{ color: '#007bff', textDecoration: 'none' }}>
                  {supplier.phone}
                </a>
              ) : 'N/A'}
            </p>
          </div>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#f8d7da',
            color: '#721c24',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '16px',
            border: '1px solid #f5c6cb'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{
            backgroundColor: '#d4edda',
            color: '#155724',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '16px',
            border: '1px solid #c3e6cb'
          }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              Call Purpose *
            </label>
            <select
              value={callPurpose}
              onChange={(e) => setCallPurpose(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px'
              }}
              required
            >
              <option value="">Select purpose</option>
              <option value="general_inquiry">General Inquiry</option>
              <option value="contract_discussion">Contract Discussion</option>
              <option value="quality_issue">Quality Issue</option>
              <option value="delivery_update">Delivery Update</option>
              <option value="payment_discussion">Payment Discussion</option>
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              Call Notes
            </label>
            <textarea
              value={callNotes}
              onChange={(e) => setCallNotes(e.target.value)}
              placeholder="Add any notes or talking points for the call..."
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                minHeight: '80px',
                resize: 'vertical'
              }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h5 style={{ margin: '0 0 12px 0' }}>Attach Documents</h5>
            
            {availableDocuments.length > 0 && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Available Documents
                </label>
                
                <div style={{ marginBottom: '12px' }}>
                  <input
                    type="text"
                    placeholder="Search documents..."
                    value={documentSearchTerm}
                    onChange={(e) => setDocumentSearchTerm(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  padding: '8px'
                }}>
                  {filteredDocuments.length > 0 ? (
                    filteredDocuments.map(doc => (
                      <div key={doc.id} style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '8px',
                        borderBottom: '1px solid #eee'
                      }}>
                        <input
                          type="checkbox"
                          checked={selectedDocuments.includes(doc.id)}
                          onChange={(e) => handleDocumentSelection(doc.id, e.target.checked)}
                          style={{ marginRight: '8px' }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: '500' }}>{doc.title}</div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {doc.type} • {doc.date}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ textAlign: 'center', padding: '16px', color: '#666' }}>
                      No documents found matching your search
                    </div>
                  )}
                </div>
                
                <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                  Showing {filteredDocuments.length} of {availableDocuments.length} documents
                  {documentSearchTerm && (
                    <span>
                      {' '}for "<strong>{documentSearchTerm}</strong>"
                    </span>
                  )}
                </div>
              </div>
            )}

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                Upload Files
              </label>
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px'
                }}
              />
            </div>

            {uploadedFiles.length > 0 && (
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Uploaded Files
                </label>
                <div style={{
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  padding: '8px'
                }}>
                  {uploadedFiles.map(file => (
                    <div key={file.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px',
                      borderBottom: '1px solid #eee'
                    }}>
                      <span>
                        {file.name} ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                      <button
                        type="button"
                        onClick={() => removeUploadedFile(file.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#dc3545',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            marginTop: '24px'
          }}>
            <button
              type="button"
              onClick={onHide}
              style={{
                padding: '8px 16px',
                border: '1px solid #6c757d',
                backgroundColor: 'white',
                color: '#6c757d',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: '8px 16px',
                border: '1px solid #007bff',
                backgroundColor: '#007bff',
                color: 'white',
                borderRadius: '4px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.6 : 1
              }}
            >
              {isLoading ? 'Initiating Call...' : 'Initiate Call'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VoiceCallModal;
