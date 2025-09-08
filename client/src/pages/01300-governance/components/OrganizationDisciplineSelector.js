/**
 * Organization and Discipline Selector Component
 * Provides checkbox selection for categorizing forms during PDF processing
 */

import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Modal } from 'react-bootstrap';
import { Building, FileText, CheckCircle } from 'lucide-react';

const OrganizationDisciplineSelector = ({
  show,
  onHide,
  onSelectionComplete,
  initialSelection = {
    organizations: [],
    disciplines: [],
    sectors: []
  }
}) => {
  const [selection, setSelection] = useState(initialSelection);
  const [availableOptions, setAvailableOptions] = useState({
    organizations: [],
    disciplines: [],
    sectors: []
  });

  // Load available organizations and disciplines
  useEffect(() => {
    if (show) {
      loadAvailableOptions();
    }
  }, [show]);

  const loadAvailableOptions = async () => {
    try {
      // Load organizations from the existing config
      const organizations = [
        { id: '90cd635a-380f-4586-a3b7-a09103b6df94', name: 'EPCM Organization' },
        { id: 'construction-org', name: 'Construction Department' },
        { id: 'finance-legal', name: 'Finance & Legal' }
      ];

      // Load disciplines based on page numbering scheme
      const disciplines = [
        { code: '00435', name: 'Contracts', description: 'Contract documentation' },
        { code: '01200', name: 'Finance', description: 'Financial documents' },
        { code: '00300', name: 'Construction', description: 'Construction documentation' },
        { code: '00882', name: 'Director', description: 'Director duties and responsibilities' },
        { code: '03000', name: 'Landscaping', description: 'Landscape and garden services' },
        { code: '01400', name: 'Commerce', description: 'Commercial operations' },
        { code: '02025', name: 'Quantity Surveying', description: 'Quantity surveying services' }
      ];

      // Load sectors
      const sectors = [
        { id: 'epcm', name: 'Engineering Procurement Construction Management', description: 'EPCM services' },
        { id: 'construction', name: 'Construction Services', description: 'Core construction work' },
        { id: 'finance', name: 'Finance & Commercial', description: 'Financial management' },
        { id: 'judicial', name: 'Judicial Services', description: 'Legal and judicial services' }
      ];

      setAvailableOptions({
        organizations,
        disciplines,
        sectors
      });

      // Set initial selections if provided
      if (initialSelection.organizations.length === 0 &&
          initialSelection.disciplines.length === 0 &&
          initialSelection.sectors.length === 0) {
        // Default selections - could be based on current page context
        setSelection({
          organizations: [organizations[0].id], // Default to EPCM
          disciplines: [],
          sectors: [sectors[0].id] // Default to EPCM
        });
      } else {
        setSelection(initialSelection);
      }
    } catch (error) {
      console.error('Error loading options:', error);
    }
  };

  const handleCheckboxChange = (category, itemId) => {
    setSelection(prev => {
      const currentItems = prev[category] || [];
      const isSelected = currentItems.includes(itemId);

      return {
        ...prev,
        [category]: isSelected
          ? currentItems.filter(id => id !== itemId)
          : [...currentItems, itemId]
      };
    });
  };

  const handleComplete = () => {
    // Validate selection
    if (selection.organizations.length === 0) {
      alert('Please select at least one organization');
      return;
    }

    if (selection.disciplines.length === 0) {
      alert('Please select at least one discipline');
      return;
    }

    // Call the completion callback
    if (onSelectionComplete) {
      onSelectionComplete(selection, getSelectionDetails());
    }

    onHide();
  };

  const getSelectionDetails = () => {
    return {
      selectedOrganizations: availableOptions.organizations.filter(org =>
        selection.organizations.includes(org.id)
      ),
      selectedDisciplines: availableOptions.disciplines.filter(disc =>
        selection.disciplines.includes(disc.code)
      ),
      selectedSectors: availableOptions.sectors.filter(sector =>
        selection.sectors.includes(sector.id)
      )
    };
  };

  const renderCheckboxSection = (title, items, category, icon, itemIdKey, itemNameKey) => (
    <Card className="mb-3">
      <Card.Header className="d-flex align-items-center">
        {icon}
        <div className="ms-2">
          <h6 className="mb-0">{title}</h6>
          <small className="text-muted">
            {selection[category]?.length || 0} of {items.length} selected
          </small>
        </div>
      </Card.Header>
      <Card.Body>
        <div className="checkbox-grid">
          {items.map(item => (
            <div key={item[itemIdKey]} className="checkbox-item">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={selection[category]?.includes(item[itemIdKey]) || false}
                  onChange={() => handleCheckboxChange(category, item[itemIdKey])}
                />
                <span className="checkmark"></span>
                <div className="checkbox-content">
                  <strong>{item[itemNameKey]}</strong>
                  {item.description && (
                    <small className="text-muted d-block">{item.description}</small>
                  )}
                  {item.code && (
                    <small className="text-primary">Code: {item.code}</small>
                  )}
                </div>
              </label>
            </div>
          ))}
        </div>
      </Card.Body>
    </Card>
  );

  return (
    <Modal show={show} onHide={onHide} size="lg" className="organization-discipline-modal">
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center">
          <Building size={24} className="me-2 text-primary" />
          Organization & Discipline Selection
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <div className="selection-instructions">
          <p className="text-muted mb-4">
            Select the organizations and disciplines this PDF form is relevant to.
            This will help categorize and control access to the generated form template.
          </p>
        </div>

        <Row>
          <Col md={6}>
            {renderCheckboxSection(
              "Organizations",
              availableOptions.organizations,
              'organizations',
              <Building size={20} className="text-primary" />,
              'id',
              'name'
            )}
          </Col>

          <Col md={6}>
            <Row>
              <Col xs={12}>
                {renderCheckboxSection(
                  "Disciplines",
                  availableOptions.disciplines,
                  'disciplines',
                  <FileText size={20} className="text-success" />,
                  'code',
                  'name'
                )}
              </Col>

              <Col xs={12}>
                {renderCheckboxSection(
                  "Sectors",
                  availableOptions.sectors,
                  'sectors',
                  <CheckCircle size={20} className="text-warning" />,
                  'id',
                  'name'
                )}
              </Col>
            </Row>
          </Col>
        </Row>

        <div className="selection-summary mt-4 p-3 bg-light rounded">
          <h6>Selection Summary</h6>
          <div className="summary-item">
            <strong>Organizations:</strong> {selection.organizations.length} selected
          </div>
          <div className="summary-item">
            <strong>Disciplines:</strong> {selection.disciplines.length} selected
          </div>
          <div className="summary-item">
            <strong>Sectors:</strong> {selection.sectors.length} selected
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleComplete}
          disabled={selection.organizations.length === 0 || selection.disciplines.length === 0}
        >
          <CheckCircle size={16} className="me-2" />
          Complete Selection
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default OrganizationDisciplineSelector;
