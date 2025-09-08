/**
 * Scope of Work Page Component
 * Following ConstructAI Simple Page Implementation patterns
 * Refactored to match Stock Management structure with larger side margins
 */

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Button,
  Card,
  Table,
  Badge,
  Alert,
  Spinner,
  Modal,
  Form,
  Row,
  Col,
  InputGroup,
  Tabs,
  Tab,
  ProgressBar,
} from "react-bootstrap";

// MANDATORY: Core imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Page-specific imports
import ScopeOfWorkModal from "./modals/01900-ScopeOfWorkModal.js";
import ScopeOfWorkChatbot from "./chatbots/01900-scope-work-chatbot.js";
import "./css/01900-scope-of-work.css";

const ScopeOfWorkPage = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Page-specific state (simplified following Stock Management pattern)
  const [scopes, setScopes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all-scopes");

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[ScopeOfWorkPage] Component mounting - setting title and initializing settings");
    document.title = "Scope of Work Management - Procurement";

    // Set page name for Accordion system
    window.pageName = "01900-scope-of-work";

    const initSettings = async () => {
      try {
        console.log("[ScopeOfWorkPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[ScopeOfWorkPage] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[ScopeOfWorkPage] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[ScopeOfWorkPage] Settings applied successfully");
        } catch (applyError) {
          console.warn("[ScopeOfWorkPage] Could not apply settings, using defaults:", applyError);
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[ScopeOfWorkPage] Error initializing settings:", {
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
      console.log("[ScopeOfWorkPage] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Data loading with demo data fallback
  useEffect(() => {
    if (isSettingsInitialized) {
      initializeSupabase();
      fetchScopes();
      fetchProjects();
      fetchUsers();

      // Add demo data if no real data exists
      setTimeout(() => {
        if (scopes.length === 0) {
          console.log("[ScopeOfWork] Adding demo data for analytics");
          const demoScopes = [
            { id: 1, title: "Office Electrical Installation", status: "completed", scope_type: "work_order", project_id: "demo_proj_1", created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), priority: "high" },
            { id: 2, title: "HVAC System Procurement", status: "in_progress", scope_type: "purchase_order", project_id: "demo_proj_1", created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), priority: "high" },
            { id: 3, title: "Raw Material Procurement", status: "completed", scope_type: "purchase_order", project_id: "demo_proj_1", created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), priority: "high" },
            { id: 4, title: "Security System Setup", status: "in_progress", scope_type: "work_order", project_id: "demo_proj_2", created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(), priority: "medium" },
          ];
          const demoProjects = [
            { id: "demo_proj_1", name: "Office Complex", description: "Office building renovation" },
            { id: "demo_proj_2", name: "Warehouse Project", description: "New warehouse construction" }
          ];
          setScopes(demoScopes);
          setProjects(demoProjects);
        }
      }, 2000);
    }
  }, [isSettingsInitialized, scopes.length]);

  const initializeSupabase = async () => {
    try {
      const client = await supabaseClientModule.getSupabase();
      setSupabaseClient(client);
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error initializing Supabase:", error);
    }
  };

  const fetchScopes = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabaseClient
        .from('scope_of_work')
        .select(`
          *,
          user_management!assigned_to(user_id, email)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setScopes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error fetching scopes:", error);
      setError("Failed to load scope of work records - API endpoints not implemented");
      // Fall back to demo data immediately if no real data
      setTimeout(() => {
        if (scopes.length === 0) {
          console.log("[ScopeOfWork] Activating demo data due to API unavailability");
        }
      }, 1000);
      setScopes([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabaseClient
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProjects(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error fetching projects:", error);
      setProjects([]);
    }
  };

  const fetchUsers = async () => {
    if (!supabaseClient) return;
    try {
      const { data: personnelData, error: personnelError } = await supabaseClient
        .from("personnel_records")
        .select("user_id, full_name, email")
        .order("full_name");

      if (personnelError) {
        const { data: userData, error: userError } = await supabaseClient
          .from("user_management")
          .select("user_id, email")
          .order("email");
        if (userError) throw userError;
        const usersWithNames = userData.map(user => ({
          id: user.user_id,
          user_id: user.user_id,
          email: user.email,
          full_name: user.email.split("@")[0] || "Unknown User",
        }));
        setUsers(usersWithNames);
        return;
      }
      setUsers(personnelData || []);
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error fetching users:", error);
      setUsers([]);
    }
  };

  const handleEdit = (scope) => {
    setEditingId(scope.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this scope of work?")) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/scope-of-work/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      setSuccess("Scope of work deleted successfully");
      fetchScopes();
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error deleting scope:", error);
      setError("Failed to delete scope of work: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleView = (scope) => {
    alert(`Viewing scope: ${scope.title}\nStatus: ${scope.status}\nType: ${scope.scope_type}\nProject: ${projects.find(p => p.id === scope.project_id)?.name || 'Unassigned'}`);
  };

  const filteredScopes = scopes.filter((scope) => {
    const matchesSearch = searchTerm === "" ||
      scope.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      scope.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || scope.scope_type === typeFilter;
    const matchesStatus = statusFilter === "all" || scope.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const scopeTypes = [
    { value: "purchase_order", label: "Purchase Order" },
    { value: "work_order", label: "Work Order" },
    { value: "service_order", label: "Service Order" },
  ];

  const statuses = [
    { value: "draft", label: "Draft" },
    { value: "pending_approval", label: "Pending Approval" },
    { value: "approved", label: "Approved" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  if (loading && scopes.length === 0) {
    return (
      <div className="scope-of-work-page">
        <div className="text-center py-5">
          <Spinner animation="border" style={{ color: '#FFA500' }} />
          <div className="mt-3">Loading Scope of Work Management...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="scope-of-work-page">
      <div className="scope-of-work-container">
        <div className="mb-4">
          <h2 style={{ color: '#000000' }}>
            <i className="bi bi-file-earmark-text me-2"></i>Scope of Work Management
          </h2>
          <p className="text-muted">Manage Purchase Order, Work Orders, and Service Orders scopes, assignments, and deliverables</p>
        </div>

        {/* Dashboard Stats */}
        <div className="scope-dashboard mb-4">
          <div className="scope-card">
            <h5>Total Scopes</h5>
            <div className="card-value">{scopes.length}</div>
            <div className="card-trend neutral">Active projects</div>
          </div>
          <div className="scope-card">
            <h5>Draft Scopes</h5>
            <div className="card-value">{scopes.filter(s => s.status === 'draft').length}</div>
            <div className="card-trend positive">In preparation</div>
          </div>
          <div className="scope-card">
            <h5>In Progress</h5>
            <div className="card-value">{scopes.filter(s => s.status === 'in_progress').length}</div>
            <div className="card-trend positive">Active work</div>
          </div>
          <div className="scope-card">
            <h5>Completed</h5>
            <div className="card-value">{scopes.filter(s => s.status === 'completed').length}</div>
            <div className="card-trend positive">Delivered</div>
          </div>
        </div>

        {/* Main Content Tabs */}
        <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-3">
          <Tab eventKey="all-scopes" title="All Scopes">
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}

            <Card className="mb-4">
              <Card.Body>
                <Row className="g-3 align-items-end">
                  <Col md={4}>
                    <Form.Label>Search Scopes</Form.Label>
                    <InputGroup>
                      <InputGroup.Text><i className="bi bi-search"></i></InputGroup.Text>
                      <Form.Control
                        type="text"
                        placeholder="Search by title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </InputGroup>
                  </Col>
                  <Col md={3}>
                    <Form.Label>Type</Form.Label>
                    <Form.Select
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value)}
                    >
                      <option value="all">All Types</option>
                      {scopeTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </Form.Select>
                  </Col>
                  <Col md={3}>
                    <Form.Label>Status</Form.Label>
                    <Form.Select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="all">All Statuses</option>
                      {statuses.map(status => (
                        <option key={status.value} value={status.value}>{status.label}</option>
                      ))}
                    </Form.Select>
                  </Col>
                  <Col md={2}>
                    <Button
                      variant="outline-secondary"
                      className="w-100"
                      onClick={() => {
                        setSearchTerm("");
                        setTypeFilter("all");
                        setStatusFilter("all");
                      }}
                    >
                      Clear
                    </Button>
                  </Col>
                </Row>
              </Card.Body>
            </Card>

            {/* Scopes Table */}
            <div className="scope-table-container">
              <div className="scope-table-header">
                <h5>Scope of Work Items</h5>
                <div className="table-actions">
                  <Badge bg="secondary">{filteredScopes.length} scopes</Badge>
                  <Button
                    className="scope-btn scope-btn-primary"
                    onClick={() => setShowModal(true)}
                    style={{ backgroundColor: "#FFA500", borderColor: "#FFA500", marginLeft: "1rem" }}
                  >
                    <i className="bi bi-plus-circle me-2"></i>New Scope
                  </Button>
                </div>
              </div>

              <table className="scope-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Project</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredScopes.map((scope) => (
                    <tr key={scope.id}>
                      <td>
                        <strong>{scope.title}</strong>
                        <br />
                        <small className="text-muted">
                          {new Date(scope.created_at).toLocaleDateString()}
                        </small>
                      </td>
                      <td>
                        <Badge bg="info">
                          {scopeTypes.find(t => t.value === scope.scope_type)?.label || scope.scope_type}
                        </Badge>
                      </td>
                      <td>
                        {projects.find(p => p.id === scope.project_id)?.name || "Unassigned"}
                      </td>
                      <td>
                        <Badge bg={
                          scope.status === "approved" ? "success" :
                          scope.status === "pending_approval" ? "warning" :
                          scope.status === "completed" ? "primary" :
                          scope.status === "cancelled" ? "danger" : "secondary"
                        }>
                          {scope.status?.replace("_", " ")}
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={
                          scope.priority === "critical" ? "danger" :
                          scope.priority === "high" ? "warning" :
                          scope.priority === "medium" ? "info" : "secondary"
                        }>
                          {scope.priority}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button size="sm" variant="outline-primary" onClick={() => handleView(scope)} title="View details">
                            <i className="bi bi-eye"></i>
                          </Button>
                          <Button size="sm" variant="outline-secondary" onClick={() => handleEdit(scope)} title="Edit scope">
                            <i className="bi bi-pencil"></i>
                          </Button>
                          <Button size="sm" variant="outline-danger" onClick={() => handleDelete(scope.id)} title="Delete scope">
                            <i className="bi bi-trash"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Tab>

          <Tab eventKey="analytics" title={<><i className="bi bi-graph-up me-1"></i>Analytics</>}>
            <div className="analytics-dashboard">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="mb-0">
                  <i className="bi bi-graph-up me-2"></i>Scope of Work Analytics
                </h5>
                <Badge bg="info">Live Data Metrics</Badge>
              </div>

              {/* Key Performance Indicators */}
              <Row className="g-4 mb-4">
                <Col md={3}>
                  <Card className="analytics-card border-left-primary">
                    <Card.Body className="text-center">
                      <div className="analytics-icon mb-3">
                        <i className="bi bi-check-circle-fill fs-1 text-success"></i>
                      </div>
                      <h4 className="text-success fw-bold">
                        {Math.round((scopes.filter(s => s.status === 'completed').length / Math.max(scopes.length, 1)) * 100)}%
                      </h4>
                      <p className="text-muted mb-0">Completion Rate</p>
                      <small className="text-muted">
                        {scopes.filter(s => s.status === 'completed').length} of {scopes.length} scopes
                      </small>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={3}>
                  <Card className="analytics-card border-left-warning">
                    <Card.Body className="text-center">
                      <div className="analytics-icon mb-3">
                        <i className="bi bi-clock-fill fs-1 text-warning"></i>
                      </div>
                      <h4 className="text-warning fw-bold">
                        {scopes.filter(s => s.status === 'in_progress').length}
                      </h4>
                      <p className="text-muted mb-0">Active Scopes</p>
                      <small className="text-muted">Currently in progress</small>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={3}>
                  <Card className="analytics-card border-left-info">
                    <Card.Body className="text-center">
                      <div className="analytics-icon mb-3">
                        <i className="bi bi-calendar-event-fill fs-1 text-info"></i>
                      </div>
                      <h4 className="text-info fw-bold">
                        {scopes.filter(s => s.priority === 'high').length}
                      </h4>
                      <p className="text-muted mb-0">High Priority</p>
                      <small className="text-muted">Requires attention</small>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={3}>
                  <Card className="analytics-card border-left-danger">
                    <Card.Body className="text-center">
                      <div className="analytics-icon mb-3">
                        <i className="bi bi-flag-fill fs-1 text-danger"></i>
                      </div>
                      <h4 className="text-danger fw-bold">
                        {projects.length}
                      </h4>
                      <p className="text-muted mb-0">Total Projects</p>
                      <small className="text-muted">Active projects</small>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Status Distribution */}
              <Row className="g-4 mb-4">
                <Col md={6}>
                  <Card>
                    <Card.Header>
                      <h6 className="mb-0">
                        <i className="bi bi-pie-chart me-2"></i>Status Distribution
                      </h6>
                    </Card.Header>
                    <Card.Body>
                      <div className="chart-container">
                        {statuses.map((status) => {
                          const count = scopes.filter(s => s.status === status.value).length;
                          const percentage = Math.round((count / Math.max(scopes.length, 1)) * 100);
                          if (count === 0) return null;
                          return (
                            <div key={status.value} className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <span className="text-capitalize">{status.label}</span>
                                <span className="fw-bold">{count} ({percentage}%)</span>
                              </div>
                              <ProgressBar
                                now={percentage}
                                variant={
                                  status.value === 'completed' ? 'success' :
                                  status.value === 'in_progress' ? 'info' :
                                  status.value === 'pending_approval' ? 'warning' :
                                  status.value === 'cancelled' ? 'danger' : 'secondary'
                                }
                                style={{ height: '8px' }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={6}>
                  <Card>
                    <Card.Header>
                      <h6 className="mb-0">
                        <i className="bi bi-bar-chart me-2"></i>Scope Types
                      </h6>
                    </Card.Header>
                    <Card.Body>
                      <div className="chart-container">
                        {scopeTypes.map((type) => {
                          const count = scopes.filter(s => s.scope_type === type.value).length;
                          const percentage = Math.round((count / Math.max(scopes.length, 1)) * 100);
                          if (count === 0) return null;
                          return (
                            <div key={type.value} className="mb-3">
                              <div className="d-flex justify-content-between align-items-center mb-1">
                                <span>{type.label}</span>
                                <span className="fw-bold">{count} ({percentage}%)</span>
                              </div>
                              <ProgressBar
                                now={percentage}
                                variant="info"
                                style={{ height: '8px' }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Project Performance */}
              <Row className="g-4">
                <Col md={12}>
                  <Card>
                    <Card.Header>
                      <h6 className="mb-0">
                        <i className="bi bi-building me-2"></i>Project Performance
                      </h6>
                    </Card.Header>
                    <Card.Body>
                      {projects.length > 0 ? (
                        <table className="table table-striped">
                          <thead>
                            <tr>
                              <th>Project Name</th>
                              <th>Total Scopes</th>
                              <th>Completed</th>
                              <th>In Progress</th>
                              <th>Success Rate</th>
                            </tr>
                          </thead>
                          <tbody>
                            {projects.map(project => {
                              const projectScopes = scopes.filter(s => s.project_id === project.id);
                              const completedCount = projectScopes.filter(s => s.status === 'completed').length;
                              const inProgressCount = projectScopes.filter(s => s.status === 'in_progress').length;
                              const successRate = projectScopes.length > 0
                                ? Math.round((completedCount / projectScopes.length) * 100)
                                : 0;
                              return (
                                <tr key={project.id}>
                                  <td className="fw-bold">{project.name}</td>
                                  <td><Badge bg="secondary">{projectScopes.length}</Badge></td>
                                  <td><Badge bg="success">{completedCount}</Badge></td>
                                  <td><Badge bg="info">{inProgressCount}</Badge></td>
                                  <td>
                                    <div className="d-flex align-items-center">
                                      <ProgressBar
                                        now={successRate}
                                        style={{ flex: 1, height: '6px' }}
                                        className="me-2"
                                      />
                                      <span className="small fw-bold">{successRate}%</span>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      ) : (
                        <div className="text-center py-4">
                          <i className="bi bi-building fs-1 text-muted mb-3 d-block"></i>
                          <p className="text-muted">No project data available</p>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          </Tab>
        </Tabs>

        {/* Scope of Work Modal */}
        <ScopeOfWorkModal
          show={showModal}
          onHide={() => {
            setShowModal(false);
            setEditingId(null);
          }}
        />
      </div>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}

      {/* Scope of Work Chatbot */}
      {isSettingsInitialized && (
        <ScopeOfWorkChatbot
          pageId="01900"
          disciplineCode="Scope of Work"
          userId="current-user-id"
          title="Scope of Work Assistant"
          welcomeTitle="Document Management"
          welcomeMessage="Comprehensive document management and template generation system across all disciplines"
          exampleQueries={[
            "Show me pending approvals",
            "Find critical priority scopes",
            "Summarize draft documents",
            "Track project progress",
          ]}
          themeColor="#FF8C00"
        />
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
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
          zIndex: 6000,
          transition: 'all 0.2s ease'
        }}
      >
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  );
};

export default ScopeOfWorkPage;
