import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Modal, Button, Form, Alert, Spinner, Row, Col } from 'react-bootstrap';

const DuplicatePagesModal = ({ show, handleClose, handleDuplicate, loading, error, sectors }) => {
  const [sourceSectorId, setSourceSectorId] = useState('');
  const [targetSectorId, setTargetSectorId] = useState('');
  const [pageDescriptions, setPageDescriptions] = useState(''); // Comma-separated list of page names
  const [newPrefixStart, setNewPrefixStart] = useState('');
  const [newPrefixEnd, setNewPrefixEnd] = useState('');

  useEffect(() => {
    if (show) {
      // Reset form when modal opens
      setSourceSectorId('');
      setTargetSectorId('');
      setPageDescriptions('');
      setNewPrefixStart('');
      setNewPrefixEnd('');
    }
  }, [show]);

  const handleReset = () => {
    setSourceSectorId('');
    setTargetSectorId('');
    setPageDescriptions('');
    setNewPrefixStart('');
    setNewPrefixEnd('');
  };

  const handleSubmit = () => {
    if (!sourceSectorId || !targetSectorId || !pageDescriptions.trim() || !newPrefixStart || !newPrefixEnd) {
      alert('Please fill in all required fields.');
      return;
    }
    if (parseInt(newPrefixStart, 10) >= parseInt(newPrefixEnd, 10)) {
      alert("New Prefix Range Start must be less than End.");
      return;
    }

    const pagesArray = pageDescriptions.split(',').map(desc => desc.trim()).filter(desc => desc !== '');

    handleDuplicate({
      sourceSectorId,
      targetSectorId,
      pageDescriptions: pagesArray,
      newPrefixStart: parseInt(newPrefixStart, 10),
      newPrefixEnd: parseInt(newPrefixEnd, 10),
    });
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
            <i className="bi bi-files me-2"></i>
            Duplicate Pages from Existing Sectors
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'white' }}>
          {error && <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-folder-symlink me-2"></i>
                Source Sector (Duplicate From): <span className="text-danger">*</span>
              </Form.Label>
              <Form.Select
                value={sourceSectorId}
                onChange={(e) => setSourceSectorId(e.target.value)}
                disabled={loading}
                className="form-select-lg"
              >
                <option value="">-- Select a source sector --</option>
                {sectors.map(sector => (
                  <option key={sector.sector_id} value={sector.sector_id}>
                    {sector.sector_name} ({String(sector.page_number_prefix_start).padStart(5, '0')}-{String(sector.page_number_prefix_end).padStart(5, '0')})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-folder-plus me-2"></i>
                Target Sector (Duplicate To): <span className="text-danger">*</span>
              </Form.Label>
              <Form.Select
                value={targetSectorId}
                onChange={(e) => setTargetSectorId(e.target.value)}
                disabled={loading}
                className="form-select-lg"
              >
                <option value="">-- Select a target sector --</option>
                {sectors.map(sector => (
                  <option key={sector.sector_id} value={sector.sector_id}>
                    {sector.sector_name} ({String(sector.page_number_prefix_start).padStart(5, '0')}-{String(sector.page_number_prefix_end).padStart(5, '0')})
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-file-earmark-text me-2"></i>
                Page Descriptions (comma-separated): <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                placeholder="e.g., Document control, Engineering, Finance"
                value={pageDescriptions}
                onChange={(e) => setPageDescriptions(e.target.value)}
                disabled={loading}
                required
                className="font-monospace"
                style={{ fontSize: '0.9rem', lineHeight: '1.4' }}
              />
              <Form.Text className="text-muted">
                Enter the names of the pages to duplicate, separated by commas.
              </Form.Text>
            </Form.Group>

            <Row>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">
                    <i className="bi bi-hash me-2"></i>
                    New Prefix Range Start (5-digit numeric): <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="e.g., 03000"
                    value={newPrefixStart}
                    onChange={(e) => setNewPrefixStart(e.target.value)}
                    disabled={loading}
                    min="00000"
                    max="99999"
                    required
                  />
                </Form.Group>
              </Col>
              <Col>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">
                    <i className="bi bi-hash me-2"></i>
                    New Prefix Range End (5-digit numeric): <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="number"
                    placeholder="e.g., 03999"
                    value={newPrefixEnd}
                    onChange={(e) => setNewPrefixEnd(e.target.value)}
                    disabled={loading}
                    min="00000"
                    max="99999"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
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
              disabled={loading || !sourceSectorId || !targetSectorId || !pageDescriptions.trim() || !newPrefixStart || !newPrefixEnd}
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
                  Duplicating...
                </>
              ) : (
                <>
                  <i className="bi bi-files me-2"></i>
                  Duplicate Pages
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

export default DuplicatePagesModal;
