import React, { useState, useEffect } from "react";
import { Card, Button, Row, Col, Alert, Badge, Table, Modal, Form, InputGroup, Spinner } from "react-bootstrap";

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
      setWorkflows(workflowsData || []);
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

      {/* Dashboard Cards - Matching 01900 style */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center" style={{
            backgroundColor: 'white',
            border: '2px solid #e9ecef',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
          }}>
            <i className="bi bi-layout-wtf fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1" style={{ color: '#000000' }}>Total Workflows</h6>
            <h4 className="mb-0 text-primary">{stats.totalWorkflows}</h4>
            <small className="text-muted" style={{ color: '#000000' }}>Created templates</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center" style={{
            backgroundColor: 'white',
            border: '2px solid #e9ecef',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
          }}>
            <i className="bi bi-play-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1" style={{ color: '#000000' }}>Active Workflows</h6>
            <h4 className="mb-0 text-success">{stats.activeWorkflows}</h4>
            <small className="text-muted" style={{ color: '#000000' }}>In use</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center" style={{
            backgroundColor: 'white',
            border: '2px solid #e9ecef',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
          }}>
            <i className="bi bi-gear fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1" style={{ color: '#000000' }}>Total Steps</h6>
            <h4 className="mb-0 text-info">{stats.totalSteps}</h4>
            <small className="text-muted" style={{ color: '#000000' }}>Process steps</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center" style={{
            backgroundColor: 'white',
            border: '2px solid #e9ecef',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
          }}>
            <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1" style={{ color: '#000000' }}>Pending Approvals</h6>
            <h4 className="mb-0 text-warning">{stats.pendingApprovals}</h4>
            <small className="text-muted" style={{ color: '#000000' }}>Awaiting review</small>
          </div>
        </Col>
      </Row>

      {/* Search and Controls Row - Matching 01900 style */}
      <div className="settings-card p-3 mb-4" style={{
        backgroundColor: 'white',
        border: '2px solid #e9ecef',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
      }}>
        <Row className="g-3 align-items-end">
          <Col md={6}>
            <Form.Label style={{ color: '#000000' }}>Search Workflows</Form.Label>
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
                  borderLeft: 'none'
                }}
              />
            </InputGroup>
          </Col>

          <Col md={3}>
            <Button
              style={{
                width: '100%',
                backgroundColor: '#6c757d',
                border: 'none',
                color: '#000000',
                fontWeight: 'bold'
              }}
              variant="outline-secondary"
              onClick={() => {
                // Show advanced filters modal or toggle filter options
                alert('Advanced filters functionality is being developed. Use the search box above for basic filtering.');
              }}
            >
              <i className="bi bi-filter me-2"></i>Advanced Filters
            </Button>
          </Col>
        </Row>
        <div className="mt-2 d-flex justify-content-between align-items-center">
          <small className="text-muted" style={{ color: '#000000' }}>
            Showing {filteredWorkflows.length} of {workflows.length} workflows
          </small>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => {
              setSearchTerm("");
            }}
            style={{
              color: '#000000',
              borderColor: '#e9ecef'
            }}
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Main Content Area - Integrated Approval Workflow Builder */}
      <Card style={{
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        border: '2px solid #e9ecef',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        color: '#000000',
        marginBottom: '20px'
      }}>
        <Card.Body>
          {/* Inner Approval Workflow Builder Component */}
          <ApprovalWorkflowBuilderInner />
        </Card.Body>
      </Card>

      {/* Saved Workflows Table - Below the builder */}
      {workflows.length > 0 && (
        <Card style={{
          backgroundColor: 'white',
          border: '2px solid #e9ecef',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          color: '#000000'
        }}>
          <Card.Header style={{
            backgroundColor: '#f8f9fa',
            borderBottom: '2px solid #e9ecef',
            color: '#000000',
            fontWeight: 'bold'
          }}>
            <i className="bi bi-table me-2"></i>Saved Workflow Templates ({workflows.length})
          </Card.Header>
          <Card.Body style={{ padding: 0 }}>
            <div style={{ padding: '20px' }}>
              {loading ? (
                <div className="text-center d-flex align-items-center justify-content-center" style={{ padding: '40px' }}>
                  <Spinner animation="border" role="status" style={{ color: '#FFA500' }} />
                  <span style={{ marginLeft: '10px', color: '#000000' }}>Loading workflows...</span>
                </div>
              ) : filteredWorkflows.length === 0 ? (
                <div className="text-center" style={{ padding: '40px' }}>
                  <i className="bi bi-info-circle fs-1 mb-3" style={{ color: '#6c757d' }}></i>
                  <h5 style={{ color: '#000000' }}>No workflows found</h5>
                  <p style={{ color: '#6c757d' }}>Create your first workflow above or adjust your search criteria.</p>
                </div>
              ) : (
                <Table hover responsive style={{
                  color: '#000000',
                  borderCollapse: 'separate',
                  borderSpacing: '0 8px'
                }}>
                  <thead style={{
                    backgroundColor: '#f8f9fa',
                    border: 'none'
                  }}>
                    <tr>
                      <th style={{
                        borderTop: 'none',
                        borderBottom: '2px solid #e9ecef',
                        color: '#000000',
                        fontWeight: 'bold',
                        padding: '15px'
                      }}>Workflow Name</th>
                      <th style={{
                        borderTop: 'none',
                        borderBottom: '2px solid #e9ecef',
                        color: '#000000',
                        fontWeight: 'bold',
                        padding: '15px'
                      }}>Description</th>
                      <th style={{
                        borderTop: 'none',
                        borderBottom: '2px solid #e9ecef',
                        color: '#000000',
                        fontWeight: 'bold',
                        padding: '15px'
                      }}>Status</th>
                      <th style={{
                        borderTop: 'none',
                        borderBottom: '2px solid #e9ecef',
                        color: '#000000',
                        fontWeight: 'bold',
                        padding: '15px'
                      }}>Steps</th>
                      <th style={{
                        borderTop: 'none',
                        borderBottom: '2px solid #e9ecef',
                        color: '#000000',
                        fontWeight: 'bold',
                        padding: '15px'
                      }}>Created</th>
                      <th style={{
                        borderTop: 'none',
                        borderBottom: '2px solid #e9ecef',
                        color: '#000000',
                        fontWeight: 'bold',
                        padding: '15px'
                      }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody style={{
                    backgroundColor: '#ffffff'
                  }}>
                    {filteredWorkflows.map((workflow, index) => (
                      <tr key={workflow.id || index} style={{
                        backgroundColor: 'white',
                        border: '1px solid #e9ecef',
                        borderRadius: '8px',
                        margin: '4px 0',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                      }}>
                        <td style={{
                          padding: '15px',
                          borderTop: 'none',
                          color: '#000000',
                          fontWeight: 'bold'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <i className="bi bi-diagram-3 me-2" style={{ color: '#FFA500' }}></i>
                            {workflow.name || 'Unnamed Workflow'}
                          </div>
                        </td>
                        <td style={{
                          padding: '15px',
                          borderTop: 'none',
                          color: '#000000',
                          maxWidth: '300px'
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
                          padding: '15px',
                          borderTop: 'none'
                        }}>
                          {getStatusBadge(workflow.is_active ? 'active' : 'inactive')}
                        </td>
                        <td style={{
                          padding: '15px',
                          borderTop: 'none',
                          color: '#000000'
                        }}>
                          <Badge bg="info" text="white">
                            {workflow.components?.length || 0} steps
                          </Badge>
                        </td>
                        <td style={{
                          padding: '15px',
                          borderTop: 'none',
                          color: '#000000',
                          fontSize: '14px'
                        }}>
                          {workflow.created_at ?
                            new Date(workflow.created_at).toLocaleDateString() :
                            'N/A'
                          }
                        </td>
                        <td style={{
                          padding: '15px',
                          borderTop: 'none'
                        }}>
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              style={{
                                color: '#FFA500',
                                borderColor: '#FFA500',
                                fontSize: '12px'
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
                                fontSize: '12px'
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
                                fontSize: '12px'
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
          </Card.Body>
        </Card>
      )}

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
