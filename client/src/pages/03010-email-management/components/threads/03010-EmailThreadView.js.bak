import React, { useState } from "react";
import {
  Card,
  Button,
  Badge,
  Row,
  Col,
  Dropdown,
  Modal,
  Form,
} from "react-bootstrap";
import EmailStatusIndicator from "../status/03010-EmailStatusIndicator.js";

const EmailThreadView = ({
  threads,
  onSelectThread,
  onViewEmail,
  onActivateAITool,
  activeAIProcesses = [],
  searchTerm = "",
  statusFilter = "all",
  attachmentFilter = "all",
  currentUser = null,
  joinedThreads = new Set(),
  onJoinThread = () => {},
  showJoinedOnly = false,
}) => {
  const [expandedThreads, setExpandedThreads] = useState(new Set());
  const [showAIToolsModal, setShowAIToolsModal] = useState(false);
  const [selectedThread, setSelectedThread] = useState(null);

  // Determine email processing status
  const getEmailProcessingStatus = (email) => {
    // Check if email is currently being processed
    const isBeingProcessed = activeAIProcesses.some((p) => p.emailId === email.id);
    
    if (isBeingProcessed) {
      // Find the active process to determine which stage
      const activeProcess = activeAIProcesses.find((p) => p.emailId === email.id);
      if (activeProcess) {
        // If progress is less than 50%, it's parsing
        // If progress is 50% or more, it's AI processing
        return activeProcess.progress < 50 ? "parsing" : "ai_processing";
      }
      return "parsing";
    }
    
    // If email has AI results, it's ready
    if (email.aiProcessed && email.aiResults && Object.keys(email.aiResults).length > 0) {
      return "ready";
    }
    
    // If email has been processed but no specific AI results, it's ready
    if (email.aiProcessed) {
      return "ready";
    }
    
    // Default state is received
    return "received";
  };

  // Get progress for active AI processes
  const getEmailProcessingProgress = (email) => {
    const activeProcess = activeAIProcesses.find((p) => p.emailId === email.id);
    return activeProcess ? activeProcess.progress : 0;
  };

  // Get thread overall status (most advanced status of emails in thread)
  const getThreadProcessingStatus = (thread) => {
    if (!thread.emails || thread.emails.length === 0) return "received";
    
    const statuses = thread.emails.map(email => getEmailProcessingStatus(email));
    
    // Priority order: ready > ai_processing > parsing > received
    if (statuses.includes("ready")) return "ready";
    if (statuses.includes("ai_processing")) return "ai_processing";
    if (statuses.includes("parsing")) return "parsing";
    return "received";
  };

  const toggleThread = (threadId) => {
    setExpandedThreads((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(threadId)) {
        newSet.delete(threadId);
      } else {
        newSet.add(threadId);
      }
      return newSet;
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "Today";
    if (diffDays === 2) return "Yesterday";
    if (diffDays <= 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "danger";
      case "normal":
        return "secondary";
      case "low":
        return "success";
      default:
        return "secondary";
    }
  };

  // Filter threads based on search term, status, and attachment filters
  const getFilteredThreads = () => {
    return threads.filter((thread) => {
      // Check if thread matches search term
      const matchesSearch = 
        searchTerm === "" ||
        thread.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        thread.participants.some(participant => 
          participant.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        thread.emails.some(email => 
          email.snippet.toLowerCase().includes(searchTerm.toLowerCase()) ||
          email.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
          email.recipient.toLowerCase().includes(searchTerm.toLowerCase())
        );

      // Check if thread matches status filter
      const matchesStatus = 
        statusFilter === "all" ||
        thread.emails.some(email => {
          switch (statusFilter) {
            case "unread":
              return !email.isRead;
            case "read":
              return email.isRead;
            case "replied":
              return email.status === "replied";
            case "forwarded":
              return email.status === "forwarded";
            case "flagged":
              return email.isFlagged;
            case "archived":
              return email.status === "archived";
            default:
              return true;
          }
        });

      // Check if thread matches attachment filter
      const matchesAttachment =
        attachmentFilter === "all" ||
        (attachmentFilter === "with" && thread.hasAttachments) ||
        (attachmentFilter === "without" && !thread.hasAttachments);

      return matchesSearch && matchesStatus && matchesAttachment;
    });
  };

  const filteredThreads = getFilteredThreads();

  if (!threads || threads.length === 0) {
    return (
      <div className="text-center py-4">
        <i className="bi bi-chat-dots fs-1 text-muted mb-3 d-block"></i>
        <p className="text-muted">No email threads found.</p>
      </div>
    );
  }

  if (filteredThreads.length === 0) {
    return (
      <div className="text-center py-4">
        <i className="bi bi-search fs-1 text-muted mb-3 d-block"></i>
        <p className="text-muted">No threads found matching your search criteria.</p>
        <small className="text-muted">
          Try adjusting your search term or filters to see more results.
        </small>
      </div>
    );
  }

  return (
    <div className="thread-view">
      <Row className="g-3">
        {filteredThreads.map((thread) => (
          <Col key={thread.id} md={6}>
            <Card className={`h-100 thread-card ${joinedThreads.has(thread.id) ? 'joined-thread' : ''}`}>
          <Card.Header
            className="d-flex justify-content-between align-items-center"
            style={{ cursor: "pointer" }}
            onClick={() => toggleThread(thread.id)}
          >
            <div className="d-flex align-items-center flex-grow-1">
              {/* Thread Join Checkbox */}
              <Form.Check
                type="checkbox"
                checked={joinedThreads.has(thread.id)}
                onChange={() => onJoinThread(thread.id)}
                className="join-thread-checkbox me-2"
                onClick={(e) => e.stopPropagation()}
                title={joinedThreads.has(thread.id) ? "Unjoin thread from analysis" : "Join thread for analysis"}
              />
              <div className="me-3">
                <i
                  className={`bi ${expandedThreads.has(thread.id) ? "bi-chevron-down" : "bi-chevron-right"}`}
                ></i>
              </div>
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <h6
                    className="mb-0 text-truncate d-flex align-items-center"
                    style={{ maxWidth: "400px" }}
                  >
                    <span
                      className={`ai-status-circle ${
                        thread.emails?.some((email) => email.aiProcessed)
                          ? "ai-status-processed"
                          : activeAIProcesses.some((p) =>
                                thread.emails?.some(
                                  (email) => p.emailId === email.id
                                )
                              )
                            ? "ai-status-pending"
                            : "ai-status-not-processed"
                      }`}
                      title={
                        thread.emails?.some((email) => email.aiProcessed)
                          ? "Thread has AI-processed emails"
                          : activeAIProcesses.some((p) =>
                                thread.emails?.some(
                                  (email) => p.emailId === email.id
                                )
                              )
                            ? "Thread emails being processed by AI"
                            : "Thread not AI processed"
                      }
                    >
                      <i className="bi bi-robot"></i>
                    </span>
                    <span style={{ marginLeft: "8px" }}>{thread.subject}</span>
                  </h6>
                  <div className="d-flex align-items-center gap-2">
                    {thread.unreadCount > 0 && (
                      <div className="thread-unread-count">
                        {thread.unreadCount}
                      </div>
                    )}
                    {thread.hasAttachments && (
                      <Badge bg="secondary">
                        <i className="bi bi-paperclip"></i>
                      </Badge>
                    )}
                    <Badge bg={getPriorityColor(thread.priority)}>
                      {thread.priority}
                    </Badge>
                    <small className="text-muted">
                      {formatDate(thread.lastActivity)}
                    </small>
                  </div>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <div className="thread-participants">
                    {thread.participants
                      .slice(0, 3)
                      .map((participant, index) => (
                        <span key={index} className="thread-participant">
                          {participant.split("@")[0]}
                        </span>
                      ))}
                    {thread.participants.length > 3 && (
                      <span className="thread-participant">
                        +{thread.participants.length - 3}
                      </span>
                    )}
                  </div>
                  <small className="text-muted">
                    {thread.emails.length} message
                    {thread.emails.length !== 1 ? "s" : ""}
                  </small>
                </div>
                
                {/* Thread Status Indicator */}
                <div className="mt-2">
                  <EmailStatusIndicator
                    status={getThreadProcessingStatus(thread)}
                    progress={0}
                    showProgress={activeAIProcesses.some((p) =>
                      thread.emails?.some((email) => p.emailId === email.id)
                    )}
                    size="compact"
                    className="thread-status-indicator"
                  />
                </div>
              </div>
            </div>
            <div className="ms-3 d-flex gap-2" onClick={(e) => e.stopPropagation()}>
              <Button
                variant="ai-tools"
                size="sm"
                title="AI Thread Processing - Click for details"
                onClick={() => {
                  // Use the first email in the thread for AI processing
                  onActivateAITool('email-summarizer', thread.emails[0]);
                }}
              >
                <i className="bi bi-robot"></i>
              </Button>
              <Dropdown>
                <Dropdown.Toggle variant="outline-secondary" size="sm">
                  <i className="bi bi-three-dots"></i>
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => onSelectThread(thread)}>
                    <i className="bi bi-eye me-2"></i>View Thread
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => console.log("Mark as read")}>
                    <i className="bi bi-check-circle me-2"></i>Mark as Read
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={() => console.log("Archive thread")}>
                    <i className="bi bi-archive me-2"></i>Archive Thread
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </Card.Header>

          {expandedThreads.has(thread.id) && (
            <Card.Body>
              <div className="thread-emails">
                {thread.emails.map((email, index) => (
                  <div key={email.id} className="email-in-thread mb-3">
                    <div className="d-flex align-items-start">
                      <div className="me-3">
                        <div
                          className="thread-email-avatar"
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "50%",
                            background: "#4A89DC",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.8rem",
                            fontWeight: "bold",
                          }}
                        >
                          {email.sender.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <div>
                            <strong>{email.sender}</strong>
                            <small className="text-muted ms-2">
                              to {email.recipient}
                            </small>
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            {!email.isRead && (
                              <Badge bg="primary" size="sm">
                                <i className="bi bi-envelope"></i>
                              </Badge>
                            )}
                            <small className="text-muted">
                              {new Date(email.sentDate).toLocaleString()}
                            </small>
                              <div className="d-flex gap-1">
                                <Button
                                  variant="ai-tools"
                                  size="sm"
                                  title="Open AI Tools for this email"
                                  onClick={() => onActivateAITool('email-summarizer', email)}
                                >
                                  <i className="bi bi-robot"></i>
                                </Button>
                                <Dropdown>
                                <Dropdown.Toggle
                                  variant="link"
                                  size="sm"
                                  className="p-0"
                                >
                                  <i className="bi bi-three-dots-vertical"></i>
                                </Dropdown.Toggle>
                                <Dropdown.Menu>
                                  <Dropdown.Item
                                    onClick={() => onViewEmail(email)}
                                  >
                                    <i className="bi bi-eye me-2"></i>View Email
                                  </Dropdown.Item>
                                  <Dropdown.Item
                                    onClick={() =>
                                      console.log("Reply to email")
                                    }
                                  >
                                    <i className="bi bi-reply me-2"></i>Reply
                                  </Dropdown.Item>
                                  <Dropdown.Item
                                    onClick={() =>
                                      onActivateAITool("smart-reply", email)
                                    }
                                  >
                                    <i className="bi bi-reply-all me-2"></i>
                                    Smart Reply
                                  </Dropdown.Item>
                                </Dropdown.Menu>
                              </Dropdown>
                            </div>
                          </div>
                        </div>
                        <div
                          className="email-snippet p-2 bg-light rounded"
                          style={{ cursor: "pointer" }}
                          onClick={() => onViewEmail(email)}
                        >
                          <p className="mb-0 text-truncate">{email.snippet}</p>
                          {email.hasAttachments && (
                            <div className="mt-1">
                              <Badge bg="secondary" size="sm">
                                <i className="bi bi-paperclip me-1"></i>
                                Attachments
                              </Badge>
                            </div>
                          )}
                        </div>
                        
                        {/* Individual Email Status Indicator */}
                        <div className="mt-2">
                          <EmailStatusIndicator
                            status={getEmailProcessingStatus(email)}
                            progress={getEmailProcessingProgress(email)}
                            showProgress={activeAIProcesses.some((p) => p.emailId === email.id)}
                            size="compact"
                            className="email-status-indicator"
                          />
                        </div>
                      </div>
                    </div>
                    {index < thread.emails.length - 1 && (
                      <hr className="my-3" />
                    )}
                  </div>
                ))}
              </div>

              <div className="thread-actions mt-3 pt-3 border-top">
                <div className="d-flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => console.log("Reply to thread")}
                  >
                    <i className="bi bi-reply me-1"></i>
                    Reply
                  </Button>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => console.log("Reply all to thread")}
                  >
                    <i className="bi bi-reply-all me-1"></i>
                    Reply All
                  </Button>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => console.log("Forward thread")}
                  >
                    <i className="bi bi-arrow-right me-1"></i>
                    Forward
                  </Button>
                </div>
              </div>
            </Card.Body>
          )}
            </Card>
          </Col>
        ))}
      </Row>

      {/* AI Tools Modal - Matches all-docs page styling */}
      <Modal
        show={showAIToolsModal}
        onHide={() => setShowAIToolsModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-robot me-2"></i>AI Tools & Agents
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedThread && (
            <div className="mb-3">
              <h6 style={{ color: '#FFA500', fontWeight: '600' }}>Selected Thread:</h6>
              <div className="p-2 bg-light rounded">
                <strong>{selectedThread.subject}</strong>
                <br />
                <small className="text-muted">
                  {selectedThread.emails.length} message{selectedThread.emails.length !== 1 ? 's' : ''} • {selectedThread.participants.length} participant{selectedThread.participants.length !== 1 ? 's' : ''}
                </small>
              </div>
            </div>
          )}

          <h6 className="mb-3" style={{ color: '#FFA500', fontWeight: '600' }}>Available AI Tools:</h6>
          <Row className="g-3">
            {[
              {
                id: "document-analyzer",
                name: "Document Analyzer",
                description: "AI-powered document content analysis and insights",
                icon: "bi-file-earmark-text",
                category: "analysis",
                enabled: true,
              },
              {
                id: "content-summarizer",
                name: "Content Summarizer",
                description: "Generate intelligent summaries of document content",
                icon: "bi-card-text",
                category: "processing",
                enabled: true,
              },
              {
                id: "compliance-checker",
                name: "Compliance Checker",
                description: "Check documents against compliance requirements",
                icon: "bi-shield-check",
                category: "validation",
                enabled: true,
              },
              {
                id: "version-comparator",
                name: "Version Comparator",
                description: "Compare different versions of documents",
                icon: "bi-arrow-left-right",
                category: "comparison",
                enabled: true,
              },
              {
                id: "translator",
                name: "Document Translator",
                description: "Translate documents to different languages",
                icon: "bi-translate",
                category: "processing",
                enabled: true,
              },
              {
                id: "qa-agent",
                name: "Q&A Agent",
                description: "Ask questions about document content",
                icon: "bi-chat-dots",
                category: "interaction",
                enabled: true,
              },
            ].map((tool) => (
              <Col key={tool.id} md={6}>
                <Card
                  className={`ai-tool-card h-100 ${!tool.enabled ? "opacity-50" : ""}`}
                  style={{ 
                    cursor: tool.enabled ? "pointer" : "default",
                    transition: "all 0.2s ease"
                  }}
                  onClick={() =>
                    tool.enabled &&
                    onActivateAITool(tool.id, selectedThread?.emails[0])
                  }
                >
                  <Card.Body className="text-center">
                    <i
                      className={`${tool.icon} fs-2 text-primary mb-2 d-block`}
                      style={{ color: '#FFA500 !important' }}
                    ></i>
                    <h6 className="card-title">{tool.name}</h6>
                    <p className="card-text small text-muted">
                      {tool.description}
                    </p>
                    <Badge bg="secondary" className="mb-2">
                      {tool.category}
                    </Badge>
                    <br />
                    <Button
                      variant={tool.enabled ? "warning" : "secondary"}
                      size="sm"
                      disabled={!tool.enabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (tool.enabled) {
                          onActivateAITool(tool.id, selectedThread?.emails[0]);
                          setShowAIToolsModal(false);
                        }
                      }}
                      style={{
                        backgroundColor: tool.enabled ? '#FFA500' : undefined,
                        borderColor: tool.enabled ? '#FFA500' : undefined,
                        color: tool.enabled ? 'white' : undefined
                      }}
                    >
                      {tool.enabled ? "Activate" : "Coming Soon"}
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowAIToolsModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default EmailThreadView;
