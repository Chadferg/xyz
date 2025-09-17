/**
 * Drawing Analysis Upload Component
 * Provides file upload interface for drawings and specifications
 * Similar to scope of work context fields but specialized for BOQ analysis
 */

import React, { useState, useRef } from "react";
import { Row, Col, Form, Button, Alert, Card } from "react-bootstrap";

const DrawingAnalysisUpload = ({ setAnalysisData }) => {
  const [drawings, setDrawings] = useState([]);
  const [specifications, setSpecifications] = useState([]);
  const [projectInfo, setProjectInfo] = useState({
    name: "",
    location: "",
    type: "",
    client: "",
    description: ""
  });

  const drawingInputRef = useRef(null);
  const specInputRef = useRef(null);

  // Handle multiple drawing uploads
  const handleDrawingUpload = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      const validTypes = ['application/pdf', 'application/acad', 'application/dwg', 'image/png', 'image/jpeg'];
      const validExtensions = ['.pdf', '.dwg', '.dwf', '.png', '.jpg', '.jpeg'];
      const fileName = file.name.toLowerCase();
      return validTypes.includes(file.type) ||
             validExtensions.some(ext => fileName.endsWith(ext));
    });

    if (validFiles.length !== files.length) {
      alert("Some files were skipped. Only PDF, DWG, DWF, PNG, and JPG files are allowed.");
    }

    const newDrawings = [...drawings, ...validFiles];
    setDrawings(newDrawings);

    // Update parent component
    setAnalysisData(prevData => ({
      ...prevData,
      drawings: newDrawings,
      projectInfo
    }));
  };

  // Handle specification uploads
  const handleSpecUpload = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      const validExtensions = ['.pdf', '.doc', '.docx'];
      const fileName = file.name.toLowerCase();
      return validTypes.includes(file.type) ||
             validExtensions.some(ext => fileName.endsWith(ext));
    });

    const newSpecs = [...specifications, ...validFiles];
    setSpecifications(newSpecs);

    // Update parent component
    setAnalysisData(prevData => ({
      ...prevData,
      specifications: newSpecs,
      projectInfo
    }));
  };

  // Remove drawing
  const removeDrawing = (index) => {
    const newDrawings = drawings.filter((_, i) => i !== index);
    setDrawings(newDrawings);

    setAnalysisData(prevData => ({
      ...prevData,
      drawings: newDrawings
    }));
  };

  // Remove specification
  const removeSpec = (index) => {
    const newSpecs = specifications.filter((_, i) => i !== index);
    setSpecifications(newSpecs);

    setAnalysisData(prevData => ({
      ...prevData,
      specifications: newSpecs
    }));
  };

  // Handle project info changes
  const handleProjectInfoChange = (field, value) => {
    const newProjectInfo = { ...projectInfo, [field]: value };
    setProjectInfo(newProjectInfo);

    setAnalysisData(prevData => ({
      ...prevData,
      projectInfo: newProjectInfo
    }));
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="drawing-analysis-upload">
      {/* Project Information Section */}
      <Card className="mb-4">
        <Card.Header>
          <h5>📋 Project Information</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Project Name *</Form.Label>
                <Form.Control
                  type="text"
                  value={projectInfo.name}
                  onChange={(e) => handleProjectInfoChange('name', e.target.value)}
                  placeholder="Enter project name"
                  required
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Project Location</Form.Label>
                <Form.Control
                  type="text"
                  value={projectInfo.location}
                  onChange={(e) => handleProjectInfoChange('location', e.target.value)}
                  placeholder="City, Country"
                />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Project Type</Form.Label>
                <Form.Select
                  value={projectInfo.type}
                  onChange={(e) => handleProjectInfoChange('type', e.target.value)}
                >
                  <option value="">Select project type</option>
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="industrial">Industrial</option>
                  <option value="infrastructure">Infrastructure</option>
                  <option value="other">Other</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Client</Form.Label>
                <Form.Control
                  type="text"
                  value={projectInfo.client}
                  onChange={(e) => handleProjectInfoChange('client', e.target.value)}
                  placeholder="Client name or company"
                />
              </Form.Group>
            </Col>
          </Row>
          <Form.Group className="mb-3">
            <Form.Label>Project Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={projectInfo.description}
              onChange={(e) => handleProjectInfoChange('description', e.target.value)}
              placeholder="Brief description of the project scope"
            />
          </Form.Group>
        </Card.Body>
      </Card>

      {/* Drawings Upload Section */}
      <Card className="mb-4">
        <Card.Header>
          <h5>📐 Drawing Files *</h5>
          <small>Upload PDF, DWG, or DWF files for BOQ measurement analysis</small>
        </Card.Header>
        <Card.Body>
          <div className="mb-3">
            <input
              ref={drawingInputRef}
              type="file"
              multiple
              accept=".pdf,.dwg,.dwf,.png,.jpg,.jpeg"
              onChange={handleDrawingUpload}
              style={{ display: 'none' }}
            />
            <Button
              variant="outline-primary"
              onClick={() => drawingInputRef.current?.click()}
              className="me-2"
            >
              📤 Upload Drawings
            </Button>
            <small className="text-muted">Multiple files allowed (PDF, DWG, DWF, PNG, JPG)</small>
          </div>

          {drawings.length === 0 ? (
            <Alert variant="info">
              <i className="fas fa-info-circle me-2"></i>
              No drawings uploaded yet. Please upload at least one drawing file.
            </Alert>
          ) : (
            <div className="uploaded-files">
              <h6>Uploaded Drawings ({drawings.length})</h6>
              {drawings.map((file, index) => (
                <Card key={index} className="file-item mb-2">
                  <Card.Body className="py-2">
                    <Row className="align-items-center">
                      <Col xs={8}>
                        <div>
                          <strong>{file.name}</strong>
                          <br />
                          <small className="text-muted">
                            {formatFileSize(file.size)} • {file.type || 'Unknown type'}
                          </small>
                        </div>
                      </Col>
                      <Col xs={4} className="text-end">
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeDrawing(index)}
                        >
                          🗑️ Remove
                        </Button>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Specifications Upload Section */}
      <Card className="mb-4">
        <Card.Header>
          <h5>📋 Specification Documents</h5>
          <small>Upload specifications, bills of quantities, or related documents</small>
        </Card.Header>
        <Card.Body>
          <div className="mb-3">
            <input
              ref={specInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx"
              onChange={handleSpecUpload}
              style={{ display: 'none' }}
            />
            <Button
              variant="outline-secondary"
              onClick={() => specInputRef.current?.click()}
              className="me-2"
            >
              📄 Upload Specifications
            </Button>
            <small className="text-muted">PDF, DOC, DOCX, XLS, XLSX</small>
          </div>

          {specifications.length === 0 ? (
            <Alert variant="secondary">
              <i className="fas fa-file-alt me-2"></i>
              No specification documents uploaded. This is optional but recommended.
            </Alert>
          ) : (
            <div className="uploaded-files">
              <h6>Uploaded Specifications ({specifications.length})</h6>
              {specifications.map((file, index) => (
                <Card key={index} className="file-item mb-2">
                  <Card.Body className="py-2">
                    <Row className="align-items-center">
                      <Col xs={8}>
                        <div>
                          <strong>{file.name}</strong>
                          <br />
                          <small className="text-muted">
                            {formatFileSize(file.size)} • {file.type || 'Unknown type'}
                          </small>
                        </div>
                      </Col>
                      <Col xs={4} className="text-end">
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => removeSpec(index)}
                        >
                          🗑️ Remove
                        </Button>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Analysis Options */}
      <Card className="mb-4">
        <Card.Header>
          <h5>🔧 Analysis Options</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Measurement Standard</Form.Label>
                <Form.Select
                  onChange={(e) => setAnalysisData(prevData => ({
                    ...prevData,
                    measurementPrompt: e.target.value
                  }))}
                >
                  <option value="Quantity surveying BOQ">Standard BOQ Measurement</option>
                  <option value="Detailed quantum analysis">Detailed Quantum Analysis</option>
                  <option value="Basic measurement">Basic Measurement Only</option>
                  <option value="Value engineering">Value Engineering Analysis</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Currency for Costing</Form.Label>
                <Form.Select defaultValue="ZAR">
                  <option value="ZAR">South African Rand (ZAR)</option>
                  <option value="USD">US Dollar (USD)</option>
                  <option value="EUR">Euro (EUR)</option>
                  <option value="GBP">British Pound (GBP)</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={12}>
              <Form.Group className="mb-3">
                <Form.Label>Additional Instructions</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="Any specific measurement requirements, exclusions, or special considerations..."
                  onChange={(e) => setAnalysisData(prevData => ({
                    ...prevData,
                    additionalInstructions: e.target.value
                  }))}
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Upload Summary */}
      <Alert variant={drawings.length > 0 ? "success" : "warning"}>
        <h6>📊 Upload Summary</h6>
        <p className="mb-1">
          <strong>Drawings:</strong> {drawings.length} files
        </p>
        <p className="mb-1">
          <strong>Specifications:</strong> {specifications.length} files
        </p>
        <p className="mb-0">
          <strong>Analysis Ready:</strong> {drawings.length > 0 ? "✅ Yes" : "❌ No (upload at least one drawing)"}
        </p>
      </Alert>


    </div>
  );
};

export default DrawingAnalysisUpload;
