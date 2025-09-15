// Document Uploader Component for AI Context Enhancement
// Supports local files, SharePoint, OneDrive, Google Drive, and other cloud providers

import React, { useState, useRef, useCallback } from 'react';
import { 
  Card, 
  Button, 
  Alert, 
  ProgressBar, 
  Badge, 
  Spinner, 
  Modal, 
  Form, 
  InputGroup, 
  ListGroup,
  Dropdown,
  Row,
  Col
} from 'react-bootstrap';
import { 
  Upload, 
  File, 
  FileText, 
  Trash2, 
  Eye, 
  Download, 
  Link, 
  Cloud, 
  Folder,
  Plus,
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const DocumentUploader = ({ 
  onDocumentsChange, 
  existingDocuments = [], 
  maxFileSize = 50, // MB
  allowedTypes = ['pdf', 'docx', 'doc', 'txt', 'md', 'rtf'],
  maxFiles = 10,
  className = ''
}) => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const [documents, setDocuments] = useState(existingDocuments);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showCloudModal, setShowCloudModal] = useState(false);
  const [cloudProvider, setCloudProvider] = useState('');
  const [cloudConnecting, setCloudConnecting] = useState(false);
  
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);

  // ============================================================================
  // CLOUD PROVIDERS CONFIGURATION
  // ============================================================================
  
  const cloudProviders = [
    {
      id: 'sharepoint',
      name: 'SharePoint',
      icon: '🔗',
      description: 'Connect to Microsoft SharePoint document libraries',
      authUrl: '/api/auth/sharepoint',
      supported: true
    },
    {
      id: 'onedrive',
      name: 'OneDrive',
      icon: '☁️',
      description: 'Access files from Microsoft OneDrive',
      authUrl: '/api/auth/onedrive',
      supported: true
    },
    {
      id: 'googledrive',
      name: 'Google Drive',
      icon: '📁',
      description: 'Import documents from Google Drive',
      authUrl: '/api/auth/googledrive',
      supported: true
    },
    {
      id: 'dropbox',
      name: 'Dropbox',
      icon: '📦',
      description: 'Access files from Dropbox',
      authUrl: '/api/auth/dropbox',
      supported: false
    },
    {
      id: 'box',
      name: 'Box',
      icon: '📋',
      description: 'Connect to Box cloud storage',
      authUrl: '/api/auth/box',
      supported: false
    }
  ];

  // ============================================================================
  // FILE HANDLING FUNCTIONS
  // ============================================================================
  
  const validateFile = (file) => {
    const errors = [];
    
    // Size check
    if (file.size > maxFileSize * 1024 * 1024) {
      errors.push(`File size exceeds ${maxFileSize}MB limit`);
    }
    
    // Type check
    const fileExtension = file.name.split('.').pop().toLowerCase();
    if (!allowedTypes.includes(fileExtension)) {
      errors.push(`File type .${fileExtension} is not supported`);
    }
    
    // Count check
    if (documents.length >= maxFiles) {
      errors.push(`Maximum ${maxFiles} files allowed`);
    }
    
    return errors;
  };

  const processFile = async (file) => {
    const fileId = `${Date.now()}-${file.name}`;
    
    setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));
    
    try {
      // Create document metadata
      const documentMeta = {
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.type,
        extension: file.name.split('.').pop().toLowerCase(),
        source: 'local',
        status: 'processing',
        uploadedAt: new Date().toISOString(),
        extractedText: '',
        summary: ''
      };

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const currentProgress = prev[fileId] || 0;
          if (currentProgress < 90) {
            return { ...prev, [fileId]: currentProgress + 10 };
          }
          return prev;
        });
      }, 200);

      // Extract text from the file
      const extractedText = await extractTextFromFile(file);
      
      clearInterval(progressInterval);
      setUploadProgress(prev => ({ ...prev, [fileId]: 100 }));

      // Generate summary of extracted content
      const summary = generateDocumentSummary(extractedText);

      const processedDocument = {
        ...documentMeta,
        extractedText,
        summary,
        status: 'ready',
        wordCount: extractedText.split(' ').length,
        preview: extractedText.substring(0, 500) + '...'
      };

      return processedDocument;
      
    } catch (error) {
      setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));
      throw new Error(`Failed to process ${file.name}: ${error.message}`);
    }
  };

  const extractTextFromFile = async (file) => {
    const extension = file.name.split('.').pop().toLowerCase();
    
    try {
      switch (extension) {
        case 'txt':
        case 'md':
        case 'rtf':
          return await readTextFile(file);
          
        case 'pdf':
          return await extractPDFText(file);
          
        case 'docx':
        case 'doc':
          return await extractWordText(file);
          
        default:
          return await readTextFile(file);
      }
    } catch (error) {
      console.error('Text extraction failed:', error);
      return `[Unable to extract text from ${file.name}. File will be used as reference only.]`;
    }
  };

  const readTextFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  const extractPDFText = async (file) => {
    try {
      // Use PDF.js for client-side PDF text extraction
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
      
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument(arrayBuffer).promise;
      
      let fullText = '';
      for (let i = 1; i <= Math.min(pdf.numPages, 50); i++) { // Limit to 50 pages
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
      }
      
      return fullText || '[PDF processed but no text extracted]';
    } catch (error) {
      console.error('PDF extraction failed:', error);
      return `[PDF file uploaded: ${file.name}. Text extraction not available.]`;
    }
  };

  const extractWordText = async (file) => {
    try {
      // For client-side Word document processing, we'd need mammoth.js
      // For now, return a placeholder
      return `[Word document uploaded: ${file.name}. Content will be processed server-side.]`;
    } catch (error) {
      return `[Word document uploaded: ${file.name}. Text extraction not available.]`;
    }
  };

  const generateDocumentSummary = (text) => {
    if (!text || text.length < 100) {
      return 'Short document or no extractable content';
    }
    
    const words = text.split(' ').slice(0, 50);
    const summary = words.join(' ');
    
    // Try to identify document type based on content
    const lowerText = text.toLowerCase();
    if (lowerText.includes('specification') || lowerText.includes('requirement')) {
      return `Specification document: ${summary}...`;
    } else if (lowerText.includes('contract') || lowerText.includes('agreement')) {
      return `Contract document: ${summary}...`;
    } else if (lowerText.includes('manual') || lowerText.includes('instruction')) {
      return `Manual/Instructions: ${summary}...`;
    } else {
      return `Document content: ${summary}...`;
    }
  };

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================
  
  const handleFileSelect = async (files) => {
    setError(null);
    setSuccess(null);
    setUploading(true);

    try {
      const fileArray = Array.from(files);
      const validFiles = [];
      const errors = [];

      // Validate all files first
      for (const file of fileArray) {
        const fileErrors = validateFile(file);
        if (fileErrors.length > 0) {
          errors.push(`${file.name}: ${fileErrors.join(', ')}`);
        } else {
          validFiles.push(file);
        }
      }

      if (errors.length > 0) {
        setError(`File validation errors:\n${errors.join('\n')}`);
        return;
      }

      if (validFiles.length === 0) {
        setError('No valid files to upload');
        return;
      }

      // Process valid files
      const processedDocs = [];
      for (const file of validFiles) {
        try {
          const processedDoc = await processFile(file);
          processedDocs.push(processedDoc);
        } catch (error) {
          console.error('File processing error:', error);
          errors.push(error.message);
        }
      }

      if (processedDocs.length > 0) {
        const updatedDocuments = [...documents, ...processedDocs];
        setDocuments(updatedDocuments);
        onDocumentsChange(updatedDocuments);
        
        setSuccess(`Successfully uploaded ${processedDocs.length} document${processedDocs.length !== 1 ? 's' : ''}`);
      }

      if (errors.length > 0) {
        setError(`Some files failed to process:\n${errors.join('\n')}`);
      }

    } finally {
      setUploading(false);
      setUploadProgress({});
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files);
    }
  }, [documents]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleRemoveDocument = (documentId) => {
    const updatedDocuments = documents.filter(doc => doc.id !== documentId);
    setDocuments(updatedDocuments);
    onDocumentsChange(updatedDocuments);
    setSuccess('Document removed');
  };

  // ============================================================================
  // CLOUD INTEGRATION FUNCTIONS
  // ============================================================================
  
  const handleCloudConnect = async (providerId) => {
    setCloudConnecting(true);
    setError(null);
    
    try {
      const provider = cloudProviders.find(p => p.id === providerId);
      
      if (!provider.supported) {
        setError(`${provider.name} integration coming soon!`);
        return;
      }

      // For demo purposes, simulate cloud connection
      if (providerId === 'sharepoint') {
        await simulateSharePointConnection();
      } else if (providerId === 'onedrive') {
        await simulateOneDriveConnection();
      } else if (providerId === 'googledrive') {
        await simulateGoogleDriveConnection();
      }
      
      setSuccess(`Connected to ${provider.name} successfully!`);
      setShowCloudModal(false);
      
    } catch (error) {
      setError(`Failed to connect to cloud provider: ${error.message}`);
    } finally {
      setCloudConnecting(false);
    }
  };

  const simulateSharePointConnection = async () => {
    // Simulate SharePoint document library connection
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const mockSharePointDocs = [
      {
        id: `sp-${Date.now()}-1`,
        name: 'Technical Specifications.pdf',
        size: 2.5 * 1024 * 1024,
        type: 'application/pdf',
        extension: 'pdf',
        source: 'sharepoint',
        status: 'ready',
        uploadedAt: new Date().toISOString(),
        extractedText: 'This document contains technical specifications for equipment procurement including power requirements, safety standards, and installation guidelines...',
        summary: 'Technical specifications document covering equipment requirements and safety standards',
        wordCount: 1250,
        sharePointPath: '/sites/procurement/Shared Documents/Technical Specs/',
        preview: 'Technical specifications for industrial equipment procurement. Power requirements: 480V, 3-phase. Safety compliance: OSHA standards required. Installation must be performed by certified technicians...'
      }
    ];
    
    const updatedDocuments = [...documents, ...mockSharePointDocs];
    setDocuments(updatedDocuments);
    onDocumentsChange(updatedDocuments);
  };

  const simulateOneDriveConnection = async () => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const mockOneDriveDocs = [
      {
        id: `od-${Date.now()}-1`,
        name: 'Project Requirements.docx',
        size: 1.2 * 1024 * 1024,
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        extension: 'docx',
        source: 'onedrive',
        status: 'ready',
        uploadedAt: new Date().toISOString(),
        extractedText: 'Project requirements document outlining scope, deliverables, timeline, and quality standards for the procurement project...',
        summary: 'Project requirements document with scope and deliverables',
        wordCount: 850,
        oneDrivePath: '/Documents/Projects/Current/',
        preview: 'Project requirements for Q2 procurement initiative. Scope includes equipment acquisition, installation services, and 12-month warranty coverage...'
      }
    ];
    
    const updatedDocuments = [...documents, ...mockOneDriveDocs];
    setDocuments(updatedDocuments);
    onDocumentsChange(updatedDocuments);
  };

  const simulateGoogleDriveConnection = async () => {
    await new Promise(resolve => setTimeout(resolve, 1800));
    
    const mockGoogleDriveDocs = [
      {
        id: `gd-${Date.now()}-1`,
        name: 'Compliance Checklist.txt',
        size: 15 * 1024,
        type: 'text/plain',
        extension: 'txt',
        source: 'googledrive',
        status: 'ready',
        uploadedAt: new Date().toISOString(),
        extractedText: 'Compliance checklist for procurement activities:\n1. Vendor certification verification\n2. Safety compliance documentation\n3. Environmental impact assessment\n4. Quality assurance protocols\n5. Legal review requirements...',
        summary: 'Compliance checklist for procurement processes',
        wordCount: 145,
        googleDrivePath: '/Procurement/Compliance/',
        preview: 'Compliance checklist covering vendor certification, safety documentation, environmental assessments, and quality protocols...'
      }
    ];
    
    const updatedDocuments = [...documents, ...mockGoogleDriveDocs];
    setDocuments(updatedDocuments);
    onDocumentsChange(updatedDocuments);
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================
  
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getSourceIcon = (source) => {
    switch (source) {
      case 'local': return <Upload size={16} />;
      case 'sharepoint': return <Link size={16} />;
      case 'onedrive': return <Cloud size={16} />;
      case 'googledrive': return <Folder size={16} />;
      default: return <File size={16} />;
    }
  };

  const getSourceBadge = (source) => {
    const variants = {
      local: 'primary',
      sharepoint: 'info',
      onedrive: 'success',
      googledrive: 'warning'
    };
    return <Badge bg={variants[source] || 'secondary'}>{source}</Badge>;
  };

  // ============================================================================
  // RENDER COMPONENT
  // ============================================================================
  
  return (
    <div className={className}>
      {/* Upload Controls */}
      <Card className="mb-3">
        <Card.Header>
          <div className="d-flex justify-content-between align-items-center">
            <h6 className="mb-0">
              <FileText size={16} className="me-2" />
              Document Upload for AI Context
            </h6>
            <Badge bg="info">
              {documents.length}/{maxFiles} files
            </Badge>
          </div>
        </Card.Header>
        <Card.Body>
          {/* Error/Success Messages */}
          {error && (
            <Alert variant="danger" className="mb-3" dismissible onClose={() => setError(null)}>
              <AlertCircle size={16} className="me-2" />
              <div style={{ whiteSpace: 'pre-wrap' }}>{error}</div>
            </Alert>
          )}
          
          {success && (
            <Alert variant="success" className="mb-3" dismissible onClose={() => setSuccess(null)}>
              <CheckCircle size={16} className="me-2" />
              {success}
            </Alert>
          )}

          {/* Upload Options */}
          <Row className="g-3">
            <Col md={6}>
              {/* Local File Upload */}
              <div
                ref={dropZoneRef}
                className="border border-dashed border-primary rounded p-4 text-center"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                style={{ 
                  cursor: 'pointer',
                  backgroundColor: '#f8f9fa',
                  transition: 'all 0.3s ease'
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={32} className="text-primary mb-2" />
                <div className="fw-bold">Local File Upload</div>
                <small className="text-muted">
                  Drag & drop files here or click to browse
                </small>
                <div className="mt-2">
                  <small className="text-muted">
                    Supported: {allowedTypes.join(', ')} | Max: {maxFileSize}MB
                  </small>
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept={allowedTypes.map(type => `.${type}`).join(',')}
                  onChange={(e) => handleFileSelect(e.target.files)}
                  style={{ display: 'none' }}
                />
              </div>
            </Col>
            
            <Col md={6}>
              {/* Cloud Provider Access */}
              <div className="border border-dashed border-success rounded p-4 text-center">
                <Cloud size={32} className="text-success mb-2" />
                <div className="fw-bold">Cloud Storage</div>
                <small className="text-muted mb-3 d-block">
                  Connect to SharePoint, OneDrive, Google Drive
                </small>
                <Button 
                  variant="success" 
                  size="sm"
                  onClick={() => setShowCloudModal(true)}
                >
                  <Plus size={16} className="me-1" />
                  Connect Cloud Storage
                </Button>
              </div>
            </Col>
          </Row>

          {/* Upload Progress */}
          {uploading && (
            <div className="mt-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <small className="fw-bold">Upload Progress</small>
                <Spinner animation="border" size="sm" />
              </div>
              {Object.entries(uploadProgress).map(([fileId, progress]) => (
                <div key={fileId} className="mb-2">
                  <div className="d-flex justify-content-between small">
                    <span>Processing...</span>
                    <span>{progress}%</span>
                  </div>
                  <ProgressBar now={progress} variant={progress === 100 ? 'success' : 'primary'} />
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Documents List */}
      {documents.length > 0 && (
        <Card>
          <Card.Header>
            <h6 className="mb-0">
              <File size={16} className="me-2" />
              Uploaded Documents ({documents.length})
            </h6>
          </Card.Header>
          <Card.Body className="p-0">
            <ListGroup variant="flush">
              {documents.map((doc) => (
                <ListGroup.Item key={doc.id} className="p-3">
                  <Row className="align-items-center">
                    <Col md={6}>
                      <div className="d-flex align-items-center">
                        {getSourceIcon(doc.source)}
                        <div className="ms-2">
                          <div className="fw-bold">{doc.name}</div>
                          <small className="text-muted">
                            {formatFileSize(doc.size)} • {doc.wordCount} words
                          </small>
                        </div>
                      </div>
                    </Col>
                    <Col md={3}>
                      {getSourceBadge(doc.source)}
                      {doc.status === 'processing' && (
                        <Spinner animation="border" size="sm" className="ms-2" />
                      )}
                    </Col>
                    <Col md={3} className="text-end">
                      <div className="btn-group">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => {
                            // Show preview modal
                            console.log('Preview:', doc);
                          }}
                        >
                          <Eye size={14} />
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleRemoveDocument(doc.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </Col>
                  </Row>
                  
                  {/* Document Preview */}
                  <Row className="mt-2">
                    <Col md={12}>
                      <small className="text-muted">
                        <strong>Summary:</strong> {doc.summary}
                      </small>
                      {doc.preview && (
                        <div className="mt-1">
                          <small className="text-muted d-block" style={{ fontSize: '0.75rem' }}>
                            <strong>Preview:</strong> {doc.preview}
                          </small>
                        </div>
                      )}
                    </Col>
                  </Row>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card.Body>
        </Card>
      )}

      {/* Cloud Connection Modal */}
      <Modal 
        show={showCloudModal} 
        onHide={() => setShowCloudModal(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <Cloud size={20} className="me-2" />
            Connect Cloud Storage
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <Alert variant="info">
              <FileText size={16} className="me-2" />
              Connect to your cloud storage providers to access documents for AI context enhancement.
            </Alert>
          </div>

          <Row className="g-3">
            {cloudProviders.map((provider) => (
              <Col md={6} key={provider.id}>
                <Card 
                  className={`h-100 ${provider.supported ? 'hover-border' : 'border-muted'}`}
                  style={{ 
                    cursor: provider.supported ? 'pointer' : 'not-allowed',
                    opacity: provider.supported ? 1 : 0.6
                  }}
                >
                  <Card.Body className="text-center p-4">
                    <div style={{ fontSize: '2rem' }} className="mb-3">
                      {provider.icon}
                    </div>
                    <h6>{provider.name}</h6>
                    <p className="small text-muted mb-3">{provider.description}</p>
                    
                    {provider.supported ? (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleCloudConnect(provider.id)}
                        disabled={cloudConnecting}
                      >
                        {cloudConnecting ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-1" />
                            Connecting...
                          </>
                        ) : (
                          <>
                            <Link size={14} className="me-1" />
                            Connect
                          </>
                        )}
                      </Button>
                    ) : (
                      <Badge bg="secondary">Coming Soon</Badge>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCloudModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default DocumentUploader;
