import React, { useState, useEffect, useCallback } from "react";
import "./2050-ChatbotsPage.css";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import {
  Card,
  Button,
  Alert,
  Row,
  Col,
  Badge,
  Spinner,
  Modal,
  Form,
  Accordion,
} from "react-bootstrap";

const ChatbotsPage = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [chatbotData, setChatbotData] = useState(null);
  const [organizationPages, setOrganizationPages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingChatbotData, setEditingChatbotData] = useState(null);
  const [newChatbotData, setNewChatbotData] = useState({ page: '', state: '', flow_id: '' });
  const [modalError, setModalError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Predefined state options
  const stateOptions = [
    { value: 'workspace', label: 'Workspace' },
    { value: 'upsert', label: 'Upsert' },
    { value: 'agent', label: 'Agent' }
  ];

  // Predefined chatbot type options
  const chatbotTypeOptions = [
    { value: 'langchain-unified', label: 'LangChain Unified Service' },
    { value: 'document-chat', label: 'Document Chat Service' },
    { value: 'workspace-assistant', label: 'Workspace Assistant' },
    { value: 'upsert-helper', label: 'File Upload Assistant' },
    { value: 'agent-workflow', label: 'Agent Workflow' }
  ];

  // --- Fetch Active Organization Pages ---
  const fetchOrganizationPages = useCallback(async () => {
    console.log("[ChatbotsPage DEBUG] Fetching active organization pages...");
    
    // Always use fallback data for now since server may not be running
    const fallbackPages = [
      { page_number: "0435", name: "contracts-post-award", description: "Contracts Post-Award", full_identifier: "0435-contracts-post-award" },
      { page_number: "0200", name: "commercial", description: "Commercial", full_identifier: "0200-commercial" },
      { page_number: "0300", name: "construction", description: "Construction", full_identifier: "0300-construction" },
      { page_number: "0850", name: "civil-engineering", description: "Civil Engineering", full_identifier: "0850-civil-engineering" },
      { page_number: "0860", name: "electrical-engineering", description: "Electrical Engineering", full_identifier: "0860-electrical-engineering" },
      { page_number: "0870", name: "mechanical-engineering", description: "Mechanical Engineering", full_identifier: "0870-mechanical-engineering" },
      { page_number: "0900", name: "document-control", description: "Document Control", full_identifier: "0900-document-control" },
      { page_number: "1200", name: "finance", description: "Finance", full_identifier: "1200-finance" },
      { page_number: "1500", name: "human-resources", description: "Human Resources", full_identifier: "1500-human-resources" },
      { page_number: "1900", name: "procurement", description: "Procurement", full_identifier: "1900-procurement" },
      { page_number: "2050", name: "information-technology", description: "Information Technology", full_identifier: "2050-information-technology" },
      { page_number: "2400", name: "safety", description: "Safety", full_identifier: "2400-safety" }
    ];

    try {
      // Try multiple possible API base URLs
      const possibleUrls = [
        process.env.REACT_APP_API_BASE_URL,
        'http://localhost:3060',
        'http://localhost:3001',
        'http://localhost:3000',
        'http://localhost:8080',
        '' // Same origin
      ].filter(Boolean);
      
      let testResponse = null;
      let workingUrl = null;
      
      for (const apiBaseUrl of possibleUrls) {
        try {
          console.log(`[ChatbotsPage DEBUG] Trying API URL: ${apiBaseUrl || 'same-origin'}`);
          testResponse = await fetch(`${apiBaseUrl}/api/pages`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
            // Add timeout to fail fast if server is not running
            signal: AbortSignal.timeout(3000)
          });
          
          if (testResponse.ok) {
            workingUrl = apiBaseUrl;
            console.log(`[ChatbotsPage DEBUG] Found working API URL: ${workingUrl || 'same-origin'}`);
            break;
          }
        } catch (urlError) {
          console.log(`[ChatbotsPage DEBUG] Failed to connect to ${apiBaseUrl || 'same-origin'}:`, urlError.message);
          continue;
        }
      }
      
      if (testResponse.ok) {
        const data = await testResponse.json();
        console.log("[ChatbotsPage DEBUG] Server is accessible, using API data:", data);
        
        // Handle both direct array and object with pages property
        const pagesArray = Array.isArray(data) ? data : (data.pages || []);
        
        // Format the pages data for dropdown use
        const formattedPages = pagesArray.map(page => ({
          page_number: page.page_number || page.page_prefix,
          name: page.name || page.page_name,
          description: page.description || page.page_name || page.name,
          full_identifier: `${page.page_number || page.page_prefix}-${page.name || page.page_name}`
        }));
        
        setOrganizationPages(formattedPages);
        return;
      }
    } catch (fetchError) {
      console.warn("[ChatbotsPage DEBUG] Server not accessible, using fallback data:", fetchError.message);
    }
    
    // Use fallback data
    console.log("[ChatbotsPage DEBUG] Using fallback organization pages");
    setOrganizationPages(fallbackPages);
  }, []);

  // --- Fetch Chatbot Data ---
  const fetchChatbotData = useCallback(async () => {
    console.log("[ChatbotsPage DEBUG] Fetching chatbot data...");
    setIsLoading(true);
    setError(null);
    
    // Fallback data for when server is not accessible
    const fallbackChatbotData = {
      "00435": {
        "workspace": "langchain-unified",
        "upsert": "upsert-helper",
        "agent": "agent-workflow"
      },
      "00200": {
        "workspace": "langchain-unified"
      },
      "00300": {
        "workspace": "langchain-unified"
      },
      "00850": {
        "workspace": "langchain-unified"
      },
      "00860": {
        "workspace": "langchain-unified"
      },
      "00870": {
        "workspace": "langchain-unified"
      }
    };

    try {
      // Try multiple possible API base URLs
      const possibleUrls = [
        process.env.REACT_APP_API_BASE_URL,
        'http://localhost:3060',
        'http://localhost:3001',
        'http://localhost:3000',
        'http://localhost:8080',
        '' // Same origin
      ].filter(Boolean);
      
      let response = null;
      let workingUrl = null;
      
      for (const apiBaseUrl of possibleUrls) {
        try {
          console.log(`[ChatbotsPage DEBUG] Trying chatbots API URL: ${apiBaseUrl || 'same-origin'}`);
          response = await fetch(`${apiBaseUrl}/api/chatbots`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
            // Add timeout to fail fast if server is not running
            signal: AbortSignal.timeout(3000)
          });
          
          if (response.ok) {
            workingUrl = apiBaseUrl;
            console.log(`[ChatbotsPage DEBUG] Found working chatbots API URL: ${workingUrl || 'same-origin'}`);
            break;
          }
        } catch (urlError) {
          console.log(`[ChatbotsPage DEBUG] Failed to connect to chatbots API at ${apiBaseUrl || 'same-origin'}:`, urlError.message);
          continue;
        }
      }

      if (response && response.ok) {
        const data = await response.json();
        console.log("[ChatbotsPage DEBUG] Server is accessible, using API data:", data);

        const formattedData = data.reduce((acc, item) => {
          const pageKey = item.page;
          if (!acc[pageKey]) {
            acc[pageKey] = {};
          }
          acc[pageKey][item.state.toLowerCase()] = item.flow_id;
          return acc;
        }, {});
        
        console.log("[ChatbotsPage DEBUG] Formatted chatbot data:", formattedData);
        setChatbotData(formattedData);
        setError(null);
        setIsLoading(false);
        return;
      }
    } catch (fetchError) {
      console.warn("[ChatbotsPage DEBUG] Server not accessible, using fallback data:", fetchError.message);
    }

    // Use fallback data
    console.log("[ChatbotsPage DEBUG] Using fallback chatbot data");
    setChatbotData(fallbackChatbotData);
    setError("Server not accessible - showing demo data. Start the server to manage real configurations.");
    
    setIsLoading(false);
  }, []);

  // --- Effect for Settings Initialization ---
  useEffect(() => {
    const init = async () => {
      console.log("[ChatbotsPage DEBUG] useEffect init started.");
      try {
        await settingsManager.initialize();
        await settingsManager.applySettings();
        setIsSettingsInitialized(true);
        console.log("[ChatbotsPage DEBUG] Settings initialized and applied.");
      } catch (error) {
        console.error("[ChatbotsPage DEBUG] Error during settings initialization:", error);
      }
    };
    init();
  }, []);

  // --- Effect for Initial Data Fetch ---
  useEffect(() => {
    fetchChatbotData();
    fetchOrganizationPages();
  }, [fetchChatbotData, fetchOrganizationPages]);

  // Enhanced page descriptions mapping with comprehensive coverage
  const pageDescriptions = {
    // Handle inconsistent page naming
    "00435": "Contracts Post-Award (Legacy)",
    "00435-Contracts Post Award": "Contracts Post-Award",
    "00900-document-control": "Document Control",
    
    // Standard page mappings
    "0102-administration": "Administration",
    "0200-commercial": "Commercial", 
    "0300-construction": "Construction",
    "0425-contracts-pre-award": "Contracts Pre-Award",
    "0435-contracts-post-award": "Contracts Post-Award",
    "0825-architectural": "Architectural",
    "0835-chemical-engineering": "Chemical Engineering",
    "0850-civil-engineering": "Civil Engineering",
    "0860-electrical-engineering": "Electrical Engineering",
    "0870-mechanical-engineering": "Mechanical Engineering",
    "0872-developer": "Developer",
    "0875-sales": "Sales",
    "0877-sundry": "Sundry",
    "0880-board-of-directors": "Board of Directors",
    "0882-director-construction": "Director Construction",
    "0883-director-contracts": "Director Contracts",
    "0884-1-director-finance": "Director Finance",
    "0884-director-engineering": "Director Engineering",
    "0885-director-hse": "Director HSE",
    "0886-director-logistics": "Director Logistics",
    "0888-director-procurement": "Director Procurement",
    "0890-director-projects": "Director Projects",
    "0895-director-project": "Director Project",
    "0900-document-control": "Document Control",
    "1000-environmental": "Environmental",
    "1100-ethics": "Ethics",
    "1200-finance": "Finance",
    "1300-governance": "Governance",
    "1400-health": "Health",
    "1500-human-resources": "Human Resources",
    "1600-local-content": "Local Content",
    "1700-logistics": "Logistics",
    "1750-legal": "Legal",
    "1800-operations": "Operations",
    "1850-other-parties": "Other Parties",
    "1900-procurement": "Procurement",
    "2000-human-resources": "Human Resources",
    "2025-quantity-surveying": "Quantity Surveying",
    "2035-scheduling": "Scheduling",
    "2050-information-technology": "Information Technology",
    "2075-inspection": "Inspection",
    "2100-public-relations": "Public Relations",
    "2200-quality-assurance": "Quality Assurance",
    "2250-quality-control": "Quality Control",
    "2400-safety": "Safety",
    "2500-security": "Security",
    "2600-quality-assurance": "Quality Assurance",
    "2900-quality-control": "Quality Control",
    "3000-landscaping": "Landscaping",
    "4500-ethics": "Ethics",
    "4600-finance": "Finance", 
    "4700-governance": "Governance",
    "4800-health": "Health",
  };

  // Generate data for display
  const data = chatbotData ? Object.keys(chatbotData).map(pageKey => {
    return {
      page: pageKey,
      description: pageDescriptions[pageKey] || "Unknown Page",
      states: Object.keys(chatbotData[pageKey]).map(stateKey => ({
        state: stateKey.charAt(0).toUpperCase() + stateKey.slice(1),
        id: chatbotData[pageKey][stateKey] || "N/A"
      }))
    };
  }).sort((a, b) => {
    return a.page.localeCompare(b.page);
  }) : [];

  // --- Modal State Reset and Close Handlers ---
  const resetModalState = () => {
    setModalError(null);
    setIsSubmitting(false);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setNewChatbotData({ page: '', state: '', flow_id: '' });
    resetModalState();
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingChatbotData(null);
    resetModalState();
  };

  // --- Input Change Handlers ---
  const handleAddInputChange = (event) => {
    const { name, value } = event.target;
    setNewChatbotData(prev => ({ ...prev, [name]: value }));
  };

  const handleEditInputChange = (event) => {
    const { name, value } = event.target;
    if (name === 'flow_id' && editingChatbotData) {
      setEditingChatbotData(prev => ({ ...prev, flow_id: value }));
    }
  };

  // --- Edit and Delete Handlers ---
  const handleEdit = (page, state, id) => {
    console.log(`Opening edit modal for chatbot ID ${id}, page ${page}, state ${state}`);
    const stateLower = state.toLowerCase();
    const currentFlowId = chatbotData?.[page]?.[stateLower] || id;

    setEditingChatbotData({ page, state, flow_id: currentFlowId });
    setIsEditModalOpen(true);
    setModalError(null);
  };

  const handleDelete = async (page, state, id) => {
    const stateLowerForDisplay = state.toLowerCase();
    const stateForApi = (stateLowerForDisplay === 'agents' || stateLowerForDisplay === 'agent') ? 'agent' : stateLowerForDisplay;

    console.log(`Attempting delete for chatbot ID ${id}, page ${page}, display state ${stateLowerForDisplay}, API state ${stateForApi}`);

    if (!window.confirm(`Are you sure you want to delete the chatbot for page '${page}' and state '${stateLowerForDisplay}'?`)) {
      console.log("Deletion cancelled by user.");
      return;
    }

    console.log(`Proceeding with delete for chatbot ID ${id}, page ${page}, API state ${stateForApi}`);
    setIsLoading(true);
    setError(null);
    try {
      const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || '';
      const response = await fetch(`${apiBaseUrl}/api/chatbots/${page}/${stateForApi}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        let errorText = `HTTP error! status: ${response.status}`;
        try {
          const textBody = await response.text();
          errorText = textBody || errorText;
          try {
            const errorData = JSON.parse(textBody);
            errorText = errorData.error || errorData.message || textBody;
          } catch (jsonParseError) {
            console.warn("[handleDelete DEBUG] Failed to parse error response as JSON, using text body:", jsonParseError);
          }
        } catch (readError) {
          console.error("[handleDelete DEBUG] Failed to read error response body:", readError);
        }
        throw new Error(errorText);
      }

      console.log(`Chatbot for page ${page}, state ${stateLowerForDisplay} deleted successfully via API.`);
      setChatbotData(prevData => {
        const newData = { ...prevData };
        if (newData[page]) {
          delete newData[page][stateLowerForDisplay];
          if (Object.keys(newData[page]).length === 0) {
            delete newData[page];
          }
        }
        return newData;
      });
    } catch (error) {
      console.error("Error during chatbot deletion:", error);
      setError(error.message || 'An error occurred while deleting');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Submit Handlers for Modals ---
  const handleAddNewChatbot = async (event) => {
    event.preventDefault();
    console.log("Submitting new chatbot data:", newChatbotData);
    setIsSubmitting(true);
    setModalError(null);

    try {
      // Try multiple possible API base URLs (same as read operations)
      const possibleUrls = [
        process.env.REACT_APP_API_BASE_URL,
        'http://localhost:3060',
        'http://localhost:3001',
        'http://localhost:3000',
        'http://localhost:8080',
        '' // Same origin
      ].filter(Boolean);
      
      let testResponse = null;
      let workingUrl = null;
      
      for (const apiBaseUrl of possibleUrls) {
        try {
          console.log(`[Add Chatbot DEBUG] Trying API URL: ${apiBaseUrl || 'same-origin'}`);
          testResponse = await fetch(`${apiBaseUrl}/api/chatbots`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(newChatbotData),
            signal: AbortSignal.timeout(3000)
          });
          
          if (testResponse.ok) {
            workingUrl = apiBaseUrl;
            console.log(`[Add Chatbot DEBUG] Successfully added via API URL: ${workingUrl || 'same-origin'}`);
            break;
          }
        } catch (urlError) {
          console.log(`[Add Chatbot DEBUG] Failed to add via ${apiBaseUrl || 'same-origin'}:`, urlError.message);
          continue;
        }
      }

      if (testResponse && testResponse.ok) {
        console.log("New chatbot added successfully via API");
        handleCloseAddModal();
        await fetchChatbotData();
        return;
      }
    } catch (error) {
      console.warn("Server not accessible for add operation, using demo mode:", error.message);
    }

    // Fallback: Add to local state (demo mode)
    console.log("Adding chatbot in demo mode");
    const { page, state, flow_id } = newChatbotData;
    
    // Extract page number from full identifier (e.g., "0435-contracts-post-award" -> "00435")
    const pageNumber = page.split('-')[0].padStart(5, '0');
    
    setChatbotData(prevData => {
      const newData = { ...prevData };
      if (!newData[pageNumber]) {
        newData[pageNumber] = {};
      }
      newData[pageNumber][state.toLowerCase()] = flow_id;
      return newData;
    });

    console.log(`Demo chatbot added: ${pageNumber}/${state}/${flow_id}`);
    setModalError("Added in demo mode - changes will not persist until server is connected.");
    
    // Close modal after a brief delay to show the message
    setTimeout(() => {
      handleCloseAddModal();
    }, 2000);

    setIsSubmitting(false);
  };

  const handleUpdateChatbot = async (event) => {
    event.preventDefault();
    if (!editingChatbotData) return;

    console.log("Submitting updated chatbot data:", editingChatbotData);
    setIsSubmitting(true);
    setModalError(null);

    const { page, state, flow_id } = editingChatbotData;
    const stateLower = state.toLowerCase();

    try {
      const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || '';
      const response = await fetch(`${apiBaseUrl}/api/chatbots/${page}/${stateLower}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ flow_id }),
      });

      if (!response.ok) {
        let errorText = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorText = errorData.error || errorData.message || errorText;
        } catch (e) { /* Ignore if response is not JSON */ }
        throw new Error(errorText);
      }

      console.log("Chatbot updated successfully");
      setChatbotData(prevData => {
        const newData = { ...prevData };
        if (newData[page]) {
          newData[page][stateLower] = flow_id;
        }
        return newData;
      });
      handleCloseEditModal();

    } catch (error) {
      console.error("Error updating chatbot:", error);
      setModalError(error.message || 'An unexpected error occurred while updating.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate stats
  const totalChatbots = data.reduce((total, item) => total + item.states.length, 0);
  const totalPages = data.length;
  const activeChatbots = data.reduce((total, item) => total + item.states.filter(s => s.id !== "N/A").length, 0);
  const inactiveChatbots = totalChatbots - activeChatbots;

  if (isLoading && !chatbotData) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "300px" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Chatbot Configurations...</div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        "--primary-color": "#FFA500",
        "--secondary-color": "#FF8C00",
        "--text-color": "#1f2937",
        "--bg-color": "#f9fafb",
        "--card-bg": "#ffffff",
        "--border-color": "#e5e7eb",
        marginTop: "2rem",
        paddingTop: "1rem",
        paddingLeft: "2rem",
        paddingRight: "2rem",
        position: "relative",
        zIndex: 1,
      }}
    >
      <style>{`
        .settings-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
          transition: all 0.2s ease;
        }
        .settings-card:hover {
          box-shadow: 0 4px 6px rgba(0,0,0,0.03);
        }
        .settings-header {
          background: #FFA500;
          color: black;
          border-radius: 8px 8px 0 0;
        }
        .form-label {
          font-weight: 500;
          color: var(--text-color);
          margin-bottom: 8px;
        }
        .btn-primary {
          background: #FFA500;
          border-color: #FF8C00;
          color: #000000 !important;
        }
        .btn-primary:hover {
          background: #FF8C00;
          border-color: #FF8C00;
          color: #000000 !important;
        }
        /* Ensure all text is black */
        * {
          color: #000000 !important;
        }
        .text-muted {
          color: #6c757d !important;
        }
        .text-primary {
          color: #FFA500 !important;
        }
        .text-success {
          color: #28a745 !important;
        }
        .text-warning {
          color: #ffc107 !important;
        }
        .text-info {
          color: #17a2b8 !important;
        }
        .text-danger {
          color: #dc3545 !important;
        }
        .modal-body, .modal-header, .modal-footer {
          color: #000000 !important;
        }
        .form-control, .form-select {
          color: #000000 !important;
        }
        .table {
          color: #000000 !important;
        }
        .accordion-body {
          color: #000000 !important;
        }
        /* Lighten Bootstrap badge backgrounds for better readability */
        .badge.bg-secondary {
          background-color: #d6d8db !important;
        }
        .badge.bg-info {
          background-color: #b3e5fc !important;
        }
        .badge.bg-success {
          background-color: #c8e6c9 !important;
        }
        .badge.bg-warning {
          background-color: #fff3cd !important;
        }
      `}</style>

      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "100px" }}>
          <Spinner animation="border" role="status" className="me-3" />
          <span>Loading Accordion...</span>
        </div>
      )}

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 settings-card">
        <div>
          <h4
            className="mb-0"
            style={{
              color: "var(--text-color)",
              fontWeight: "600",
            }}
          >
            <i className="bi bi-chat-dots me-2"></i>Chatbot Management
          </h4>
          <p className="mb-0 text-muted small">
            Manage and configure chatbot instances across all disciplines
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            variant="outline-primary"
            title="Refresh chatbot data"
            onClick={fetchChatbotData}
            disabled={isLoading}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Button
            variant="primary"
            title="Add a new chatbot configuration"
            onClick={() => setIsAddModalOpen(true)}
            disabled={isLoading}
          >
            <i className="bi bi-plus-circle me-2"></i>Add Chatbot
          </Button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setError(null)}
          className="mb-4"
        >
          {error}
        </Alert>
      )}

      {/* Quick Stats */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-chat-dots fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Chatbots</h6>
            <h4 className="mb-0 text-primary">{totalChatbots}</h4>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-collection fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">Disciplines</h6>
            <h4 className="mb-0 text-info">{totalPages}</h4>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Active</h6>
            <h4 className="mb-0 text-success">{activeChatbots}</h4>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-pause-circle fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Inactive</h6>
            <h4 className="mb-0 text-warning">{inactiveChatbots}</h4>
          </div>
        </Col>
      </Row>

      {/* Chatbot Configurations */}
      <Accordion defaultActiveKey="0" className="mb-4">
        <Accordion.Item eventKey="0" className="settings-card">
          <Accordion.Header>
            <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
              <i className="bi bi-list-ul me-2"></i>Chatbot Configurations by Discipline
            </h5>
          </Accordion.Header>
          <Accordion.Body>
            {isLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" role="status" className="mb-3" />
                <div>Loading chatbot configurations...</div>
              </div>
            ) : error ? (
              <div className="text-center py-4">
                <i className="bi bi-exclamation-triangle fs-1 text-warning mb-3 d-block"></i>
                <p className="text-danger">Error loading chatbot data: {error}</p>
                <Button variant="outline-primary" onClick={fetchChatbotData}>
                  <i className="bi bi-arrow-clockwise me-2"></i>Retry
                </Button>
              </div>
            ) : !data || data.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-chat-dots fs-1 text-muted mb-3 d-block"></i>
                <p className="text-muted">No chatbot configurations found.</p>
                <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
                  <i className="bi bi-plus-circle me-2"></i>Add First Chatbot
                </Button>
              </div>
            ) : (
              <Row className="g-3">
                {data.map((item, index) => (
                  <Col key={item.page} md={6} lg={4}>
                    <Card className="h-100">
                      <Card.Header className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{item.description}</strong>
                          <Badge bg="secondary" className="ms-2 small">
                            {item.states.length} chatbot{item.states.length !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                      </Card.Header>
                      <Card.Body>
                        <div className="d-flex flex-column gap-2">
                          {item.states.map((stateItem) => (
                            <div
                              key={stateItem.state}
                              className="d-flex justify-content-between align-items-center p-2 border rounded"
                              style={{ backgroundColor: "#f8f9fa" }}
                            >
                              <div>
                                <Badge
                                  bg={stateItem.state === "Workspace" ? "info" : 
                                      stateItem.state === "Upsert" ? "warning" : 
                                      stateItem.state === "Agent" ? "success" : "secondary"}
                                  className="me-2"
                                >
                                  {stateItem.state}
                                </Badge>
                                <code className="small text-muted">
                                  {stateItem.id === "N/A" ? "Not configured" : stateItem.id}
                                </code>
                              </div>
                              <div className="d-flex gap-1">
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  title="Edit configuration"
                                  onClick={() => handleEdit(item.page, stateItem.state, stateItem.id)}
                                  style={{ fontSize: "11px", padding: "0.2rem 0.4rem" }}
                                >
                                  <i className="bi bi-pencil"></i>
                                </Button>
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  title="Delete configuration"
                                  onClick={() => handleDelete(item.page, stateItem.state, stateItem.id)}
                                  style={{ fontSize: "11px", padding: "0.2rem 0.4rem" }}
                                  disabled={stateItem.id === "N/A"}
                                >
                                  <i className="bi bi-trash"></i>
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      {/* Add Chatbot Modal */}
      <Modal show={isAddModalOpen} onHide={handleCloseAddModal}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Chatbot Configuration</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalError && (
            <Alert variant="danger" className="mb-3">
              {modalError}
            </Alert>
          )}
          <Form onSubmit={handleAddNewChatbot}>
            <Form.Group className="mb-3">
              <Form.Label>Page</Form.Label>
              <Form.Select
                name="page"
                value={newChatbotData.page}
                onChange={handleAddInputChange}
                required
              >
                <option value="">Select page...</option>
                {organizationPages.map((page) => (
                  <option key={page.full_identifier} value={page.full_identifier}>
                    {page.description} ({page.name})
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Select from pages available to your active organisation
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>State</Form.Label>
              <Form.Select
                name="state"
                value={newChatbotData.state}
                onChange={handleAddInputChange}
                required
              >
                <option value="">Select state...</option>
                {stateOptions.map((state) => (
                  <option key={state.value} value={state.value}>
                    {state.label}
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Select the chatbot state for this page
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Chatbot Type</Form.Label>
              <Form.Select
                name="flow_id"
                value={newChatbotData.flow_id}
                onChange={handleAddInputChange}
                required
              >
                <option value="">Select chatbot type...</option>
                {chatbotTypeOptions.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Select the type of chatbot service to use for this discipline and state
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseAddModal} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddNewChatbot} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Configuration'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Chatbot Modal */}
      <Modal show={isEditModalOpen} onHide={handleCloseEditModal}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Chatbot Configuration</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalError && (
            <Alert variant="danger" className="mb-3">
              {modalError}
            </Alert>
          )}
          {editingChatbotData && (
            <Form onSubmit={handleUpdateChatbot}>
              <Form.Group className="mb-3">
                <Form.Label>Page</Form.Label>
                <Form.Control
                  type="text"
                  value={editingChatbotData.page}
                  readOnly
                  style={{ backgroundColor: "#f8f9fa" }}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>State</Form.Label>
                <Form.Control
                  type="text"
                  value={editingChatbotData.state}
                  readOnly
                  style={{ backgroundColor: "#f8f9fa" }}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Chatbot Type</Form.Label>
                <Form.Select
                  name="flow_id"
                  value={editingChatbotData.flow_id}
                  onChange={handleEditInputChange}
                  required
                >
                  <option value="">Select chatbot type...</option>
                  <option value="langchain-unified">LangChain Unified Service</option>
                  <option value="document-chat">Document Chat Service</option>
                  <option value="workspace-assistant">Workspace Assistant</option>
                  <option value="upsert-helper">File Upload Assistant</option>
                  <option value="agent-workflow">Agent Workflow</option>
                </Form.Select>
                <Form.Text className="text-muted">
                  Select the type of chatbot service to use for this discipline and state
                </Form.Text>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseEditModal} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateChatbot} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ChatbotsPage;
