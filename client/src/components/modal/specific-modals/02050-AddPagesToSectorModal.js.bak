import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Modal, Button, Form, Alert, Row, Col, Card, Badge } from 'react-bootstrap';
import organizationConfig from '@common/js/config/00200-organization-config.js';

const AddPagesToSectorModal = ({ show, handleClose, handleAddPages, loading, error, sectors = [], currentActiveSectors = [], organizations = [] }) => {
  const [selectedSectorId, setSelectedSectorId] = useState('');
  const [pageDescriptions, setPageDescriptions] = useState('');
  const [selectedSector, setSelectedSector] = useState(null);
  const [selectedOrganizationId, setSelectedOrganizationId] = useState('');
  const [newOrganizationName, setNewOrganizationName] = useState('');
  const [useExistingOrganization, setUseExistingOrganization] = useState(true); // true for existing, false for new

  useEffect(() => {
    // Pre-select the first active sector if available
    if (Array.isArray(currentActiveSectors) && currentActiveSectors.length > 0 && show) {
      const firstActiveSector = currentActiveSectors[0];
      setSelectedSectorId(firstActiveSector.sector_id);
      setSelectedSector(firstActiveSector);
    } else if (show) {
      // Reset form when modal opens
      setSelectedSectorId('');
      setPageDescriptions('');
      setSelectedSector(null);
      setSelectedOrganizationId('');
      setNewOrganizationName('');
      setUseExistingOrganization(true);
    }

    // Auto-select "Organisations - All template" when modal opens
    if (show && organizations.length > 0) {
      const organisationsAll = organizations.find(org => org.organization_name === 'Organisations - All template');
      if (organisationsAll) {
        setSelectedOrganizationId(organisationsAll.organization_id);
        setUseExistingOrganization(true);
      }
    }
    console.log("[AddPagesToSectorModal] Organizations prop received:", organizations);
  }, [show, currentActiveSectors, organizations]);

  const handleSectorChange = (e) => {
    const sectorId = e.target.value;
    setSelectedSectorId(sectorId);
    const sector = sectors.find(s => s.sector_id === sectorId);
    setSelectedSector(sector);
  };

  const validateForm = () => {
    if (!selectedSectorId) return "Please select a sector.";
    if (!pageDescriptions.trim()) return "Please enter page descriptions.";
    
    if (useExistingOrganization && !selectedOrganizationId) {
      return "Please select an existing organization.";
    }
    if (!useExistingOrganization && !newOrganizationName.trim()) {
      return "Please enter a new organization name.";
    }

    // Enhanced parsing: handle both comma-separated and newline-separated input
    let pages;
    if (pageDescriptions.includes(',')) {
      pages = pageDescriptions.split(',').map(desc => desc.trim()).filter(desc => desc !== '');
    } else {
      pages = pageDescriptions.split('\n').map(desc => desc.trim()).filter(desc => desc !== '');
    }
    
    if (pages.length === 0) return "Please enter at least one page description.";
    
    return null;
  };

    const handleSubmit = async () => {
        const validationError = validateForm();
        if (validationError) {
            alert(validationError);
            return;
        }

        // Enhanced preprocessing: Convert mixed input formats into standardized line-separated format
        const preprocessedInput = preprocessPageDescriptions(pageDescriptions);
        
        console.log("[AddPagesToSectorModal] handleSubmit called");
        console.log("[AddPagesToSectorModal] Raw pageDescriptions:", pageDescriptions);
        console.log("[AddPagesToSectorModal] Preprocessed input:", preprocessedInput);
        console.log("[AddPagesToSectorModal] selectedSectorId:", selectedSectorId);
        
        const payload = {
            selectedSectorId,
            pageDescriptions: preprocessedInput,
            organization: useExistingOrganization 
                ? { organization_id: selectedOrganizationId } 
                : { organization_name: newOrganizationName.trim() }
        };
        console.log("[AddPagesToSectorModal] Final payload:", JSON.stringify(payload, null, 2));
        
        await handleAddPages(payload);
    };

    // Enhanced preprocessing function to handle mixed input formats
    const preprocessPageDescriptions = (input) => {
        console.log("[AddPagesToSectorModal] preprocessPageDescriptions input:", input);
        
        // Step 1: Split by newlines first to handle line-separated input
        const lines = input.split('\n').map(line => line.trim()).filter(line => line !== '');
        console.log("[AddPagesToSectorModal] Lines after newline split:", lines);
        
        // Step 2: Process each line to handle comma-separated hierarchical entries
        const processedPages = [];
        
        for (const line of lines) {
            if (line.includes(',')) {
                // This line contains comma-separated entries
                const commaSeparated = line.split(',').map(item => item.trim()).filter(item => item !== '');
                console.log("[AddPagesToSectorModal] Processing comma-separated line:", line, "->", commaSeparated);
                processedPages.push(...commaSeparated);
            } else {
                // This line is a single entry
                console.log("[AddPagesToSectorModal] Processing single line:", line);
                processedPages.push(line);
            }
        }
        
        console.log("[AddPagesToSectorModal] Final processed pages:", processedPages);
        return processedPages;
    };

    const handleReset = () => {
        if (Array.isArray(currentActiveSectors) && currentActiveSectors.length > 0) {
            const firstActiveSector = currentActiveSectors[0];
            setSelectedSectorId(firstActiveSector.sector_id);
            setSelectedSector(firstActiveSector);
        } else {
            setSelectedSectorId('');
            setSelectedSector(null);
        }
        setPageDescriptions('');
        setNewOrganizationName('');
        setUseExistingOrganization(true);
        
        // Auto-select "Organisations - All template" on reset
        const organisationsAll = organizations.find(org => org.organization_name === 'Organisations - All template');
        if (organisationsAll) {
            setSelectedOrganizationId(organisationsAll.organization_id);
        } else {
            setSelectedOrganizationId('');
        }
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
            border: 3px solid #FF8C00;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(255, 140, 0, 0.3);
            background-color: white;
            opacity: 1 !important;
          }
          
          .custom-positioned-modal .modal-body {
            flex: 1;
            overflow-y: auto;
            max-height: calc(85vh - 120px);
            padding: 1.5rem;
            background-color: white;
          }
          
          .custom-positioned-modal .modal-header,
          .custom-positioned-modal .modal-footer {
            flex-shrink: 0;
            background-color: white;
          }
          
          .custom-positioned-modal .modal-footer {
            border-top: 1px solid #FF8C00;
            padding: 1rem 1.5rem;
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
            
            .custom-positioned-modal .modal-footer {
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
      <Modal.Header closeButton style={{ backgroundColor: '#FF8C00', color: 'white', borderBottom: '1px solid #FFDAB9' }}>
        <Modal.Title>
          <i className="bi bi-plus-circle me-2"></i>
          Add Pages to Existing Sector
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ backgroundColor: 'white' }}>
        {error && <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>{error}</Alert>}

        <Form>
          {/* Sector Selection */}
          <Form.Group className="mb-4">
            <Form.Label className="fw-bold">
              <i className="bi bi-folder me-2"></i>
              Select Target Sector <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              as="select"
              value={selectedSectorId}
              onChange={handleSectorChange}
              disabled={loading}
              className="form-select-lg"
            >
              <option value="">-- Choose a Sector --</option>
              {sectors.map((sector) => (
                <option key={sector.sector_id} value={sector.sector_id}>
                  {sector.sector_name} ({String(sector.page_number_prefix_start).padStart(5, '0')}-{String(sector.page_number_prefix_end).padStart(5, '0')})
                </option>
              ))}
            </Form.Control>
            <Form.Text className="text-muted">
              Select the sector where you want to add new pages.
            </Form.Text>
          </Form.Group>

          {/* Organization Assignment */}
          <Form.Group className="mb-4">
            <Form.Label className="fw-bold">
              <i className="bi bi-building me-2"></i>
              Assign Organization <span className="text-danger">*</span>
            </Form.Label>
            <div className="d-flex mb-2">
              <Form.Check
                type="radio"
                id="existingOrgRadio"
                label="Existing Organization"
                name="organizationType"
                checked={useExistingOrganization}
                onChange={() => setUseExistingOrganization(true)}
                disabled={loading}
                className="me-3"
              />
              <Form.Check
                type="radio"
                id="newOrgRadio"
                label="New Organization"
                name="organizationType"
                checked={!useExistingOrganization}
                onChange={() => setUseExistingOrganization(false)}
                disabled={loading}
              />
            </div>

            {useExistingOrganization ? (
              <Form.Control
                as="select"
                value={selectedOrganizationId}
                onChange={(e) => setSelectedOrganizationId(e.target.value)}
                disabled={loading}
                className="form-select-lg"
              >
                <option value="">-- Select an Organization --</option>
                {organizations.map((org) => (
                  <option key={org.organization_id} value={org.organization_id}>
                    {org.organization_name}
                  </option>
                ))}
              </Form.Control>
            ) : (
              <Form.Control
                type="text"
                value={newOrganizationName}
                onChange={(e) => setNewOrganizationName(e.target.value)}
                placeholder="Enter new organization name"
                disabled={loading}
                className="form-control-lg"
              />
            )}
            <Form.Text className="text-muted">
              Assign these pages to an existing organization or create a new one.
            </Form.Text>
          </Form.Group>

          {/* Selected Sector Info */}
          {selectedSector && (
            <Card className="mb-4" style={{ border: '1px solid #FFDAB9' }}>
              <Card.Header style={{ backgroundColor: '#FF8C00', color: 'white', borderBottom: '1px solid #FFDAB9' }}>
                <h6 className="mb-0">
                  <i className="bi bi-info-circle me-2"></i>
                  Selected Sector Details
                </h6>
              </Card.Header>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <p className="mb-2">
                      <strong>Name:</strong> {selectedSector.sector_name}
                    </p>
                    <p className="mb-2">
                      <strong>ID:</strong> {selectedSector.sector_id}
                    </p>
                  </Col>
                  <Col md={6}>
                    <p className="mb-2">
                      <strong>Page Range:</strong> {String(selectedSector.page_number_prefix_start).padStart(5, '0')} - {String(selectedSector.page_number_prefix_end).padStart(5, '0')}
                    </p>
                    <p className="mb-0">
                      <strong>Status:</strong>{' '}
                      <Badge style={{ backgroundColor: selectedSector.is_active ? "#FFE4B5" : "#ccc", color: "black" }}>
                        {selectedSector.is_active ? "Active" : "Inactive"}
                      </Badge>
                      {currentActiveSectors?.some(s => s.sector_id === selectedSector.sector_id) && (
                        <Badge style={{ backgroundColor: "#FF8C00", color: "white" }} className="ms-2">Currently Active</Badge>
                      )}
                    </p>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          )}

          {/* Page Descriptions */}
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">
              <i className="bi bi-file-earmark-plus me-2"></i>
              New Page Descriptions <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={8}
              value={pageDescriptions}
              onChange={(e) => setPageDescriptions(e.target.value)}
              placeholder="Enter page names separated by commas OR on separate lines:

COMMA-SEPARATED:
Project Controls, Project Management, Quality Control

LINE-SEPARATED:
Project Controls
Project Management
Quality Control

SUB-PAGES (use > for hierarchy):
Project Controls > Quantity surveying
Project Controls > Scheduling and Planning

MIXED EXAMPLE:
Project Controls
Project Controls > Quantity surveying, Project Controls > Scheduling and Planning
Project Management"
              disabled={loading}
              className="font-monospace"
              style={{ fontSize: '0.9rem', lineHeight: '1.4' }}
            />
            <Form.Text className="text-muted">
              <i className="bi bi-lightbulb me-1"></i>
              <strong>Input Format Options:</strong>
              <br />
              • <strong>Main Pages:</strong> Use simple names like "Project Controls, Quality Control"
              <br />
              • <strong>Sub-Pages:</strong> Use "Parent &gt; Child" format like "Project Controls &gt; Inspection and Testing"
              <br />
              • <strong>Multiple Sub-Pages:</strong> "Parent &gt; Child1, Parent &gt; Child2, Parent &gt; Child3"
              <br />
              • <strong>Line-separated:</strong> Enter each page on a new line (press Enter between pages)
              <br />
              • Each entry will be created as a separate component with appropriate hierarchy.
            </Form.Text>
          </Form.Group>

          {/* Preview of pages to be created */}
          {pageDescriptions.trim() && (
            <Card className="mb-3" style={{ border: '1px solid #FFDAB9' }}>
              <Card.Header style={{ backgroundColor: '#FFE4B5', color: 'black', borderBottom: '1px solid #FFDAB9' }}>
                <h6 className="mb-0">
                  <i className="bi bi-eye me-2"></i>
                  Preview: Pages to be Created
                </h6>
              </Card.Header>
              <Card.Body>
                <div className="d-flex flex-wrap gap-2">
                  {(() => {
                    // Use the same preprocessing logic for preview
                    const previewPages = preprocessPageDescriptions(pageDescriptions);
                    
                    return previewPages.map((desc, index) => (
                      <Badge key={index} style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FFDAB9' }} className="p-2">
                        <i className="bi bi-file-earmark me-1"></i>
                        {desc}
                      </Badge>
                    ));
                  })()}
                </div>
                <small className="text-muted mt-2 d-block">
                  Total pages to create: {preprocessPageDescriptions(pageDescriptions).length}
                </small>
              </Card.Body>
            </Card>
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
            disabled={loading || !selectedSectorId || !pageDescriptions.trim() || 
                      (useExistingOrganization && !selectedOrganizationId) || 
                      (!useExistingOrganization && !newOrganizationName.trim())}
            style={{
              backgroundColor: '#FF8C00',
              color: 'white',
              border: '1px solid #FF8C00'
            }}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Adding Pages...
              </>
            ) : (
              <>
                <i className="bi bi-plus-circle me-2"></i>
                Add Pages to Sector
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

export default AddPagesToSectorModal;
