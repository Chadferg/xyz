import React from "react";
import { Modal, Button, Card, Row, Col, Badge } from "react-bootstrap";

const LogisticsContainerModal = ({ show, onHide, data, modalTitle }) => {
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

  const getStatusBadge = (status) => {
    const statusConfig = {
      'IN_TRANSIT': { variant: 'primary', text: 'In Transit' },
      'PORT_STORAGE': { variant: 'warning', text: 'Port Storage' },
      'LOADED': { variant: 'info', text: 'Loaded' },
      'DELIVERED': { variant: 'success', text: 'Delivered' },
      'EMPTY': { variant: 'secondary', text: 'Empty' }
    };

    const config = statusConfig[status] || { variant: 'secondary', text: status };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      className="logistics-container-modal"
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-container me-2"></i>
          {modalTitle || "Container Details"} - {data.container_number}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0" style={{ maxHeight: "85vh", overflowY: "auto" }}>
        <div className="p-4">
          {/* Container Overview */}
          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Container Overview</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Container Number:</strong>
                    <div className="text-muted">{data.container_number}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Container Type:</strong>
                    <div className="text-muted">{data.container_type}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Container Size:</strong>
                    <div className="text-muted">{data.container_size}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Cargo Description:</strong>
                    <div className="text-muted">{data.cargo_description}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Shipper:</strong>
                    <div className="text-muted">{data.shipper_name}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Current Status:</strong>
                    <div>{getStatusBadge(data.current_status)}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Current Location:</strong>
                    <div className="text-muted">{data.current_location}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Vessel:</strong>
                    <div className="text-muted">{data.vessel_name}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Estimated Arrival:</strong>
                    <div className="text-muted">{formatDate(data.estimated_arrival)}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Weight:</strong>
                    <div className="text-muted">
                      {data.weight ? `${data.weight} kg` : 'N/A'}
                    </div>
                  </div>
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
                  <div className="mb-3">
                    <strong>Port of Loading:</strong>
                    <div className="text-muted">{data.port_of_loading}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Loading Date:</strong>
                    <div className="text-muted">
                      {data.loading_date ? formatDate(data.loading_date) : 'N/A'}
                    </div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Port of Discharge:</strong>
                    <div className="text-muted">{data.port_of_discharge}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Discharge Date:</strong>
                    <div className="text-muted">
                      {data.discharge_date ? formatDate(data.discharge_date) : 'N/A'}
                    </div>
                  </div>
                </Col>
              </Row>
              <div className="mt-3">
                <strong>Route:</strong>
                <div className="text-muted">
                  {data.port_of_loading} → {data.port_of_discharge}
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Container Specifications */}
          <Card>
            <Card.Header className="bg-light">
              <h5 className="mb-0">Container Specifications</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={4}>
                  <div className="mb-3">
                    <strong>ISO Code:</strong>
                    <div className="text-muted">{data.iso_code || 'N/A'}</div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="mb-3">
                    <strong>Reefer Settings:</strong>
                    <div className="text-muted">
                      {data.reefer_settings ? data.reefer_settings : 'N/A'}
                    </div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="mb-3">
                    <strong>Dangerous Goods:</strong>
                    <div className="text-muted">
                      {data.dangerous_goods ? data.dangerous_goods : 'No'}
                    </div>
                  </div>
                </Col>
              </Row>
              <div className="mt-3">
                <strong>Seal Number:</strong>
                <div className="text-muted">{data.seal_number || 'N/A'}</div>
              </div>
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
          onClick={() => console.log('Edit container:', data)}
        >
          <i className="bi bi-pencil me-2"></i>Edit Container
        </Button>
      </Modal.Footer>
      <style jsx>{`
        .logistics-container-modal .modal-dialog {
          max-width: 95vw;
          width: 95vw;
          margin: 1rem auto;
        }
        
        .logistics-container-modal .modal-content {
          border: none;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        
        .logistics-container-modal .modal-header {
          background: #ffffff !important;
          border-radius: 12px 12px 0 0;
          border-bottom: none;
          padding: 1rem 1.5rem;
        }
        
        .logistics-container-modal .modal-title {
          color: #000000 !important;
          font-weight: 600;
          font-size: 1.25rem;
        }
        
        .logistics-container-modal .btn-close {
          filter: invert(1);
          opacity: 0.8;
        }
        
        .logistics-container-modal .btn-close:hover {
          opacity: 1;
        }
        
        .logistics-container-modal .modal-body {
          padding: 0 !important;
          background: #f9fafb;
        }
        
        /* Ensure proper scrolling */
        .logistics-container-modal .modal-body::-webkit-scrollbar {
          width: 8px;
        }
        
        .logistics-container-modal .modal-body::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        .logistics-container-modal .modal-body::-webkit-scrollbar-thumb {
          background: #FFA500;
          border-radius: 4px;
        }
        
        .logistics-container-modal .modal-body::-webkit-scrollbar-thumb:hover {
          background: #FF8C00;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .logistics-container-modal .modal-dialog {
            max-width: 100vw;
            width: 100vw;
            margin: 0;
            height: 100vh;
          }
          
          .logistics-container-modal .modal-content {
            height: 100vh;
            border-radius: 0;
          }
          
          .logistics-container-modal .modal-header {
            border-radius: 0;
          }
          
          .logistics-container-modal .modal-body {
            max-height: calc(100vh - 70px);
          }
        }
      `}</style>
    </Modal>
  );
};

export default LogisticsContainerModal;
