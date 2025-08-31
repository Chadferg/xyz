import React, { useState, useEffect } from "react";
import { Button, Card, Table, Badge, Alert, Spinner, Modal, Form } from "react-bootstrap";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const ScopeOfWorkPage = () => {
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [scopes, setScopes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    project_id: "",
    status: "draft",
    priority: "medium",
    estimated_cost: "",
    target_completion_date: "",
    assigned_to: "",
    scope_type: "purchase_order"
  });
  const [editingId, setEditingId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  // Initialize Supabase client
  useEffect(() => {
    const initializeClient = async () => {
      try {
        const client = await supabaseClientModule.getSupabase();
        setSupabaseClient(client);
      } catch (error) {
        console.error("[ScopeOfWorkPage] Error initializing Supabase:", error);
        setError("Failed to initialize database connection");
      }
    };

    initializeClient();
  }, []);

  // Fetch data when component mounts
  useEffect(() => {
    if (supabaseClient) {
      fetchScopes();
      fetchProjects();
      fetchUsers();
    }
  }, [supabaseClient]);

  const fetchScopes = async () => {
    if (!supabaseClient) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabaseClient
        .from('scope_of_work')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setScopes(data || []);
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error fetching scopes:", error);
      setError("Failed to fetch scope of work records");
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    if (!supabaseClient) return;
    
    try {
      const { data, error } = await supabaseClient
        .from('projects')
        .select('id, name, project_code')
        .order('name');

      if (error) throw error;
      
      setProjects(data || []);
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error fetching projects:", error);
    }
  };

  const fetchUsers = async () => {
    if (!supabaseClient) return;
    
    try {
      // First try to get user data from personnel_records which has full_name
      let { data: personnelData, error: personnelError } = await supabaseClient
        .from('personnel_records')
        .select('user_id, full_name, email')
        .order('full_name');

      if (personnelError) {
        // Fallback to user_management if personnel_records fails
        const { data: userData, error: userError } = await supabaseClient
          .from('user_management')
          .select('user_id as id, email')
          .order('email');

        if (userError) throw userError;
        
        // Add placeholder names for users without personnel records
        const usersWithNames = userData.map(user => ({
          ...user,
          full_name: user.email.split('@')[0] || 'Unknown User'
        }));
        
        setUsers(usersWithNames || []);
        return;
      }
      
      setUsers(personnelData || []);
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error fetching users:", error);
      // Fallback to empty array if all methods fail
      setUsers([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabaseClient) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let result;
      
      if (editingId) {
        // Update existing scope
        const { error } = await supabaseClient
          .from('scope_of_work')
          .update({
            ...formData,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingId);

        if (error) throw error;
        setSuccess("Scope of work updated successfully");
      } else {
        // Create new scope
        const { error } = await supabaseClient
          .from('scope_of_work')
          .insert([{
            ...formData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }]);

        if (error) throw error;
        setSuccess("Scope of work created successfully");
      }

      // Reset form and refresh data
      setFormData({
        title: "",
        description: "",
        project_id: "",
        status: "draft",
        priority: "medium",
        estimated_cost: "",
        target_completion_date: "",
        assigned_to: "",
        scope_type: "purchase_order"
      });
      setEditingId(null);
      setShowModal(false);
      fetchScopes();
      
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error saving scope:", error);
      setError("Failed to save scope of work");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (scope) => {
    setFormData({
      title: scope.title || "",
      description: scope.description || "",
      project_id: scope.project_id || "",
      status: scope.status || "draft",
      priority: scope.priority || "medium",
      estimated_cost: scope.estimated_cost || "",
      target_completion_date: scope.target_completion_date || "",
      assigned_to: scope.assigned_to || "",
      scope_type: scope.scope_type || "purchase_order"
    });
    setEditingId(scope.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!supabaseClient || !window.confirm("Are you sure you want to delete this scope of work?")) return;

    setLoading(true);
    setError(null);

    try {
      const { error } = await supabaseClient
        .from('scope_of_work')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setSuccess("Scope of work deleted successfully");
      fetchScopes();
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error deleting scope:", error);
      setError("Failed to delete scope of work");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (scope) => {
    // In a real implementation, this would open a detailed view
    alert(`Viewing scope: ${scope.title}\n\nDescription: ${scope.description}`);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      project_id: "",
      status: "draft",
      priority: "medium",
      estimated_cost: "",
      target_completion_date: "",
      assigned_to: "",
      scope_type: "purchase_order"
    });
    setEditingId(null);
    setError(null);
    setSuccess(null);
  };

  const handleOpenModal = () => {
    resetForm();
    setShowModal(true);
  };

  const scopeTypes = [
    { value: "purchase_order", label: "Purchase Order" },
    { value: "work_order", label: "Work Order" },
    { value: "service_order", label: "Service Order" }
  ];

  const priorities = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "critical", label: "Critical" }
  ];

  const statuses = [
    { value: "draft", label: "Draft" },
    { value: "pending_approval", label: "Pending Approval" },
    { value: "approved", label: "Approved" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" }
  ];

  return (
    <div className="scope-of-work-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0">
            <i className="bi bi-file-earmark-text me-2"></i>Scope of Work Management
          </h2>
          <p className="text-muted mb-0">Manage project scopes, assignments, and deliverables</p>
        </div>
        <Button
          variant="primary"
          onClick={handleOpenModal}
          style={{ backgroundColor: "#FFA500", borderColor: "#FFA500" }}
        >
          <i className="bi bi-plus-circle me-2"></i>New Scope
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <i className="bi bi-list me-2"></i>Scopes of Work
          </h5>
        </Card.Header>
        <Card.Body>
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" />
              <p>Loading scopes...</p>
            </div>
          ) : scopes.length === 0 ? (
            <div className="text-center py-4">
              <i className="bi bi-file-earmark-text fs-1 text-muted mb-3"></i>
              <p className="text-muted">No scopes of work found. Create your first scope above.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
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
                  {scopes.map(scope => (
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
                        {projects.find(p => p.id === scope.project_id)?.name || 'Unassigned'}
                      </td>
                      <td>
                        <Badge 
                          bg={
                            scope.status === 'approved' ? 'success' :
                            scope.status === 'pending_approval' ? 'warning' :
                            scope.status === 'completed' ? 'primary' :
                            scope.status === 'cancelled' ? 'danger' : 'secondary'
                          }
                        >
                          {scope.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td>
                        <Badge 
                          bg={
                            scope.priority === 'critical' ? 'danger' :
                            scope.priority === 'high' ? 'warning' :
                            scope.priority === 'medium' ? 'info' : 'secondary'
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
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Scope of Work Modal */}
      <Modal
        show={showModal}
        onHide={() => {
          setShowModal(false);
          resetForm();
        }}
        size="xl"
        centered
        className="scope-of-work-modal"
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title className="d-flex align-items-center">
            <i className="bi bi-file-earmark-text me-2"></i>
            {editingId ? "Edit Scope of Work" : "Create New Scope of Work"}
          </Modal.Title>
        </Modal.Header>
        
        <Modal.Body className="p-0" style={{ maxHeight: "85vh", overflowY: "auto" }}>
          <div className="p-4">
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}
            
            <Form onSubmit={handleSubmit}>
              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Title *</Form.Label>
                    <Form.Control
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Enter scope title"
                      required
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Scope Type *</Form.Label>
                    <Form.Select
                      name="scope_type"
                      value={formData.scope_type}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select type...</option>
                      {scopeTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>
              </div>
              
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter detailed description of the scope of work..."
                />
              </Form.Group>
              
              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Project</Form.Label>
                    <Form.Select
                      name="project_id"
                      value={formData.project_id}
                      onChange={handleInputChange}
                    >
                      <option value="">Select project...</option>
                      {projects.map(project => (
                        <option key={project.id} value={project.id}>
                          {project.name} ({project.project_code})
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Assigned To</Form.Label>
                    <Form.Select
                      name="assigned_to"
                      value={formData.assigned_to}
                      onChange={handleInputChange}
                    >
                      <option value="">Select assignee...</option>
                      {users.map(user => (
                        <option key={user.id} value={user.id}>
                          {user.full_name} ({user.email})
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>
              </div>
              
              <div className="row">
                <div className="col-md-4">
                  <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <Form.Select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                    >
                      {statuses.map(status => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>
                <div className="col-md-4">
                  <Form.Group className="mb-3">
                    <Form.Label>Priority</Form.Label>
                    <Form.Select
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                    >
                      {priorities.map(priority => (
                        <option key={priority.value} value={priority.value}>
                          {priority.label}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </div>
                <div className="col-md-4">
                  <Form.Group className="mb-3">
                    <Form.Label>Estimated Cost</Form.Label>
                    <Form.Control
                      type="number"
                      name="estimated_cost"
                      value={formData.estimated_cost}
                      onChange={handleInputChange}
                      placeholder="Enter estimated cost"
                    />
                  </Form.Group>
                </div>
              </div>
              
              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Target Completion Date</Form.Label>
                    <Form.Control
                      type="date"
                      name="target_completion_date"
                      value={formData.target_completion_date}
                      onChange={handleInputChange}
                    />
                  </Form.Group>
                </div>
              </div>
              
              <div className="d-flex gap-2">
                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Saving...
                    </>
                  ) : editingId ? (
                    <>
                      <i className="bi bi-save me-2"></i>
                      Update Scope
                    </>
                  ) : (
                    <>
                      <i className="bi bi-plus-circle me-2"></i>
                      Create Scope
                    </>
                  )}
                </Button>
                
                {editingId && (
                  <Button 
                    type="button" 
                    variant="secondary"
                    onClick={resetForm}
                  >
                    <i className="bi bi-x-circle me-2"></i>
                    Cancel
                  </Button>
                )}
              </div>
            </Form>
          </div>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ScopeOfWorkPage;
