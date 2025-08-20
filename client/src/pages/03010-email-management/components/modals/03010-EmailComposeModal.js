import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  Button,
  Form,
  Row,
  Col,
  Badge,
  Alert,
  Dropdown,
  InputGroup
} from 'react-bootstrap';

const EmailComposeModal = ({ show, onHide, onSend, replyTo = null, forwardEmail = null }) => {
  const [emailData, setEmailData] = useState({
    to: replyTo?.sender || '',
    cc: '',
    bcc: '',
    subject: replyTo ? `Re: ${replyTo.subject}` : forwardEmail ? `Fwd: ${forwardEmail.subject}` : '',
    body: '',
    priority: 'normal',
    attachments: []
  });
  
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // Listen for smart reply insertion events
  useEffect(() => {
    const handleInsertSmartReply = (event) => {
      console.log('[EmailComposeModal] Received smart reply insertion event:', event.detail);
      const { content } = event.detail;
      
      // Insert the smart reply content at the end of the email body
      setEmailData(prev => ({
        ...prev,
        body: prev.body + '\n\n' + content
      }));
    };

    // Listen for custom event
    window.addEventListener('insertSmartReply', handleInsertSmartReply);
    
    // Also listen for postMessage (fallback)
    const handleMessage = (event) => {
      if (event.data && event.data.type === 'INSERT_SMART_REPLY') {
        console.log('[EmailComposeModal] Received postMessage smart reply:', event.data);
        setEmailData(prev => ({
          ...prev,
          body: prev.body + '\n\n' + event.data.content
        }));
      }
    };
    
    window.addEventListener('message', handleMessage);

    // Cleanup event listeners
    return () => {
      window.removeEventListener('insertSmartReply', handleInsertSmartReply);
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const handleInputChange = (field, value) => {
    setEmailData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileAttachment = (event) => {
    const files = Array.from(event.target.files);
    const newAttachments = files.map(file => ({
      id: Date.now() + Math.random(),
      file,
      name: file.name,
      size: file.size,
      type: file.type
    }));
    
    setEmailData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...newAttachments]
    }));
  };

  const removeAttachment = (attachmentId) => {
    setEmailData(prev => ({
      ...prev,
      attachments: prev.attachments.filter(att => att.id !== attachmentId)
    }));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSend = async () => {
    setError(null);
    
    // Validation
    if (!emailData.to.trim()) {
      setError('Please enter at least one recipient.');
      return;
    }
    
    if (!emailData.subject.trim()) {
      setError('Please enter a subject.');
      return;
    }
    
    if (!emailData.body.trim()) {
      setError('Please enter a message.');
      return;
    }
    
    setIsSending(true);
    
    try {
      await onSend(emailData);
      
      // Reset form
      setEmailData({
        to: '',
        cc: '',
        bcc: '',
        subject: '',
        body: '',
        priority: 'normal',
        attachments: []
      });
      
      onHide();
    } catch (err) {
      setError('Failed to send email. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveDraft = () => {
    console.log('Saving draft:', emailData);
    // Implement draft saving logic
    onHide();
  };

  const insertTemplate = (template) => {
    const templates = {
      greeting: 'Dear [Name],\n\nI hope this email finds you well.\n\n',
      meeting: 'I would like to schedule a meeting to discuss [Topic]. Please let me know your availability.\n\nBest regards,',
      followup: 'I wanted to follow up on our previous conversation regarding [Topic].\n\nPlease let me know if you need any additional information.\n\nBest regards,',
      closing: '\n\nThank you for your time and consideration.\n\nBest regards,\n[Your Name]'
    };
    
    handleInputChange('body', emailData.body + templates[template]);
  };

  return (
    <Modal 
      show={show} 
      onHide={onHide} 
      size="lg" 
      className="compose-modal"
      backdrop="static"
    >
      <style>{`
        /* Compose Modal - Black text and light orange buttons */
        .compose-modal .modal-content {
          color: #000000 !important;
          background-color: #ffffff !important;
          border: none;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
          border-radius: 12px;
        }
        
        .compose-modal .modal-header,
        .compose-modal .modal-body,
        .compose-modal .modal-footer {
          color: #000000 !important;
          background-color: #ffffff !important;
        }
        
        .compose-modal .modal-title {
          color: #000000 !important;
        }
        
        /* All buttons get light orange background with black text */
        .compose-modal .btn {
          background: #ffa500 !important; /* Light orange */
          border-color: #ffa500 !important;
          color: #000000 !important; /* Black text */
          font-weight: 600 !important;
        }
        
        .compose-modal .btn:hover {
          background: #ffb733 !important; /* Slightly lighter orange on hover */
          border-color: #ffa500 !important;
          color: #000000 !important;
          box-shadow: 0 4px 8px rgba(255, 165, 0, 0.3) !important;
          transform: translateY(-1px);
        }
        
        .compose-modal .btn:disabled {
          background: #d1d5db !important;
          border-color: #d1d5db !important;
          color: #6b7280 !important;
          opacity: 0.6;
        }
        
        /* Secondary buttons (like cancel) */
        .compose-modal .btn-secondary {
          background: rgba(255, 255, 255, 0.9) !important;
          border: 1px solid #ffa500 !important;
          color: #000000 !important;
        }
        
        .compose-modal .btn-secondary:hover {
          background: #fff0e6 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        
        /* Link buttons (toolbar) */
        .compose-modal .btn-link {
          color: #000000 !important;
          background: transparent !important;
          border: none !important;
        }
        
        .compose-modal .btn-link:hover {
          color: #ffa500 !important;
          background: rgba(255, 165, 0, 0.1) !important;
        }
        
        /* Ensure all text in modal is black */
        .compose-modal * {
          color: #000000 !important;
        }
        
        /* Icon colors - use orange for primary icons */
        .compose-modal .bi-pencil-square {
          color: #ffa500 !important;
        }
        
        /* Form elements */
        .compose-modal .form-control,
        .compose-modal .form-select {
          color: #000000 !important;
          background-color: #ffffff !important;
          border-color: #dee2e6 !important;
        }
        
        .compose-modal .form-control:focus,
        .compose-modal .form-select:focus {
          color: #000000 !important;
          background-color: #ffffff !important;
          border-color: #ffa500 !important;
          box-shadow: 0 0 0 0.2rem rgba(255, 165, 0, 0.25) !important;
        }
        
        /* Text elements */
        .compose-modal .text-muted {
          color: #6b7280 !important;
        }
        
        .compose-modal .fw-medium {
          color: #000000 !important;
        }
        
        .compose-modal .form-label {
          color: #000000 !important;
        }
        
        /* Alert styling */
        .compose-modal .alert {
          color: #000000 !important;
        }
        
        /* Dropdown styling */
        .compose-modal .dropdown-menu {
          color: #000000 !important;
          background-color: #ffffff !important;
        }
        
        .compose-modal .dropdown-item {
          color: #000000 !important;
        }
        
        .compose-modal .dropdown-item:hover {
          background-color: #fff0e6 !important;
          color: #000000 !important;
        }
        
        .compose-modal .dropdown-toggle {
          background: #ffa500 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        
        /* Attachment styling */
        .compose-modal .attachments-list {
          color: #000000 !important;
        }
        
        .compose-modal .attachment-item {
          color: #000000 !important;
        }
        
        .compose-modal .attachment-name,
        .compose-modal .attachment-size {
          color: #000000 !important;
        }
        
        /* Modal sections */
        .compose-modal .modal-header {
          background: white;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .compose-modal .modal-body {
          background: white;
        }
        
        .compose-modal .modal-footer {
          background: white;
          border-top: 1px solid #e5e7eb;
        }
      `}</style>
      <Modal.Header closeButton style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
        <Modal.Title style={{ color: '#000000' }}>
          <i className="bi bi-pencil-square me-2"></i>
          {replyTo ? 'Reply' : forwardEmail ? 'Forward' : 'Compose Email'}
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        
        {/* Original Email Context */}
        {(replyTo || forwardEmail) && (
          <div className="mb-3 p-3 bg-light rounded">
            <h6 className="mb-2">
              {replyTo ? 'Replying to:' : 'Forwarding:'}
            </h6>
            <div className="small">
              <strong>From:</strong> {(replyTo || forwardEmail).sender}<br />
              <strong>Subject:</strong> {(replyTo || forwardEmail).subject}<br />
              <strong>Date:</strong> {new Date((replyTo || forwardEmail).sentDate).toLocaleString()}
            </div>
          </div>
        )}
        
        <Form>
          {/* Recipients */}
          <Row className="mb-3">
            <Col>
              <Form.Label>To *</Form.Label>
              <InputGroup>
                <Form.Control
                  type="email"
                  placeholder="Enter email addresses separated by commas"
                  value={emailData.to}
                  onChange={(e) => handleInputChange('to', e.target.value)}
                  required
                />
                <Button 
                  variant="outline-secondary"
                  onClick={() => setShowCc(!showCc)}
                >
                  Cc
                </Button>
                <Button 
                  variant="outline-secondary"
                  onClick={() => setShowBcc(!showBcc)}
                >
                  Bcc
                </Button>
              </InputGroup>
            </Col>
          </Row>
          
          {/* CC Field */}
          {showCc && (
            <Row className="mb-3">
              <Col>
                <Form.Label>Cc</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="Carbon copy recipients"
                  value={emailData.cc}
                  onChange={(e) => handleInputChange('cc', e.target.value)}
                />
              </Col>
            </Row>
          )}
          
          {/* BCC Field */}
          {showBcc && (
            <Row className="mb-3">
              <Col>
                <Form.Label>Bcc</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="Blind carbon copy recipients"
                  value={emailData.bcc}
                  onChange={(e) => handleInputChange('bcc', e.target.value)}
                />
              </Col>
            </Row>
          )}
          
          {/* Subject and Priority */}
          <Row className="mb-3">
            <Col md={9}>
              <Form.Label>Subject *</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter email subject"
                value={emailData.subject}
                onChange={(e) => handleInputChange('subject', e.target.value)}
                required
              />
            </Col>
            <Col md={3}>
              <Form.Label>Priority</Form.Label>
              <Form.Select
                value={emailData.priority}
                onChange={(e) => handleInputChange('priority', e.target.value)}
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
              </Form.Select>
            </Col>
          </Row>
          
          {/* Email Body */}
          <Row className="mb-3">
            <Col>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Form.Label>Message *</Form.Label>
                <Dropdown>
                  <Dropdown.Toggle variant="outline-secondary" size="sm">
                    <i className="bi bi-file-text me-1"></i>
                    Templates
                  </Dropdown.Toggle>
                  <Dropdown.Menu>
                    <Dropdown.Item onClick={() => insertTemplate('greeting')}>
                      <i className="bi bi-hand-thumbs-up me-2"></i>Greeting
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => insertTemplate('meeting')}>
                      <i className="bi bi-calendar-event me-2"></i>Meeting Request
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => insertTemplate('followup')}>
                      <i className="bi bi-arrow-clockwise me-2"></i>Follow-up
                    </Dropdown.Item>
                    <Dropdown.Item onClick={() => insertTemplate('closing')}>
                      <i className="bi bi-check-circle me-2"></i>Closing
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              </div>
              
              {/* Compose Toolbar */}
              <div className="compose-toolbar mb-2">
                <Button variant="link" size="sm" title="Bold">
                  <i className="bi bi-type-bold"></i>
                </Button>
                <Button variant="link" size="sm" title="Italic">
                  <i className="bi bi-type-italic"></i>
                </Button>
                <Button variant="link" size="sm" title="Underline">
                  <i className="bi bi-type-underline"></i>
                </Button>
                <div className="vr mx-2"></div>
                <Button variant="link" size="sm" title="Bullet List">
                  <i className="bi bi-list-ul"></i>
                </Button>
                <Button variant="link" size="sm" title="Numbered List">
                  <i className="bi bi-list-ol"></i>
                </Button>
                <div className="vr mx-2"></div>
                <Button variant="link" size="sm" title="Insert Link">
                  <i className="bi bi-link"></i>
                </Button>
                <Button 
                  variant="link" 
                  size="sm" 
                  title="Attach File"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <i className="bi bi-paperclip"></i>
                </Button>
              </div>
              
              <Form.Control
                as="textarea"
                rows={12}
                placeholder="Type your message here..."
                value={emailData.body}
                onChange={(e) => handleInputChange('body', e.target.value)}
                className="compose-editor"
                required
              />
            </Col>
          </Row>
          
          {/* Attachments */}
          {emailData.attachments.length > 0 && (
            <Row className="mb-3">
              <Col>
                <Form.Label>Attachments ({emailData.attachments.length})</Form.Label>
                <div className="attachments-list">
                  {emailData.attachments.map((attachment) => (
                    <div key={attachment.id} className="attachment-item">
                      <div className="attachment-icon">
                        <i className="bi bi-file-earmark"></i>
                      </div>
                      <div className="attachment-info">
                        <div className="attachment-name">{attachment.name}</div>
                        <div className="attachment-size">{formatFileSize(attachment.size)}</div>
                      </div>
                      <div className="attachment-actions">
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeAttachment(attachment.id)}
                          title="Remove attachment"
                        >
                          <i className="bi bi-x"></i>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Col>
            </Row>
          )}
          
          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileAttachment}
            multiple
            style={{ display: 'none' }}
          />
        </Form>
        
        {/* Original Email Content for Forward */}
        {forwardEmail && (
          <div className="mt-4 pt-3 border-top">
            <h6>---------- Forwarded message ----------</h6>
            <div className="small mb-3">
              <strong>From:</strong> {forwardEmail.sender}<br />
              <strong>Date:</strong> {new Date(forwardEmail.sentDate).toLocaleString()}<br />
              <strong>Subject:</strong> {forwardEmail.subject}<br />
              <strong>To:</strong> {forwardEmail.recipient}
            </div>
            <div className="p-3 bg-light rounded">
              {forwardEmail.snippet}
            </div>
          </div>
        )}
      </Modal.Body>
      
      <Modal.Footer>
        <div className="d-flex justify-content-between w-100">
          <div>
            <Button 
              variant="outline-secondary" 
              onClick={handleSaveDraft}
              disabled={isSending}
            >
              <i className="bi bi-save me-1"></i>
              Save Draft
            </Button>
          </div>
          <div className="d-flex gap-2">
            <Button 
              variant="secondary" 
              onClick={onHide}
              disabled={isSending}
            >
              Cancel
            </Button>
            <Button 
              variant="primary" 
              onClick={handleSend}
              disabled={isSending}
            >
              {isSending ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Sending...
                </>
              ) : (
                <>
                  <i className="bi bi-send me-1"></i>
                  Send Email
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default EmailComposeModal;
