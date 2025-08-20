import React, { useState } from 'react';
import { Modal, Button, Form, Row, Col, Card, Badge, Spinner } from 'react-bootstrap';

const EmailAISearchModal = ({ show, onHide, emails, onSelectResults }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    
    try {
      // Add to search history
      setSearchHistory(prev => [
        { query: searchQuery, timestamp: new Date(), results: [] },
        ...prev.slice(0, 4)
      ]);
      
      // Simulate AI search
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const results = emails.filter(email => {
        const queryLower = searchQuery.toLowerCase();
        return email.subject.toLowerCase().includes(queryLower) ||
               email.snippet.toLowerCase().includes(queryLower) ||
               email.sender.toLowerCase().includes(queryLower);
      });
      
      setSearchResults(results);
      
      // Update search history with results
      setSearchHistory(prev => 
        prev.map((item, index) => 
          index === 0 ? { ...item, results } : item
        )
      );
    } catch (error) {
      console.error('AI Search Error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const exampleQueries = [
    "Find urgent emails from last week",
    "Show me emails about contracts",
    "Emails with attachments from John",
    "Meeting requests this month",
    "Unread emails from management"
  ];

  return (
    <Modal show={show} onHide={onHide} size="xl" centered className="ai-search-modal">
      <style>{`
        /* AI Search Modal - Black text and light orange buttons */
        .ai-search-modal .modal-content {
          color: #000000 !important;
          background-color: #ffffff !important;
          border: none;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
          border-radius: 12px;
        }
        
        .ai-search-modal .modal-header,
        .ai-search-modal .modal-body,
        .ai-search-modal .modal-footer {
          color: #000000 !important;
          background-color: #ffffff !important;
        }
        
        .ai-search-modal .modal-title {
          color: #000000 !important;
        }
        
        /* All buttons get light orange background with black text */
        .ai-search-modal .btn {
          background: #ffa500 !important; /* Light orange */
          border-color: #ffa500 !important;
          color: #000000 !important; /* Black text */
          font-weight: 600 !important;
        }
        
        .ai-search-modal .btn:hover {
          background: #ffb733 !important; /* Slightly lighter orange on hover */
          border-color: #ffa500 !important;
          color: #000000 !important;
          box-shadow: 0 4px 8px rgba(255, 165, 0, 0.3) !important;
          transform: translateY(-1px);
        }
        
        .ai-search-modal .btn:disabled {
          background: #d1d5db !important;
          border-color: #d1d5db !important;
          color: #6b7280 !important;
          opacity: 0.6;
        }
        
        /* Secondary buttons (like close) */
        .ai-search-modal .btn-secondary {
          background: rgba(255, 255, 255, 0.9) !important;
          border: 1px solid #ffa500 !important;
          color: #000000 !important;
        }
        
        .ai-search-modal .btn-secondary:hover {
          background: #fff0e6 !important;
          border-color: #ffa500 !important;
          color: #000000 !important;
        }
        
        /* Ensure all text in modal is black */
        .ai-search-modal * {
          color: #000000 !important;
        }
        
        /* Icon colors - use orange for primary icons */
        .ai-search-modal .bi-chat-dots {
          color: #ffa500 !important;
        }
        
        /* Form elements */
        .ai-search-modal .form-control,
        .ai-search-modal .form-select {
          color: #000000 !important;
          background-color: #ffffff !important;
          border-color: #dee2e6 !important;
        }
        
        .ai-search-modal .form-control:focus,
        .ai-search-modal .form-select:focus {
          color: #000000 !important;
          background-color: #ffffff !important;
          border-color: #ffa500 !important;
          box-shadow: 0 0 0 0.2rem rgba(255, 165, 0, 0.25) !important;
        }
        
        /* Text elements */
        .ai-search-modal .text-muted {
          color: #6b7280 !important;
        }
        
        .ai-search-modal .fw-medium {
          color: #000000 !important;
        }
        
        /* Cards styling */
        .ai-search-modal .email-card {
          transition: all 0.2s ease;
          border: 1px solid #e5e7eb;
          color: #000000 !important;
        }
        
        .ai-search-modal .email-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .ai-search-modal .card-header,
        .ai-search-modal .card-body,
        .ai-search-modal .card-title,
        .ai-search-modal .card-text {
          color: #000000 !important;
        }
        
        /* Badges */
        .ai-search-modal .badge {
          color: #ffffff !important;
        }
        
        /* Modal sections */
        .ai-search-modal .modal-header {
          background: white;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .ai-search-modal .modal-body {
          background: white;
        }
        
        .ai-search-modal .modal-footer {
          background: white;
          border-top: 1px solid #e5e7eb;
        }
        
        .ai-search-modal .popover-style-modal {
          background: white;
          border-radius: 12px;
          overflow: hidden;
        }
      `}</style>
      <div className="popover-style-modal">
        <Modal.Header closeButton className="border-0 pb-2" style={{ color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}>
          <Modal.Title className="fs-6 d-flex align-items-center" style={{ color: '#000000' }}>
            <i className="bi bi-chat-dots me-2"></i>
            AI Email Search Assistant
          </Modal.Title>
        </Modal.Header>
      
      <Modal.Body style={{ height: '70vh', display: 'flex', flexDirection: 'column' }} className="pt-0 pb-3">
        {/* Search Input */}
        <div className="mb-3">
          <Form.Group>
            <div className="fw-medium mb-2" style={{ color: '#000000' }}>
              Ask me anything about your emails:
            </div>
            <div className="d-flex gap-2">
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="e.g., 'Find all urgent emails from last week' or 'Show me emails about project updates'"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey && !isSearching) {
                    handleSearch();
                  }
                }}
              />
              <div className="d-flex flex-column gap-2">
                <Button
                  onClick={handleSearch}
                  disabled={isSearching || !searchQuery.trim()}
                  style={{ 
                    minWidth: '60px',
                    backgroundColor: '#f59e0b',
                    borderColor: '#f59e0b',
                    color: 'black'
                  }}
                >
                  {isSearching ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    <i className="bi bi-search"></i>
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={() => setSearchQuery('')}
                  disabled={!searchQuery.trim()}
                  title="Clear search"
                  style={{
                    backgroundColor: '#6b7280',
                    borderColor: '#6b7280',
                    color: 'white'
                  }}
                >
                  <i className="bi bi-x"></i>
                </Button>
              </div>
            </div>
            <small className="text-muted mt-1 d-block">
              <i className="bi bi-info-circle me-1"></i>
              Press Ctrl+Enter to search, or click the search button
            </small>
          </Form.Group>
        </div>

        {/* Search History */}
        {searchHistory.length > 0 && (
          <div className="mb-3">
            <div className="fw-medium mb-2" style={{ color: '#166534' }}>
              Recent Searches:
            </div>
            <div className="d-flex flex-wrap gap-2">
              {searchHistory.slice(0, 3).map((search, index) => (
                <Button
                  key={index}
                  size="sm"
                  onClick={() => {
                    setSearchQuery(search.query);
                    setSearchResults(search.results);
                  }}
                  style={{
                    backgroundColor: '#f59e0b',
                    borderColor: '#f59e0b',
                    color: 'black',
                    fontSize: '0.8rem'
                  }}
                >
                  "{search.query}"
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results */}
        <div className="flex-grow-1" style={{ overflowY: 'auto' }}>
          {isSearching ? (
            <div className="text-center py-5">
              <Spinner animation="border" className="mb-3" />
              <div>
                <h6>AI is analyzing your request...</h6>
                <p className="text-muted">Searching through {emails.length} emails using advanced AI algorithms</p>
              </div>
            </div>
          ) : searchResults.length > 0 ? (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="fw-medium" style={{ color: '#166534' }}>
                  Search Results ({searchResults.length} emails found)
                </div>
                <Button
                  size="sm"
                  onClick={() => onSelectResults(searchResults)}
                  style={{
                    backgroundColor: '#f59e0b',
                    borderColor: '#f59e0b',
                    color: 'black'
                  }}
                >
                  Select All Results
                </Button>
              </div>
              <Row className="g-3">
                {searchResults.map((email) => (
                  <Col key={email.id} md={6}>
                    <Card className="h-100 email-card">
                      <Card.Header className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-envelope me-2 text-primary"></i>
                          <Badge bg={email.status === 'unread' ? 'primary' : 'success'}>
                            {email.status}
                          </Badge>
                        </div>
                        <small className="text-muted">{email.sender.split('@')[0]}</small>
                      </Card.Header>
                      <Card.Body>
                        <h6 className="card-title text-truncate" title={email.subject}>
                          {email.subject}
                        </h6>
                        <p className="card-text small text-muted text-truncate">
                          {email.snippet}
                        </p>
                        <div className="d-flex justify-content-between align-items-center">
                          <small className="text-muted">
                            {new Date(email.sentDate).toLocaleDateString()}
                          </small>
                          {email.hasAttachments && (
                            <Badge bg="secondary">
                              <i className="bi bi-paperclip"></i>
                            </Badge>
                          )}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          ) : searchQuery && !isSearching ? (
            <div className="text-center py-5">
              <i className="bi bi-search fs-1 text-muted mb-3 d-block"></i>
              <h6>No emails found</h6>
              <p className="text-muted">
                Try rephrasing your search or using different keywords.
              </p>
            </div>
          ) : (
            <div className="text-center py-5">
              <i className="bi bi-chat-dots fs-1 mb-3 d-block" style={{ color: '#166534' }}></i>
              <h6>AI Email Search Assistant</h6>
              <p className="text-muted">
                Ask me anything about your emails using natural language.
              </p>
              <div className="mt-4">
                <div className="fw-medium mb-3" style={{ color: '#166534' }}>
                  Example Queries:
                </div>
                <div className="d-flex flex-wrap gap-2 justify-content-center">
                  {exampleQueries.map((example, index) => (
                    <Button
                      key={index}
                      size="sm"
                      onClick={() => {
                        setSearchQuery(example);
                        handleSearch();
                      }}
                      style={{
                        backgroundColor: '#f59e0b',
                        borderColor: '#f59e0b',
                        color: 'black',
                        fontSize: '0.8rem',
                        margin: '2px'
                      }}
                    >
                      "{example}"
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal.Body>
      
      <Modal.Footer className="border-0 pt-0">
        <div className="w-100 d-flex justify-content-between align-items-center">
          <div></div>
          <div className="d-flex gap-2">
            {searchResults.length > 0 && (
              <Button
                onClick={() => onSelectResults(searchResults)}
                style={{
                  backgroundColor: '#f59e0b',
                  borderColor: '#f59e0b',
                  color: 'black'
                }}
              >
                <i className="bi bi-check-square me-2"></i>
                Select All Results ({searchResults.length})
              </Button>
            )}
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
        </div>
      </Modal.Footer>
      </div>
      
      <style jsx>{`
        .ai-search-modal .modal-content {
          border: none;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
          border-radius: 12px;
        }
        
        .popover-style-modal {
          background: white;
          border-radius: 12px;
          overflow: hidden;
        }
        
        .ai-search-modal .modal-header {
          background: white;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .ai-search-modal .modal-body {
          background: white;
        }
        
        .ai-search-modal .modal-footer {
          background: white;
          border-top: 1px solid #e5e7eb;
        }
        
        .ai-search-modal .btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }
        
        .email-card {
          transition: all 0.2s ease;
          border: 1px solid #e5e7eb;
        }
        
        .email-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
      `}</style>
    </Modal>
  );
};

export default EmailAISearchModal;
