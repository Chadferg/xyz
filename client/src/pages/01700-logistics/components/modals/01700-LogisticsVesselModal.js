import React from "react";
import { Modal, Button, Card, Row, Col, Badge } from "react-bootstrap";

const LogisticsVesselModal = ({ show, onHide, data, modalTitle }) => {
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

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      className="logistics-vessel-modal"
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-ship me-2"></i>
          {modalTitle || "Vessel Details"} - {data.vessel_name}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0" style={{ maxHeight: "85vh", overflowY: "auto" }}>
        <div className="p-4">
          {/* Vessel Overview */}
          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Vessel Overview</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Vessel Name:</strong>
                    <div className="text-muted">{data.vessel_name}</div>
                  </div>
                  <div className="mb-3">
                    <strong>IMO Number:</strong>
                    <div className="text-muted">{data.imo}</div>
                  </div>
                  <div className="mb-3">
                    <strong>MMSI Number:</strong>
                    <div className="text-muted">{data.mmsi}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Vessel Type:</strong>
                    <div className="text-muted">{data.vessel_type}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Flag Country:</strong>
                    <div className="text-muted">{data.flag_country}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Current Status:</strong>
                    <div>
                      <Badge bg="info">{data.status}</Badge>
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Current Position:</strong>
                    <div className="text-muted">
                      {data.latitude && data.longitude 
                        ? `${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}`
                        : 'N/A'
                      }
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Destination:</strong>
                    <div className="text-muted">{data.destination}</div>
                  </div>
                  <div className="mb-3">
                    <strong>ETA:</strong>
                    <div className="text-muted">{formatDate(data.eta)}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Last Update:</strong>
                    <div className="text-muted">{formatDate(data.last_position_update)}</div>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Position Information */}
          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Position Information</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={4}>
                  <div className="mb-3">
                    <strong>Latitude:</strong>
                    <div className="text-muted">{data.latitude || 'N/A'}</div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="mb-3">
                    <strong>Longitude:</strong>
                    <div className="text-muted">{data.longitude || 'N/A'}</div>
                  </div>
                </Col>
                <Col md={4}>
                  <div className="mb-3">
                    <strong>Course:</strong>
                    <div className="text-muted">{data.course || 'N/A'}</div>
                  </div>
                </Col>
              </Row>
              {data.latitude && data.longitude && (
                <div className="mt-3">
                  <strong>Map Location:</strong>
                  <div className="text-muted">
                    <a 
                      href={`https://www.google.com/maps?q=${data.latitude},${data.longitude}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      View on Google Maps
                    </a>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Additional Details */}
          <Card>
            <Card.Header className="bg-light">
              <h5 className="mb-0">Additional Details</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Speed:</strong>
                    <div className="text-muted">
                      {data.speed ? `${data.speed} knots` : 'N/A'}
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Heading:</strong>
                    <div className="text-muted">
                      {data.heading ? `${data.heading}°` : 'N/A'}
                    </div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Draught:</strong>
                    <div className="text-muted">
                      {data.draught ? `${data.draught} meters` : 'N/A'}
                    </div>
                  </div>
                  <div className="mb-3">
                    <strong>Destination Port:</strong>
                    <div className="text-muted">{data.destination || 'N/A'}</div>
                  </div>
                </Col>
              </Row>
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
          onClick={() => console.log('Edit vessel:', data)}
        >
          <i className="bi bi-pencil me-2"></i>Edit Vessel
        </Button>
      </Modal.Footer>
      <style jsx>{`
        .logistics-vessel-modal .modal-dialog {
          max-width: 95vw;
          width: 95vw;
          margin: 1rem auto;
        }
        
        .logistics-vessel-modal .modal-content {
          border: none;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        
        .logistics-vessel-modal .modal-header {
          background: #ffffff !important;
          border-radius: 12px 12px 0 0;
          border-bottom: none;
          padding: 1rem 1.5rem;
        }
        
        .logistics-vessel-modal .modal-title {
          color: #000000 !important;
          font-weight: 600;
          font-size: 1.25rem;
        }
        
        .logistics-vessel-modal .btn-close {
          filter: invert(1);
          opacity: 0.8;
        }
        
        .logistics-vessel-modal .btn-close:hover {
          opacity: 1;
        }
        
        .logistics-vessel-modal .modal-body {
          padding: 0 !important;
          background: #f9fafb;
        }
        
        /* Ensure proper scrolling */
        .logistics-vessel-modal .modal-body::-webkit-scrollbar {
          width: 8px;
        }
        
        .logistics-vessel-modal .modal-body::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        .logistics-vessel-modal .modal-body::-webkit-scrollbar-thumb {
          background: #FFA500;
          border-radius: 4px;
        }
        
        .logistics-vessel-modal .modal-body::-webkit-scrollbar-thumb:hover {
          background: #FF8C00;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .logistics-vessel-modal .modal-dialog {
            max-width: 100vw;
            width: 100vw;
            margin: 0;
            height: 100vh;
          }
          
          .logistics-vessel-modal .modal-content {
            height: 100vh;
            border-radius: 0;
          }
          
          .logistics-vessel-modal .modal-header {
            border-radius: 0;
          }
          
          .logistics-vessel-modal .modal-body {
            max-height: calc(100vh - 70px);
          }
        }
      `}</style>
    </Modal>
  );
};

export default LogisticsVesselModal;
