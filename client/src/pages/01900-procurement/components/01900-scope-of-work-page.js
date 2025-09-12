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
} from "react-bootstrap";

// Page-specific imports
import ScopeOfWorkModal from "./modals/01900-ScopeOfWorkModal.js";
import supabase from "../../../lib/supabaseClient.js";
import "./css/01900-scope-of-work.css";

const ScopeOfWorkPage = () => {
  // Page state
  const [scopes, setScopes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);



  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all-scopes");

  // Initialize component
  useEffect(() => {
    console.log("[ScopeOfWorkPage] Component mounting");
    document.title = "Scope of Work Management - Procurement";

    // Load data using centralized Supabase client
    console.log("[ScopeOfWorkPage] Starting data loading with centralized Supabase client");
    fetchScopes();
    fetchProjects();
    fetchUsers();

    // Cleanup function
    return () => {
      console.log("[ScopeOfWorkPage] Component unmounting");
    };
  }, []);

  const fetchScopes = async () => {
    if (!supabase) {
      console.error("[ScopeOfWorkPage] Supabase client not available");
      setError("Database connection not available. Cannot load scopes.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log("[ScopeOfWorkPage] Fetching scopes from Supabase...");
      const { data, error } = await supabase
        .from('scope_of_work')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("[ScopeOfWorkPage] Supabase error fetching scopes:", error);
        throw new Error(`Database error: ${error.message}`);
      }

      console.log("[ScopeOfWorkPage] Successfully fetched", data?.length || 0, "scopes");
      setScopes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error fetching scopes:", {
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });
      setError(`Failed to load scope of work records: ${error.message}`);
      setScopes([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    if (!supabase) {
      console.error("[ScopeOfWorkPage] Supabase client not available for projects");
      setProjects([]);
      return;
    }

    try {
      console.log("[ScopeOfWorkPage] Fetching projects...");
      const { data, error } = await supabase
        .from('projects')
        .select('id, name')
        .order('name');

      if (error) {
        console.error("[ScopeOfWorkPage] Supabase error fetching projects:", error);
        throw new Error(`Database error: ${error.message}`);
      }

      setProjects(Array.isArray(data) ? data : []);
      console.log("[ScopeOfWorkPage] Successfully loaded", data?.length || 0, "projects");
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error fetching projects:", error);
      setProjects([]);
    }
  };

  const fetchUsers = async () => {
    if (!supabase) return;

    try {
      const { data: personnelData, error: personnelError } = await supabase
        .from("personnel_records")
        .select("user_id, full_name, email")
        .order("full_name");

      if (personnelError) {
        const { data: userData, error: userError } = await supabase
          .from("user_management")
          .select("user_id, email")
          .order("email");

        if (userError) throw userError;

        const usersWithNames = userData.map((user) => ({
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

    if (!supabase) {
      setError("Database connection not available. Cannot delete scope.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log("[ScopeOfWorkPage] Deleting scope:", id);
      const { error } = await supabase
        .from('scope_of_work')
        .delete()
        .eq('id', id);

      if (error) {
        console.error("[ScopeOfWorkPage] Supabase error deleting scope:", error);
        throw new Error(`Database error: ${error.message}`);
      }

      setSuccess("Scope of work deleted successfully");
      console.log("[ScopeOfWorkPage] Scope deleted successfully");
      fetchScopes();
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error deleting scope:", error);
      setError("Failed to delete scope of work: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleView = (scope) => {
    alert(`Viewing scope: ${scope.title}\n\nTitle: ${scope.title}\nStatus: ${scope.status}\nType: ${scope.scope_type}\nProject: ${projects.find(p => p.id === scope.project_id)?.name || 'Unassigned'}`);
  };

  // Filter scopes based on search and filters
  const filteredScopes = scopes.filter((scope) => {
    const matchesSearch =
      searchTerm === "" ||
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
          <Spinner animation="border" role="status" style={{ color: '#FFA500' }} />
          <div className="mt-3">Loading Scope of Work Management...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="scope-of-work-page">
      <div className="scope-of-work-container">
        {/* Page Header */}
        <div className="mb-4">
          <h2 style={{ color: '#000000' }}>Scope of Work Management</h2>
          <p className="text-muted">Manage project scopes, assignments, and deliverables</p>
        </div>

        {/* Dashboard Stats */}
        <div className="scope-dashboard">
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
        <Tabs
          activeKey={activeTab}
          onSelect={setActiveTab}
          className="mb-3"
          style={{ borderBottomColor: '#FFA500' }}
        >
          <Tab eventKey="all-scopes" title="All Scopes">
            {/* Search and Filters */}
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}

            <Card className="mb-4">
              <Card.Body>
                <Row className="g-3 align-items-end">
                  <Col md={4}>
                    <Form.Label>Search Scopes</Form.Label>
                    <InputGroup>
                      <InputGroup.Text>
                        <i className="bi bi-search"></i>
                      </InputGroup.Text>
                      <Form.Control
                        type="text"
                        placeholder="Search by title or description..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ color: '#000000' }}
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
                      {scopeTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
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
                      {statuses.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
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
                          {scopeTypes.find((t) => t.value === scope.scope_type)?.label || scope.scope_type}
                        </Badge>
                      </td>
                      <td>
                        {projects.find((p) => p.id === scope.project_id)?.name || "Unassigned"}
                      </td>
                      <td>
                        <Badge
                          bg={
                            scope.status === "approved" ? "success" :
                            scope.status === "pending_approval" ? "warning" :
                            scope.status === "completed" ? "primary" :
                            scope.status === "cancelled" ? "danger" : "secondary"
                          }
                        >
                          {scope.status?.replace("_", " ")}
                        </Badge>
                      </td>
                      <td>
                        <Badge
                          bg={
                            scope.priority === "critical" ? "danger" :
                            scope.priority === "high" ? "warning" :
                            scope.priority === "medium" ? "info" : "secondary"
                          }
                        >
                          {scope.priority}
                        </Badge>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => handleView(scope)}
                            title="View details"
                          >
                            <i className="bi bi-eye"></i>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => handleEdit(scope)}
                            title="Edit scope"
                          >
                            <i className="bi bi-pencil"></i>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDelete(scope.id)}
                            title="Delete scope"
                          >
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
        </Tabs>

        {/* Scope of Work Modal */}
        <ScopeOfWorkModal
          show={showModal}
          onHide={() => {
            setShowModal(false);
            setEditingId(null);
            // Refresh the scopes list to show any new/updated SOWs
            fetchScopes();
          }}
          initialData={editingId ? scopes.find(scope => scope.id === editingId) : null}
          projects={projects}
          users={users}
        />
      </div>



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
        <svg
          className="icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          width="20"
          height="20"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  );
};

export default ScopeOfWorkPage;
