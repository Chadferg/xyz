import React, { useState, useEffect } from 'react';
import { Button, Form, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import organizationConfig from '@common/js/config/00200-organization-config.js';
import sectorConfig from '@common/js/config/00200-sector-config.js';

const OrganizationManagementPage = () => {
  const [organizations, setOrganizations] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgSectorId, setNewOrgSectorId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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
          organization_name: newOrgName,
          sector_id: newOrgSectorId,
          is_active: true,
          is_template: false,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccessMessage(`Organization '${data.organization.organization_name}' created successfully!`);
        setNewOrgName('');
        setNewOrgSectorId('');
        await organizationConfig.initialize(); // Re-fetch to update local state
        setOrganizations(organizationConfig.getAllOrganizations());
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
              <Col md={6} lg={4} key={org.organization_id} className="mb-3">
                <Card className="h-100 border-start border-4 border-info">
                  <Card.Body className="p-3">
                    <h6 className="card-title">{org.organization_name}</h6>
                    <p className="card-text small mb-1">
                      <strong>ID:</strong> {org.organization_id}
                    </p>
                    <p className="card-text small mb-2">
                      <strong>Sector:</strong> {sectors.find(s => s.sector_id === org.sector_id)?.sector_name || org.sector_id}
                    </p>
                    <Badge bg={org.is_active ? "success" : "secondary"} className="me-2">
                      {org.is_active ? "Active" : "Inactive"}
                    </Badge>
                    {org.is_template && (
                      <Badge bg="warning" text="dark">Template</Badge>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
};

export default OrganizationManagementPage;
