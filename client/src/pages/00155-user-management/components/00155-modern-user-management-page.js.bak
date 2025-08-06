import React, { useState, useEffect, useCallback } from "react";
import { Accordion, Card, Button, Alert, Row, Col, Badge, Spinner, Modal, Form } from "react-bootstrap";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import { getSupabase } from "@common/js/auth/00175-supabase-client.js";
import { isAdmin } from "@common/js/auth/00175-auth-roles.js";
import logger from "@common/js/utils/00200-logger.js";
import "./00155-user-management.css";

const ModernUserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUserData, setNewUserData] = useState({ 
    email: '', 
    role: '', 
    companies: [] 
  });

  // Fetch initial data
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const supabase = await getSupabase();
      const { data: usersData } = await supabase.from('users').select('*');
      const { data: rolesData } = await supabase.from('roles').select('*');
      const { data: companiesData } = await supabase.from('companies').select('*');
      
      setUsers(usersData || []);
      setRoles(rolesData || []);
      setCompanies(companiesData || []);
    } catch (err) {
      setError(`Failed to load data: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Calculate stats for summary cards
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status === 'active').length;
  const adminUsers = users.filter(u => u.role === 'admin').length;

  // Handle user creation
  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const supabase = await getSupabase();
      const { error } = await supabase.from('users').insert(newUserData);
      
      if (error) throw error;
      
      setMessage({ text: 'User created successfully', type: 'success' });
      setIsAddModalOpen(false);
      fetchData();
    } catch (err) {
      setMessage({ text: `Error: ${err.message}`, type: 'error' });
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "300px" }}>
        <Spinner animation="border" role="status" />
      </div>
    );
  }

  return (
    <div className="user-management-modern">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 settings-card">
        <div>
          <h4 className="mb-0">
            <i className="bi bi-people me-2"></i>User Management
          </h4>
          <p className="mb-0 text-muted small">
            Manage system users and their permissions
          </p>
        </div>
        <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
          <i className="bi bi-plus-circle me-2"></i>Add User
        </Button>
      </div>

      {/* Status Messages */}
      {message.text && (
        <Alert variant={message.type === 'error' ? 'danger' : 'success'}>
          {message.text}
        </Alert>
      )}

      {/* Quick Stats */}
      <Row className="g-4 mb-4">
        <Col md={4}>
          <Card className="text-center p-3">
            <i className="bi bi-people fs-1 text-primary mb-2"></i>
            <h6>Total Users</h6>
            <h4 className="text-primary">{totalUsers}</h4>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center p-3">
            <i className="bi bi-check-circle fs-1 text-success mb-2"></i>
            <h6>Active Users</h6>
            <h4 className="text-success">{activeUsers}</h4>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="text-center p-3">
            <i className="bi bi-shield-lock fs-1 text-info mb-2"></i>
            <h6>Admin Users</h6>
            <h4 className="text-info">{adminUsers}</h4>
          </Card>
        </Col>
      </Row>

      {/* Users List */}
      <Accordion defaultActiveKey="0">
        <Accordion.Item eventKey="0" className="settings-card">
          <Accordion.Header>
            <h5 className="mb-0">User Accounts</h5>
          </Accordion.Header>
          <Accordion.Body>
            <Row className="g-3">
              {users.map(user => (
                <Col key={user.id} md={6} lg={4}>
                  <Card className="h-100">
                    <Card.Header className="d-flex justify-content-between">
                      <div>
                        <strong>{user.email}</strong>
                        <Badge bg="secondary" className="ms-2">
                          {user.role}
                        </Badge>
                      </div>
                      <Badge bg={user.status === 'active' ? 'success' : 'warning'}>
                        {user.status}
                      </Badge>
                    </Card.Header>
                    <Card.Body>
                      <div className="d-flex flex-column gap-2">
                        <div>
                          <small className="text-muted">Companies:</small>
                          <div>{user.companies?.join(', ') || 'None'}</div>
                        </div>
                        <div className="d-flex gap-2">
                          <Button variant="outline-primary" size="sm">
                            <i className="bi bi-pencil"></i> Edit
                          </Button>
                          <Button variant="outline-danger" size="sm">
                            <i className="bi bi-trash"></i> Remove
                          </Button>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      {/* Add User Modal */}
      <Modal show={isAddModalOpen} onHide={() => setIsAddModalOpen(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleCreateUser}>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control 
                type="email" 
                value={newUserData.email}
                onChange={(e) => setNewUserData({...newUserData, email: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select
                value={newUserData.role}
                onChange={(e) => setNewUserData({...newUserData, role: e.target.value})}
                required
              >
                <option value="">Select Role</option>
                {roles.map(role => (
                  <option key={role.id} value={role.name}>{role.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Companies</Form.Label>
              <Form.Select
                multiple
                value={newUserData.companies}
                onChange={(e) => {
                  const options = Array.from(e.target.selectedOptions).map(o => o.value);
                  setNewUserData({...newUserData, companies: options});
                }}
              >
                {companies.map(company => (
                  <option key={company.id} value={company.id}>{company.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Button type="submit" variant="primary">
              Create User
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default ModernUserManagementPage;
