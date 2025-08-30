import React, { useState, useEffect } from "react";
import {
  Card,
  Button,
  Row,
  Col,
  Tabs,
  Tab,
  Table,
  Form,
  Modal,
  Alert
} from "react-bootstrap";

// MANDATORY: Core imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Agent imports
import FinancialAnalysisAgent from './agents/02400-financial-analysis-agent.js';
import QualityAnalysisAgent from './agents/02400-quality-analysis-agent.js';
import PerformanceAnalysisAgent from './agents/02400-performance-analysis-agent.js';
import LicensingAnalysisAgent from './agents/02400-licensing-analysis-agent.js';
import SafetyAnalysisAgent from './agents/02400-safety-analysis-agent.js';
import PromptsService from "@common/js/services/promptsService.js";

// Page-specific imports
import "./css/02400-contractor-vetting.css";

const ContractorVettingPageComponent = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  
  // Page state
  const [activeTab, setActiveTab] = useState("details");
  const [contractors, setContractors] = useState([]);
  const [selectedContractor, setSelectedContractor] = useState(null);
  const [showAllTabs, setShowAllTabs] = useState(false);
  const [dashboardStats, setDashboardStats] = useState({
    totalContractors: 0,
    avgScore: 0,
    highScores: 0,
    pendingReviews: 0
  });
  const [evaluationResults, setEvaluationResults] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [modalTitle, setModalTitle] = useState("");

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[ContractorVetting] Component mounting - setting title and initializing settings");
    document.title = "Contractor Vetting System";
    
    // Set page name for Accordion system
    window.pageName = "02400-contractor-vetting";

    const initSettings = async () => {
      try {
        console.log("[ContractorVetting] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[ContractorVetting] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[ContractorVetting] Settings manager initialized");
        // await settingsManager.applySettings(); // DO NOT CALL as per documentation
        console.log("[ContractorVetting] Settings manager initialized - using defaults");
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[ContractorVetting] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        setIsSettingsInitialized(true);
      }
    };

    initSettings();

    // Cleanup function
    return () => {
      console.log("[ContractorVetting] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Load mock data
  useEffect(() => {
    loadMockData();
    // Initialize chat with welcome message
    setChatMessages([
      {
        type: 'agent',
        sender: 'System Agent',
        message: 'Welcome to the Contractor Vetting System! I\'ll help you evaluate contractors and provide real-time analysis of uploaded documents.'
      }
    ]);
  }, []);

  const loadMockData = () => {
    // Load mock contractors
    const mockContractors = [
      { id: 1, name: 'ABC Construction Ltd' },
      { id: 2, name: 'Global Engineering Solutions' },
      { id: 3, name: 'Premier Infrastructure Corp' },
      { id: 4, name: 'Metropolitan Builders Group' },
      { id: 5, name: 'Apex Construction Services' }
    ];
    setContractors(mockContractors);

    // Load mock evaluation results
    const mockResults = [
      {
        id: 1,
        contractor: 'ABC Construction Ltd',
        documentType: 'Financial Information',
        path: '/documents/abc-construction/financial-statements.pdf',
        processing: 'PDF Extraction Complete',
        score: 87,
        confidence: 92,
        commentary: 'Successfully extracted financial data. Revenue growth of 15% year-over-year. Strong financial position indicated.'
      },
      {
        id: 2,
        contractor: 'Global Engineering Solutions',
        documentType: 'Safety Documentation',
        path: '/documents/global-engineering/safety-policy.pdf',
        processing: 'PDF Extraction Complete',
        score: 94,
        confidence: 89,
        commentary: 'Comprehensive safety management system documented. Zero incidents in past 24 months. Excellent safety record.'
      },
      {
        id: 3,
        contractor: 'Premier Infrastructure Corp',
        documentType: 'Licensing and Certifications',
        path: '/documents/premier-infra/contractor-license.pdf',
        processing: 'PDF Extraction Complete',
        score: 78,
        confidence: 85,
        commentary: 'All required licenses present. One certification expires within 6 months - renewal required.'
      }
    ];
    setEvaluationResults(mockResults);
    
    // Update dashboard stats
    const totalDocs = mockResults.length;
    const avgScore = Math.round(mockResults.reduce((sum, result) => sum + result.score, 0) / totalDocs);
    const highScores = mockResults.filter(result => result.score >= 85).length;
    
    setDashboardStats({
      totalContractors: mockContractors.length,
      avgScore: avgScore,
      highScores: highScores,
      pendingReviews: 0
    });
  };

  const handleContractorChange = (event) => {
    const contractorId = parseInt(event.target.value);
    const contractor = contractors.find(c => c.id === contractorId);
    setSelectedContractor(contractor);
  };

  const openModal = (type, title) => {
    setModalType(type);
    setModalTitle(title);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType("");
    setModalTitle("");
  };

  const analyzeSection = async (section) => {
    const sectionNames = {
      'details': 'Contractor Details',
      'financial': 'Financial Information',
      'licensing': 'Licensing and Certifications',
      'performance': 'Past Performance',
      'safety': 'Health and Safety',
      'compliance': 'Legal Compliance',
      'employees': 'Employee Details',
      'qualification': 'Pre-Qualification',
      'agreements': 'Agreements'
    };

    const sectionName = sectionNames[section] || section;
    
    // Add user message to chat
    const userMessage = {
      type: 'user',
      sender: 'User',
      message: `Analyze ${sectionName}`
    };
    setChatMessages(prev => [...prev, userMessage]);
    
    // Get the appropriate agent and prompt for the section
    let agent = null;
    let promptKey = '';
    
    switch(section) {
      case 'financial':
        agent = new FinancialAnalysisAgent();
        promptKey = 'contractor_financial_analysis';
        break;
      case 'quality':
        agent = new QualityAnalysisAgent();
        promptKey = 'contractor_quality_analysis';
        break;
      case 'performance':
        agent = new PerformanceAnalysisAgent();
        promptKey = 'contractor_performance_analysis';
        break;
      case 'licensing':
        agent = new LicensingAnalysisAgent();
        promptKey = 'contractor_licensing_analysis';
        break;
      case 'safety':
        agent = new SafetyAnalysisAgent();
        promptKey = 'contractor_safety_analysis';
        break;
      default:
        // For other sections, use a generic response
        setTimeout(() => {
          const responses = [
            `Analyzing ${sectionName}... Found 3 potential compliance issues that require review.`,
            `${sectionName} evaluation complete. Score: 87%. Recommend additional verification of submitted documents.`,
            `Processing ${sectionName} documents. Extracted key information and cross-referenced with database.`,
            `${sectionName} assessment finished. All required fields completed with 92% confidence in data accuracy.`
          ];
          
          const randomResponse = responses[Math.floor(Math.random() * responses.length)];
          const agentMessage = {
            type: 'agent',
            sender: 'Document Analysis Agent',
            message: randomResponse
          };
          setChatMessages(prev => [...prev, agentMessage]);
        }, 1500);
        return;
    }
    
    // Get the dynamic prompt
    const prompt = await PromptsService.getPromptByKey(promptKey, `Analyze contractor ${sectionName} documents`);
    
    // Simulate agent response with dynamic prompt
    setTimeout(() => {
      const responses = [
        `${sectionName} analysis initiated using specialized AI prompt: "${prompt.substring(0, 100)}..."`,
        `Processing ${sectionName} documents with advanced contractor vetting algorithms. Prompt: "${prompt.substring(0, 80)}..."`,
        `Analyzing ${sectionName} using dynamic prompt from database: "${prompt.substring(0, 120)}..."`,
        `${sectionName} evaluation started. Using AI prompt: "${prompt.substring(0, 90)}..."`
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      const agentMessage = {
        type: 'agent',
        sender: 'Document Analysis Agent',
        message: randomResponse
      };
      setChatMessages(prev => [...prev, agentMessage]);
    }, 1500);
  };

  const sendChatMessage = () => {
    if (chatInput.trim()) {
      const userMessage = {
        type: 'user',
        sender: 'User',
        message: chatInput.trim()
      };
      setChatMessages(prev => [...prev, userMessage]);
      setChatInput("");

      // Simulate agent response
      setTimeout(() => {
        const responses = [
          "I've analyzed the contractor documentation and found several compliance issues that need attention.",
          "The financial statements look good, but I recommend reviewing the bonding capacity evidence more closely.",
          "Based on the safety documentation, this contractor meets our minimum requirements with a score of 85%.",
          "I've processed the licensing certificates and everything appears to be in order."
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        const agentMessage = {
          type: 'agent',
          sender: 'Vetting Assistant',
          message: randomResponse
        };
        setChatMessages(prev => [...prev, agentMessage]);
      }, 1000);
    }
  };

  const handleChatKeyPress = (event) => {
    if (event.key === 'Enter') {
      sendChatMessage();
    }
  };

  const copyLastMessage = () => {
    if (chatMessages.length > 0) {
      const lastMessage = chatMessages[chatMessages.length - 1];
      navigator.clipboard.writeText(lastMessage.message).then(() => {
        // Could add toast notification here
        console.log('Message copied to clipboard');
      }).catch(err => {
        console.error('Failed to copy message:', err);
      });
    }
  };

  const getScoreClass = (score) => {
    if (score >= 85) return 'score-high';
    if (score >= 70) return 'score-medium';
    return 'score-low';
  };

  const filteredResults = evaluationResults.filter(result => 
    result.contractor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.documentType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.commentary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="contractor-vetting-page-container">
      {/* Header */}
      <div className="page-header">
        <Card className="header-card">
          <Card.Body className="text-center">
            <h1>Contractor Vetting System</h1>
            <p>Comprehensive evaluation and documentation management for contractor qualification</p>
          </Card.Body>
        </Card>
      </div>

      {/* Dashboard Stats */}
      <div className="dashboard-section">
        <Card className="dashboard-card">
          <Card.Body>
            <Row className="dashboard-stats">
              <Col md={3} className="text-center">
                <div className="stat-card">
                  <h3>{dashboardStats.totalContractors}</h3>
                  <p>Total Contractors</p>
                </div>
              </Col>
              <Col md={3} className="text-center">
                <div className="stat-card">
                  <h3>{dashboardStats.avgScore}%</h3>
                  <p>Average Score</p>
                </div>
              </Col>
              <Col md={3} className="text-center">
                <div className="stat-card">
                  <h3>{dashboardStats.highScores}</h3>
                  <p>High Scores (85+)</p>
                </div>
              </Col>
              <Col md={3} className="text-center">
                <div className="stat-card">
                  <h3>{dashboardStats.pendingReviews}</h3>
                  <p>Pending Reviews</p>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>

      {/* Main Content */}
      <div className="main-content-section">
        <Row>
          {/* Left Column - Tabbed Interface */}
          <Col lg={8}>
            <Card className="content-card">
              <Card.Body>
                {/* Contractor Selection */}
                <div className="contractor-selection">
                  <Form.Label>Select Contractor:</Form.Label>
                  <Form.Select 
                    value={selectedContractor?.id || ''} 
                    onChange={handleContractorChange}
                  >
                    <option value="">Select a contractor...</option>
                    {contractors.map(contractor => (
                      <option key={contractor.id} value={contractor.id}>
                        {contractor.name}
                      </option>
                    ))}
                  </Form.Select>
                </div>
                <Tabs
                  activeKey={activeTab}
                  onSelect={(key) => setActiveTab(key)}
                  className="contractor-tabs"
                  mountOnEnter={true}
                  unmountOnExit={true}
                >
                  <Tab eventKey="details" title="Contractor Details">
                    <div className="tab-content-area">
                      <div className="section-header">
                        <h4>Contractor Details</h4>
                        <Button
                          variant="primary"
                          onClick={() => openModal('details', 'Contractor Details')}
                        >
                          Edit Details
                        </Button>
                      </div>
                      <div className="agent-output">
                        <h5>Agent Analysis Output</h5>
                        <p>No analysis performed yet. Click "Analyze Contractor Details" to process.</p>
                      </div>
                      <Button
                        variant="primary"
                        onClick={() => analyzeSection('details')}
                        className="mt-3"
                      >
                        Analyze Contractor Details
                      </Button>
                    </div>
                  </Tab>
                  
                  {(showAllTabs || selectedContractor) && (
                    <>
                  
                  <Tab eventKey="financial" title="Financial Info">
                    <div className="tab-content-area">
                      <div className="section-header">
                        <h4>Financial Information</h4>
                        <Button
                          variant="primary"
                          onClick={() => openModal('financial', 'Financial Information')}
                        >
                          Upload Documents
                        </Button>
                      </div>
                      <div className="agent-output">
                        <h5>Agent Analysis Output</h5>
                        <p>No analysis performed yet. Upload documents and click "Analyze Financial Info" to process.</p>
                      </div>
                      <Button
                        variant="primary"
                        onClick={() => analyzeSection('financial')}
                        className="mt-3"
                      >
                        Analyze Financial Info
                      </Button>
                    </div>
                  </Tab>
                  
                  <Tab eventKey="licensing" title="Licensing">
                    <div className="tab-content-area">
                      <div className="section-header">
                        <h4>Licensing and Certifications</h4>
                        <Button
                          variant="primary"
                          onClick={() => openModal('licensing', 'Licensing and Certifications')}
                        >
                          Upload Documents
                        </Button>
                      </div>
                      <div className="agent-output">
                        <h5>Agent Analysis Output</h5>
                        <p>No analysis performed yet. Upload documents and click "Analyze Licensing" to process.</p>
                      </div>
                      <Button
                        variant="primary"
                        onClick={() => analyzeSection('licensing')}
                        className="mt-3"
                      >
                        Analyze Licensing
                      </Button>
                    </div>
                  </Tab>
                  
                  <Tab eventKey="performance" title="Performance">
                    <div className="tab-content-area">
                      <div className="section-header">
                        <h4>Past Performance & References</h4>
                        <Button
                          variant="primary"
                          onClick={() => openModal('performance', 'Past Performance & References')}
                        >
                          Upload Documents
                        </Button>
                      </div>
                      <div className="agent-output">
                        <h5>Agent Analysis Output</h5>
                        <p>No analysis performed yet. Upload documents and click "Analyze Performance" to process.</p>
                      </div>
                      <Button
                        variant="primary"
                        onClick={() => analyzeSection('performance')}
                        className="mt-3"
                      >
                        Analyze Performance
                      </Button>
                    </div>
                  </Tab>
                  
                  <Tab eventKey="safety" title="Safety">
                    <div className="tab-content-area">
                      <div className="section-header">
                        <h4>Health and Safety Documentation</h4>
                        <Button
                          variant="primary"
                          onClick={() => openModal('safety', 'Health and Safety Documentation')}
                        >
                          Upload Documents
                        </Button>
                      </div>
                      <div className="agent-output">
                        <h5>Agent Analysis Output</h5>
                        <p>No analysis performed yet. Upload documents and click "Analyze Safety" to process.</p>
                      </div>
                      <Button
                        variant="primary"
                        onClick={() => analyzeSection('safety')}
                        className="mt-3"
                      >
                        Analyze Safety
                      </Button>
                    </div>
                  </Tab>
                  
                  <Tab eventKey="quality" title="Quality">
                    <div className="tab-content-area">
                      <div className="section-header">
                        <h4>Quality Management</h4>
                        <Button
                          variant="primary"
                          onClick={() => openModal('quality', 'Quality Management')}
                        >
                          Upload Documents
                        </Button>
                      </div>
                      <div className="agent-output">
                        <h5>Agent Analysis Output</h5>
                        <p>No analysis performed yet. Upload documents and click "Analyze Quality" to process.</p>
                      </div>
                      <Button
                        variant="primary"
                        onClick={() => analyzeSection('quality')}
                        className="mt-3"
                      >
                        Analyze Quality
                      </Button>
                    </div>
                  </Tab>
                </>
                  )}
                </Tabs>
              </Card.Body>
            </Card>
          </Col>

          {/* Right Column - Chat Assistant */}
          <Col lg={4}>
            <Card className="chatbot-card">
              <Card.Header className="chat-header">
                <h4>Vetting Assistant</h4>
              </Card.Header>
              <Card.Body className="d-flex flex-column p-0">
                <div className="chat-messages">
                  {chatMessages.map((message, index) => (
                    <div key={index} className={`message ${message.type}-message`}>
                      <div className="message-header">{message.sender}</div>
                      <div className="message-content">{message.message}</div>
                    </div>
                  ))}
                </div>
                <div className="chat-input">
                  <Form.Control
                    type="text"
                    placeholder="Ask about contractor evaluation..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={handleChatKeyPress}
                  />
                  <Button variant="primary" onClick={copyLastMessage} className="ms-2 wider-copy-button">
                    Copy
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Results Table */}
      <div className="results-section">
        <Card className="results-card">
          <Card.Header>
            <h4>Evaluation Results</h4>
            <Form.Control
              type="text"
              placeholder="Search contractors, document types, or keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mt-3"
            />
          </Card.Header>
          <Card.Body>
            <div className="table-responsive">
              <Table striped hover>
                <thead>
                  <tr>
                    <th>Contractor</th>
                    <th>Document Type</th>
                    <th>Document Path</th>
                    <th>Data Processing</th>
                    <th>Score</th>
                    <th>Confidence</th>
                    <th>Commentary</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResults.map((result) => (
                    <tr key={result.id}>
                      <td>{result.contractor}</td>
                      <td>{result.documentType}</td>
                      <td><small className="text-muted">{result.path}</small></td>
                      <td>{result.processing}</td>
                      <td>
                        <span className={`score-badge ${getScoreClass(result.score)}`}>
                          {result.score}%
                        </span>
                      </td>
                      <td>
                        <div className="confidence-bar">
                          <div 
                            className="confidence-fill" 
                            style={{ width: `${result.confidence}%` }}
                          ></div>
                        </div>
                        <small>{result.confidence}%</small>
                      </td>
                      <td><small>{result.commentary}</small></td>
                      <td>
                        <Button size="sm" variant="outline-primary" className="me-1">
                          View
                        </Button>
                        <Button size="sm" variant="outline-secondary">
                          Copy
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Generic Modal */}
      <Modal show={showModal} onHide={closeModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{modalTitle}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>This would contain the form for {modalTitle.toLowerCase()}.</p>
          <p>File upload areas and form fields would be implemented here.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeModal}>
            Close
          </Button>
          <Button variant="primary" onClick={closeModal}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
      
      {/* MANDATORY: Logout Button */}
      <button
        id="logout-button"
        onClick={() => {
          if (window.handleLogout) {
            window.handleLogout();
          } else {
            console.error("Global handleLogout function not found.");
          }
        }}
        className="logout-button"
      >
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  );
};

export default ContractorVettingPageComponent;
