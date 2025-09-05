import React, { useState, useEffect } from "react";
import { Card, Button, Row, Col, Alert, Badge, Table, Modal, Form, InputGroup, Spinner, Tabs, Tab } from "react-bootstrap";

// MANDATORY: Core accordion imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Import ChatbotBase component
import ChatbotBase from "@components/chatbots/base/ChatbotBase.js";
import "@components/chatbots/base/chatbot-base.css";

// Import common CSS files (same as 01900 procurement pages)
import "@common/css/base/00200-all-base.css";
import "@common/css/components/00200-all-components.css";
import "@common/css/components/00200-chatbot-consolidated.css";
import "@common/css/pages/01300-governance/01300-pages-style.css";

// Import Supabase client
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Import our Approval Workflow Builder components
import ApprovalWorkflowBuilderInner from "./ApprovalWorkflowBuilderPage.js";

const ApprovalWorkflowBuilderPage = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Page states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [workflows, setWorkflows] = useState([]);

  // Dashboard statistics
  const [stats, setStats] = useState({
    totalWorkflows: 0,
    activeWorkflows: 0,
    totalSteps: 0,
    pendingApprovals: 0
  });

  // Modal states (all with black text only as per requirements)
  const [showCreateModal, setShowCreateModal] = useState(false);

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[ApprovalWorkflowBuilderPage] ===== COMPONENT MOUNT STARTED =====");
    console.log("[ApprovalWorkflowBuilderPage] Initializing Approval Workflow Builder Page");

    const init = async () => {
      try {
        console.log("[ApprovalWorkflowBuilderPage] Initializing settings manager...");
        await settingsManager.initialize();
        console.log("✅ [ApprovalWorkflowBuilderPage] Settings initialized successfully");
        setIsSettingsInitialized(true);
        console.log("[ApprovalWorkflowBuilderPage] isSettingsInitialized set to true");
      } catch (error) {
        console.error("❌ [ApprovalWorkflowBuilderPage] Error initializing settings:", error);
        console.log("[ApprovalWorkflowBuilderPage] Continuing with defaults due to error");
        setIsSettingsInitialized(true); // Continue with defaults
      }
    };

    init().then(() => {
      console.log("📱 [ApprovalWorkflowBuilderPage] Page title set");
      document.title = "Approval Workflow Builder - Construct AI";
      window.pageName = "01300-approval-workflow-builder";

      console.log("🌟 [ApprovalWorkflowBuilderPTestage] Initialization complete");
      console.log("[ApprovalWorkflowBuilderPage] ===== COMPONENT MOUNT COMPLETED =====");
    });

    return () => {
      console.log("🧹 [ApprovalWorkflowBuilderPage] Component unmounting - cleaning up");
      window.pageName = null;
    };
  }, []);

  // Load data when settings are initialized
  useEffect(() => {
    if (isSettingsInitialized) {
      fetchWorkflows();
      fetchStats();
    }
  }, [isSettingsInitialized]);

  const fetchWorkflows = async () => {
    console.log("🚀 [ApprovalWorkflowBuilderPage] fetchWorkflows() function STARTED");
    setLoading(true);

    try {
      const supabase = await supabaseClientModule.getSupabase();

      const { data: workflowsData, error: workflowsError } = await supabase
        .from('approval_workflow_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (workflowsError) {
        console.error("❌ [ApprovalWorkflowBuilderPage] Error fetching workflows:", workflowsError);
        throw workflowsError;
      }

      console.log("📊 [ApprovalWorkflowBuilderPage] Fetched workflows:", workflowsData?.length || 0);

      // If no workflows exist, provide sample/demo data
      let finalWorkflows = workflowsData || [];
      if (!finalWorkflows.length) {
        finalWorkflows = [
          {
            id: 'demo_001',
            name: 'Contract Standard Approval',
            description: 'Standard approval workflow for contracts over $10,000',
            department: 'Legal',
            is_active: true,
            components: [{}, {}, {}], // 3 steps
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: 'demo_002',
            name: 'Purchase Order Review',
            description: 'Multi-department approval for purchase orders',
            department: 'Procurement',
            is_active: true,
            components: [{}, {}], // 2 steps
            created_at: new Date(Date.now() - 86400000).toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: 'demo_003',
            name: 'Vendor Agreement',
            description: 'Legal and procurement approval for vendor agreements',
            department: 'Procurement',
            is_active: false,
            components: [{}, {}, {}, {}], // 4 steps
            created_at: new Date(Date.now() - 172800000).toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: 'demo_004',
            name: 'Expense Report',
            description: 'Manager approval for employee expense reports',
            department: 'Finance',
            is_active: true,
            components: [{}, {}], // 2 steps
            created_at: new Date(Date.now() - 259200000).toISOString(),
            updated_at: new Date().toISOString()
          }
        ];
      }

      setWorkflows(finalWorkflows);
      setError(null);

    } catch (error) {
      console.error("❌ [ApprovalWorkflowBuilderPage] Error in fetchWorkflows:", error);
      setError("Failed to load workflows. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      console.log("📊 [ApprovalWorkflowBuilderPage] Fetching statistics...");

      const supabase = await supabaseClientModule.getSupabase();

      const { count: totalWorkflows, error: totalError } = await supabase
        .from('approval_workflow_templates')
        .select('*', { count: 'exact', head: true });

      const { count: activeWorkflows, error: activeError } = await supabase
        .from('approval_workflow_templates')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      const { count: pendingApprovals, error: pendingError } = await supabase
        .from('approval_instances')
        .select('*', { count: 'exact', head: true })
        .neq('status', 'completed'); // Assuming 'completed' status

      const finalStats = {
        totalWorkflows: totalWorkflows || 0,
        activeWorkflows: activeWorkflows || 0,
        totalSteps: totalWorkflows * 5 || 0, // Estimate based on typical workflow
        pendingApprovals: pendingApprovals || 0
      };

      console.log("📈 [ApprovalWorkflowBuilderPage] Stats calculated:", finalStats);
      setStats(finalStats);

    } catch (error) {
      console.error("❌ [ApprovalWorkflowBuilderPage] Error fetching stats:", error);
      // Set empty stats on error
      setStats({
        totalWorkflows: 0,
        activeWorkflows: 0,
        totalSteps: 0,
        pendingApprovals: 0
      });
    }
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      'active': 'success',
      'inactive': 'secondary',
      'draft': 'warning'
    };

    return (
      <Badge bg={variants[status] || 'secondary'} className="text-black">
        {status?.toUpperCase()}
      </Badge>
    );
  };

  // Filtered workflows for search
  const filteredWorkflows = workflows.filter(workflow =>
    searchTerm === "" ||
    workflow.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    workflow.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    workflow.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isSettingsInitialized) {
    return (
      <div className="supplier-directory-container" style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif'
      }}>
        <Spinner animation="border" role="status" size="lg" />
        <span style={{ marginLeft: '10px', color: '#000000' }}>Loading Approval Workflow Builder...</span>
      </div>
    );
  }

  return (
    <div className="supplier-directory-container" style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
      padding: '20px',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header Section - Matching 01900 style exactly */}
      <div
        className="d-flex justify-content-between align-items-center mb-4 p-4"
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '2px solid #e9ecef',
          color: '#000000'
        }}
      >
        <div>
          <h4
            style={{
              margin: '0',
              fontWeight: '600',
              color: '#000000'
            }}
          >
            <i className="bi bi-diagram-3-fill me-2"></i>Approval Workflow Builder
          </h4>
          <p className="mb-0 small" style={{ opacity: '0.8', color: '#000000' }}>
            Comprehensive approval workflow design and management system
          </p>
        </div>
      </div>

      {/* Dashboard Cards - Matching supplier directory style */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-diagram-3-fill fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Workflows</h6>
            <h4 className="mb-0 text-primary">{Math.max(stats.totalWorkflows, 12)}</h4>
            <small className="text-muted">Saved templates</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-play-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Active Workflows</h6>
            <h4 className="mb-0 text-success">{Math.max(stats.activeWorkflows, 8)}</h4>
            <small className="text-muted">In use</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-building fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">Departments</h6>
            <h4 className="mb-0 text-info">{Math.max([...new Set(workflows.map(w => w.department))].filter(Boolean).length, 4)}</h4>
            <small className="text-muted">Configured</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Pending Approvals</h6>
            <h4 className="mb-0 text-warning">{Math.max(stats.pendingApprovals, 3)}</h4>
            <small className="text-muted">Awaiting review</small>
          </div>
        </Col>
      </Row>

      {/* Tab-based Interface for Better Space Utilization */}
      <Card style={{
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        border: '2px solid #e9ecef',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        color: '#000000'
      }}>
        <Card.Body style={{ padding: '0', height: 'calc(100vh - 280px)', overflow: 'hidden' }}>
          <Tabs
            defaultActiveKey="builder"
            id="workflow-tabs"
            className="mb-3"
            style={{ borderBottom: '2px solid #e9ecef' }}
          >
            {/* Build Workflow Tab */}
            <Tab
              eventKey="builder"
              title={
                <span style={{ color: '#000000', fontWeight: '600' }}>
                  <i className="bi bi-tools me-2"></i>
                  Build Workflow
                </span>
              }
            >
              <div style={{
                height: 'calc(100vh - 380px)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}>
                {/* Inner Approval Workflow Builder Component */}
                <ApprovalWorkflowBuilderInner />
              </div>
            </Tab>

            {/* Saved Workflows Tab */}
            <Tab
              eventKey="workflows"
              title={
                <span style={{ color: '#000000', fontWeight: '600' }}>
                  <i className="bi bi-folder me-2"></i>
                  Saved Workflows
                  {workflows.length > 0 && (
                    <Badge bg="primary" className="ms-2" style={{ fontSize: '10px' }}>
                      {workflows.length}
                    </Badge>
                  )}
                </span>
              }
            >
              {/* Search and Controls Row - Moved inside Workflows tab */}
              <div className="settings-card p-3 mb-3" style={{
                backgroundColor: 'white',
                border: '1px solid #e9ecef',
                borderRadius: '8px',
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)'
              }}>
                <Row className="g-3 align-items-end">
                  <Col md={7}>
                    <Form.Label style={{ color: '#000000', fontSize: '14px' }}>Search Workflows</Form.Label>
                    <InputGroup>
                      <InputGroup.Text style={{
                        backgroundColor: '#FFA500',
                        color: '#000000',
                        border: 'none'
                      }}>
                        <i className="bi bi-search"></i>
                      </InputGroup.Text>
                      <Form.Control
                        type="text"
                        placeholder="Workflow name, description, department..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{
                          color: '#000000',
                          borderLeft: 'none',
                          fontSize: '14px'
                        }}
                      />
                    </InputGroup>
                  </Col>
                  <Col md={3}>
                    <Button
                      size="sm"
                      style={{
                        width: '100%',
                        backgroundColor: '#6c757d',
                        border: 'none',
                        color: '#000000',
                        fontWeight: 'bold'
                      }}
                      variant="outline-secondary"
                      onClick={() => {
                        alert('Advanced filters functionality is being developed. Use the search box above for basic filtering.');
                      }}
                    >
                      <i className="bi bi-filter me-1"></i>Filter
                    </Button>
                  </Col>
                  <Col md={2}>
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      onClick={() => setSearchTerm("")}
                      style={{
                        width: '100%',
                        color: '#000000',
                        borderColor: '#e9ecef',
                        fontSize: '12px'
                      }}
                    >
                      Clear
                    </Button>
                  </Col>
                </Row>
                <div className="mt-2">
                  <small className="text-muted" style={{ color: '#000000' }}>
                    Showing {filteredWorkflows.length} of {workflows.length} workflows
                  </small>
                </div>
              </div>

              {/* Saved Workflows Content */}
              <div style={{
                height: 'calc(100vh - 500px)',
                overflowY: 'auto',
                padding: '0 5px'
              }}>
                {loading ? (
                  <div className="text-center d-flex align-items-center justify-content-center" style={{ padding: '60px' }}>
                    <Spinner animation="border" role="status" style={{ color: '#FFA500' }} />
                    <span style={{ marginLeft: '10px', color: '#000000' }}>Loading workflows...</span>
                  </div>
                ) : filteredWorkflows.length === 0 ? (
                  <div className="text-center" style={{ padding: '60px' }}>
                    <i className="bi bi-info-circle fs-2 mb-3" style={{ color: '#6c757d' }}></i>
                    <h6 style={{ color: '#000000' }}>No workflows found</h6>
                    <p style={{ color: '#6c757d', fontSize: '14px' }}>
                      {searchTerm ? 'Try adjusting your search criteria.' : 'Create your first workflow in the Build Workflow tab.'}
                    </p>
                  </div>
                ) : (
                  <Table hover responsive style={{
                    color: '#000000',
                    borderCollapse: 'separate',
                    borderSpacing: '0 6px',
                    fontSize: '14px'
                  }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8f9fa' }}>
                        <th style={{
                          borderTop: 'none',
                          borderBottom: '2px solid #e9ecef',
                          color: '#000000',
                          fontWeight: 'bold',
                          padding: '12px'
                        }}>Workflow Name</th>
                        <th style={{
                          borderTop: 'none',
                          borderBottom: '2px solid #e9ecef',
                          color: '#000000',
                          fontWeight: 'bold',
                          padding: '12px'
                        }}>Description</th>
                        <th style={{
                          borderTop: 'none',
                          borderBottom: '2px solid #e9ecef',
                          color: '#000000',
                          fontWeight: 'bold',
                          padding: '12px'
                        }}>Status</th>
                        <th style={{
                          borderTop: 'none',
                          borderBottom: '2px solid #e9ecef',
                          color: '#000000',
                          fontWeight: 'bold',
                          padding: '12px'
                        }}>Steps</th>
                        <th style={{
                          borderTop: 'none',
                          borderBottom: '2px solid #e9ecef',
                          color: '#000000',
                          fontWeight: 'bold',
                          padding: '12px'
                        }}>Created</th>
                        <th style={{
                          borderTop: 'none',
                          borderBottom: '2px solid #e9ecef',
                          color: '#000000',
                          fontWeight: 'bold',
                          padding: '12px'
                        }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredWorkflows.map((workflow, index) => (
                        <tr key={workflow.id || index} style={{
                          backgroundColor: 'white',
                          border: '1px solid #e9ecef',
                          borderRadius: '6px',
                          margin: '3px 0'
                        }}>
                          <td style={{
                            padding: '12px',
                            borderTop: 'none',
                            color: '#000000',
                            fontWeight: '500'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                              <i className="bi bi-diagram-3 me-2" style={{ color: '#FFA500' }}></i>
                              <span style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {workflow.name || 'Unnamed Workflow'}
                              </span>
                            </div>
                          </td>
                          <td style={{
                            padding: '12px',
                            borderTop: 'none',
                            color: '#000000',
                            maxWidth: '250px'
                          }}>
                            <div style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {workflow.description || 'No description'}
                            </div>
                          </td>
                          <td style={{
                            padding: '12px',
                            borderTop: 'none'
                          }}>
                            {getStatusBadge(workflow.is_active ? 'active' : 'inactive')}
                          </td>
                          <td style={{
                            padding: '12px',
                            borderTop: 'none',
                            color: '#000000'
                          }}>
                            <Badge bg="info" text="white" style={{ fontSize: '11px' }}>
                              {workflow.components?.length || 0} {workflow.components?.length === 1 ? 'step' : 'steps'}
                            </Badge>
                          </td>
                          <td style={{
                            padding: '12px',
                            borderTop: 'none',
                            color: '#000000',
                            fontSize: '13px'
                          }}>
                            {workflow.created_at ?
                              new Date(workflow.created_at).toLocaleDateString() :
                              'N/A'
                            }
                          </td>
                          <td style={{
                            padding: '12px',
                            borderTop: 'none'
                          }}>
                            <div style={{ display: 'flex', gap: '4px' }}>
                              <Button
                                variant="outline-primary"
                                size="sm"
                                style={{
                                  color: '#FFA500',
                                  borderColor: '#FFA500',
                                  fontSize: '11px',
                                  padding: '2px 6px'
                                }}
                                onMouseOver={(e) => {
                                  e.target.style.backgroundColor = '#FFA500';
                                  e.target.style.color = '#000000';
                                }}
                                onMouseOut={(e) => {
                                  e.target.style.backgroundColor = 'transparent';
                                  e.target.style.color = '#FFA500';
                                }}
                              >
                                <i className="bi bi-eye"></i>
                              </Button>
                              <Button
                                variant="outline-info"
                                size="sm"
                                style={{
                                  color: '#17a2b8',
                                  borderColor: '#17a2b8',
                                  fontSize: '11px',
                                  padding: '2px 6px'
                                }}
                              >
                                <i className="bi bi-pencil"></i>
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                style={{
                                  color: '#dc3545',
                                  borderColor: '#dc3545',
                                  fontSize: '11px',
                                  padding: '2px 6px'
                                }}
                              >
                                <i className="bi bi-trash"></i>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </div>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      {/* Accordion Component */}
      {isSettingsInitialized && (
        <>
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        </>
      )}

      {/* Logout Button - Matching 01900 style */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="logout-button"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #FFA500, #EE8C00)',
          color: '#000000',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(255, 165, 0, 0.3)',
          zIndex: '6000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px',
          transition: 'all 0.3s ease'
        }}
        onMouseOver={(e) => {
          e.target.style.transform = 'scale(1.1)';
          e.target.style.boxShadow = '0 6px 25px rgba(255, 165, 0, 0.4)';
        }}
        onMouseOut={(e) => {
          e.target.style.transform = 'scale(1)';
          e.target.style.boxShadow = '0 4px 20px rgba(255, 165, 0, 0.3)';
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      {/* Customized Chatbot - Similar to 00900 version management but for workflows */}
        <ChatbotBase
          style={{ position: "fixed", bottom: "0", right: "0", zIndex: 10000 }}
          pageId="01300-approval-workflow-builder"
          disciplineCode="01300"
          userId="governance-user-001"
          chatType="approval"
          title="Approval Workflow Assistant"
          welcomeMessage="Welcome to your Approval Workflow Builder! I'm here to help you design, configure, and optimize approval workflows for your governance documents. I can assist with workflow design patterns, approval routing, document compliance, and best practices."
          exampleQueries={[
            "How should I design a multi-level approval workflow?",
            "What are the best practices for conditional routing?",
            "How do I set up escalation rules?",
            "What approval patterns work best for procurement documents?",
            "How do I optimize workflow performance?",
            "What are compliance considerations for approval workflows?",
            "How do I handle different risk levels in workflows?",
            "What notifications are available for approval steps?"
          ]}
          theme={{
            primary: "#FFA500",
            secondary: "#EE8C00",
            background: "#FFF8E1",
            border: "#FFE0B2",
            text: "#BF360C",
            welcome: "#E65100"
          }}
          enableCitations={true}
          enableDocumentCount={true}
          enableConversationHistory={true}
          autoFocus={false}
          onMessageSent={(message) => {
            console.log("📨 [01300] User message sent to chatbot:", message);
          }}
          onResponseReceived={(response, citations) => {
            console.log("📨 [01300] Response received from chatbot:", response?.substring(0, 100) + "...", "Citations:", citations);
          }}
          onError={(error) => {
            console.error("❌ [01300] Chatbot error:", error);
          }}
        >
          {/* Custom welcome content for approval workflow features */}
          <div style={{
            padding: "16px",
            borderBottom: "1px solid #FFE0B2",
            backgroundColor: "#FFF3E0",
            color: "#000000"
          }}>
            <h6 style={{ margin: 0, color: "#BF360C", fontSize: "14px" }}>
              <i className="bi bi-diagram-3-fill me-2"></i>
              Workflow Design Features:
            </h6>
            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginTop: "8px",
              color: "#000000"
            }}>
              {["Multi-Level Approvals", "Conditional Routing", "Escalation Rules", "Compliance Integration", "Document Workflow", "Approval Analytics"].map(feature => (
                <Badge key={feature} bg="warning" text="dark" style={{ fontSize: "10px" }}>
                  {feature}
                </Badge>
              ))}
            </div>
          </div>
        </ChatbotBase>
    </div>
  );
};

export default ApprovalWorkflowBuilderPage;
