/**
 * Drawing Measurement Page Component - Template A Implementation
 * Matches styling patterns from 01900 supplier directory page
 * Comprehensively manages drawing measurement and analysis workflows
 */

import React, { useState, useEffect } from "react";
import { Card, Button, Row, Col, Form, Alert, Badge, Table, Tabs, Tab } from "react-bootstrap";

// MANDATORY: Core imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Import CSS - Template A standard plus page-specific
import "@common/css/templates/template-a-standard.css";
import "../css/02025-drawing-measurement-style.css";

// Supabase client
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Custom components
import DrawingMeasurementChatbot from "../chatbots/02025-drawing-measurement-chatbot.js";
import DrawingAnalysisUpload from "./02025-drawing-analysis-upload.js";

const DrawingMeasurementPage = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [drawings, setDrawings] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedDrawing, setSelectedDrawing] = useState(null);
  const [currentTab, setCurrentTab] = useState("overview");

  // Dashboard statistics
  const [stats, setStats] = useState({
    totalDrawings: 0,
    totalMeasurements: 0,
    completedMeasurements: 0,
    pendingReviews: 0
  });

  // Drawing analysis state
  const [analysisData, setAnalysisData] = useState({
    drawings: [],
    specifications: [],
    projectInfo: {},
    measurementPrompt: "Quantity surveying BOQ"
  });

  // Effect for Supabase client initialization
  useEffect(() => {
    let isMounted = true;
    const initializeSupabase = async () => {
      try {
        console.log("[DrawingMeasurementPage] Getting Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[DrawingMeasurementPage] Supabase client ready");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[DrawingMeasurementPage] Failed to get valid Supabase client");
        }
      } catch (error) {
        console.error("[DrawingMeasurementPage] Supabase initialization error:", error);
      }
    };
    initializeSupabase();
    return () => { isMounted = false; };
  }, []);

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[DrawingMeasurementPage] Component mounting");
    document.title = "Drawing Measurement Page";
    window.pageName = "02025-drawing-measurement";

    const initSettings = async () => {
      try {
        console.log("[DrawingMeasurementPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[DrawingMeasurementPage] Settings manager not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[DrawingMeasurementPage] Settings initialized");
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[DrawingMeasurementPage] Settings init error:", err);
        setIsSettingsInitialized(true); // Still allow page to function
      }
    };

    initSettings();

    return () => {
      console.log("[DrawingMeasurementPage] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Load data when Supabase is ready
  useEffect(() => {
    if (supabaseClient) {
      loadData();
      loadStats();
    }
  }, [supabaseClient]);

  const loadData = async () => {
    try {
      setLoading(true);
      // In a real implementation, load from Supabase tables
      // const { data: drawingsData } = await supabaseClient.from('drawings').select('*');
      // const { data: measurementsData } = await supabaseClient.from('measurements').select('*');

      // Mock data for demonstration
      const mockDrawings = [
        { id: 1, name: "Building Plan A", status: "Completed", measurements: 45 },
        { id: 2, name: "Structural Drawing B", status: "In Progress", measurements: 23 },
        { id: 3, name: "Electrical Plan C", status: "Review", measurements: 12 }
      ];

      const mockMeasurements = [
        { id: 1, drawingId: 1, type: "Length", value: "12.45m", status: "Verified" },
        { id: 2, drawingId: 1, type: "Area", value: "156.8m²", status: "Pending" },
        { id: 3, drawingId: 2, type: "Volume", value: "850.3m³", status: "Verified" }
      ];

      setTimeout(() => {
        setDrawings(mockDrawings);
        setMeasurements(mockMeasurements);
        setLoading(false);
      }, 800);
    } catch (error) {
      console.error("[DrawingMeasurementPage] Load data error:", error);
      setLoading(false);
    }
  };

  const loadStats = async () => {
    // Mock stats - in real implementation, calculate from Supabase data
    setStats({
      totalDrawings: drawings.length,
      totalMeasurements: measurements.length,
      completedMeasurements: measurements.filter(m => m.status === "Verified").length,
      pendingReviews: measurements.filter(m => m.status === "Pending").length
    });
  };

  const handleDelete = async (id, type) => {
    try {
      // In real implementation:
      // await supabaseClient.from(type === 'drawing' ? 'drawings' : 'measurements').delete().eq('id', id);
      console.log(`[DrawingMeasurementPage] Deleting ${type} with ID: ${id}`);

      if (type === 'drawing') {
        setDrawings(prev => prev.filter(d => d.id !== id));
        setMeasurements(prev => prev.filter(m => m.drawingId !== id));
      } else {
        setMeasurements(prev => prev.filter(m => m.id !== id));
      }

      loadStats(); // Refresh stats
    } catch (error) {
      console.error("[DrawingMeasurementPage] Delete error:", error);
    }
  };

  const handleEdit = (item, type) => {
    setSelectedDrawing({ ...item, type });
    // In real implementation, this would open a modal
    console.log(`[DrawingMeasurementPage] Editing ${type}:`, item);
  };

  const handleCreateNew = (type) => {
    setSelectedDrawing({ type, isNew: true });
    console.log(`[DrawingMeasurementPage] Creating new ${type}`);
  };

  // Drawing analysis functions
  const canStartAnalysis = () => {
    return analysisData.drawings.length > 0;
  };

  const handleStartAnalysis = async () => {
    console.log("🔘 [DrawingMeasurementPage] BOQ Analysis button clicked");

    if (!canStartAnalysis()) {
      const errorMsg = "Please upload at least one drawing before starting analysis";
      console.error("❌ [DrawingMeasurementPage] " + errorMsg);
      alert(errorMsg);
      return;
    }

    console.log("✅ [DrawingMeasurementPage] Analysis validation passed");
    console.log("📊 [DrawingMeasurementPage] Current analysisData:", analysisData);

    try {
      console.log("🏷️ [DrawingMeasurementPage] Starting BOQ analysis workflow...");

      // Convert File objects to serializable format for chatbot
      const serializableAnalysisData = {
        drawings: analysisData.drawings.map(file => ({
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified
        })),
        specifications: analysisData.specifications.map(file => ({
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified
        })),
        projectInfo: analysisData.projectInfo,
        measurementPrompt: analysisData.measurementPrompt,
        currency: analysisData.currency,
        additionalInstructions: analysisData.additionalInstructions
      };

      // Send initial processing message to chatbot with progress markers
      const initialMessage = `## 📏 BOQ Measurement Analysis Request\n\n**Files Uploaded:**\n` +
        analysisData.drawings.map((file, index) =>
          `• Drawing ${index + 1}: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)\n`
        ).join('') +
        (analysisData.specifications.length > 0 ?
          `**Specifications:**\n` +
          analysisData.specifications.map((file, index) =>
            `• Spec ${index + 1}: ${file.name}\n`
          ).join('') : '') +
        `\n**Project Info:**\n` +
        (analysisData.projectInfo?.name ? `• Name: ${analysisData.projectInfo.name}\n` : '') +
        (analysisData.projectInfo?.type ? `• Type: ${analysisData.projectInfo.type}\n` : '') +
        `\n**📋 Analysis Progress Status:**\n` +
        `✅ Step 1/6: File validation - COMPLETED\n` +
        `🔄 Step 2/6: Prompt detection - IN PROGRESS\n` +
        `⏳ Step 3/6: AI analysis initialization - PENDING\n` +
        `⏳ Step 4/6: Drawing processing - PENDING\n` +
        `⏳ Step 5/6: Measurements calculation - PENDING\n` +
        `⏳ Step 6/6: Report generation - PENDING\n\n` +
        `**Prompt:** ${analysisData.measurementPrompt}\n` +
        `**Currency:** ${analysisData.currency || 'ZAR'}\n` +
        `**BOQ Detection:** ${analysisData.measurementPrompt?.toLowerCase().includes('boq') || analysisData.measurementPrompt?.toLowerCase().includes('quantity surveying') ? '✅ Detected' : '❌ Not detected'}\n\n` +
        `🔄 Loading BOQ measurement prompt from system...\n` +
        `⏱️ Analysis will be completed in approximately 2-3 minutes.`;

      console.log("📝 [DrawingMeasurementPage] Generated initial message:", initialMessage.substring(0, 200) + "...");

      // Send initial message to chatbot to auto-open it
      const chatEvent = new CustomEvent("chatbotMessage", {
        detail: {
          message: initialMessage,
          type: "user",
          source: "DrawingMeasurementPage",
          autoOpen: true,
          analysisData: analysisData, // Include actual File objects for chatbot
        },
        bubbles: true,
      });

      console.log("📡 [DrawingMeasurementPage] Dispatching custom event to chatbot:", chatEvent.detail.source);
      document.dispatchEvent(chatEvent);

      // Switch to drawing analysis tab to show progress
      setCurrentTab("drawing-analysis");
      console.log("🔄 [DrawingMeasurementPage] Switched to drawing-analysis tab");

      // Add listener for chatbot response (for debugging)
      const handleChatResponse = (event) => {
        console.log("📨 [DrawingMeasurementPage] Chatbot response received:", event.detail);
        document.removeEventListener("chatbotResponse", handleChatResponse);
      };

      document.addEventListener("chatbotResponse", handleChatResponse);
      console.log("👂 [DrawingMeasurementPage] Listening for chatbot responses...");

      // Remove listener after 30 seconds
      setTimeout(() => {
        document.removeEventListener("chatbotResponse", handleChatResponse);
        console.log("🔇 [DrawingMeasurementPage] Stopped listening for responses");
      }, 30000);

      console.log("✅ [DrawingMeasurementPage] BOQ Analysis request sent successfully");
    } catch (error) {
      console.error("❌ [DrawingMeasurementPage] Error starting analysis:", error);
      console.error("❌ [DrawingMeasurementPage] Error details:", {
        message: error.message,
        stack: error.stack,
        analysisData: analysisData
      });
      alert("Error starting analysis: " + error.message);
    }
  };

  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  return (
    <div className="template-a-container">
      {/* Page Header with Icon and Description */}
      <div className="page-header template-a-header">
        <div className="header-content">
          <div className="page-icon">
            📐 {/* Ruler/measurement icon */}
          </div>
          <div className="page-description">
            <h1 className="page-title">Drawing Measurement & Analysis System</h1>
            <p className="page-subtitle">
              Comprehensive drawing measurement management and analysis system for precise quantity surveying
            </p>
          </div>
        </div>
      </div>

      {/* Dashboard Cards - Template A Style */}
      <div className="dashboard-section">
        <div className="dashboard-grid">
          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">📊</div>
              <div className="card-content">
                <h3>{stats.totalDrawings}</h3>
                <p>Total Drawings</p>
              </div>
            </Card.Body>
          </Card>

          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">📏</div>
              <div className="card-content">
                <h3>{stats.totalMeasurements}</h3>
                <p>Total Measurements</p>
              </div>
            </Card.Body>
          </Card>

          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">✅</div>
              <div className="card-content">
                <h3>{stats.completedMeasurements}</h3>
                <p>Verified Measurements</p>
              </div>
            </Card.Body>
          </Card>

          <Card className="dashboard-card">
            <Card.Body>
              <div className="card-icon">⏳</div>
              <div className="card-content">
                <h3>{stats.pendingReviews}</h3>
                <p>Pending Reviews</p>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>

      {/* Search Functions Section */}
      <div className="search-section">
        <Card className="search-card">
          <Card.Body>
            <Row>
              <Col md={6}>
                <Form.Control
                  type="text"
                  placeholder="Search drawings or measurements..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </Col>
              <Col md={6}>
                <div className="search-buttons">
                  <Button className="template-a-button-primary">
                    🔍 Search
                  </Button>
                  <Button
                    className="template-a-button-secondary"
                    onClick={() => {
                      setSearchTerm("");
                      setCurrentTab("overview");
                    }}
                  >
                    🔄 Clear
                  </Button>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <div className="content-section">
        <Tabs activeKey={currentTab} onSelect={(tab) => setCurrentTab(tab)} className="content-tabs">
          <Tab eventKey="overview" title="Overview">
            <Row className="overview-grid">
              <Col md={6}>
                <Card className="content-card">
                  <Card.Header>
                    <h4>Recent Drawings</h4>
                  </Card.Header>
                  <Card.Body>
                    {loading ? (
                      <p>Loading drawings...</p>
                    ) : drawings.length === 0 ? (
                      <p>No drawings found</p>
                    ) : (
                      <Table striped className="content-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Status</th>
                            <th>Measurements</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {drawings.slice(0, 5).map((drawing) => (
                            <tr key={drawing.id}>
                              <td>{drawing.name}</td>
                              <td>
                                <Badge
                                  variant={
                                    drawing.status === 'Completed' ? 'success' :
                                    drawing.status === 'In Progress' ? 'warning' : 'secondary'
                                  }
                                >
                                  {drawing.status}
                                </Badge>
                              </td>
                              <td>{drawing.measurements}</td>
                              <td>
                                <Button
                                  size="sm"
                                  className="template-a-button-small"
                                  onClick={() => handleEdit(drawing, 'drawing')}
                                >
                                  ✏️
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline-danger"
                                  onClick={() => handleDelete(drawing.id, 'drawing')}
                                >
                                  🗑️
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    )}
                  </Card.Body>
                  <Card.Footer>
                    <Button
                      className="template-a-button-primary"
                      onClick={() => handleCreateNew('drawing')}
                    >
                      + Add New Drawing
                    </Button>
                  </Card.Footer>
                </Card>
              </Col>

              <Col md={6}>
                <Card className="content-card">
                  <Card.Header>
                    <h4>Recent Measurements</h4>
                  </Card.Header>
                  <Card.Body>
                    {loading ? (
                      <p>Loading measurements...</p>
                    ) : measurements.length === 0 ? (
                      <p>No measurements found</p>
                    ) : (
                      <Table striped className="content-table">
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Value</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {measurements.slice(0, 5).map((measurement) => (
                            <tr key={measurement.id}>
                              <td>{measurement.type}</td>
                              <td>{measurement.value}</td>
                              <td>
                                <Badge
                                  variant={measurement.status === 'Verified' ? 'success' : 'secondary'}
                                >
                                  {measurement.status}
                                </Badge>
                              </td>
                              <td>
                                <Button
                                  size="sm"
                                  className="template-a-button-small"
                                  onClick={() => handleEdit(measurement, 'measurement')}
                                >
                                  ✏️
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline-danger"
                                  onClick={() => handleDelete(measurement.id, 'measurement')}
                                >
                                  🗑️
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    )}
                  </Card.Body>
                  <Card.Footer>
                    <Button
                      className="template-a-button-primary"
                      onClick={() => handleCreateNew('measurement')}
                    >
                      + Add New Measurement
                    </Button>
                  </Card.Footer>
                </Card>
              </Col>
            </Row>
          </Tab>

          <Tab eventKey="drawings" title="Drawings">
            <Card className="content-card">
              <Card.Header>
                <h4>All Drawings</h4>
              </Card.Header>
              <Card.Body>
                {/* Full drawings table would go here */}
                <Alert variant="info">
                  <strong>Feature:</strong> Full drawings management interface
                  <br />
                  <em>Integrates with Supabase for CRUD operations</em>
                </Alert>
              </Card.Body>
            </Card>
          </Tab>

          <Tab eventKey="measurements" title="Measurements">
            <Card className="content-card">
              <Card.Header>
                <h4>All Measurements</h4>
              </Card.Header>
              <Card.Body>
                {/* Full measurements table would go here */}
                <Alert variant="info">
                  <strong>Feature:</strong> Full measurements management interface
                  <br />
                  <em>Integrated measurement tools and validation</em>
                </Alert>
              </Card.Body>
            </Card>
          </Tab>

          <Tab eventKey="drawing-analysis" title="Drawing Analysis">
            <Card className="content-card">
              <Card.Header>
                <h4>Drawing Upload & BOQ Analysis</h4>
              </Card.Header>
              <Card.Body>
                <DrawingAnalysisUpload setAnalysisData={setAnalysisData} />
              </Card.Body>
              <Card.Footer>
                <Button
                  className="template-a-button-primary"
                  onClick={() => handleStartAnalysis()}
                  disabled={!canStartAnalysis()}
                >
                  📏 Start BOQ Measurement Analysis
                </Button>
              </Card.Footer>
            </Card>
          </Tab>

          <Tab eventKey="reports" title="Reports">
            <Card className="content-card">
              <Card.Header>
                <h4>Measurement Reports</h4>
              </Card.Header>
              <Card.Body>
                {/* Reports and export functionality */}
                <Alert variant="info">
                  <strong>Feature:</strong> Generate reports and export data
                  <br />
                  <em>PDF reports, CSV exports, measurement summaries</em>
                </Alert>
              </Card.Body>
            </Card>
          </Tab>
        </Tabs>
      </div>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <div className="loading-accordion">
          <p>Loading Accordion...</p>
        </div>
      )}

      {/* MANDATORY: Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="logout-button"
      >
        <svg
          className="logout-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      {/* Custom Chatbot Integration */}
      <DrawingMeasurementChatbot
        pageId="02025-drawing-measurement"
        disciplineCode="quantity-surveying"
        userId="d80b5d38-7edf-40eb-8037-ad65b0621b8f" // Mock userId for development - in production this would come from auth
      />
    </div>
  );
};

export default DrawingMeasurementPage;
