import React, { useState, useEffect } from "react";
import { Modal, Button, Card, Row, Col, Badge, Form, InputGroup } from "react-bootstrap";

const LogisticsShipmentModal = ({ show, onHide, onSave, data, ports, modalTitle }) => {
  const isNew = data?.id === 'new';
  
  // Form state for new shipments
  const [formData, setFormData] = useState({
    shipment_number: '',
    shipment_name: '',
    shipment_type: 'IMPORT',
    shipper_name: '',
    consignee_name: '',
    origin_port: '',
    destination_port: '',
    planned_departure_date: '',
    planned_arrival_date: '',
    total_value: '',
    currency: 'USD',
    incoterms: 'FOB',
    payment_terms: '30 Days',
    shipment_status: 'PLANNING',
    priority_level: 'NORMAL',
    notes: '',
    ...(!isNew ? data : {})
  });

  // Reset form when modal opens for new shipment
  useEffect(() => {
    if (isNew && show) {
      setFormData({
        shipment_number: '',
        shipment_name: '',
        shipment_type: 'IMPORT',
        shipper_name: '',
        consignee_name: '',
        origin_port: '',
        destination_port: '',
        planned_departure_date: '',
        planned_arrival_date: '',
        total_value: '',
        currency: 'USD',
        incoterms: 'FOB',
        payment_terms: '30 Days',
        shipment_status: 'PLANNING',
        priority_level: 'NORMAL',
        notes: ''
      });
    } else if (data && !isNew) {
      setFormData({
        ...data
      });
    }
  }, [show, isNew, data]);

  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'PLANNING': { variant: 'secondary', text: 'Planning' },
      'BOOKED': { variant: 'info', text: 'Booked' },
      'IN_TRANSIT': { variant: 'primary', text: 'In Transit' },
      'DELIVERED': { variant: 'success', text: 'Delivered' },
      'CANCELLED': { variant: 'danger', text: 'Cancelled' }
    };

    const config = statusConfig[status] || { variant: 'secondary', text: status };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  const getPriorityBadge = (priority) => {
    const priorityConfig = {
      'LOW': { variant: 'secondary', text: 'Low' },
      'NORMAL': { variant: 'primary', text: 'Normal' },
      'HIGH': { variant: 'warning', text: 'High' },
      'URGENT': { variant: 'danger', text: 'Urgent' }
    };

    const config = priorityConfig[priority] || { variant: 'secondary', text: priority };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  // Render form for new shipment
  if (isNew) {
    return (
      <Modal
        show={show}
        onHide={onHide}
        size="xl"
        centered
        className="logistics-shipment-modal"
        backdrop="static"
        keyboard={false}
      >
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title className="d-flex align-items-center">
              <i className="bi bi-plus-circle me-2"></i>
              Create New Shipment
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="p-0" style={{ maxHeight: "85vh", overflowY: "auto" }}>
            <div className="p-4">
              {/* Basic Information */}
              <Card className="mb-4">
                <Card.Header className="bg-light">
                  <h5 className="mb-0">Basic Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Shipment Number *</Form.Label>
                        <Form.Control
                          type="text"
                          name="shipment_number"
                          value={formData.shipment_number}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter shipment number"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Shipment Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="shipment_name"
                          value={formData.shipment_name}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter shipment name"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Shipment Type</Form.Label>
                        <Form.Select
                          name="shipment_type"
                          value={formData.shipment_type}
                          onChange={handleInputChange}
                        >
                          <option value="IMPORT">Import</option>
                          <option value="EXPORT">Export</option>
                          <option value="TRANSSHIPMENT">Transshipment</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Priority Level</Form.Label>
                        <Form.Select
                          name="priority_level"
                          value={formData.priority_level}
                          onChange={handleInputChange}
                        >
                          <option value="LOW">Low</option>
                          <option value="NORMAL">Normal</option>
                          <option value="HIGH">High</option>
                          <option value="URGENT">Urgent</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Parties */}
              <Card className="mb-4">
                <Card.Header className="bg-light">
                  <h5 className="mb-0">Parties</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Shipper Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="shipper_name"
                          value={formData.shipper_name}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter shipper name"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Consignee Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="consignee_name"
                          value={formData.consignee_name}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter consignee name"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Route Information */}
              <Card className="mb-4">
                <Card.Header className="bg-light">
                  <h5 className="mb-0">Route Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Origin Port *</Form.Label>
                        <Form.Control
                          type="text"
                          name="origin_port"
                          value={formData.origin_port}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter origin port"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Destination Port *</Form.Label>
                        <Form.Control
                          type="text"
                          name="destination_port"
                          value={formData.destination_port}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter destination port"
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Planned Departure Date *</Form.Label>
                        <Form.Control
                          type="date"
                          name="planned_departure_date"
                          value={formData.planned_departure_date}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Planned Arrival Date *</Form.Label>
                        <Form.Control
                          type="date"
                          name="planned_arrival_date"
                          value={formData.planned_arrival_date}
                          onChange={handleInputChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Commercial Information */}
              <Card className="mb-4">
                <Card.Header className="bg-light">
                  <h5 className="mb-0">Commercial Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Total Value *</Form.Label>
                        <InputGroup>
                          <Form.Control
                            type="number"
                            name="total_value"
                            value={formData.total_value}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter total value"
                          />
                          <Form.Select
                            name="currency"
                            value={formData.currency}
                            onChange={handleInputChange}
                            style={{ maxWidth: '100px' }}
                          >
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                            <option value="ZAR">ZAR</option>
                          </Form.Select>
                        </InputGroup>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Incoterms</Form.Label>
                        <Form.Select
                          name="incoterms"
                          value={formData.incoterms}
                          onChange={handleInputChange}
                        >
                          <option value="FOB">FOB</option>
                          <option value="CIF">CIF</option>
                          <option value="CFR">CFR</option>
                          <option value="EXW">EXW</option>
                          <option value="FCA">FCA</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Payment Terms</Form.Label>
                        <Form.Control
                          type="text"
                          name="payment_terms"
                          value={formData.payment_terms}
                          onChange={handleInputChange}
                          placeholder="e.g., 30 Days"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Status</Form.Label>
                        <Form.Select
                          name="shipment_status"
                          value={formData.shipment_status}
                          onChange={handleInputChange}
                        >
                          <option value="PLANNING">Planning</option>
                          <option value="BOOKED">Booked</option>
                          <option value="IN_TRANSIT">In Transit</option>
                          <option value="DELIVERED">Delivered</option>
                          <option value="CANCELLED">Cancelled</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Notes */}
              <Card>
                <Card.Header className="bg-light">
                  <h5 className="mb-0">Additional Notes</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>Notes</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Enter any additional notes..."
                    />
                  </Form.Group>
                </Card.Body>
              </Card>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={onHide}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit"
              style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
            >
              <i className="bi bi-save me-2"></i>Create Shipment
            </Button>
          </Modal.Footer>
        </Form>
        <style jsx>{`
          .logistics-shipment-modal .modal-dialog {
            max-width: 95vw;
            width: 95vw;
            margin: 1rem auto;
          }
          
          .logistics-shipment-modal .modal-content {
            border: none;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
          }
          
          .logistics-shipment-modal .modal-header {
            background: #ffffff !important;
            border-radius: 12px 12px 0 0;
            border-bottom: none;
            padding: 1rem 1.5rem;
          }
          
          .logistics-shipment-modal .modal-title {
            color: #000000 !important;
            font-weight: 600;
            font-size: 1.25rem;
          }
          
          .logistics-shipment-modal .btn-close {
            filter: invert(1);
            opacity: 0.8;
          }
          
          .logistics-shipment-modal .btn-close:hover {
            opacity: 1;
          }
          
          .logistics-shipment-modal .modal-body {
            padding: 0 !important;
            background: #f9fafb;
          }
          
          /* Ensure proper scrolling */
          .logistics-shipment-modal .modal-body::-webkit-scrollbar {
            width: 8px;
          }
          
          .logistics-shipment-modal .modal-body::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 4px;
          }
          
          .logistics-shipment-modal .modal-body::-webkit-scrollbar-thumb {
            background: #FFA500;
            border-radius: 4px;
          }
          
          .logistics-shipment-modal .modal-body::-webkit-scrollbar-thumb:hover {
            background: #FF8C00;
          }
          
          /* Responsive adjustments */
          @media (max-width: 768px) {
            .logistics-shipment-modal .modal-dialog {
              max-width: 100vw;
              width: 100vw;
              margin: 0;
              height: 100vh;
            }
            
            .logistics-shipment-modal .modal-content {
              height: 100vh;
              border-radius: 0;
            }
            
            .logistics-shipment-modal .modal-header {
              border-radius: 0;
            }
            
            .logistics-shipment-modal .modal-body {
              max-height: calc(100vh - 70px);
            }
          }
        `}</style>
      </Modal>
    );
  }

  // Render details view for existing shipment
  if (!data) return null;

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      className="logistics-shipment-modal"
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-boxes me-2"></i>
          {modalTitle || "Shipment Details"} - {data.shipment_number}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0" style={{ maxHeight: "85vh", overflowY: "auto" }}>
        <div className="p-4">
          {/* Shipment Overview */}
          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Shipment Overview</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Shipment Number:</strong>
                    <div className="text-muted">{data.shipment_number}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Shipment Name:</strong>
                    <div className="text-muted">{data.shipment_name}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Shipment Type:</strong>
                    <div>
                      <Badge bg="outline-secondary">{data.shipment_type}</Badge>
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Status:</strong>
                    <div>{getStatusBadge(data.shipment_status)}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Priority:</strong>
                    <div>{getPriorityBadge(data.priority_level)}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Shipper:</strong>
                    <div className="text-muted">{data.shipper_name}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Consignee:</strong>
                    <div className="text-muted">{data.consignee_name}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Route:</strong>
                    <div className="text-muted">
                      {data.origin_port} → {data.destination_port}
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Total Value:</strong>
                    <div className="text-muted">
                      {formatCurrency(data.total_value, data.currency)}
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Containers:</strong>
                    <div className="text-muted">{data.containers_count || 0} containers</div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Timeline */}
          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Shipment Timeline</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Planned Departure:</strong>
                    <div className="text-muted">{formatDate(data.planned_departure_date)}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Actual Departure:</strong>
                    <div className="text-muted">
                      {data.actual_departure_date ? formatDate(data.actual_departure_date) : 'N/A'}
                    </div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Planned Arrival:</strong>
                    <div className="text-muted">{formatDate(data.planned_arrival_date)}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Actual Arrival:</strong>
                    <div className="text-muted">
                      {data.actual_arrival_date ? formatDate(data.actual_arrival_date) : 'N/A'}
                    </div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Additional Information */}
          <Card>
            <Card.Header className="bg-light">
              <h5 className="mb-0">Additional Information</h5>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <strong>Created:</strong>
                <div className="text-muted">{formatDate(data.created_at)}</div>
              </div>
              <div className="mb-3">
                <strong>Currency:</strong>
                <div className="text-muted">{data.currency}</div>
              </div>
              {data.notes && (
                <div className="mb-3">
                  <strong>Notes:</strong>
                  <div className="text-muted">{data.notes}</div>
                </div>
              )}
            </Card.Body>
          </Card>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
        <Button 
          variant="primary" 
          style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
          onClick={() => {
            // Switch to edit mode by passing the data back with edit flag
            onHide();
            // You could also implement inline editing here
          }}
        >
          <i className="bi bi-pencil me-2"></i>Edit Shipment
        </Button>
      </Modal.Footer>
      <style jsx>{`
        .logistics-shipment-modal .modal-dialog {
          max-width: 95vw;
          width: 95vw;
          margin: 1rem auto;
        }
        
        .logistics-shipment-modal .modal-content {
          border: none;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        
        .logistics-shipment-modal .modal-header {
          background: #ffffff !important;
          border-radius: 12px 12px 0 0;
          border-bottom: none;
          padding: 1rem 1.5rem;
        }
        
        .logistics-shipment-modal .modal-title {
          color: #000000 !important;
          font-weight: 600;
          font-size: 1.25rem;
        }
        
        .logistics-shipment-modal .btn-close {
          filter: invert(1);
          opacity: 0.8;
        }
        
        .logistics-shipment-modal .btn-close:hover {
          opacity: 1;
        }
        
        .logistics-shipment-modal .modal-body {
          padding: 0 !important;
          background: #f9fafb;
        }
        
        /* Ensure proper scrolling */
        .logistics-shipment-modal .modal-body::-webkit-scrollbar {
          width: 8px;
        }
        
        .logistics-shipment-modal .modal-body::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        .logistics-shipment-modal .modal-body::-webkit-scrollbar-thumb {
          background: #FFA500;
          border-radius: 4px;
        }
        
        .logistics-shipment-modal .modal-body::-webkit-scrollbar-thumb:hover {
          background: #FF8C00;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .logistics-shipment-modal .modal-dialog {
            max-width: 100vw;
            width: 100vw;
            margin: 0;
            height: 100vh;
          }
          
          .logistics-shipment-modal .modal-content {
            height: 100vh;
            border-radius: 0;
          }
          
          .logistics-shipment-modal .modal-header {
            border-radius: 0;
          }
          
          .logistics-shipment-modal .modal-body {
            max-height: calc(100vh - 70px);
          }
        }
      `}</style>
    </Modal>
  );
};

export default LogisticsShipmentModal;
