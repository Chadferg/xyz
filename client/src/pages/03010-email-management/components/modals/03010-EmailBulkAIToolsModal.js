 import React from 'react';
import { Modal, Button, Row, Col, Card, Badge } from 'react-bootstrap';

const EmailBulkAIToolsModal = ({ show, onHide, selectedEmails, emails, availableTools, onActivateTool }) => {
  // Use emails prop if selectedEmails is not provided (for backward compatibility)
  const emailList = selectedEmails || emails || [];
  const safeAvailableTools = availableTools || [];

  return (
    <Modal show={show} onHide={onHide} size="lg" className="bulk-ai-tools-modal">
      <div className="popover-style-modal">
        <Modal.Header closeButton className="border-0 pb-2">
          <Modal.Title className="fs-6 text-dark d-flex align-items-center">
            <i className="bi bi-robot me-2" style={{ color: '#166534' }}></i>
            Bulk AI Tools & Agents
          </Modal.Title>
        </Modal.Header>
      
      <Modal.Body className="pt-0 pb-3">
        <div className="mb-3">
          <div className="fw-medium mb-2" style={{ color: '#166534' }}>
            Selected Emails ({emailList.length}):
          </div>
          <div className="p-3 bg-light rounded" style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {emailList.map(email => (
              <div key={email.id} className="d-flex justify-content-between align-items-center mb-2 p-2 bg-white rounded">
                <div>
                  <strong className="text-truncate" style={{ maxWidth: '300px', display: 'inline-block' }}>
                    {email.subject}
                  </strong>
                  <br />
                  <small className="text-muted">{email.sender}</small>
                </div>
                <Badge bg="secondary">{email.status}</Badge>
              </div>
            ))}
          </div>
        </div>
        
        <div className="fw-medium mb-3" style={{ color: '#166534' }}>
          Select AI Tool to Apply:
        </div>
        <Row className="g-3">
          {safeAvailableTools.map((tool) => (
            <Col key={tool.id} md={6}>
              <Card 
                className={`ai-tool-card h-100 ${!tool.enabled ? 'opacity-50' : ''}`}
                onClick={() => tool.enabled && onActivateTool(tool.id)}
                style={{ cursor: tool.enabled ? 'pointer' : 'not-allowed' }}
              >
                <Card.Body className="text-center">
                  <i className={`${tool.icon} fs-2 text-email-accent mb-2 d-block`}></i>
                  <h6 className="card-title">{tool.name}</h6>
                  <p className="card-text small text-muted">{tool.description}</p>
                  <Badge bg="secondary" className="mb-2">{tool.category}</Badge>
                  <br />
                  <Button
                    size="sm"
                    disabled={!tool.enabled}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (tool.enabled) onActivateTool(tool.id);
                    }}
                    style={{
                      backgroundColor: tool.enabled ? '#f59e0b' : '#6b7280',
                      borderColor: tool.enabled ? '#f59e0b' : '#6b7280',
                      color: tool.enabled ? 'black' : 'white'
                    }}
                  >
                    {tool.enabled ? `Apply to ${emailList.length} emails` : 'Coming Soon'}
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
        
        <div className="mt-3 p-3 bg-light rounded border">
          <div className="fw-medium mb-2" style={{ color: '#166534' }}>
            <i className="bi bi-info-circle me-2"></i>Bulk Processing Information
          </div>
          <ul className="mb-0 small">
            <li>AI tools will be applied to all {emailList.length} selected emails</li>
            <li>Processing will be staggered to optimize performance</li>
            <li>You can monitor progress in the "Active AI Processes" section</li>
            <li>Results will be available once processing is complete</li>
          </ul>
        </div>
      </Modal.Body>
      
      <Modal.Footer className="border-0 pt-0">
        <div className="w-100 d-flex justify-content-end">
          <Button 
            onClick={onHide}
            style={{
              backgroundColor: '#6b7280',
              borderColor: '#6b7280',
              color: 'white'
            }}
          >
            Close
          </Button>
        </div>
      </Modal.Footer>
      </div>
      
      <style jsx>{`
        .bulk-ai-tools-modal .modal-content {
          border: none;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
          border-radius: 12px;
        }
        
        .popover-style-modal {
          background: white;
          border-radius: 12px;
          overflow: hidden;
        }
        
        .bulk-ai-tools-modal .modal-header {
          background: white;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .bulk-ai-tools-modal .modal-body {
          background: white;
        }
        
        .bulk-ai-tools-modal .modal-footer {
          background: white;
          border-top: 1px solid #e5e7eb;
        }
        
        .bulk-ai-tools-modal .btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }
        
        .ai-tool-card {
          transition: all 0.2s ease;
          border: 1px solid #e5e7eb;
        }
        
        .ai-tool-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
      `}</style>
    </Modal>
  );
};

export default EmailBulkAIToolsModal;
