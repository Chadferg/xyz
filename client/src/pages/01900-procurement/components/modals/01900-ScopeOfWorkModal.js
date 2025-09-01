import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Container, Row, Col, Alert, Spinner, Table, Badge } from 'react-bootstrap';

// Create supabase client directly instead of importing from auth config
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mseizswoiwyewsidknta.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbm50YSIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzIzNjU4NzMxLCJleHAiOjIwMzkyMzQ3MzF9.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';

// Temporary supabase client for development
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const ENHANCEMENT_TEMPLATES = {
  equipment: `## Equipment Specifications
- Model: [Insert from Section 2.1 of manual]
- Capacity: [Load capacity from Section 3.2]
- Power Requirements: [Electrical specs from Section 4.5]
- Safety Ratings: [OSHA compliance from Section 9.3]`,

  safety: `## Safety Protocols
- Operator certification requirements
- Emergency shutdown procedures
- PPE requirements
- Hazardous material handling`,

  compliance: `## Compliance Requirements
- Local construction regulations
- Environmental protections
- Noise ordinance adherence`
};

const ScopeOfWorkModal = ({ show, onHide }) => {
  const [formData, setFormData] = useState({
    title: "",
    project_id: "",
    status: "draft",
    priority: "medium",
    target_completion_date: "",
    assigned_to: "",
    scope_type: "purchase_order"
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [editId, setEditId] = useState(null);
  const [scopes, setScopes] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const loadScopes = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('scope_of_work')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setScopes(data || []);
    } catch (error) {
      console.error('Error loading scopes:', error);
      setError('Failed to load scopes');
    } finally {
      setIsLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('id, name, project_code')
        .order('name');

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('personnel_records')
        .select('user_id as id, full_name, email')
        .order('full_name');

      if (error) {
        // Fallback to user_management table
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('user_management')
          .select('user_id as id, email')
          .order('email');

        if (!fallbackError) {
          const usersWithNames = fallbackData.map(user => ({
            ...user,
            full_name: user.email.split('@')[0] || 'Unknown User'
          }));
          setUsers(usersWithNames || []);
          return;
        }
      }

      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  useEffect(() => {
    if (show) {
      loadProjects();
      loadUsers();
      loadScopes();
    }
  }, [show]);

  const resetForm = () => {
    setFormData({
      title: "",
      project_id: "",
      status: "draft",
      priority: "medium",
      target_completion_date: "",
      assigned_to: "",
      scope_type: "purchase_order"
    });
    setEditId(null);
    setError(null);
    setSuccess(null);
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
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const scopeData = {
        ...formData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      if (editId) {
        const { error } = await supabase
          .from('scope_of_work')
          .update(scopeData)
          .eq('id', editId);

        if (error) throw error;
        setSuccess("Scope of work updated successfully");
      } else {
        const { error } = await supabase
          .from('scope_of_work')
          .insert([scopeData]);

        if (error) throw error;
        setSuccess("Scope of work created successfully");
      }

      await loadScopes();
      resetForm();
    } catch (error) {
      console.error('Error saving scope:', error);
      setError('Failed to save scope of work');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (scope) => {
    setFormData({
      title: scope.title || "",
      project_id: scope.project_id || "",
      status: scope.status || "draft",
      priority: scope.priority || "medium",
      target_completion_date: scope.target_completion_date || "",
      assigned_to: scope.assigned_to || "",
      scope_type: scope.scope_type || "purchase_order"
    });
    setEditId(scope.id);
    setError(null);
    setSuccess(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this scope of work?")) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase
        .from('scope_of_work')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setSuccess("Scope of work deleted successfully");
      await loadScopes();
    } catch (error) {
      console.error('Error deleting scope:', error);
      setError('Failed to delete scope of work');
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = (scope) => {
    alert(`Viewing scope: ${scope.title}\n\nTitle: ${scope.title}\nProject: ${projects.find(p => p.id === scope.project_id)?.name || 'Unassigned'}\nStatus: ${scope.status}\nPriority: ${scope.priority}\nAssigned To: ${users.find(u => u.id === scope.assigned_to)?.full_name || 'Unassigned'}\nScope Type: ${scope.scope_type}`);
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered backdrop="static" keyboard={false}>
      <Modal.Header closeButton className="bg-primary text-white">
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-file-earmark-text me-2"></i>
          {editId ? 'Edit Scope of Work' : 'Create New Scope of Work'}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Container>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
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
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Scope Type *</Form.Label>
                  <Form.Select
                    name="scope_type"
                    value={formData.scope_type}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select type...</option>
                    <option value="purchase_order">Purchase Order</option>
                    <option value="work_order">Work Order</option>
                    <option value="service_order">Service Order</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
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
              </Col>
              <Col md={6}>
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
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="draft">Draft</option>
                    <option value="pending_approval">Pending Approval</option>
                    <option value="approved">Approved</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Priority</Form.Label>
                  <Form.Select
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Target Completion Date</Form.Label>
                  <Form.Control
                    type="date"
                    name="target_completion_date"
                    value={formData.target_completion_date}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <div className="d-flex gap-2">
              <Button type="submit" variant="primary" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Saving...
                  </>
                ) : editId ? (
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
              {editId && (
                <Button type="button" variant="secondary" onClick={resetForm}>
                  <i className="bi bi-x-circle me-2"></i>
                  Cancel
                </Button>
              )}
            </div>
          </Form>

          <hr className="my-4" />

          <div>
            <h5 className="mb-3">
              <i className="bi bi-list me-2"></i>
              Existing Scopes of Work
            </h5>

            {isLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" />
                <p className="mt-2">Loading scopes...</p>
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
                  {scopes.map((scope) => (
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
                          {scope.scope_type === 'purchase_order' ? 'Purchase Order' :
                           scope.scope_type === 'work_order' ? 'Work Order' : 'Service Order'}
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
                            'medium' === scope.priority ? 'info' : 'secondary'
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
        </div>
      </Container>
    </Modal.Body>
    </Modal>
  );
};

export default ScopeOfWorkModal;
