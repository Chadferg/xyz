import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Modal, Button, Form, Alert, Spinner } from 'react-bootstrap';

const TextToAccordionModal = ({ show, handleClose, handleGenerate, loading, error, result, sectors, selectedSectorId: propSelectedSectorId }) => {
  const [inputText, setInputText] = useState('');
  const [targetSectorId, setTargetSectorId] = useState(propSelectedSectorId || '');

  useEffect(() => {
    setTargetSectorId(propSelectedSectorId || (sectors.length > 0 ? sectors[0].sector_id : ''));
    if (!show) {
      setInputText(''); // Clear input when modal closes
    }
  }, [propSelectedSectorId, sectors, show]);

  const handleReset = () => {
    setInputText('');
    setTargetSectorId(propSelectedSectorId || (sectors.length > 0 ? sectors[0].sector_id : ''));
  };

  const handleSubmit = () => {
    if (!inputText.trim()) {
      alert("Please enter text for accordion generation.");
      return;
    }
    handleGenerate({ inputText, targetSectorId });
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
            <i className="bi bi-gear me-2"></i>
            Text-to-Accordion Configuration Tool
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'white' }}>
          {error && <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>{error}</Alert>}
          <Form>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-text-paragraph me-2"></i>
                Accordion Text Input:
              </Form.Label>
              <Form.Control
                as="textarea"
                rows={10}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={"Example:\n• Main Section Title\n◦ Subsection Title\n• Another Main Section\n\nUse > to indicate hierarchy, e.g., 'Parent > Child'"}
                disabled={loading}
                className="font-monospace"
                style={{ fontSize: '0.9rem', lineHeight: '1.4' }}
              />
              <Form.Text className="text-muted">
                Enter a text representation of an accordion structure to generate its JSON configuration.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">
                <i className="bi bi-folder me-2"></i>
                Target Sector (for page numbering):
              </Form.Label>
              <Form.Select
                value={targetSectorId}
                onChange={(e) => setTargetSectorId(e.target.value)}
                disabled={loading || sectors.length === 0}
                className="form-select-lg"
              >
                {sectors.length === 0 && <option value="">No sectors available</option>}
                {sectors.map((sector) => (
                  <option key={sector.sector_id} value={sector.sector_id}>
                    {sector.sector_name} ({String(sector.page_number_prefix_start).padStart(5, '0')}-{String(sector.page_number_prefix_end).padStart(5, '0')})
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Select the sector this accordion configuration will be associated with.
              </Form.Text>
            </Form.Group>
          </Form>

          {result && (
            <div className="mt-3">
              <h5 className="mb-2">
                <i className="bi bi-code-slash me-2"></i>
                Generated JSON:
              </h5>
              <pre className="bg-light p-3 border rounded" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: '0.85rem' }}>
                {result}
              </pre>
            </div>
          )}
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
              Close
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={loading || !inputText.trim() || !targetSectorId}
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
                  Generating...
                </>
              ) : (
                <>
                  <i className="bi bi-magic me-2"></i>
                  Generate Accordion JSON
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

export default TextToAccordionModal;
