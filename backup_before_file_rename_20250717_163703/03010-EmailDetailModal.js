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
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton className="bg-email-primary text-white">
        <Modal.Title>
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
