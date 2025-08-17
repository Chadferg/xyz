import React, { useState, useEffect } from 'react';
import { Button, Form, Alert, Card, Row, Col, Badge, Modal } from 'react-bootstrap';
import organizationConfig from '@common/js/config/00200-organization-config.js';
import sectorConfig from '@common/js/config/00200-sector-config.js';

const OrganizationManagementPage = () => {
  const [organizations, setOrganizations] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgSectorId, setNewOrgSectorId] = useState('');
  const [editingOrg, setEditingOrg] = useState(null);
  const [editOrgName, setEditOrgName] = useState('');
  const [editOrgSectorId, setEditOrgSectorId] = useState('');
  const [editOrgActive, setEditOrgActive] = useState(true);
  const [editOrgTemplate, setEditOrgTemplate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        await organizationConfig.initialize();
        setOrganizations(organizationConfig.getAllOrganizations());

        await sectorConfig.initialize();
        setSectors(sectorConfig.getAllSectors());

      } catch (err) {
        console.error("Error loading data:", err);
        setError('Failed to load organizations or sectors.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleCreateOrganization = async () => {
    setLoading(true);
    setError('');
    setSuccessMessage('');

    if (!newOrgName || !newOrgSectorId) {
      setError('Organization Name and Sector must be provided.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/organizations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newOrgName,
          sector_id: newOrgSectorId,
          is_active: true,
          is_template: false,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccessMessage(`Organization '${data.organisation.name}' created successfully!`);
        setNewOrgName('');
        setNewOrgSectorId('');
        await refreshOrganizations();
      } else {
        setError(data.error || 'Failed to create organization.');
      }
    } catch (err) {
      console.error('Error creating organization:', err);
      setError('An unexpected error occurred while creating the organization.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditOrganization = (org) => {
    setEditingOrg(org);
    setEditOrgName(org.name || org.organization_name);
    setEditOrgSectorId(org.sector_id);
    setEditOrgActive(org.is_active);
    setEditOrgTemplate(org.is_template);
    setShowEditModal(true);
  };

  const handleUpdateOrganization = async () => {
    if (!editingOrg) return;

    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await fetch(`/api/organizations/${editingOrg.id || editingOrg.organization_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editOrgName,
          sector_id: editOrgSectorId,
          is_active: editOrgActive,
          is_template: editOrgTemplate,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccessMessage(`Organization '${data.organisation.name}' updated successfully!`);
        setShowEditModal(false);
        setEditingOrg(null);
        await refreshOrganizations();
      } else {
        setError(data.error || 'Failed to update organization.');
      }
    } catch (err) {
      console.error('Error updating organization:', err);
      setError('An unexpected error occurred while updating the organization.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOrganization = async (org) => {
    if (!window.confirm(`Are you sure you want to delete organization "${org.name || org.organization_name}"?`)) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await fetch(`/api/organizations/${org.id || org.organization_id}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      if (response.ok) {
        setSuccessMessage(`Organization '${org.name || org.organization_name}' deleted successfully!`);
        await refreshOrganizations();
      } else {
        setError(data.error || 'Failed to delete organization.');
      }
    } catch (err) {
      console.error('Error deleting organization:', err);
      setError('An unexpected error occurred while deleting the organization.');
    } finally {
      setLoading(false);
    }
  };

  const refreshOrganizations = async () => {
    try {
      await organizationConfig.initialize();
      setOrganizations(organizationConfig.getAllOrganizations());
    } catch (err) {
      console.error("Error refreshing organizations:", err);
      setError('Failed to refresh organizations.');
    }
  };

  return (
    <div className="container mt-4">
      <h1>Organization Management</h1>
      <p>Manage organizations and their association with sectors.</p>

      {loading && <Alert variant="info">Loading data...</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <Card className="mb-4">
        <Card.Header>
          <h3>Create New Organization</h3>
        </Card.Header>
        <Card.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Organization Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., GPC"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                disabled={loading}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Associated Sector</Form.Label>
              <Form.Control
                as="select"
                value={newOrgSectorId}
                onChange={(e) => setNewOrgSectorId(e.target.value)}
                disabled={loading}
              >
                <option value="">Select a Sector</option>
                {sectors.map((sector) => (
                  <option key={sector.sector_id} value={sector.sector_id}>
                    {sector.sector_name}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
            <Button variant="primary" onClick={handleCreateOrganization} disabled={loading}>
              {loading ? 'Creating...' : 'Create Organization'}
            </Button>
          </Form>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header>
          <h3>Existing Organizations</h3>
        </Card.Header>
        <Card.Body>
          {organizations.length === 0 && !loading && <p>No organizations found.</p>}
          <Row>
            {organizations.map((org) => (
              <Col md={6} lg={4} key={org.organization_id || org.id} className="mb-3">
                <Card className="h-100 border-start border-4 border-info">
                  <Card.Body className="p-3">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="card-title">{org.name || org.organization_name}</h6>
                        <p className="card-text small mb-1">
                          <strong>ID:</strong> {org.organization_id || org.id}
                        </p>
                        <p className="card-text small mb-2">
                          <strong>Sector:</strong> {sectors.find(s => s.sector_id === (org.sector_id))?.sector_name || org.sector_id}
                        </p>
                      </div>
                      <div>
                        <Button 
                          variant="outline-primary" 
                          size="sm" 
                          className="me-1"
                          onClick={() => handleEditOrganization(org)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => handleDeleteOrganization(org)}
                          disabled={loading}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                    <div className="mt-2">
                      <Badge bg={org.is_active ? "success" : "secondary"} className="me-2">
                        {org.is_active ? "Active" : "Inactive"}
                      </Badge>
                      {org.is_template && (
                        <Badge bg="warning" text="dark">Template</Badge>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Card.Body>
      </Card>

      {/* Edit Organization Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Organization</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Organization Name</Form.Label>
              <Form.Control
                type="text"
                value={editOrgName}
                onChange={(e) => setEditOrgName(e.target.value)}
                disabled={loading}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Associated Sector</Form.Label>
              <Form.Control
                as="select"
                value={editOrgSectorId}
                onChange={(e) => setEditOrgSectorId(e.target.value)}
                disabled={loading}
              >
                <option value="">Select a Sector</option>
                {sectors.map((sector) => (
                  <option key={sector.sector_id} value={sector.sector_id}>
                    {sector.sector_name}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Active"
                checked={editOrgActive}
                onChange={(e) => setEditOrgActive(e.target.checked)}
                disabled={loading}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Template Organization"
                checked={editOrgTemplate}
                onChange={(e) => setEditOrgTemplate(e.target.checked)}
                disabled={loading}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateOrganization} disabled={loading}>
            {loading ? 'Updating...' : 'Update Organization'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default OrganizationManagementPage;
