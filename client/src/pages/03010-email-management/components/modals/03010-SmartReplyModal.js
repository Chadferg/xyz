import React, { useState, useEffect } from 'react';
import { Modal, Button, Card, Badge, Spinner, Form } from 'react-bootstrap';

const SmartReplyModal = ({ show, onHide, email, onSelectReply }) => {
  const [replyOptions, setReplyOptions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedReply, setSelectedReply] = useState(null);
  const [customTone, setCustomTone] = useState('professional');

  useEffect(() => {
    if (show && email) {
      generateReplies();
    }
  }, [show, email]);

  const generateReplies = async () => {
    setIsGenerating(true);
    setReplyOptions([]);
    
    try {
      // Simulate AI reply generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const replies = [
        {
          id: 1,
          tone: 'professional',
          content: `Dear ${email.sender.split('@')[0]},\n\nThank you for your email regarding "${email.subject}". I have reviewed your message and will get back to you with a detailed response by end of business today.\n\nBest regards,\n[Your Name]`,
          confidence: 95,
          category: 'acknowledgment'
        },
        {
          id: 2,
          tone: 'friendly',
          content: `Hi ${email.sender.split('@')[0]},\n\nThanks for reaching out! I appreciate you bringing this to my attention. Let me look into this and I'll get back to you soon.\n\nBest,\n[Your Name]`,
          confidence: 88,
          category: 'acknowledgment'
        },
        {
          id: 3,
          tone: 'formal',
          content: `Dear ${email.sender.split('@')[0]},\n\nI acknowledge receipt of your email dated ${new Date(email.sentDate).toLocaleDateString()}. Your inquiry is being reviewed and you can expect a comprehensive response within 24 hours.\n\nSincerely,\n[Your Name]`,
          confidence: 92,
          category: 'formal_response'
        },
        {
          id: 4,
          tone: 'brief',
          content: `Hi,\n\nReceived your email. Will review and respond shortly.\n\nThanks,\n[Your Name]`,
          confidence: 85,
          category: 'quick_response'
        }
      ];
      
      setReplyOptions(replies);
    } catch (error) {
      console.error('Error generating replies:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReplySelect = (reply) => {
    setSelectedReply(reply);
  };

  const handleUseReply = () => {
    if (selectedReply) {
      // Dispatch custom event that can be listened to by the email composer
      const event = new CustomEvent("insertSmartReply", {
        detail: {
          content: selectedReply.content,
          emailId: email.id,
          timestamp: Date.now(),
        },
      });
      window.dispatchEvent(event);

      // Also post message as fallback
      window.postMessage(
        {
          type: "INSERT_SMART_REPLY",
          content: selectedReply.content,
          emailId: email.id,
          timestamp: Date.now(),
        },
        "*"
      );
      
      // Close the modal
      onHide();
    }
  };

  const getToneColor = (tone) => {
    const colors = {
      professional: 'primary',
      friendly: 'success',
      formal: 'info',
      brief: 'warning'
    };
    return colors[tone] || 'secondary';
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 90) return 'success';
    if (confidence >= 80) return 'warning';
    return 'danger';
  };

  if (!email) return null;

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton className="bg-email-primary text-white">
        <Modal.Title>
          <i className="bi bi-reply-all me-2"></i>Smart Reply Assistant
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        {/* Original Email Context */}
        <div className="mb-4 p-3 bg-light rounded">
          <h6 className="mb-2">Replying to:</h6>
          <div className="small">
            <strong>From:</strong> {email.sender}<br />
            <strong>Subject:</strong> {email.subject}<br />
            <strong>Date:</strong> {new Date(email.sentDate).toLocaleString()}
          </div>
          <div className="mt-2 p-2 bg-white rounded">
            <small className="text-muted">{email.snippet}</small>
          </div>
        </div>

        {/* Tone Selection */}
        <div className="mb-3">
          <Form.Label>Preferred Tone:</Form.Label>
          <Form.Select 
            value={customTone} 
            onChange={(e) => setCustomTone(e.target.value)}
            className="mb-2"
          >
            <option value="professional">Professional</option>
            <option value="friendly">Friendly</option>
            <option value="formal">Formal</option>
            <option value="brief">Brief</option>
          </Form.Select>
          <Button 
            variant="outline-primary" 
            size="sm" 
            onClick={generateReplies}
            disabled={isGenerating}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            Regenerate with {customTone} tone
          </Button>
        </div>

        {/* Reply Options */}
        <div className="reply-options">
          <h6 className="mb-3">AI-Generated Reply Options:</h6>
          
          {isGenerating ? (
            <div className="text-center py-4">
              <Spinner animation="border" className="mb-3" />
              <div>
                <h6>Generating smart replies...</h6>
                <p className="text-muted">Analyzing email content and context to create personalized responses</p>
              </div>
            </div>
          ) : replyOptions.length > 0 ? (
            <div className="reply-options-list">
              {replyOptions.map((reply) => (
                <Card 
                  key={reply.id} 
                  className={`smart-reply-option mb-3 ${selectedReply?.id === reply.id ? 'selected' : ''}`}
                  onClick={() => handleReplySelect(reply)}
                  style={{ cursor: 'pointer' }}
                >
                  <Card.Header className="d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-2">
                      <Badge bg={getToneColor(reply.tone)}>
                        {reply.tone}
                      </Badge>
                      <Badge bg={getConfidenceColor(reply.confidence)}>
                        {reply.confidence}% confidence
                      </Badge>
                      <small className="text-muted">{reply.category}</small>
                    </div>
                    {selectedReply?.id === reply.id && (
                      <i className="bi bi-check-circle-fill text-success"></i>
                    )}
                  </Card.Header>
                  <Card.Body>
                    <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>
                      {reply.content}
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <i className="bi bi-reply-all fs-1 text-muted mb-3 d-block"></i>
              <p className="text-muted">No reply options generated yet.</p>
            </div>
          )}
        </div>

        {/* AI Tips */}
        <div className="mt-4 p-3 bg-info bg-opacity-10 rounded">
          <h6 className="text-info">
            <i className="bi bi-lightbulb me-2"></i>Smart Reply Tips
          </h6>
          <ul className="mb-0 small">
            <li>AI analyzes the original email's tone and content</li>
            <li>Replies are generated based on context and best practices</li>
            <li>You can customize the tone to match your communication style</li>
            <li>Always review and personalize before sending</li>
          </ul>
        </div>
      </Modal.Body>
      
      <Modal.Footer>
        <div className="d-flex justify-content-between w-100">
          <Button 
            variant="outline-secondary" 
            onClick={generateReplies}
            disabled={isGenerating}
          >
            <i className="bi bi-arrow-clockwise me-1"></i>
            Regenerate
          </Button>
          <div className="d-flex gap-2">
            <Button variant="secondary" onClick={onHide}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              onClick={handleUseReply}
              disabled={!selectedReply}
              title="Insert this reply into the email composer"
            >
              <i className="bi bi-pencil-square me-1"></i>
              Use This Reply
            </Button>
          </div>
        </div>
      </Modal.Footer>
    </Modal>
  );
};

export default SmartReplyModal;
