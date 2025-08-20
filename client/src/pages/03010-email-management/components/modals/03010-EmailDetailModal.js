import React, { useState } from 'react';
import {
  Modal,
  Button,
  Badge,
  Row,
  Col,
  Dropdown,
  Alert
} from 'react-bootstrap';

const EmailDetailModal = ({ show, onHide, email, onReply, onForward, onActivateAITool, onOpenAITools }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  console.log('[EmailDetailModal] Render - Props:', {
    show,
    hasEmail: !!email,
    emailId: email?.id,
    hasOnOpenAITools: !!onOpenAITools
  });

  if (!email) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status) => {
    const colors = {
      unread: 'primary',
      read: 'success',
      replied: 'info',
      forwarded: 'warning',
      flagged: 'danger',
      archived: 'secondary'
    };
    return colors[status] || 'secondary';
  };

  const handleAIAction = async (toolId) => {
    setIsProcessing(true);
    try {
      await onActivateAITool(toolId, email);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" className="email-details-modal">
      <style>{`
        /* Email Details Modal - Black text and light orange buttons */
        .email-details-modal .modal-content {
          color: #000000 !important;
          background-color: #ffffff !important;
          border: none;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
          border-radius: 12px;
        }
        
        .email-details-modal .modal-header,
        .email-details-modal .modal-body,
        .email-details-modal .modal-footer {
          color: #000000 !important;
          background-color: #ffffff !important;
        }
        
        .email-details-modal .modal-title {
          color: #000000 !important;
        }
        
        /* All buttons get light orange background with black text */
        .email-details-modal .btn {
          background: #ffa500 !important; /* Light orange */
          border-color: #ffa500 !important;
          color: #000000 !important; /* Black text */
          font-weight: 600 !important;
        }
        
        .email-details-modal .btn:hover {
          background: #ffb733 !important; /* Slightly lighter orange on hover */
          border-color: #ffa500 !important;
          color: #000000 !important;
          box-shadow: 0 4px 8px rgba(255, 165, 0, 0.3) !important;
          transform: translateY(-1px);
        }
        
        .email-details-modal .btn:disabled {
          background: #d1d5db !important;
          border-color: #d1d5db !important;
          color: #6b7280 !important;
          opacity: 0.6;
        }
        
        /* Secondary buttons (like close) */
        .email-details-modal .btn-secondary {
          background: rgba(255, 255, 255, 0.9) !important;
          border: 1px solid #ffa500 !important;
          color: #000000 !important;
        }
        
        .email-details-modal .btn-secondary:hover {
          background: #fff0e6 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        
        /* Ensure all text in modal is black */
        .email-details-modal * {
          color: #000000 !important;
        }
        
        /* Icon colors - use orange for primary icons */
        .email-details-modal .bi-envelope-open {
          color: #ffa500 !important;
        }
        
        /* Form elements */
        .email-details-modal .form-control,
        .email-details-modal .form-select {
          color: #000000 !important;
          background-color: #ffffff !important;
          border-color: #dee2e6 !important;
        }
        
        .email-details-modal .form-control:focus,
        .email-details-modal .form-select:focus {
          color: #000000 !important;
          background-color: #ffffff !important;
          border-color: #ffa500 !important;
          box-shadow: 0 0 0 0.2rem rgba(255, 165, 0, 0.25) !important;
        }
        
        /* Text elements */
        .email-details-modal .text-muted {
          color: #6b7280 !important;
        }
        
        .email-details-modal .fw-medium {
          color: #000000 !important;
        }
        
        /* Badges */
        .email-details-modal .badge {
          color: #ffffff !important;
        }
        
        /* Alert styling */
        .email-details-modal .alert {
          color: #000000 !important;
        }
        
        /* Dropdown styling */
        .email-details-modal .dropdown-menu {
          color: #000000 !important;
          background-color: #ffffff !important;
        }
        
        .email-details-modal .dropdown-item {
          color: #000000 !important;
        }
        
        .email-details-modal .dropdown-item:hover {
          background-color: #fff0e6 !important;
          color: #000000 !important;
        }
        
        /* Modal sections */
        .email-details-modal .modal-header {
          background: white;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .email-details-modal .modal-body {
          background: white;
        }
        
        .email-details-modal .modal-footer {
          background: white;
          border-top: 1px solid #e5e7eb;
        }
      `}</style>
      <Modal.Header closeButton style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
        <Modal.Title style={{ color: '#000000' }}>
          <i className="bi bi-envelope-open me-2"></i>
          Email Details
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        {/* Email Header */}
        <div className="email-header mb-4 p-3 bg-light rounded">
          <Row className="mb-2">
            <Col>
              <h5 className="mb-2">{email.subject}</h5>
              <div className="d-flex align-items-center gap-2 mb-2">
                <Badge bg={getStatusColor(email.status)}>
                  {email.status}
                </Badge>
                {email.priority === 'high' && (
                  <Badge bg="warning">
                    <i className="bi bi-exclamation-triangle me-1"></i>
                    High Priority
                  </Badge>
                )}
                {email.hasAttachments && (
                  <Badge bg="secondary">
                    <i className="bi bi-paperclip me-1"></i>
                    Attachments
                  </Badge>
                )}
                {email.isFlagged && (
                  <Badge bg="danger">
                    <i className="bi bi-flag-fill me-1"></i>
                    Flagged
                  </Badge>
                )}
              </div>
            </Col>
          </Row>
          
          <Row className="mb-2">
            <Col md={6}>
              <strong>From:</strong> {email.sender}
            </Col>
            <Col md={6}>
              <strong>To:</strong> {email.recipient}
            </Col>
          </Row>
          
          <Row className="mb-2">
            <Col md={6}>
              <strong>Date:</strong> {formatDate(email.sentDate)}
            </Col>
            <Col md={6}>
              <strong>Thread ID:</strong> {email.threadId}
            </Col>
          </Row>
        </div>

        {/* Email Content */}
        <div className="email-content mb-4">
          <h6>Message:</h6>
          <div className="p-3 border rounded bg-white">
            <p style={{ whiteSpace: 'pre-wrap' }}>
              {email.snippet || 'No content available'}
            </p>
          </div>
        </div>

        {/* Attachments */}
        {email.hasAttachments && (
          <div className="email-attachments mb-4">
            <h6>Attachments:</h6>
            <div className="p-3 border rounded bg-light">
              <div className="attachment-item">
                <i className="bi bi-file-earmark me-2"></i>
                <span>Sample_Document.pdf (2.3 MB)</span>
                <Button variant="outline-primary" size="sm" className="ms-2">
                  <i className="bi bi-download"></i>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* AI Insights Summary */}
        <div className="ai-insights">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="mb-0">AI Insights:</h6>
            <Button
              variant="outline-primary"
              size="sm"
              onClick={() => {
                console.log('[EmailDetailModal] Open AI Tools clicked - Email:', email?.id);
                console.log('[EmailDetailModal] onOpenAITools function:', !!onOpenAITools);
                if (onOpenAITools) {
                  console.log('[EmailDetailModal] Calling onOpenAITools...');
                  onOpenAITools();
                } else {
                  console.error('[EmailDetailModal] onOpenAITools is not provided!');
                }
              }}
            >
              <i className="bi bi-robot me-1"></i>
              Open AI Tools
            </Button>
          </div>
          
          {email.aiResults && Object.keys(email.aiResults).length > 0 ? (
            <div className="ai-summary p-3 bg-light rounded">
              <div className="text-success mb-2">
                <i className="bi bi-check-circle me-2"></i>
                <strong>{Object.keys(email.aiResults).length} AI analysis completed</strong>
              </div>
              <div className="small text-muted">
                Available insights: {Object.values(email.aiResults).map(r => r.title).join(', ')}
              </div>
              <div className="small text-muted mt-1">
                Click "Open AI Tools" to view detailed results and run additional analysis.
              </div>
            </div>
          ) : (
            <div className="ai-summary p-3 bg-light rounded">
              <div className="text-info mb-2">
                <i className="bi bi-info-circle me-2"></i>
                <strong>No AI analysis yet</strong>
              </div>
              <div className="small text-muted">
                Click "Open AI Tools" to run AI analysis on this email (summarization, sentiment analysis, action extraction, etc.)
              </div>
            </div>
          )}
        </div>
      </Modal.Body>
      
      <Modal.Footer>
        <div className="d-flex justify-content-between w-100">
          <div className="d-flex gap-2">
            <Button 
              variant="primary" 
              onClick={() => onReply(email)}
            >
              <i className="bi bi-reply me-1"></i>
              Reply
            </Button>
            <Button 
              variant="outline-primary" 
              onClick={() => onForward(email)}
            >
              <i className="bi bi-arrow-right me-1"></i>
              Forward
            </Button>
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary">
                <i className="bi bi-three-dots"></i>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => console.log('Mark as unread')}>
                  <i className="bi bi-envelope me-2"></i>Mark as Unread
                </Dropdown.Item>
                <Dropdown.Item onClick={() => console.log('Flag email')}>
                  <i className="bi bi-flag me-2"></i>
                  {email.isFlagged ? 'Unflag' : 'Flag'}
                </Dropdown.Item>
                <Dropdown.Item onClick={() => console.log('Archive email')}>
                  <i className="bi bi-archive me-2"></i>Archive
                </Dropdown.Item>
                <Dropdown.Divider />
                <Dropdown.Item onClick={() => console.log('Delete email')}>
                  <i className="bi bi-trash me-2"></i>Delete
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
          <Button variant="secondary" onClick={onHide}>
            Close
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default EmailDetailModal;
