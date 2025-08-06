import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Modal, Button, Form, Alert, ProgressBar, Row, Col } from 'react-bootstrap';

const GenerateSectorCodeModal = ({ show, handleClose, handleGenerate, loading, error, initialData = {}, sectors = [] }) => {
  const [step, setStep] = useState(1);
  const [selectedSectorId, setSelectedSectorId] = useState(initialData.selectedSectorId || '');
  const [sectorName, setSectorName] = useState(initialData.sectorName || '');
  const [rangeStart, setRangeStart] = useState(initialData.rangeStart || '');
  const [rangeEnd, setRangeEnd] = useState(initialData.rangeEnd || '');
  const [initialAccordionStructure, setInitialAccordionStructure] = useState(initialData.initialAccordionStructure || '');
  const [pageDescriptions, setPageDescriptions] = useState(initialData.pageDescriptions || '');

  useEffect(() => {
    setSelectedSectorId(initialData.selectedSectorId || '');
    setSectorName(initialData.sectorName || '');
    setRangeStart(initialData.rangeStart || '');
    setRangeEnd(initialData.rangeEnd || '');
    setInitialAccordionStructure(initialData.initialAccordionStructure || '');
    setPageDescriptions(initialData.pageDescriptions || '');
    setStep(1); // Reset to first step on modal open/initialData change
  }, [initialData, show]); // Added show to dependency array to reset on open

  const isNewSector = !selectedSectorId;

  const validateStep1 = () => {
    if (isNewSector) {
      if (!sectorName.trim()) return "Sector Name is required.";
      if (!rangeStart || !rangeEnd) return "Page Number Prefix Start and End are required.";
      if (parseInt(rangeStart, 10) >= parseInt(rangeEnd, 10)) return "Start range must be less than end range.";
    }
    return null;
  };

  const validateStep2 = () => {
    if (!pageDescriptions.trim()) return "Page Descriptions are required.";
    return null;
  };

  const handleNext = () => {
    let validationError = null;
    if (step === 1) {
      validationError = validateStep1();
    } else if (step === 2) {
      validationError = validateStep2();
    }

    if (validationError) {
      alert(validationError); // Simple alert for validation
      return;
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleReset = () => {
    setSelectedSectorId(initialData.selectedSectorId || '');
    setSectorName(initialData.sectorName || '');
    setRangeStart(initialData.rangeStart || '');
    setRangeEnd(initialData.rangeEnd || '');
    setInitialAccordionStructure(initialData.initialAccordionStructure || '');
    setPageDescriptions(initialData.pageDescriptions || '');
    setStep(1);
  };

  const handleSubmit = () => {
    handleGenerate({ selectedSectorId, sectorName, rangeStart, rangeEnd, initialAccordionStructure, pageDescriptions });
  };

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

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
            <i className="bi bi-plus-circle me-2"></i>
            {isNewSector ? 'Create New Sector' : 'Add Pages to Existing Sector'} - Step {step} of {totalSteps}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'white' }}>
          <ProgressBar now={progress} label={`${Math.round(progress)}%`} className="mb-3" style={{ backgroundColor: '#FFE4B5' }} />
          {error && <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>{error}</Alert>}

          <Form>
            {step === 1 && (
              <>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">
                    <i className="bi bi-folder me-2"></i>
                    Select Existing Sector (Optional)
                  </Form.Label>
                  <Form.Control
                    as="select"
                    value={selectedSectorId}
                    onChange={(e) => {
                      setSelectedSectorId(e.target.value);
                      // Clear new sector fields if an existing sector is selected
                      if (e.target.value) {
                        setSectorName('');
                        setRangeStart('');
                        setRangeEnd('');
                      }
                    }}
                    disabled={loading}
                    className="form-select-lg"
                  >
                    <option value="">-- Create New Sector --</option>
                    {sectors.map((sector) => (
                      <option key={sector.sector_id} value={sector.sector_id}>
                        {sector.sector_name} ({String(sector.page_number_prefix_start).padStart(5, '0')}-{String(sector.page_number_prefix_end).padStart(5, '0')})
                      </option>
                    ))}
                  </Form.Control>
                  <Form.Text className="text-muted">
                    Select a sector to add pages to it, or leave blank to create a new sector.
                  </Form.Text>
                </Form.Group>

                {!selectedSectorId && (
                  <>
                    <hr />
                    <h5><i className="bi bi-file-earmark-plus me-2"></i>New Sector Details</h5>
                    <Form.Group className="mb-3">
                      <Form.Label>New Sector Name <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="e.g., Auditing"
                        value={sectorName}
                        onChange={(e) => setSectorName(e.target.value)}
                        disabled={loading}
                        required
                      />
                    </Form.Group>
                    <Row>
                      <Col>
                        <Form.Group className="mb-3">
                          <Form.Label>Page Number Prefix Start <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="e.g., 40000"
                            value={rangeStart}
                            onChange={(e) => setRangeStart(e.target.value)}
                            disabled={loading}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col>
                        <Form.Group className="mb-3">
                          <Form.Label>Page Number Prefix End <span className="text-danger">*</span></Form.Label>
                          <Form.Control
                            type="number"
                            placeholder="e.g., 49999"
                            value={rangeEnd}
                            onChange={(e) => setRangeEnd(e.target.value)}
                            disabled={loading}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <h5><i className="bi bi-file-earmark-text me-2"></i>Page Configuration</h5>
                <Form.Group className="mb-3">
                  <Form.Label>Page Descriptions (Comma-separated) <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={8}
                    value={pageDescriptions}
                    onChange={(e) => setPageDescriptions(e.target.value)}
                    placeholder="Enter page names separated by commas. Use different formats for pages vs sub-pages:&#10;&#10;MAIN PAGES (top-level):&#10;Risk Assessment, Quality Control, Safety Management&#10;&#10;SUB-PAGES (use > to indicate hierarchy):&#10;Risk Assessment > Environmental Risk, Risk Assessment > Operational Risk&#10;Quality Control > Inspection Procedures, Quality Control > Testing Protocols&#10;&#10;MIXED EXAMPLE:&#10;Risk Assessment, Risk Assessment > Environmental Risk, Quality Control, Safety Management > Training, Safety Management > Incident Reporting"
                    disabled={loading}
                    required
                    className="font-monospace"
                    style={{ fontSize: '0.9rem', lineHeight: '1.4' }}
                  />
                  <Form.Text className="text-muted">
                    <i className="bi bi-lightbulb me-1"></i>
                    <strong>Page Structure Guide:</strong>
                    <br />
                    • <strong>Main Pages:</strong> Use simple names like "Risk Assessment, Quality Control"
                    <br />
                    • <strong>Sub-Pages:</strong> Use "Parent > Child" format like "Parent > Child"
                    <br />
                    • <strong>Multiple Sub-Pages:</strong> "Parent > Child1, Parent > Child2"
                    <br />
                    • Each entry will be created as a separate component with appropriate hierarchy.
                  </Form.Text>
                </Form.Group>
              </>
            )}

            {step === 3 && (
              <>
                <h5><i className="bi bi-sliders me-2"></i>Advanced Options (Optional)</h5>
                <Form.Group className="mb-3">
                  <Form.Label>Initial Accordion Structure</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={7}
                    value={initialAccordionStructure}
                    onChange={(e) => setInitialAccordionStructure(e.target.value)}
                    placeholder={"Example:\n• Main Section Title\n◦ Subsection Title\n• Another Main Section"}
                    disabled={loading}
                    className="font-monospace"
                    style={{ fontSize: '0.9rem', lineHeight: '1.4' }}
                  />
                  <Form.Text className="text-muted">
                    Enter a text representation of an accordion structure. This will be used to generate initial accordion configuration for the new sector.
                  </Form.Text>
                </Form.Group>
              </>
            )}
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
            {step > 1 && (
              <Button onClick={handleBack} disabled={loading} className="me-2" style={{
                backgroundColor: '#FFE4B5',
                color: 'black',
                border: '1px solid #FF8C00'
              }}>
                <i className="bi bi-arrow-left-circle me-2"></i>
                Back
              </Button>
            )}
            {step < totalSteps && (
              <Button onClick={handleNext} disabled={loading} style={{
                backgroundColor: '#FFE4B5',
                color: 'black',
                border: '1px solid #FF8C00'
              }}>
                <i className="bi bi-arrow-right-circle me-2"></i>
                Next
              </Button>
            )}
            {step === totalSteps && (
              <Button onClick={handleSubmit} disabled={loading} style={{
                backgroundColor: '#FFE4B5',
                color: 'black',
                border: '1px solid #FF8C00'
              }}>
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />{" "}
                    Generating...
                  </>
                ) : (
                  <>
                    <i className="bi bi-plus-square me-2"></i>
                    Generate Sector Code
                  </>
                )}
              </Button>
            )}
            <Button onClick={handleClose} disabled={loading} className="ms-2" style={{
              backgroundColor: '#FFE4B5',
              color: 'black',
              border: '1px solid #FF8C00'
            }}>
              <i className="bi bi-x-circle me-2"></i>
              Cancel
            </Button>
          </div>
        </Modal.Footer>
      </Modal>
    </>,
    document.body
  );
};

export default GenerateSectorCodeModal;
