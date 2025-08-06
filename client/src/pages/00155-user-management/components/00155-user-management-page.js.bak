import React, { useState, useEffect, useCallback } from "react";
import { Accordion, Card, Button, Alert, Row, Col, Badge, Spinner, Modal, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import { getSupabase } from "@common/js/auth/00175-supabase-client.js";
import { isAdmin } from "@common/js/auth/00175-auth-roles.js";
import { environment } from "@common/js/config/00200-environment.js";
import logger from "@common/js/utils/00200-logger.js";
import userManagementService from "../../../services/userManagementService.js";
import "../css/00155-user-management.css";


const UserManagementPage = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [newUserData, setNewUserData] = useState({ 
    email: '', 
    role: '', 
    companies: [] 
  });

  // Load data function
  const loadData = useCallback(async () => {
    try {
      const [usersData, rolesData, companiesData] = await Promise.all([
        userManagementService.getUsers(),
        userManagementService.getRoles(),
        userManagementService.getCompanies()
      ]);

      setUsers(usersData);
      setRoles(rolesData);
      setCompanies(companiesData);
      
      logger.info('User management data loaded successfully');
    } catch (error) {
      logger.error('Error loading user management data:', error);
      setError(`Failed to load data: ${error.message}`);
      setMessage({
        text: `Error loading data: ${error.message}`,
        type: 'error'
      });
    }
  }, []);

  // Initialization logic
  useEffect(() => {
    const initialize = async () => {
      setIsLoading(true);
      setError(null);
      console.log('[USER_MGMT_DEBUG] 🚀 Starting user management initialization');
      logger.info('🚀 Starting user management initialization');
      
      try {
        // In development mode, bypass all authentication
        if (environment.isLocal && environment.environment === 'development') {
          console.log('[USER_MGMT_DEBUG] 🔧 Development mode: Bypassing all authentication checks');
          logger.info('🔧 Development mode: Bypassing all authentication for User Management');
        } else {
          // Production authentication checks
          console.log('[USER_MGMT_DEBUG] 📡 Getting Supabase client...');
          const supabase = await getSupabase();
          console.log('[USER_MGMT_DEBUG] ✅ Supabase client obtained');
          
          console.log('[USER_MGMT_DEBUG] 🔐 Getting session...');
          const { data: { session }, error: sessionError } = await supabase.auth.getSession();
          console.log('[USER_MGMT_DEBUG] Session result:', { 
            hasSession: !!session, 
            sessionError: sessionError?.message,
            userId: session?.user?.id,
            userEmail: session?.user?.email 
          });

          if (sessionError) {
            console.log('[USER_MGMT_DEBUG] ❌ Session error:', sessionError);
            throw sessionError;
          }
          
          if (!session) {
            console.log('[USER_MGMT_DEBUG] ❌ No session found, redirecting to login...');
            logger.info('Redirecting to login...');
            navigate('/login');
            return;
          }

          console.log('[USER_MGMT_DEBUG] 🔍 Checking admin status...');
          const isUserAdmin = await isAdmin();
          console.log('[USER_MGMT_DEBUG] Admin check result:', isUserAdmin);
          
          if (!isUserAdmin) {
            console.log('[USER_MGMT_DEBUG] ❌ User is not admin, redirecting to home...');
            logger.info("User is not admin, redirecting to home...");
            navigate('/home');
            return;
          }
        }

        console.log('[USER_MGMT_DEBUG] ✅ Proceeding with initialization.');
        logger.info("Proceeding with initialization.");
        
        // Load initial data
        console.log('[USER_MGMT_DEBUG] 📊 Loading initial data...');
        await loadData();
        console.log('[USER_MGMT_DEBUG] ✅ Initial data loaded');

        console.log('[USER_MGMT_DEBUG] ✅ User management initialized successfully');
        logger.info("✅ User management initialized successfully");
      } catch (err) {
        console.log('[USER_MGMT_DEBUG] ❌ Error during initialization:', err);
        logger.error("❌ Error during initialization:", err);
        setError(`Failed to initialize: ${err.message}`);
        setMessage({
          text: `Initialization Error: ${err.message}`,
          type: "error",
        });
      } finally {
        console.log('[USER_MGMT_DEBUG] 🏁 Setting loading to false');
        setIsLoading(false);
      }
    };

    initialize();
  }, [loadData]);

  // Handle user creation form submission
  const handleCreateUser = async (event) => {
    event.preventDefault();
    setMessage({ text: "", type: "" }); // Clear previous messages
    setIsLoading(true);
    
    try {
      // Extract form data
      const email = event.target.newUserEmail.value;
      const role = event.target.newUserRole.value;
      const employer = event.target.newUserEmployer.value;
      const selectedCompanies = Array.from(
        event.target.newUserCompanies.selectedOptions
      ).map((option) => option.value);

      logger.info(
        `Attempting to create user: ${email}, Role: ${role}, Employer: ${employer}, Companies: ${selectedCompanies}`
      );
      
      // Call the service to create user with employer field
      await userManagementService.createUser(email, role, employer, selectedCompanies);
      
      setMessage({
        text: `User ${email} created successfully.`,
        type: "success",
      });
      
      // Reload users data
      await loadData();
      
      // Close modal and reset form
      setIsAddModalOpen(false);
      event.target.reset();
      
    } catch (err) {
      logger.error("❌ Error creating user:", err);
      setMessage({
        text: `Error creating user: ${err.message}`,
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle user status toggle
  const handleToggleUserStatus = async (userId) => {
    try {
      setMessage({ text: "", type: "" });
      await userManagementService.toggleUserStatus(userId);
      
      setMessage({
        text: "User status updated successfully.",
        type: "success",
      });
      
      // Reload users data
      await loadData();
      
    } catch (err) {
      logger.error("❌ Error toggling user status:", err);
      setMessage({
        text: `Error updating user status: ${err.message}`,
        type: "error",
      });
    }
  };

  // Handle password reset
  const handleResetUserPassword = async (userId) => {
    try {
      setMessage({ text: "", type: "" });
      const result = await userManagementService.resetUserPassword(userId);
      
      setMessage({
        text: result.message || "Password reset email sent successfully.",
        type: "success",
      });
      
    } catch (err) {
      logger.error("❌ Error resetting password:", err);
      setMessage({
        text: `Error resetting password: ${err.message}`,
        type: "error",
      });
    }
  };

  // Handle edit user
  const handleEditUser = (user) => {
    setEditingUser(user);
    setIsEditModalOpen(true);
  };

  // Handle edit user form submission
  const handleUpdateUser = async (event) => {
    event.preventDefault();
    setMessage({ text: "", type: "" });
    setIsLoading(true);
    
    try {
      // Extract form data
      const email = event.target.editUserEmail.value;
      const role = event.target.editUserRole.value;
      const employer = event.target.editUserEmployer.value;

      logger.info(
        `Attempting to update user: ${editingUser.id}, Email: ${email}, Role: ${role}, Employer: ${employer}`
      );
      
      // Call the service to update user
      await userManagementService.updateUser(editingUser.id, {
        email,
        role,
        employer
      });
      
      setMessage({
        text: `User ${email} updated successfully.`,
        type: "success",
      });
      
      // Reload users data
      await loadData();
      
      // Close modal and reset form
      setIsEditModalOpen(false);
      setEditingUser(null);
      
    } catch (err) {
      logger.error("❌ Error updating user:", err);
      setMessage({
        text: `Error updating user: ${err.message}`,
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle user removal
  const handleRemoveUser = async (userId) => {
    if (!window.confirm("Are you sure you want to remove this user?")) {
      return;
    }
    
    try {
      setMessage({ text: "", type: "" });
      await userManagementService.removeUser(userId);
      
      setMessage({
        text: "User removed successfully.",
        type: "success",
      });
      
      // Reload users data
      await loadData();
      
    } catch (err) {
      logger.error("❌ Error removing user:", err);
      setMessage({
        text: `Error removing user: ${err.message}`,
        type: "error",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "300px" }}>
        <Spinner animation="border" role="status" />
      </div>
    );
  }

  // Note: The debug panel logic is omitted here, assuming it might be handled globally or refactored separately.

  // Calculate stats for summary cards
  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status === 'active').length;
  const adminUsers = users.filter(u => u.role === 'admin').length;

  return (
    <div className="user-management-modern">
      {/* Header */}
      <div className="mb-4 p-4 settings-card">
        <div>
          <h4 className="mb-0">
            <i className="bi bi-people me-2"></i>User Management
          </h4>
          <p className="mb-0 text-muted small">
            Manage system users and their permissions
          </p>
        </div>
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
            {/* Add User Button - moved inside accordion body */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0 text-muted">Manage user accounts and permissions</h6>
              <Button variant="primary" size="sm" onClick={() => setIsAddModalOpen(true)}>
                <i className="bi bi-plus-circle me-2"></i>Add User
              </Button>
            </div>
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
                        <div className="d-flex gap-1 flex-wrap">
                          <Button variant="outline-secondary" size="sm" onClick={() => handleEditUser(user)}>
                            <i className="bi bi-pencil"></i> Edit
                          </Button>
                          <Button variant="outline-primary" size="sm" onClick={() => handleResetUserPassword(user.id)}>
                            <i className="bi bi-key"></i> Reset Pwd
                          </Button>
                          <Button variant="outline-info" size="sm" onClick={() => handleToggleUserStatus(user.id)}>
                            <i className="bi bi-toggle-on"></i> Toggle Status
                          </Button>
                          <Button variant="outline-danger" size="sm" onClick={() => handleRemoveUser(user.id)}>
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
                name="newUserEmail"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select
                name="newUserRole"
                required
              >
                <option value="">Select Role</option>
                {roles.map(role => (
                  <option key={role.id} value={role.name}>{role.name}</option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Employer/Company</Form.Label>
              <Form.Control 
                type="text" 
                name="newUserEmployer"
                placeholder="Enter employer or company name"
                list="employerSuggestions"
              />
              <datalist id="employerSuggestions">
                {companies.map(company => (
                  <option key={company.id} value={company.name} />
                ))}
              </datalist>
              <Form.Text className="text-muted">
                You can type a new company name or select from existing ones
              </Form.Text>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Additional Companies (Optional)</Form.Label>
              <Form.Select
                name="newUserCompanies"
                multiple
              >
                {companies.map(company => (
                  <option key={company.id} value={company.id}>{company.name}</option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Hold Ctrl/Cmd to select multiple companies
              </Form.Text>
            </Form.Group>
            <Button type="submit" variant="primary">
              Create User
            </Button>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Edit User Modal */}
      <Modal show={isEditModalOpen} onHide={() => setIsEditModalOpen(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editingUser && (
            <Form onSubmit={handleUpdateUser}>
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control 
                  type="email" 
                  name="editUserEmail"
                  defaultValue={editingUser.email}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Role</Form.Label>
                <Form.Select
                  name="editUserRole"
                  defaultValue={editingUser.role}
                  required
                >
                  <option value="">Select Role</option>
                  {roles.map(role => (
                    <option key={role.id} value={role.name}>{role.name}</option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Employer/Company</Form.Label>
                <Form.Control 
                  type="text" 
                  name="editUserEmployer"
                  defaultValue={editingUser.employer || ''}
                  placeholder="Enter employer or company name"
                  list="editEmployerSuggestions"
                />
                <datalist id="editEmployerSuggestions">
                  {companies.map(company => (
                    <option key={company.id} value={company.name} />
                  ))}
                </datalist>
                <Form.Text className="text-muted">
                  You can type a new company name or select from existing ones
                </Form.Text>
              </Form.Group>
              <div className="d-flex gap-2">
                <Button type="submit" variant="primary">
                  Update User
                </Button>
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default UserManagementPage;
