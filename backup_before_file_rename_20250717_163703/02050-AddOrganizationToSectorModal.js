import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap';

const AddOrganizationToSectorModal = ({ show, handleClose, handleAddOrganization, loading, error, sectors }) => {
  const [organizationName, setOrganizationName] = useState('');
  const [selectedSectorId, setSelectedSectorId] = useState('');
  const [isTemplate, setIsTemplate] = useState(false);

  useEffect(() => {
    if (show) {
      setOrganizationName('');
      setSelectedSectorId('');
      setIsTemplate(false);
    }
  }, [show]);

  const handleReset = () => {
    setOrganizationName('');
    setSelectedSectorId('');
    setIsTemplate(false);
  };

  const handleSubmit = () => {
    if (!organizationName.trim() || !selectedSectorId) {
      alert('Please fill in all required fields.');
      return;
    }
    handleAddOrganization({ organizationName, selectedSectorId, isTemplate });
  };

  // Don't render anything if modal should not be shown
  if (!show) return null;

  return createPortal(
    <>
      <style>
        {`
          .custom-positioned-modal {
            position: fixed;
            top: 10vh;
            left: 50%;
            transform: translateX(-50%);
            width: 90vw;
            max-width: 1200px;
            max-height: 85vh;
            margin: 0;
            z-index: 1055;
          }
          
          .custom-positioned-modal .modal-content {
            height: 100%;
            display: flex;
            flex-direction: column;
          }
          
          .custom-positioned-modal .modal-body {
            flex: 1;
            overflow-y: auto;
            max-height: calc(85vh - 120px);
            padding: 1.5rem;
          }
          
          .custom-positioned-modal .modal-header,
          .custom-positioned-modal .modal-footer {
            flex-shrink: 0;
          }
          
          @media (max-width: 768px) {
            .custom-positioned-modal {
              top: 5vh;
              width: 95vw;
              max-height: 90vh;
            }
            
            .custom-positioned-modal .modal-body {
              max-height: calc(90vh - 120px);
              padding: 1rem;
            }
          }
        `}
      </style>
      <Modal 
        show={show} 
        onHide={handleClose} 
        size="xl" 
        backdrop="static" 
        keyboard={false}
        dialogClassName="custom-positioned-modal"
      >
        <Modal.Header closeButton style={{ backgroundColor: 'white', color: 'black', borderBottom: '1px solid #FF8C00' }}>
          <Modal.Title>
            <i className="bi bi-building-add me-2"></i>
            Add New Organization to Sector
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'white' }}>
          {error && <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-building me-2"></i>
                Organization Name: <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., GPC"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                disabled={loading}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-folder me-2"></i>
                Select Target Sector: <span className="text-danger">*</span>
              </Form.Label>
              <Form.Select
                value={selectedSectorId}
                onChange={(e) => setSelectedSectorId(e.target.value)}
                disabled={loading}
                required
                className="form-select-lg"
              >
                <option value="">-- Select a sector --</option>
                {sectors.map(sector => (
                  <option key={sector.sector_id} value={sector.sector_id}>
                    {sector.sector_name} ({String(sector.page_number_prefix_start).padStart(5, '0')}-{String(sector.page_number_prefix_end).padStart(5, '0')})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label={
                  <span className="fw-bold">
                    <i className="bi bi-file-earmark-text me-2"></i>
                    Is this a template organization?
                  </span>
                }
                checked={isTemplate}
                onChange={(e) => setIsTemplate(e.target.checked)}
                disabled={loading}
              />
              <Form.Text className="text-muted">
                Template organizations are used for creating new sectors.
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="d-flex justify-content-between">
          <div>
            <Button onClick={handleReset} disabled={loading} style={{
              backgroundColor: '#FFE4B5',
              color: 'black',
              border: '1px solid #FF8C00'
            }}>
              <i className="bi bi-arrow-clockwise me-2"></i>
              Reset Form
            </Button>
          </div>
          <div>
            <Button onClick={handleClose} disabled={loading} className="me-2" style={{
              backgroundColor: '#FFE4B5',
              color: 'black',
              border: '1px solid #FF8C00'
            }}>
              <i className="bi bi-x-circle me-2"></i>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={loading || !organizationName.trim() || !selectedSectorId}
              style={{
                backgroundColor: '#FFE4B5',
                color: 'black',
                border: '1px solid #FF8C00'
              }}
            >
              {loading ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                  />{" "}
                  Adding...
                </>
              ) : (
                <>
                  <i className="bi bi-plus-circle me-2"></i>
                  Add Organization
                </>
              )}
            </Button>
          </div>
        </Modal.Footer>
      </Modal>
    </>,
    document.body
  );
};

export default AddOrganizationToSectorModal;
