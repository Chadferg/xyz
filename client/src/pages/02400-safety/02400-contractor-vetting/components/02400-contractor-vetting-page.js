import React, { useState, useEffect } from "react";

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

// Modal imports
import DocumentUploadModal from './modals/02400-DocumentUploadModal.js';
import ContractorDetailsModal from './modals/02400-ContractorDetailsModal.js';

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
  const [showDocumentUploadModal, setShowDocumentUploadModal] = useState(false);
  const [showContractorDetailsModal, setShowContractorDetailsModal] = useState(false);
  const [currentSection, setCurrentSection] = useState("");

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

  const openDocumentUploadModal = (section) => {
    console.log(`[ContractorVetting] Opening document upload modal for section: ${section}`);
    setCurrentSection(section);
    setShowDocumentUploadModal(true);
  };

  const openContractorDetailsModal = () => {
    console.log('[ContractorVetting] Opening contractor details modal');
    setShowContractorDetailsModal(true);
  };

  const handleDocumentUploadComplete = (results) => {
    console.log('[ContractorVetting] Document upload completed', results);
    // Refresh evaluation results or update UI as needed
    // For now, we'll just show a success message in chat
    const successCount = results.filter(r => r.success).length;
    const failureCount = results.length - successCount;
    
    const chatMessage = {
      type: 'agent',
      sender: 'Document Analysis Agent',
      message: `Document upload completed: ${successCount} successful, ${failureCount} failed. Ready for analysis.`
    };
    setChatMessages(prev => [...prev, chatMessage]);
  };

  const handleContractorSave = (contractorData, isNew) => {
    console.log('[ContractorVetting] Contractor saved', { contractorData, isNew });
    
    if (isNew) {
      // Add new contractor to list
      setContractors(prev => [...prev, { 
        id: contractorData.id, 
        name: contractorData.company_name 
      }]);
    } else {
      // Update existing contractor in list
      setContractors(prev => prev.map(c => 
        c.id === contractorData.id 
          ? { ...c, name: contractorData.company_name }
          : c
      ));
      
      // Update selected contractor if it's the same one
      if (selectedContractor && selectedContractor.id === contractorData.id) {
        setSelectedContractor({ 
          id: contractorData.id, 
          name: contractorData.company_name 
        });
      }
    }
    
    // Show success message in chat
    const chatMessage = {
      type: 'agent',
      sender: 'System Agent',
      message: `Contractor ${isNew ? 'added' : 'updated'} successfully: ${contractorData.company_name}`
    };
    setChatMessages(prev => [...prev, chatMessage]);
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

  // Custom CSS styles
  const styles = {
    container: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      padding: '20px',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      padding: '16px',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    title: {
      margin: 0,
      color: '#333',
      fontWeight: 600
    },
    subtitle: {
      margin: '4px 0 0 0',
      color: '#666',
      fontSize: '14px'
    },
    statsContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: 'white',
      padding: '16px',
      borderRadius: '8px',
      textAlign: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    statIcon: {
      fontSize: '24px',
      marginBottom: '8px'
    },
    statTitle: {
      margin: '0 0 8px 0',
      fontSize: '14px',
      color: '#666'
    },
    statValue: {
      margin: '0 0 4px 0',
      fontSize: '20px',
      fontWeight: 'bold'
    },
    statSubtitle: {
      margin: 0,
      fontSize: '12px',
      color: '#999'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginBottom: '24px'
    },
    cardHeader: {
      padding: '16px',
      borderBottom: '1px solid #eee',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px 8px 0 0'
    },
    cardTitle: {
      margin: 0,
      fontSize: '18px',
      color: '#333'
    },
    cardBody: {
      padding: '16px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    formLabel: {
      display: 'block',
      marginBottom: '4px',
      fontWeight: '500',
      color: '#333'
    },
    formControl: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '14px'
    },
    formSelect: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '14px',
      backgroundColor: 'white'
    },
    button: {
      padding: '8px 16px',
      borderRadius: '4px',
      border: '1px solid #ddd',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    buttonPrimary: {
      backgroundColor: '#007bff',
      color: 'white'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      color: 'white'
    },
    buttonSuccess: {
      backgroundColor: '#28a745',
      color: 'white'
    },
    buttonDanger: {
      backgroundColor: '#dc3545',
      color: 'white'
    },
    buttonWarning: {
      backgroundColor: '#ffc107',
      color: '#212529'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      backgroundColor: 'white'
    },
    tableHeader: {
      backgroundColor: 'white',
      borderBottom: '2px solid #dee2e6'
    },
    tableHeaderCell: {
      padding: '12px 16px',
      textAlign: 'left',
      fontWeight: '600',
      color: '#000000',
      borderBottom: '1px solid #dee2e6',
      backgroundColor: 'white'
    },
    tableBody: {
      backgroundColor: 'white'
    },
    tableRow: {
      borderBottom: '1px solid #dee2e6',
      backgroundColor: 'white'
    },
    tableCell: {
      padding: '12px 16px',
      verticalAlign: 'top',
      color: '#000000'
    },
    badge: {
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'capitalize'
    },
    badgeSuccess: {
      backgroundColor: '#d4edda',
      color: '#155724'
    },
    badgeDanger: {
      backgroundColor: '#f8d7da',
      color: '#721c24'
    },
    badgeWarning: {
      backgroundColor: '#fff3cd',
      color: '#856404'
    },
    badgeInfo: {
      backgroundColor: '#d1ecf1',
      color: '#0c5460'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    modalHeader: {
      padding: '16px 24px',
      borderBottom: '1px solid #eee',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    modalTitle: {
      margin: 0,
      fontSize: '18px',
      fontWeight: '500'
    },
    modalClose: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#999'
    },
    modalBody: {
      padding: '24px'
    },
    modalFooter: {
      padding: '16px 24px',
      borderTop: '1px solid #eee',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px'
    },
    spinner: {
      display: 'inline-block',
      width: '20px',
      height: '20px',
      border: '2px solid #f3f3f3',
      borderTop: '2px solid #007bff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    '@keyframes spin': {
      '0%': { transform: 'rotate(0deg)' },
      '100%': { transform: 'rotate(360deg)' }
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h4 style={styles.title}>
            <span style={{ marginRight: '8px' }}>🏗️</span>Contractor Vetting System
          </h4>
          <p style={styles.subtitle}>
            Comprehensive evaluation and documentation management for contractor qualification
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div style={styles.statsContainer}>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#007bff'}}>👥</div>
          <h6 style={styles.statTitle}>Total Contractors</h6>
          <h4 style={{...styles.statValue, color: '#007bff'}}>{dashboardStats.totalContractors}</h4>
          <small style={styles.statSubtitle}>Registered contractors</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#28a745'}}>📊</div>
          <h6 style={styles.statTitle}>Average Score</h6>
          <h4 style={{...styles.statValue, color: '#28a745'}}>{dashboardStats.avgScore}%</h4>
          <small style={styles.statSubtitle}>Overall performance</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#ffc107'}}>⭐</div>
          <h6 style={styles.statTitle}>High Scores</h6>
          <h4 style={{...styles.statValue, color: '#ffc107'}}>{dashboardStats.highScores}</h4>
          <small style={styles.statSubtitle}>85+ score range</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#17a2b8'}}>⏳</div>
          <h6 style={styles.statTitle}>Pending Reviews</h6>
          <h4 style={{...styles.statValue, color: '#17a2b8'}}>{dashboardStats.pendingReviews}</h4>
          <small style={styles.statSubtitle}>Awaiting evaluation</small>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginBottom: '24px' }}>
        {/* Left Column - Tabbed Interface */}
        <div style={{ flex: '1', minWidth: '500px' }}>
          <div style={styles.card}>
            <div style={styles.cardBody}>
              {/* Contractor Selection */}
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Select Contractor:</label>
                <select
                  style={styles.formSelect}
                  value={selectedContractor?.id || ''}
                  onChange={handleContractorChange}
                >
                  <option value="">Select a contractor...</option>
                  {contractors.map(contractor => (
                    <option key={contractor.id} value={contractor.id}>
                      {contractor.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tab Navigation */}
              <div style={{ borderBottom: '1px solid #dee2e6', marginBottom: '16px' }}>
                <div style={{ display: 'flex', gap: '0' }}>
                  {[
                    { key: 'details', title: 'Contractor Details' },
                    ...(showAllTabs || selectedContractor ? [
                      { key: 'financial', title: 'Financial Info' },
                      { key: 'licensing', title: 'Licensing' },
                      { key: 'performance', title: 'Performance' },
                      { key: 'safety', title: 'Safety' },
                      { key: 'quality', title: 'Quality' }
                    ] : [])
                  ].map(tab => (
                    <button
                      key={tab.key}
                      style={{
                        ...styles.button,
                        backgroundColor: activeTab === tab.key ? '#007bff' : '#f8f9fa',
                        color: activeTab === tab.key ? 'white' : '#007bff',
                        border: '1px solid #dee2e6',
                        borderBottom: activeTab === tab.key ? '1px solid white' : '1px solid #dee2e6',
                        borderRadius: '4px 4px 0 0',
                        padding: '8px 16px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}
                      onClick={() => setActiveTab(tab.key)}
                    >
                      {tab.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              <div style={{ padding: '16px' }}>
                {activeTab === 'details' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h4 style={{ margin: 0 }}>Contractor Details</h4>
                    <button
                      style={{...styles.button, ...styles.buttonPrimary}}
                      onClick={openContractorDetailsModal}
                    >
                      Edit Details
                    </button>
                    </div>
                    <div style={{ marginBottom: '16px' }}>
                      <h5 style={{ margin: '0 0 8px 0' }}>Agent Analysis Output</h5>
                      <p style={{ margin: 0, color: '#666' }}>No analysis performed yet. Click "Analyze Contractor Details" to process.</p>
                    </div>
                    <button
                      style={{...styles.button, ...styles.buttonPrimary, marginTop: '12px'}}
                      onClick={() => analyzeSection('details')}
                    >
                      Analyze Contractor Details
                    </button>
                  </div>
                )}

                {(showAllTabs || selectedContractor) && (
                  <>
                    {activeTab === 'financial' && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <h4 style={{ margin: 0 }}>Financial Information</h4>
                          <button
                            style={{...styles.button, ...styles.buttonPrimary}}
                            onClick={() => openDocumentUploadModal('financial')}
                          >
                            Upload Documents
                          </button>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                          <h5 style={{ margin: '0 0 8px 0' }}>Agent Analysis Output</h5>
                          <p style={{ margin: 0, color: '#666' }}>No analysis performed yet. Upload documents and click "Analyze Financial Info" to process.</p>
                        </div>
                        <button
                          style={{...styles.button, ...styles.buttonPrimary, marginTop: '12px'}}
                          onClick={() => analyzeSection('financial')}
                        >
                          Analyze Financial Info
                        </button>
                      </div>
                    )}

                    {activeTab === 'licensing' && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <h4 style={{ margin: 0 }}>Licensing and Certifications</h4>
                          <button
                            style={{...styles.button, ...styles.buttonPrimary}}
                            onClick={() => openDocumentUploadModal('licensing')}
                          >
                            Upload Documents
                          </button>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                          <h5 style={{ margin: '0 0 8px 0' }}>Agent Analysis Output</h5>
                          <p style={{ margin: 0, color: '#666' }}>No analysis performed yet. Upload documents and click "Analyze Licensing" to process.</p>
                        </div>
                        <button
                          style={{...styles.button, ...styles.buttonPrimary, marginTop: '12px'}}
                          onClick={() => analyzeSection('licensing')}
                        >
                          Analyze Licensing
                        </button>
                      </div>
                    )}

                    {activeTab === 'performance' && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <h4 style={{ margin: 0 }}>Past Performance & References</h4>
                          <button
                            style={{...styles.button, ...styles.buttonPrimary}}
                            onClick={() => openDocumentUploadModal('performance')}
                          >
                            Upload Documents
                          </button>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                          <h5 style={{ margin: '0 0 8px 0' }}>Agent Analysis Output</h5>
                          <p style={{ margin: 0, color: '#666' }}>No analysis performed yet. Upload documents and click "Analyze Performance" to process.</p>
                        </div>
                        <button
                          style={{...styles.button, ...styles.buttonPrimary, marginTop: '12px'}}
                          onClick={() => analyzeSection('performance')}
                        >
                          Analyze Performance
                        </button>
                      </div>
                    )}

                    {activeTab === 'safety' && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <h4 style={{ margin: 0 }}>Health and Safety Documentation</h4>
                          <button
                            style={{...styles.button, ...styles.buttonPrimary}}
                            onClick={() => openDocumentUploadModal('safety')}
                          >
                            Upload Documents
                          </button>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                          <h5 style={{ margin: '0 0 8px 0' }}>Agent Analysis Output</h5>
                          <p style={{ margin: 0, color: '#666' }}>No analysis performed yet. Upload documents and click "Analyze Safety" to process.</p>
                        </div>
                        <button
                          style={{...styles.button, ...styles.buttonPrimary, marginTop: '12px'}}
                          onClick={() => analyzeSection('safety')}
                        >
                          Analyze Safety
                        </button>
                      </div>
                    )}

                    {activeTab === 'quality' && (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                          <h4 style={{ margin: 0 }}>Quality Management</h4>
                          <button
                            style={{...styles.button, ...styles.buttonPrimary}}
                            onClick={() => openDocumentUploadModal('quality')}
                          >
                            Upload Documents
                          </button>
                        </div>
                        <div style={{ marginBottom: '16px' }}>
                          <h5 style={{ margin: '0 0 8px 0' }}>Agent Analysis Output</h5>
                          <p style={{ margin: 0, color: '#666' }}>No analysis performed yet. Upload documents and click "Analyze Quality" to process.</p>
                        </div>
                        <button
                          style={{...styles.button, ...styles.buttonPrimary, marginTop: '12px'}}
                          onClick={() => analyzeSection('quality')}
                        >
                          Analyze Quality
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Chat Assistant */}
        <div style={{ flex: '0 0 350px' }}>
          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <h4 style={{ margin: 0 }}>Vetting Assistant</h4>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', height: '400px' }}>
              <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '16px',
                backgroundColor: '#f8f9fa'
              }}>
                {chatMessages.map((message, index) => (
                  <div key={index} style={{
                    marginBottom: '12px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: message.type === 'user' ? '#007bff' : 'white',
                    color: message.type === 'user' ? 'white' : '#333',
                    alignSelf: message.type === 'user' ? 'flex-end' : 'flex-start'
                  }}>
                    <div style={{ fontWeight: 'bold', fontSize: '12px', marginBottom: '4px' }}>
                      {message.sender}
                    </div>
                    <div style={{ fontSize: '14px' }}>
                      {message.message}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{
                padding: '16px',
                borderTop: '1px solid #dee2e6',
                display: 'flex',
                gap: '8px'
              }}>
                <input
                  type="text"
                  style={{...styles.formControl, flex: 1}}
                  placeholder="Ask about contractor evaluation..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={handleChatKeyPress}
                />
                <button
                  style={{...styles.button, ...styles.buttonPrimary, padding: '8px 12px'}}
                  onClick={copyLastMessage}
                >
                  Copy
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h4 style={{ margin: 0 }}>Evaluation Results</h4>
          <input
            type="text"
            style={{...styles.formControl, marginTop: '12px'}}
            placeholder="Search contractors, document types, or keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={styles.cardBody}>
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead style={styles.tableHeader}>
                <tr>
                  <th style={styles.tableHeaderCell}>Contractor</th>
                  <th style={styles.tableHeaderCell}>Document Type</th>
                  <th style={styles.tableHeaderCell}>Document Path</th>
                  <th style={styles.tableHeaderCell}>Data Processing</th>
                  <th style={styles.tableHeaderCell}>Score</th>
                  <th style={styles.tableHeaderCell}>Confidence</th>
                  <th style={styles.tableHeaderCell}>Commentary</th>
                  <th style={styles.tableHeaderCell}>Actions</th>
                </tr>
              </thead>
              <tbody style={styles.tableBody}>
                {filteredResults.map((result) => (
                  <tr key={result.id} style={styles.tableRow}>
                    <td style={styles.tableCell}>{result.contractor}</td>
                    <td style={styles.tableCell}>{result.documentType}</td>
                    <td style={styles.tableCell}>
                      <small style={{ color: '#666' }}>{result.path}</small>
                    </td>
                    <td style={styles.tableCell}>{result.processing}</td>
                    <td style={styles.tableCell}>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: result.score >= 85 ? '#d4edda' : result.score >= 70 ? '#fff3cd' : '#f8d7da',
                        color: result.score >= 85 ? '#155724' : result.score >= 70 ? '#856404' : '#721c24'
                      }}>
                        {result.score}%
                      </span>
                    </td>
                    <td style={styles.tableCell}>
                      <div style={{
                        width: '100px',
                        height: '8px',
                        backgroundColor: '#e9ecef',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div
                          style={{
                            width: `${result.confidence}%`,
                            height: '100%',
                            backgroundColor: result.confidence >= 80 ? '#28a745' : result.confidence >= 60 ? '#ffc107' : '#dc3545'
                          }}
                        ></div>
                      </div>
                      <small style={{ color: '#666', marginTop: '4px', display: 'block' }}>
                        {result.confidence}%
                      </small>
                    </td>
                    <td style={styles.tableCell}>
                      <small style={{ color: '#666' }}>{result.commentary}</small>
                    </td>
                    <td style={{...styles.tableCell, display: 'flex', gap: '4px'}}>
                      <button
                        style={{
                          ...styles.button,
                          backgroundColor: '#f8f9fa',
                          color: '#007bff',
                          border: '1px solid #007bff',
                          padding: '4px 8px',
                          fontSize: '12px'
                        }}
                      >
                        View
                      </button>
                      <button
                        style={{
                          ...styles.button,
                          backgroundColor: '#f8f9fa',
                          color: '#6c757d',
                          border: '1px solid #6c757d',
                          padding: '4px 8px',
                          fontSize: '12px'
                        }}
                      >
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

      {/* Document Upload Modal */}
      <DocumentUploadModal
        show={showDocumentUploadModal}
        onHide={() => setShowDocumentUploadModal(false)}
        onUploadComplete={handleDocumentUploadComplete}
        sectionName={currentSection}
        contractorName={selectedContractor?.name || ''}
        projectId="default"
      />

      {/* Contractor Details Modal */}
      <ContractorDetailsModal
        show={showContractorDetailsModal}
        onHide={() => setShowContractorDetailsModal(false)}
        contractor={selectedContractor}
        onSave={handleContractorSave}
        isNew={!selectedContractor}
      />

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
