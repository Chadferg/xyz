/**
 * Measurement Standards Selector Component
 * User interface for selecting and configuring professional quantity surveying standards
 * Supports ASAQS, SANS, CIDB, ISO, and RICS standards with measurement methods
 */

import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Modal, Form, Badge, Alert, Row, Col, Dropdown } from 'react-bootstrap';
import MeasurementStandardsService from './measurement-standards-Service.js';

const MeasurementStandardsSelector = ({ projectId, onStandardSelected, currentStandard }) => {
  const [standardsService] = useState(() => new MeasurementStandardsService());
  const [availableStandards, setAvailableStandards] = useState([]);
  const [selectedStandard, setSelectedStandard] = useState(currentStandard || null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showConfigurationModal, setShowConfigurationModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [measurementType, setMeasurementType] = useState('linear');
  const [availableMethods, setAvailableMethods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load available standards on component mount
  useEffect(() => {
    loadAvailableStandards();
  }, []);

  // Load available methods when measurement type changes
  useEffect(() => {
    if (selectedStandard) {
      loadAvailableMethods();
    }
  }, [selectedStandard, measurementType]);

  const loadAvailableStandards = () => {
    const standards = Object.entries(standardsService.measurementStandards)
      .map(([code, standard]) => ({
        code,
        ...standard,
        measurementTypes: Object.keys(standard.measurement_rules)
      }));

    setAvailableStandards(standards);
  };

  const loadAvailableMethods = async () => {
    if (!selectedStandard) return;

    setLoading(true);
    try {
      const methods = standardsService.getAvailableMeasurementMethods(projectId, measurementType);
      setAvailableMethods(methods);
    } catch (error) {
      console.error('Error loading methods:', error);
      setError('Failed to load measurement methods');
    } finally {
      setLoading(false);
    }
  };

  const handleStandardSelection = async (standard) => {
    try {
      // Set project standard
      const result = await standardsService.setProjectStandard(projectId, standard.code, {});
      setSelectedStandard(standard.code);

      // Notify parent component
      if (onStandardSelected) {
        onStandardSelected(standard, result);
      }

      console.log(`Measurement standard set to ${standard.name} for project ${projectId}`);
    } catch (error) {
      console.error('Error selecting standard:', error);
      setError(`Failed to select ${standard.name}: ${error.message}`);
    }
  };

  const handleMethodSelection = (method) => {
    setSelectedMethod(method);
    setShowConfigurationModal(true);
  };

  const getStandardByCode = (code) => {
    return availableStandards.find(standard => standard.code === code);
  };

  const getBadgeVariant = (standard) => {
    switch (standard.jurisdiction) {
      case 'South Africa': return 'success';
      case 'International': return 'primary';
      case 'International (UK origin)': return 'info';
      default: return 'secondary';
    }
  };

  if (error) {
    return (
      <Alert variant="danger">
        <h6>Standards Configuration Error</h6>
        <p>{error}</p>
        <Button variant="outline-danger" size="sm" onClick={() => setError(null)}>
          Dismiss
        </Button>
      </Alert>
    );
  }

  return (
    <div className="measurement-standards-selector">
      {/* Current Standard Display */}
      {selectedStandard && (
        <Card className="mb-3">
          <Card.Header>
            <div className="d-flex justify-content-between align-items-center">
              <h6 className="mb-0">Current Measurement Standard</h6>
              <Badge variant={getBadgeVariant(getStandardByCode(selectedStandard))}>
                {getStandardByCode(selectedStandard)?.jurisdiction}
              </Badge>
            </div>
          </Card.Header>
          <Card.Body>
            <div className="row">
              <div className="col-md-8">
                <h5 className="mb-1">{getStandardByCode(selectedStandard)?.name}</h5>
                <p className="text-muted small mb-1">{getStandardByCode(selectedStandard)?.description}</p>
                <small className="text-muted">Version: {getStandardByCode(selectedStandard)?.version}</small>
              </div>
              <div className="col-md-4 text-end">
                <div className="btn-group-vertical" role="group">
                  <Button
                    variant="outline-info"
                    size="sm"
                    onClick={() => setShowDetailsModal(true)}
                  >
                    View Details
                  </Button>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => {
                      // Configuration functionality
                    }}
                  >
                    Configure
                  </Button>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Standards Selection */}
      {!selectedStandard && (
        <Card className="mb-3">
          <Card.Header>
            <h6>Select Measurement Standard</h6>
          </Card.Header>
          <Card.Body>
            <Row>
              {availableStandards.map(standard => (
                <Col md={6} lg={4} key={standard.code} className="mb-3">
                  <Card
                    className={`standard-card h-100 ${selectedStandard === standard.code ? 'selected' : ''}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleStandardSelection(standard)}
                  >
                    <Card.Body className="text-center">
                      <div className="mb-2">
                        <Badge variant={getBadgeVariant(standard)}>
                          {standard.jurisdiction}
                        </Badge>
                      </div>
                      <h6 className="mb-2">{standard.name}</h6>
                      <small className="text-muted">{standard.version}</small>
                      <div className="mt-2">
                        <small className="text-muted d-block">
                          {standard.measurementTypes.join(', ')}
                        </small>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card.Body>
        </Card>
      )}

      {/* Standard Details Modal */}
      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedStandard && getStandardByCode(selectedStandard)?.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedStandard && (
            <div>
              <div className="mb-4">
                <h6>Description</h6>
                <p>{getStandardByCode(selectedStandard)?.description}</p>
                <div className="row">
                  <div className="col-6">
                    <strong>Jurisdiction:</strong> {getStandardByCode(selectedStandard)?.jurisdiction}
                  </div>
                  <div className="col-6">
                    <strong>Version:</strong> {getStandardByCode(selectedStandard)?.version}
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <Form.Select
                  value={measurementType}
                  onChange={(e) => setMeasurementType(e.target.value)}
                  className="mb-3"
                >
                  <option value="linear">Linear Measurements</option>
                  <option value="area">Area Measurements</option>
                  <option value="volume">Volume Measurements</option>
                </Form.Select>

                {/* Available Methods */}
                <Table striped bordered size="sm">
                  <thead>
                    <tr>
                      <th>Method</th>
                      <th>Description</th>
                      <th>Precision</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="4" className="text-center">
                          Loading methods...
                        </td>
                      </tr>
                    ) : (
                      availableMethods.map(method => (
                        <tr key={method.id}>
                          <td>
                            <strong>{method.name}</strong>
                          </td>
                          <td>{method.description}</td>
                          <td>
                            <Badge variant="info">{method.precision}</Badge>
                          </td>
                          <td>
                            <Button
                              variant="outline-primary"
                              size="sm"
                              onClick={() => handleMethodSelection(method)}
                            >
                              Configure
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Method Configuration Modal */}
      <Modal show={showConfigurationModal} onHide={() => setShowConfigurationModal(false)} size="md">
        <Modal.Header closeButton>
          <Modal.Title>Configure {selectedMethod?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedMethod && (
            <div>
              <Alert variant="info">
                <strong>Method:</strong> {selectedMethod.name}<br />
                <strong>Standard:</strong> {selectedMethod.standard}<br />
                <strong>Precision:</strong> {selectedMethod.precision}
              </Alert>

              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={selectedMethod.description}
                    readOnly
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Applicable Rules</Form.Label>
                  <ul className="list-group">
                    {selectedMethod.applicable_rules?.map((rule, index) => (
                      <li key={index} className="list-group-item">{rule}</li>
                    )) || (
                      <li className="list-group-item text-muted">No specific rules defined</li>
                    )}
                  </ul>
                </Form.Group>

                <div className="alert alert-success">
                  <strong>Configuration Complete</strong><br />
                  This method will be used for all {measurementType} measurements in this project.
                </div>
              </Form>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfigurationModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => {
            // Save method configuration
            setShowConfigurationModal(false);
          }}>
            Save Configuration
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Standards Comparison */}
      <Card>
        <Card.Header>
          <h6>Measurement Standards Overview</h6>
        </Card.Header>
        <Card.Body>
          <Table striped bordered size="sm">
            <thead>
              <tr>
                <th>Standard</th>
                <th>Jurisdiction</th>
                <th>Linear (±mm)</th>
                <th>Area (±m²)</th>
                <th>Volume (±m³)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {availableStandards.map(standard => (
                <tr key={standard.code}>
                  <td>
                    <div>
                      <strong>{standard.name}</strong>
                      <br />
                      <small className="text-muted">{standard.version}</small>
                    </div>
                  </td>
                  <td>
                    <Badge variant={getBadgeVariant(standard)}>
                      {standard.jurisdiction}
                    </Badge>
                  </td>
                  <td className="text-center">
                    {standard.measurement_rules.linear?.precision || 'N/A'}
                  </td>
                  <td className="text-center">
                    {standard.measurement_rules.area?.precision || 'N/A'}
                  </td>
                  <td className="text-center">
                    {standard.measurement_rules.volume?.precision || 'N/A'}
                  </td>
                  <td>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => handleStandardSelection(standard)}
                      disabled={selectedStandard === standard.code}
                    >
                      {selectedStandard === standard.code ? 'Selected' : 'Select'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Additional Help */}
      <Card className="mt-3">
        <Card.Body>
          <small className="text-muted">
            <strong>Need Help?</strong> Measurement standards ensure compliance with professional quantity surveying practices.
            Select the standard most appropriate for your project jurisdiction and requirements.
          </small>
        </Card.Body>
      </Card>
    </div>
  );
};

export default MeasurementStandardsSelector;

/*
Measurement Standards Selector Usage:
import MeasurementStandardsSelector from './measurement-standards-Selector.js';

function QuantitySurveyingPage() {
  const [selectedStandard, setSelectedStandard] = useState(null);

  return (
    <div>
      <MeasurementStandardsSelector
        projectId="current_project_id"
        onStandardSelected={(standard, result) => {
          console.log('Standard selected:', standard);
          setSelectedStandard(standard);
        }}
        currentStandard={selectedStandard?.code}
      />

      {selectedStandard && (
        <div className="mt-3">
          <h4>Using {selectedStandard.name} Standard</h4>
          <p>All measurements will follow {selectedStandard.description} guidelines.</p>
        </div>
      )}
    </div>
  );
}
*/
