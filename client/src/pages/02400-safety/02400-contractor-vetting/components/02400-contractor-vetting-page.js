import React, { useState, useEffect, useCallback } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
import { useModal } from "@components/modal/hooks/00170-useModal";
// Import CSS
import "./css/02400-contractor-vetting.css";

const PAGE_ID = "2400-contractor-vetting";

const ContractorVettingPageComponent = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [chatData, setChatData] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const { openModal } = useModal();

  const [activeAgentFlowId, setActiveAgentFlowId] = useState(null);
  const [isLoadingAgentFlowId, setIsLoadingAgentFlowId] = useState(false);
  const [agentFlowIdError, setAgentFlowIdError] = useState(null);

  const [evaluationResults, setEvaluationResults] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    totalContractors: 0,
    avgScore: 0,
    highScores: 0,
    pendingReviews: 0
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedContractor, setSelectedContractor] = useState(null);
  const [contractors, setContractors] = useState([]);
  const [loadingContractors, setLoadingContractors] = useState(true);

  // Effect to set page title
  useEffect(() => {
    document.title = "Contractor Vetting System";
  }, []);

  // Load contractors from database
  useEffect(() => {
    const loadContractors = async () => {
      try {
        setLoadingContractors(true);
        
        // Fetch contractors from the database
        const response = await fetch('/api/contractors', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        if (!response.ok) {
          throw new Error(`Failed to fetch contractors: ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log('[ContractorVetting] API Response:', data);
        
        if (data.success && Array.isArray(data.contractors)) {
          setContractors(data.contractors);
        } else {
          throw new Error('Invalid API response format');
        }
      } catch (error) {
        console.error('Error loading contractors:', error);
        // Fallback to mock data if API fails
        const mockContractors = [
          { id: 1, name: 'ABC Construction Ltd' },
          { id: 2, name: 'Global Engineering Solutions' },
          { id: 3, name: 'Premier Infrastructure Corp' },
          { id: 4, name: 'Metropolitan Builders Group' },
          { id: 5, name: 'Apex Construction Services' }
        ];
        setContractors(mockContractors);
      } finally {
        setLoadingContractors(false);
      }
    };

    loadContractors();
  }, []);

  useEffect(() => {
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    setSessionId(newSessionId);
  }, []);

  useEffect(() => {
    const init = async () => {
      await settingsManager.initialize();
      setIsSettingsInitialized(true);
    };
    init();
  }, []);

  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => setIsButtonContainerVisible(true), 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  // Load mock evaluation data
  useEffect(() => {
    loadMockEvaluationData();
  }, []);

  const loadMockEvaluationData = () => {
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
      totalContractors: 3,
      avgScore: avgScore,
      highScores: highScores,
      pendingReviews: 0
    });
  };

  const fetchAgentFlowId = useCallback(async (agentStateName) => {
    setIsLoadingAgentFlowId(true);
    setAgentFlowIdError(null);
    setActiveAgentFlowId(null);
    console.log(`[ContractorVettingPage DEBUG] Fetching flow ID for page '${PAGE_ID}', state '${agentStateName}'`);
    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || '');
      const response = await fetch(`${apiBaseUrl}/api/chatbots/${PAGE_ID}/${agentStateName}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch Agent chatbot ID for state '${agentStateName}': ${response.statusText} (${response.status})`);
      }
      const data = await response.json();
      if (!data.flow_id) {
        throw new Error(`Agent flow_id not found in API response for state '${agentStateName}'.`);
      }
      console.log(`[ContractorVettingPage DEBUG] Fetched flow ID '${data.flow_id}' for state '${agentStateName}'`);
      setActiveAgentFlowId(data.flow_id);
      return data.flow_id;
    } catch (err) {
      console.error(`Error fetching Agent flow ID for state '${agentStateName}':`, err);
      setAgentFlowIdError(err.message);
      setActiveAgentFlowId(null);
      return null;
    } finally {
      setIsLoadingAgentFlowId(false);
    }
  }, []);

  const handleStateChange = useCallback(async (newState, specificAgentState = null) => {
    if (currentState === newState && !specificAgentState) {
      setCurrentState(null);
      setActiveAgentFlowId(null);
      return;
    }

    setCurrentState(newState);

    if (newState === "agents") {
      const agentStateToFetch = specificAgentState || "agent";
      await fetchAgentFlowId(agentStateToFetch);
    } else {
      setActiveAgentFlowId(null);
    }
  }, [currentState, fetchAgentFlowId]);

  const handleLogout = () => {
    if (window.handleLogout) window.handleLogout();
    else console.error("Global handleLogout function not found.");
  };

  // Handle contractor selection
  const handleContractorChange = (event) => {
    const contractorId = parseInt(event.target.value);
    const contractor = contractors.find(c => c.id === contractorId);
    setSelectedContractor(contractor);
  };

  // Filter results based on search
  const filteredResults = evaluationResults.filter(result => 
    result.contractor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.documentType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.commentary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get score badge class
  const getScoreClass = (score) => {
    if (score >= 85) return 'success';
    if (score >= 70) return 'warning';
    return 'danger';
  };

  // Get the themed background image path
  const backgroundImagePath = getThemedImagePath('02400.png');

  return (
    <div
      className="contractor-vetting-page page-background"
      style={{
        backgroundImage: `url(${backgroundImagePath})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center bottom',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        width: '100%',
        zIndex: -1,
      }}
    >
      <div className="content-wrapper">
        <div className="main-content">
          {/* Dashboard Stats */}
          <div className="dashboard-stats-container mb-4">
            <div className="row text-center">
              <div className="col-md-3">
                <div className="stat-card">
                  <h3>{dashboardStats.totalContractors}</h3>
                  <p>Total Contractors</p>
                </div>
              </div>
              <div className="col-md-3">
                <div className="stat-card">
                  <h3>{dashboardStats.avgScore}%</h3>
                  <p>Average Score</p>
                </div>
              </div>
              <div className="col-md-3">
                <div className="stat-card">
                  <h3>{dashboardStats.highScores}</h3>
                  <p>High Scores (85+)</p>
                </div>
              </div>
              <div className="col-md-3">
                <div className="stat-card">
                  <h3>{dashboardStats.pendingReviews}</h3>
                  <p>Pending Reviews</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contractor Selection */}
          <div className="contractor-selection-container mb-4">
            <div className="card">
              <div className="card-header">
                <h4>Select Contractor for Vetting</h4>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label htmlFor="contractorSelect" className="form-label">Choose Contractor:</label>
                      <select 
                        id="contractorSelect"
                        className="form-select"
                        value={selectedContractor?.id || ""}
                        onChange={handleContractorChange}
                        disabled={loadingContractors}
                      >
                        <option value="">-- Select a Contractor --</option>
                        {contractors.map(contractor => (
                          <option key={contractor.id} value={contractor.id}>
                            {contractor.name}
                          </option>
                        ))}
                      </select>
                      {loadingContractors && (
                        <div className="mt-2">
                          <span className="text-muted">Loading contractors...</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="col-md-6">
                    {selectedContractor && (
                      <div className="selected-contractor-info">
                        <h6>Selected Contractor: <strong>{selectedContractor.name}</strong></h6>
                        <button 
                          className="btn btn-sm btn-primary mt-2"
                          onClick={() => console.log('Start vetting for:', selectedContractor)}
                        >
                          Start Vetting Process
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="A-2400-navigation-container">
            <div className="A-2400-nav-row">
              <button type="button" className={`state-button ${currentState === "agents" ? "active" : ""}`} onClick={() => handleStateChange("agents")}>Agents</button>
              <button type="button" className={`state-button ${currentState === "upsert" ? "active" : ""}`} onClick={() => handleStateChange("upsert")}>Upsert</button>
              <button type="button" className={`state-button ${currentState === "workspace" ? "active" : ""}`} onClick={() => handleStateChange("workspace")}>Workspace</button>
            </div>
            <button className="nav-button primary">Contractor Vetting</button>
          </div>

          <div className={`A-2400-button-container ${isButtonContainerVisible ? "visible" : ""}`}>
            {currentState === "upsert" && selectedContractor && (
              <>
                <button type="button" className="A-2400-modal-trigger-button" onClick={() => openModal("ContractorVettingUpsertUrlModal", { 
                  triggerPage: PAGE_ID,
                  contractorId: selectedContractor.id,
                  contractorName: selectedContractor.name
                })}>Upsert URL</button>
                <button type="button" className="A-2400-modal-trigger-button" onClick={() => openModal("ContractorVettingUpsertPdfModal", { 
                  triggerPage: PAGE_ID,
                  contractorId: selectedContractor.id,
                  contractorName: selectedContractor.name
                })}>Upsert PDF</button>
              </>
            )}
            {currentState === "agents" && selectedContractor && (
              <>
                <button
                  type="button"
                  className="A-2400-modal-trigger-button"
                  onClick={() => openModal("ContractorVettingAnalysisModal", {
                    triggerPage: PAGE_ID,
                    sessionId: sessionId,
                    contractorId: selectedContractor.id,
                    contractorName: selectedContractor.name,
                    config: {
                      chatbot_id: "contractor-vetting-agent-123",
                    }
                  })}
                >
                  Analyze Contractor
                </button>
                <button
                  type="button"
                  className="A-2400-modal-trigger-button"
                  onClick={() => openModal("ContractorVettingReportModal", {
                    triggerPage: PAGE_ID,
                    sessionId: sessionId,
                    contractorId: selectedContractor.id,
                    contractorName: selectedContractor.name
                  })}
                >
                  Generate Report
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <button type="button" className="A-2400-modal-trigger-button" onClick={() => openModal("developmentModal", { triggerPage: PAGE_ID })}>Development Info</button>
            )}
            {!selectedContractor && (currentState === "upsert" || currentState === "agents") && (
              <div className="alert alert-warning">
                Please select a contractor from the dropdown above to enable vetting actions.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="results-section mt-4">
        <div className="container-fluid">
          <div className="card">
            <div className="card-header">
              <h4>Contractor Evaluation Results</h4>
              <div className="search-container mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search contractors, document types, or keywords..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-striped table-hover">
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
                          <span className={`badge bg-${getScoreClass(result.score)}`}>
                            {result.score}%
                          </span>
                        </td>
                        <td>
                          <div className="progress" style={{ height: '10px' }}>
                            <div 
                              className="progress-bar bg-info" 
                              role="progressbar" 
                              style={{ width: `${result.confidence}%` }}
                            ></div>
                          </div>
                          <small>{result.confidence}%</small>
                        </td>
                        <td><small>{result.commentary}</small></td>
                        <td>
                          <button className="btn btn-sm btn-outline-primary me-1">
                            View
                          </button>
                          <button className="btn btn-sm btn-outline-secondary">
                            Copy
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
      
      {/* MANDATORY: Logout Button */}
      <button id="logout-button" onClick={handleLogout} className="A-2400-logout-button">
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      {/* Chatbot Container */}
      <div className="chatbot-container">
        {currentState === "workspace" && (<div>Workspace Chatbot</div>)}
        {currentState === "upsert" && (<div>Upsert Chatbot</div>)}

        {currentState === "agents" && isLoadingAgentFlowId && (<p>Loading Agent Chatbot...</p>)}
        {currentState === "agents" && agentFlowIdError && (<p>Error loading Agent Chatbot: {agentFlowIdError}</p>)}
        {currentState === "agents" && activeAgentFlowId && !isLoadingAgentFlowId && !agentFlowIdError && (
          <div>Agent Chatbot Active: {activeAgentFlowId}</div>
        )}
      </div>
    </div>
  );
};

export default ContractorVettingPageComponent;
