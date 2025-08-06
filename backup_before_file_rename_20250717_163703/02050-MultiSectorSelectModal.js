import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap';

const MultiSectorSelectModal = ({ show, handleClose, handleApply, sectors, currentActiveSectors }) => {
  const [selectedSectorNames, setSelectedSectorNames] = useState([]);
  const [loading, setLoading] = useState(false); // Add loading state for consistency

  useEffect(() => {
    if (show && currentActiveSectors) {
      // Initialize selectedSectorNames with current active sectors
      setSelectedSectorNames(currentActiveSectors.map(s => s.sector_name));
    } else if (show) {
      // Reset if no active sectors or modal just opened
      setSelectedSectorNames([]);
    }
  }, [show, currentActiveSectors]);

  const handleChange = (e) => {
    const { options } = e.target;
    const value = [];
    for (let i = 0, l = options.length; i < l; i++) {
      if (options[i].selected) {
        value.push(options[i].value);
      }
    }
    setSelectedSectorNames(value);
  };

  const handleReset = () => {
    setSelectedSectorNames(currentActiveSectors ? currentActiveSectors.map(s => s.sector_name) : []);
  };

  const handleSubmit = () => {
    if (selectedSectorNames.length === 0) {
      alert("Please select at least one sector.");
      return;
    }
    setLoading(true); // Set loading true before applying
    handleApply(selectedSectorNames);
    setLoading(false); // Set loading false after applying
    handleClose();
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
        style={{ 
          border: '3px solid #FF8C00',
          borderRadius: '8px',
          boxShadow: '0 4px 20px rgba(255, 140, 0, 0.3)'
        }}
      >
        <Modal.Header closeButton style={{ backgroundColor: '#FF8C00', color: 'white', borderBottom: '1px solid #FFDAB9' }}>
          <Modal.Title>
            <i className="bi bi-folder-check me-2"></i>
            Select Active Sector(s)
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'white' }}>
          <Alert style={{ backgroundColor: '#E8F4FD', color: '#0C5460', border: '1px solid #B8E6FF' }} className="mb-3">
            <i className="bi bi-info-circle me-2"></i>
            <strong>Multi-Sector Selection:</strong> You can select multiple sectors to combine their page ranges. 
            For example, selecting "Global" + "EPCM" will show pages from both sectors simultaneously.
          </Alert>
          
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">
              <i className="bi bi-list-check me-2"></i>
              Select one or more Sectors:
            </Form.Label>
            <Form.Select 
              multiple 
              value={selectedSectorNames} 
              onChange={handleChange} 
              style={{ minHeight: '200px' }}
              disabled={loading}
              className="form-select-lg"
            >
              {sectors.length === 0 && <option value="">No sectors available</option>}
              {sectors.map(sector => (
                <option key={sector.sector_id} value={sector.sector_name}>
                  {sector.sector_name} ({String(sector.page_number_prefix_start).padStart(5, '0')}-{String(sector.page_number_prefix_end).padStart(5, '0')})
                  {sector.sector_name === 'Global' ? ' - Foundation pages for all sectors' : ''}
                </option>
              ))}
            </Form.Select>
            <Form.Text className="text-muted">
              <i className="bi bi-mouse me-1"></i>
              Hold Ctrl (Windows) or Command (macOS) to select multiple sectors.
              <br />
              <i className="bi bi-lightbulb me-1"></i>
              <strong>Tip:</strong> Global sector (00000-00199) contains foundation pages that work well with other sectors.
            </Form.Text>
          </Form.Group>

          {selectedSectorNames.length > 1 && (
            <Alert style={{ backgroundColor: '#D4EDDA', color: '#155724', border: '1px solid #C3E6CB' }} className="mb-3">
              <i className="bi bi-check-circle me-2"></i>
              <strong>Multiple sectors selected:</strong> {selectedSectorNames.join(', ')}
              <br />
              <small>Pages from all selected sectors will be available in the navigation.</small>
            </Alert>
          )}

          {selectedSectorNames.length === 0 && (
            <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>
              <i className="bi bi-exclamation-triangle me-2"></i>
              Please select at least one sector.
            </Alert>
          )}

          {/* Quick selection buttons */}
          <div className="mb-3">
            <Form.Label className="fw-bold mb-2">
              <i className="bi bi-lightning me-2"></i>
              Quick Selections:
            </Form.Label>
            <div className="d-flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline-primary"
                onClick={() => setSelectedSectorNames(['Global'])}
                disabled={loading}
                style={{ fontSize: '0.875rem' }}
              >
                Global Only
              </Button>
              <Button
                size="sm"
                variant="outline-primary"
                onClick={() => setSelectedSectorNames(['Global', 'Engineering Procurement Construction Management'])}
                disabled={loading}
                style={{ fontSize: '0.875rem' }}
              >
                Global + EPCM
              </Button>
              <Button
                size="sm"
                variant="outline-primary"
                onClick={() => setSelectedSectorNames(['Global', 'Engineering Procurement Construction'])}
                disabled={loading}
                style={{ fontSize: '0.875rem' }}
              >
                Global + EPC
              </Button>
              <Button
                size="sm"
                variant="outline-primary"
                onClick={() => setSelectedSectorNames(['Global', 'Contractor'])}
                disabled={loading}
                style={{ fontSize: '0.875rem' }}
              >
                Global + Contractor
              </Button>
              <Button
                size="sm"
                variant="outline-secondary"
                onClick={() => setSelectedSectorNames(sectors.map(s => s.sector_name))}
                disabled={loading}
                style={{ fontSize: '0.875rem' }}
              >
                Select All
              </Button>
            </div>
          </div>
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
              disabled={loading || selectedSectorNames.length === 0}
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
                  Applying...
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle me-2"></i>
                  Apply Selection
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

export default MultiSectorSelectModal;
