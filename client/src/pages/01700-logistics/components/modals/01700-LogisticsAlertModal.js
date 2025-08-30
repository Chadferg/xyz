import React from "react";
import { Modal, Button, Card, Row, Col, Badge } from "react-bootstrap";

const LogisticsAlertModal = ({ show, onHide, data, modalTitle }) => {
  if (!data) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSeverityBadge = (severity) => {
    const severityConfig = {
      'LOW': { variant: 'secondary', text: 'Low' },
      'MEDIUM': { variant: 'info', text: 'Medium' },
      'HIGH': { variant: 'warning', text: 'High' },
      'CRITICAL': { variant: 'danger', text: 'Critical' }
    };

    const config = severityConfig[severity] || { variant: 'secondary', text: severity };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'ACTIVE': { variant: 'warning', text: 'Active' },
      'ACKNOWLEDGED': { variant: 'info', text: 'Acknowledged' },
      'RESOLVED': { variant: 'success', text: 'Resolved' },
      'CANCELLED': { variant: 'secondary', text: 'Cancelled' }
    };

    const config = statusConfig[status] || { variant: 'secondary', text: status };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  const getAlertTypeBadge = (alertType) => {
    const typeConfig = {
      'DELAY': { variant: 'warning', text: 'Delay' },
      'ARRIVAL': { variant: 'info', text: 'Arrival' },
      'DEPARTURE': { variant: 'primary', text: 'Departure' },
      'EXCEPTION': { variant: 'danger', text: 'Exception' },
      'NOTIFICATION': { variant: 'secondary', text: 'Notification' }
    };

    const config = typeConfig[alertType] || { variant: 'secondary', text: alertType };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      className="logistics-alert-modal"
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {modalTitle || "Alert Details"} - {data.alert_title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0" style={{ maxHeight: "85vh", overflowY: "auto" }}>
        <div className="p-4">
          {/* Alert Overview */}
          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Alert Overview</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Alert Title:</strong>
                    <div className="text-muted">{data.alert_title}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Alert Type:</strong>
                    <div>{getAlertTypeBadge(data.alert_type)}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Severity:</strong>
                    <div>{getSeverityBadge(data.severity)}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Status:</strong>
                    <div>{getStatusBadge(data.status)}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Timestamp:</strong>
                    <div className="text-muted">{formatDate(data.alert_timestamp)}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Shipment Reference:</strong>
                    <div className="text-muted">
                      {data.shipment_number || 'N/A'}
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Container Reference:</strong>
                    <div className="text-muted">
                      {data.container_number || 'N/A'}
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Vessel Reference:</strong>
                    <div className="text-muted">
                      {data.vessel_name || 'N/A'}
                    </div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Alert Description */}
          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Alert Description</h5>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <strong>Description:</strong>
                <div className="text-muted mt-2">
                  {data.alert_description}
                </div>
              </div>
              <div className="mb-3">
                <strong>Additional Details:</strong>
                <div className="text-muted mt-2">
                  {data.additional_details || 'No additional details provided.'}
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Resolution Information */}
          <Card>
            <Card.Header className="bg-light">
              <h5 className="mb-0">Resolution Information</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Acknowledged By:</strong>
                    <div className="text-muted">
                      {data.acknowledged_by || 'Not yet acknowledged'}
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Acknowledged At:</strong>
                    <div className="text-muted">
                      {data.acknowledged_at ? formatDate(data.acknowledged_at) : 'Not yet acknowledged'}
                    </div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Resolved By:</strong>
                    <div className="text-muted">
                      {data.resolved_by || 'Not yet resolved'}
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Resolved At:</strong>
                    <div className="text-muted">
                      {data.resolved_at ? formatDate(data.resolved_at) : 'Not yet resolved'}
                    </div>
                  </div>
                </Col>
              </Row>
              <div className="mt-3">
                <strong>Resolution Notes:</strong>
                <div className="text-muted mt-2">
                  {data.resolution_notes || 'No resolution notes provided.'}
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
        {data.status === 'ACTIVE' && (
          <Button 
            variant="warning" 
            onClick={() => console.log('Acknowledge alert:', data)}
          >
            <i className="bi bi-check-circle me-2"></i>Acknowledge
          </Button>
        )}
        {data.status === 'ACKNOWLEDGED' && (
          <Button 
            variant="success" 
            onClick={() => console.log('Resolve alert:', data)}
          >
            <i className="bi bi-check-all me-2"></i>Resolve
          </Button>
        )}
        <Button 
          variant="primary" 
          style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
          onClick={() => console.log('Edit alert:', data)}
        >
          <i className="bi bi-pencil me-2"></i>Edit Alert
        </Button>
      </Modal.Footer>
      <style jsx>{`
        .logistics-alert-modal .modal-dialog {
          max-width: 95vw;
          width: 95vw;
          margin: 1rem auto;
        }
        
        .logistics-alert-modal .modal-content {
          border: none;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        
        .logistics-alert-modal .modal-header {
          background: #ffffff !important;
          border-radius: 12px 12px 0 0;
          border-bottom: none;
          padding: 1rem 1.5rem;
        }
        
        .logistics-alert-modal .modal-title {
          color: #000000 !important;
          font-weight: 600;
          font-size: 1.25rem;
        }
        
        .logistics-alert-modal .btn-close {
          filter: invert(1);
          opacity: 0.8;
        }
        
        .logistics-alert-modal .btn-close:hover {
          opacity: 1;
        }
        
        .logistics-alert-modal .modal-body {
          padding: 0 !important;
          background: #f9fafb;
        }
        
        /* Ensure proper scrolling */
        .logistics-alert-modal .modal-body::-webkit-scrollbar {
          width: 8px;
        }
        
        .logistics-alert-modal .modal-body::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        .logistics-alert-modal .modal-body::-webkit-scrollbar-thumb {
          background: #FFA500;
          border-radius: 4px;
        }
        
        .logistics-alert-modal .modal-body::-webkit-scrollbar-thumb:hover {
          background: #FF8C00;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .logistics-alert-modal .modal-dialog {
            max-width: 100vw;
            width: 100vw;
            margin: 0;
            height: 100vh;
          }
          
          .logistics-alert-modal .modal-content {
            height: 100vh;
            border-radius: 0;
          }
          
          .logistics-alert-modal .modal-header {
            border-radius: 0;
          }
          
          .logistics-alert-modal .modal-body {
            max-height: calc(100vh - 70px);
          }
        }
      `}</style>
    </Modal>
  );
};

export default LogisticsAlertModal;
