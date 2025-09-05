import React, { useState, useEffect } from "react";
import { Card, Row, Col, Badge, Form, InputGroup, Spinner, Button, Table, Collapse } from "react-bootstrap";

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
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [workflows, setWorkflows] = useState([]);

  // Dashboard statistics - Now computed from workflows data
  const [stats, setStats] = useState({
    totalWorkflows: 0,
    activeWorkflows: 0,
    totalSteps: 0,
    pendingApprovals: 0
  });

  // Modal states (all with black text only as per requirements)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSavedWorkflows, setShowSavedWorkflows] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);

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
    }
  }, [isSettingsInitialized]);

  // Update stats whenever workflows change
  useEffect(() => {
    if (workflows.length > 0) {
      updateStatsFromWorkflows();
    }
  }, [workflows]);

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
            components: [
              {
                id: 'demo_001_comp_1',
                type: 'manager-approval',
                label: 'Manager Approval',
                config: { required: true, timeoutHours: 24 },
                validationErrors: []
              },
              {
                id: 'demo_001_comp_2',
                type: 'director-approval',
                label: 'Director Approval',
                config: { required: true, timeoutHours: 48 },
                validationErrors: []
              },
              {
                id: 'demo_001_comp_3',
                type: 'officer-approval',
                label: 'Officer Approval',
                config: { required: false, timeoutHours: 72 },
                validationErrors: []
              }
            ],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: 'demo_002',
            name: 'Purchase Order Review',
            description: 'Multi-department approval for purchase orders',
            department: 'Procurement',
            is_active: true,
            components: [
              {
                id: 'demo_002_comp_1',
                type: 'amount-threshold',
                label: 'Amount Threshold Check',
                config: { threshold: 5000, condition: 'greater_than', currency: 'USD' },
                validationErrors: []
              },
              {
                id: 'demo_002_comp_2',
                type: 'procurement-manager-approval',
                label: 'Procurement Manager Approval',
                config: { required: true, timeoutHours: 24 },
                validationErrors: []
              }
            ],
            created_at: new Date(Date.now() - 86400000).toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: 'demo_003',
            name: 'Vendor Agreement',
            description: 'Legal and procurement approval for vendor agreements',
            department: 'Procurement',
            is_active: false,
            components: [
              {
                id: 'demo_003_comp_1',
                type: 'legal-review',
                label: 'Legal Review',
                config: { required: true, timeoutHours: 72 },
                validationErrors: []
              },
              {
                id: 'demo_003_comp_2',
                type: 'department-filter',
                label: 'Department Routing',
                config: { departments: ['Legal', 'Procurement'] },
                validationErrors: []
              },
              {
                id: 'demo_003_comp_3',
                type: 'parallel-approval',
                label: 'Parallel Approval',
                config: { minimumApprovals: 2, timeoutHours: 48 },
                validationErrors: []
              },
              {
                id: 'demo_003_comp_4',
                type: 'escalation-trigger',
                label: 'Escalation Setup',
                config: { triggerHours: 24, escalateTo: 'Senior Management' },
                validationErrors: []
              }
            ],
            created_at: new Date(Date.now() - 172800000).toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: 'demo_004',
            name: 'Expense Report',
            description: 'Manager approval for employee expense reports',
            department: 'Finance',
            is_active: true,
            components: [
              {
                id: 'demo_004_comp_1',
                type: 'amount-threshold',
                label: 'Expense Threshold',
                config: { threshold: 1000, condition: 'greater_than', currency: 'USD' },
                validationErrors: []
              },
              {
                id: 'demo_004_comp_2',
                type: 'reminder-notification',
                label: 'Approval Reminder',
                config: { channels: ['email'], frequencyHours: 24 },
                validationErrors: []
              }
            ],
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

  const updateStatsFromWorkflows = () => {
    console.log("📊 [ApprovalWorkflowBuilderPage] Updating statistics from workflows data...");

    const totalWorkflows = workflows.length;
    const activeWorkflows = workflows.filter(w => w.is_active === true).length;
    const departmentsCount = [...new Set(workflows.map(w => w.department))].filter(Boolean).length;

    const finalStats = {
      totalWorkflows: totalWorkflows,
      activeWorkflows: activeWorkflows,
      totalSteps: totalWorkflows * 5 || 0, // Estimate based on typical workflow
      pendingApprovals: 0 // We'll update this if needed
    };

    console.log("📈 [ApprovalWorkflowBuilderPage] Stats updated from workflows:", finalStats);
    setStats(finalStats);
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

  // Filtered workflows for search and filters
  const filteredWorkflows = workflows.filter(workflow => {
    // Text search filter
    const matchesSearch = searchTerm === "" ||
      workflow.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      workflow.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      workflow.department?.toLowerCase().includes(searchTerm.toLowerCase());

    // Status filter
    const matchesStatus = statusFilter === "all" ||
      (statusFilter === "active" && workflow.is_active === true) ||
      (statusFilter === "inactive" && workflow.is_active === false);

    // Department filter
    const matchesDepartment = departmentFilter === "all" ||
      workflow.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const handleViewWorkflow = (workflow) => {
    console.log('👁️ Viewing workflow:', workflow.name);
    // For now, just show an alert - you can expand this to open a modal or detailed view
    alert(`Viewing workflow: ${workflow.name}\n\n${workflow.description}\n\nDepartment: ${workflow.department}\nStatus: ${workflow.is_active ? 'Active' : 'Inactive'}\nSteps: ${workflow.components?.length || 0}`);
  };

  const handleEditWorkflow = (workflow) => {
    console.log('✏️ Editing workflow:', workflow.name);

    // Set the selected workflow to load into the builder
    setSelectedWorkflow(workflow);

    // Scroll to the builder section
    const builderElement = document.querySelector('.approval-workflow-builder-page');
    if (builderElement) {
      builderElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDeleteWorkflow = async (workflow) => {
    if (!window.confirm(`Are you sure you want to delete the workflow "${workflow.name}"?\n\nThis action cannot be undone.`)) {
      return;
    }

    console.log('🗑️ Deleting workflow:', workflow.name);

    try {
      // If it's a demo workflow, just remove from local state
      if (workflow.id.startsWith('demo_')) {
        setWorkflows(prev => prev.filter(w => w.id !== workflow.id));
        console.log('✅ Demo workflow removed from local state');
        alert(`Workflow "${workflow.name}" has been deleted.`);
        return;
      }

      // For real workflows, delete from database
      const supabase = await supabaseClientModule.getSupabase();
      const { error } = await supabase
        .from('approval_workflow_templates')
        .delete()
        .eq('id', workflow.id);

      if (error) {
        console.error('❌ Error deleting workflow:', error);
        alert('Failed to delete workflow. Please try again.');
        return;
      }

      // Remove from local state
      setWorkflows(prev => prev.filter(w => w.id !== workflow.id));
      console.log('✅ Workflow deleted successfully');
      alert(`Workflow "${workflow.name}" has been deleted.`);

    } catch (error) {
      console.error('❌ Error in handleDeleteWorkflow:', error);
      alert('An error occurred while deleting the workflow.');
    }
  };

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
            <h4 className="mb-0 text-primary">{stats.totalWorkflows}</h4>
            <small className="text-muted">Saved templates</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-play-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Active Workflows</h6>
            <h4 className="mb-0 text-success">{stats.activeWorkflows}</h4>
            <small className="text-muted">In use</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-building fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">Departments</h6>
            <h4 className="mb-0 text-info">{[...new Set(workflows.map(w => w.department))].filter(Boolean).length}</h4>
            <small className="text-muted">Configured</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Pending Approvals</h6>
            <h4 className="mb-0 text-warning">{stats.pendingApprovals}</h4>
            <small className="text-muted">Awaiting review</small>
          </div>
        </Col>
      </Row>

      {/* Saved Workflows Management Section */}
      <div className="mb-4">
        <Button
          onClick={() => setShowSavedWorkflows(!showSavedWorkflows)}
          variant="outline-primary"
          style={{
            backgroundColor: '#e9ecef',
            border: '2px solid #e9ecef',
            color: '#000000',
            fontWeight: '600'
          }}
        >
          <i className={`bi bi-chevron-${showSavedWorkflows ? 'up' : 'down'} me-2`}></i>
          View Saved Workflows ({filteredWorkflows.length})
        </Button>

        <Collapse in={showSavedWorkflows}>
          <div id="saved-workflows-collapse">
            <Card style={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '2px solid #e9ecef',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              color: '#000000',
              marginTop: '15px'
            }}>
              <Card.Body>
                {/* Enhanced Search and Filters */}
                <Row className="mb-3">
                  <Col md={6}>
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
                        placeholder="Search by name, description, department..."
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
                  <Col md={2}>
                    <Form.Select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      style={{
                        color: '#000000',
                        fontSize: '14px'
                      }}
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active Only</option>
                      <option value="inactive">Inactive Only</option>
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Form.Select
                      value={departmentFilter}
                      onChange={(e) => setDepartmentFilter(e.target.value)}
                      style={{
                        color: '#000000',
                        fontSize: '14px'
                      }}
                    >
                      <option value="all">All Departments</option>
                      {[...new Set(workflows.map(w => w.department))].filter(Boolean).sort().map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Button
                      onClick={() => {
                        setSearchTerm("");
                        setStatusFilter("all");
                        setDepartmentFilter("all");
                      }}
                      variant="outline-secondary"
                      style={{
                        width: '100%',
                        color: '#000000',
                        borderColor: '#e9ecef',
                        fontSize: '14px'
                      }}
                      disabled={!searchTerm && statusFilter === "all" && departmentFilter === "all"}
                    >
                      Clear Filters
                    </Button>
                  </Col>
                </Row>

                {/* Workflows Table */}
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {loading ? (
                    <div className="text-center py-4">
                      <Spinner animation="border" style={{ color: '#FFA500' }} />
                      <p>Loading workflows...</p>
                    </div>
                  ) : filteredWorkflows.length === 0 ? (
                    <div className="text-center py-4">
                      <i className="bi bi-info-circle fs-2 mb-3" style={{ color: '#6c757d' }}></i>
                      <h6 style={{ color: '#000000' }}>No workflows found</h6>
                      <p style={{ color: '#6c757d', fontSize: '14px' }}>
                        {searchTerm ? 'Try adjusting your search criteria.' : 'Create your first workflow using the builder below.'}
                      </p>
                    </div>
                  ) : (
                    <Table striped hover responsive style={{
                      color: '#000000',
                      borderCollapse: 'separate',
                      borderSpacing: '0 6px',
                      fontSize: '14px'
                    }}>
                      <thead style={{ backgroundColor: '#f8f9fa', position: 'sticky', top: 0, zIndex: 1 }}>
                        <tr>
                          <th style={{ borderBottom: '2px solid #e9ecef', padding: '12px', fontWeight: 'bold' }}>
                            Workflow Name
                          </th>
                          <th style={{ borderBottom: '2px solid #e9ecef', padding: '12px', fontWeight: 'bold' }}>
                            Description
                          </th>
                          <th style={{ borderBottom: '2px solid #e9ecef', padding: '12px', fontWeight: 'bold' }}>
                            Department
                          </th>
                          <th style={{ borderBottom: '2px solid #e9ecef', padding: '12px', fontWeight: 'bold' }}>
                            Status
                          </th>
                          <th style={{ borderBottom: '2px solid #e9ecef', padding: '12px', fontWeight: 'bold' }}>
                            Steps
                          </th>
                          <th style={{ borderBottom: '2px solid #e9ecef', padding: '12px', fontWeight: 'bold' }}>
                            Created
                          </th>
                          <th style={{ borderBottom: '2px solid #e9ecef', padding: '12px', fontWeight: 'bold' }}>
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredWorkflows.map((workflow) => (
                          <tr key={workflow.id} style={{
                            backgroundColor: 'white',
                            borderBottom: '1px solid #e9ecef'
                          }}>
                            <td style={{ padding: '12px', verticalAlign: 'middle' }}>
                              <div style={{ display: 'flex', alignItems: 'center' }}>
                                <i className="bi bi-diagram-3 me-2" style={{ color: '#FFA500' }}></i>
                                <span style={{ fontWeight: '500' }}>
                                  {workflow.name || 'Unnamed Workflow'}
                                </span>
                              </div>
                            </td>
                            <td style={{ padding: '12px', verticalAlign: 'middle', maxWidth: '200px' }}>
                              <div style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}>
                                {workflow.description || 'No description'}
                              </div>
                            </td>
                            <td style={{ padding: '12px', verticalAlign: 'middle' }}>
                              <Badge bg="secondary" style={{ fontSize: '11px' }}>
                                {workflow.department || 'N/A'}
                              </Badge>
                            </td>
                            <td style={{ padding: '12px', verticalAlign: 'middle' }}>
                              {getStatusBadge(workflow.is_active ? 'active' : 'inactive')}
                            </td>
                            <td style={{ padding: '12px', verticalAlign: 'middle' }}>
                              <Badge bg="info" text="white" style={{ fontSize: '11px' }}>
                                {workflow.components?.length || 0} {workflow.components?.length === 1 ? 'step' : 'steps'}
                              </Badge>
                            </td>
                            <td style={{ padding: '12px', verticalAlign: 'middle', fontSize: '13px' }}>
                              {workflow.created_at ?
                                new Date(workflow.created_at).toLocaleDateString() :
                                'N/A'
                              }
                            </td>
                            <td style={{ padding: '12px', verticalAlign: 'middle' }}>
                              <div style={{ display: 'flex', gap: '4px' }}>
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  style={{
                                    color: '#FFA500',
                                    borderColor: '#FFA500',
                                    fontSize: '11px',
                                    padding: '4px 8px'
                                  }}
                                  onMouseOver={(e) => {
                                    e.target.style.backgroundColor = '#FFA500';
                                    e.target.style.color = '#000000';
                                  }}
                                  onMouseOut={(e) => {
                                    e.target.style.backgroundColor = 'transparent';
                                    e.target.style.color = '#FFA500';
                                  }}
                                  onClick={() => handleViewWorkflow(workflow)}
                                  title="View Workflow"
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
                                    padding: '4px 8px'
                                  }}
                                  onMouseOver={(e) => {
                                    e.target.style.backgroundColor = '#17a2b8';
                                    e.target.style.color = '#ffffff';
                                  }}
                                  onMouseOut={(e) => {
                                    e.target.style.backgroundColor = 'transparent';
                                    e.target.style.color = '#17a2b8';
                                  }}
                                  onClick={() => handleEditWorkflow(workflow)}
                                  title="Edit Workflow"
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
                                    padding: '4px 8px'
                                  }}
                                  onClick={() => handleDeleteWorkflow(workflow)}
                                  title="Delete Workflow"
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
          </div>
        </Collapse>
      </div>

      {/* Main Workflow Builder Interface */}
      <Card style={{
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        border: '2px solid #e9ecef',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        color: '#000000'
      }}>
        <Card.Body style={{
          padding: '0',
          height: 'calc(100vh - 320px)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            flex: 1,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Inner Approval Workflow Builder Component */}
            <ApprovalWorkflowBuilderInner selectedWorkflow={selectedWorkflow} />
          </div>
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
