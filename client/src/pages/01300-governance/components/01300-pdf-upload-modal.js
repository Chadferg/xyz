import React, { useState, useRef } from "react";
import { Modal, Button, ProgressBar, Alert, Card, ListGroup, Form, Row, Col } from "react-bootstrap";

/**
 * PDF Upload Modal Component for Form Creation Page
 * Handles PDF file upload, processing, and HTML form generation
 */
const PDFUploadModal = ({ show, onHide, onFormGenerated, disciplines = [], selectedDiscipline = '' }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [generatedForms, setGeneratedForms] = useState([]);
  const [uploadDiscipline, setUploadDiscipline] = useState(selectedDiscipline || '');
  const [disciplineRequired, setDisciplineRequired] = useState(true);

  const fileInputRef = useRef(null);

  // Handle drag over
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  // Handle drag leave
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  // Handle drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  // Handle file input change
  const handleFileChange = (e) => {
    // Prevent file uploads if no discipline is selected
    if (!uploadDiscipline) {
      setError('Please select a discipline before uploading files.');
      return;
    }

    const files = Array.from(e.target.files);
    handleFiles(files);
  };

  // Process uploaded files
  const handleFiles = (files) => {
    // Prevent file uploads if no discipline is selected
    if (!uploadDiscipline) {
      setError('Please select a discipline before uploading files.');
      return;
    }

    const validFiles = files.filter(file => {
      if (file.type !== 'application/pdf') {
        setError(`${file.name} is not a PDF file and was skipped.`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    // Add valid files to uploaded files list
    const newFiles = validFiles.map((file, index) => ({
      file: file,
      id: Date.now() + index,
      status: 'pending',
      progress: 0,
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB'
    }));

    setUploadedFiles(newFiles);
    setError(null);
  };

  // Remove file
  const removeFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));

    if (uploadedFiles.length <= 1) {
      setUploadedFiles([]);
    }
  };

  // Process PDF files
  const processFiles = async () => {
    if (uploadedFiles.length === 0) {
      setError('Please upload at least one PDF file first.');
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setError(null);
    setGeneratedForms([]);

    // Update file statuses
    setUploadedFiles(prev => prev.map(fileObj => ({
      ...fileObj,
      status: 'processing',
      progress: 0
    })));

    // Process each file
    for (let i = 0; i < uploadedFiles.length; i++) {
      try {
        const result = await processSingleFile(uploadedFiles[i], i);

        // Update file status
        setUploadedFiles(prev => prev.map(file =>
          file.id === uploadedFiles[i].id
            ? { ...file, status: 'success' }
            : file
        ));

        if (result) {
          setGeneratedForms(forms => [...forms, result]);
        }

      } catch (fileError) {
        console.error(`Error processing file ${uploadedFiles[i].name}:`, fileError);
        setUploadedFiles(prev => prev.map(file =>
          file.id === uploadedFiles[i].id
            ? { ...file, status: 'error', error: fileError.message }
            : file
        ));
        setError(`Failed to process ${uploadedFiles[i].name}: ${fileError.message}`);
      }
    }

    setIsProcessing(false);
    setProgress(100);
  };

  // Process single PDF file
  const processSingleFile = async (fileObj, index) => {
    try {
      console.log(`Processing PDF file: ${fileObj.file.name} (${fileObj.file.size} bytes)`);

      // Check if EnhancedPDFFormExtractor is available
      if (typeof window.EnhancedPDFFormExtractor !== 'function') {
        console.error('EnhancedPDFFormExtractor not found on window object');

        // Fallback: Return basic form data
        const fallbackFormData = {
          title: "Basic Form",
          fields: [
            {
              id: "pdf_filename",
              label: "Document Name",
              type: "text",
              value: fileObj.file.name,
              required: true
            },
            {
              id: "pdf_size",
              label: "File Size",
              type: "text",
              value: `${fileObj.file.size} bytes`,
              required: false
            },
            {
              id: "manual_field",
              label: "Manual Entry Field",
              type: "text",
              value: "",
              placeholder: "Enter custom data",
              required: false
            }
          ],
          metadata: {
            fileName: fileObj.file.name,
            fileSize: fileObj.file.size,
            processedAt: new Date().toISOString(),
            extractionMethod: 'fallback-manual'
          }
        };

        return {
          id: fileObj.id,
          fileName: fileObj.file.name,
          formData: fallbackFormData,
          htmlForm: generateHTMLForm(fallbackFormData, fileObj.file.name),
          json: JSON.stringify(fallbackFormData, null, 2)
        };
      }

      console.log('Creating EnhancedPDFFormExtractor instance');
      // Create extractor instance
      let extractor;
      try {
        extractor = new window.EnhancedPDFFormExtractor();
        console.log('EnhancedPDFFormExtractor created successfully');
      } catch (extractorError) {
        console.error('Failed to create extractor:', extractorError);
        throw new Error('Failed to initialize PDF extractor');
      }

      console.log('Calling extractFormFields...');
      // Extract form data from PDF
      const formData = await extractor.extractFormFields(fileObj.file);
      console.log('Form data extracted successfully:', formData.fields?.length || 0, 'fields');

      // Generate HTML form
      const htmlForm = generateHTMLForm(formData, fileObj.file.name);

      return {
        id: fileObj.id,
        fileName: fileObj.file.name,
        formData: formData,
        htmlForm: htmlForm,
        json: JSON.stringify(formData, null, 2)
      };

    } catch (error) {
      console.error(`Error in processSingleFile for ${fileObj.file.name}:`, error);

      // Enhanced error reporting
      if (error.message?.includes('PDF.js') || error.message?.includes('pdfjs')) {
        console.error('PDF.js library error:', error.message);
        throw new Error(`PDF.js library error: ${error.message}. Please check browser console for details.`);
      }

      throw new Error(`Failed to extract form data: ${error.message}`);
    }
  };

  // Generate HTML form from extracted data
  const generateHTMLForm = (formData, fileName) => {
    let html = `<!-- Generated from ${fileName} -->\n`;
    html += '<form class="generated-form" novalidate>\n';

    // Add hidden metadata fields
    html += `    <input type="hidden" name="source_file" value="${fileName}">\n`;
    html += `    <input type="hidden" name="processed_at" value="${new Date().toISOString()}">\n`;

    // Add form header
    html += '    <div class="form-header">\n';
    html += `        <h2>Form from ${fileName}</h2>\n`;
    html += '        <p class="form-description">Extracted form fields ready for customization</p>\n';
    html += '    </div>\n\n';

    // Add cards container
    html += '    <div class="cards-container">\n';

    // Each field gets its own card
    formData.fields.forEach((field, index) => {
      html += `        <div class="field-card">\n`;
      html += `            <h4>${field.label}</h4>\n`;
      html += generateFieldHTML(field, index);
      html += '        </div>\n';
    });

    html += '    </div>\n\n';

    // Add form actions
    html += '    <div class="form-actions">\n';
    html += '        <button type="submit" class="btn btn-primary">Submit Form</button>\n';
    html += '        <button type="reset" class="btn btn-secondary">Reset Form</button>\n';
    html += '    </div>\n';

    html += '</form>';

    return html;
  };

  // Generate field HTML
  const generateFieldHTML = (field) => {
    let html = '        <div class="form-group">\n';

    if (field.type === 'checkbox') {
      html += `            <label class="checkbox-label">\n`;
      html += `                <input type="checkbox" id="${field.id}" name="${field.id}" ${field.value ? 'checked' : ''} ${field.required ? 'required' : ''}>\n`;
      html += `                ${field.label}${field.required ? ' *' : ''}\n`;
      html += `            </label>\n`;
    } else if (field.type === 'radio') {
      html += `            <label>${field.label}${field.required ? ' *' : ''}</label>\n`;
      if (field.options && Array.isArray(field.options)) {
        field.options.forEach((option, optionIndex) => {
          html += `            <div class="radio-option">\n`;
          html += `                <input type="radio" id="${field.id}_${optionIndex}" name="${field.id}" value="${option.value}" ${field.value === option.value ? 'checked' : ''} ${field.required ? 'required' : ''}>\n`;
          html += `                <label for="${field.id}_${optionIndex}">${option.label}</label>\n`;
          html += `            </div>\n`;
        });
      }
    } else if (field.type === 'select') {
      html += `            <label for="${field.id}">${field.label}${field.required ? ' *' : ''}</label>\n`;
      html += `            <select id="${field.id}" name="${field.id}" class="form-control" ${field.required ? 'required' : ''}>\n`;
      if (field.options && Array.isArray(field.options)) {
        field.options.forEach(option => {
          html += `                <option value="${option.value}" ${field.value === option.value ? 'selected' : ''}>${option.label}</option>\n`;
        });
      }
      html += `            </select>\n`;
    } else if (field.type === 'textarea') {
      html += `            <label for="${field.id}">${field.label}${field.required ? ' *' : ''}</label>\n`;
      html += `            <textarea id="${field.id}" name="${field.id}" class="form-control" placeholder="${field.placeholder || ''}" ${field.required ? 'required' : ''}>${field.value || ''}</textarea>\n`;
    } else {
      // Regular input fields
      html += `            <label for="${field.id}">${field.label}${field.required ? ' *' : ''}</label>\n`;
      html += `            <input type="${field.type}" id="${field.id}" name="${field.id}" class="form-control" value="${field.value || ''}" placeholder="${field.placeholder || ''}" ${field.required ? 'required' : ''}`;
      if (field.min !== undefined) html += ` min="${field.min}"`;
      if (field.max !== undefined) html += ` max="${field.max}"`;
      html += '>\n';
    }

    html += '        </div>\n';
    return html;
  };

  // Download individual item
  const downloadItem = (type, content, fileName) => {
    const extension = type === 'html' ? '.html' : '.json';
    const mimeType = type === 'html' ? 'text/html' : 'application/json';

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.replace('.pdf', extension);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Preview generated form
  const previewForm = (formObj) => {
    const previewWindow = window.open('', '_blank');
    if (previewWindow) {
      previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Form Preview</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .field-card { margin: 10px 0; padding: 15px; border: 1px solid #ddd; border-radius: 8px; }
            .form-group { margin-bottom: 15px; }
            .form-control { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
            .checkbox-label { display: flex; align-items: center; }
            .radio-option { margin: 5px 0; }
            .form-actions { margin-top: 20px; text-align: center; }
            .btn { padding: 10px 20px; margin: 0 10px; border: none; border-radius: 4px; cursor: pointer; }
            .btn-primary { background-color: #007bff; color: white; }
            .btn-secondary { background-color: #6c757d; color: white; }
          </style>
        </head>
        <body>
          <h1>Form Preview: ${formObj.fileName}</h1>
          ${formObj.htmlForm}
        </body>
        </html>
      `);
      previewWindow.document.close();
    }
  };

  // Use generated form
  const useGeneratedForm = (formObj) => {
    // Add discipline information to the form object before passing it back
    const formWithDiscipline = {
      ...formObj,
      discipline_id: uploadDiscipline,
      discipline: disciplines.find(d => d.id === uploadDiscipline)
    };

    if (onFormGenerated) {
      onFormGenerated(formWithDiscipline);
    }
    onHide();
  };

  // Reset modal
  const resetModal = () => {
    setUploadedFiles([]);
    setIsProcessing(false);
    setProgress(0);
    setError(null);
    setGeneratedForms([]);
    setIsDragging(false);
  };

  // Handle modal close
  const handleClose = () => {
    resetModal();
    onHide();
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      size="lg"
      centered
      className="pdf-upload-modal"
      backdrop="static"
      keyboard={!isProcessing}
    >
      <Modal.Header closeButton={!isProcessing}>
        <Modal.Title className="text-black">
          <i className="bi bi-file-earmark-arrow-up me-2"></i>
          Upload PDF Forms for Processing
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        {/* Discipline Selection - Always Visible */}
        <Row className="mb-4">
          <Col md={6}>
            <Form.Group>
              <Form.Label className="text-primary fw-bold">
                <i className="bi bi-folder me-2"></i>Select Discipline *
              </Form.Label>
              <Form.Select
                value={uploadDiscipline}
                onChange={(e) => setUploadDiscipline(e.target.value)}
                className="form-select"
                disabled={isProcessing}
                required={disciplineRequired}
              >
                <option value="">
                  {disciplines.length === 0 ? 'Loading disciplines...' : 'Choose a discipline...'}
                </option>
                {disciplines.map((discipline) => (
                  <option key={discipline.id} value={discipline.id} className="text-dark">
                    {discipline.code} - {discipline.name}
                    {discipline.organization_name && ` (${discipline.organization_name})`}
                  </option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Forms will be created in the selected discipline folder
              </Form.Text>
            </Form.Group>
          </Col>
        </Row>

        {!isProcessing && uploadedFiles.length === 0 && (
          <div
            className={`upload-area ${isDragging ? 'dragover' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <i className="bi bi-cloud-upload" style={{ fontSize: '48px', marginBottom: '15px', color: '#FF6B35' }}></i>
            <h3>Upload PDF Forms</h3>
            <p>Drag and drop your filled PDF forms here, or click to browse</p>
            <Button variant="primary" className="upload-btn" disabled={!uploadDiscipline}>
              Select PDF Files
            </Button>
            <p className="text-muted small mt-2">Supported: PDF files up to 10MB</p>
            {!uploadDiscipline && disciplines.length > 0 && (
              <Alert variant="info" className="mt-3">
                <i className="bi bi-info-circle me-2"></i>
                Please select a discipline before uploading files.
              </Alert>
            )}
          </div>
        )}

        {uploadedFiles.length > 0 && (
          <div className="uploaded-files-section">

            <h4>Selected Files</h4>
            <ListGroup className="mb-3">
              {uploadedFiles.map((fileObj) => (
                <ListGroup.Item
                  key={fileObj.id}
                  className="d-flex justify-content-between align-items-center"
                >
                  <div>
                    <div className="file-info">
                      <i className="bi bi-file-earmark-pdf me-2 text-primary"></i>
                      <span className="fw-bold">{fileObj.name}</span>
                      <span className="text-muted ms-2">{fileObj.size}</span>
                    </div>
                    <div className="file-status mt-2">
                      <small className={`text-${fileObj.status === 'success' ? 'success' : fileObj.status === 'error' ? 'danger' : 'warning'}`}>
                        Status: {fileObj.status}
                        {fileObj.progress > 0 && ` (${fileObj.progress}%)`}
                      </small>
                    </div>
                  </div>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => removeFile(fileObj.id)}
                    disabled={isProcessing}
                  >
                    <i className="bi bi-x-circle"></i>
                  </Button>
                </ListGroup.Item>
              ))}
            </ListGroup>

            {!isProcessing && (
              <div className="text-center">
                {!uploadDiscipline && uploadedFiles.length > 0 && disciplines.length > 0 && (
                  <Alert variant="warning" className="mb-3">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    Please select a discipline before processing files.
                  </Alert>
                )}
                <Button
                  variant="success"
                  onClick={processFiles}
                  disabled={uploadedFiles.length === 0 || !uploadDiscipline || disciplines.length === 0}
                >
                  <i className="bi bi-arrow-right-circle me-2"></i>
                  Generate HTML Forms
                </Button>
              </div>
            )}
          </div>
        )}

        {isProcessing && (
          <div className="processing-section text-center">
            <i className="bi bi-gear-fill fa-spin me-2 fs-3 text-primary"></i>
            <h5>Processing PDF Files...</h5>
            <ProgressBar
              now={progress}
              label={`${Math.round(progress)}%`}
              className="mb-3"
              style={{ height: '25px' }}
            />
            <p className="text-muted">Extracting form fields and generating HTML...</p>
          </div>
        )}

        {generatedForms.length > 0 && (
          <div className="results-section">
            <h4 className="text-success mb-3">
              <i className="bi bi-check-circle-fill me-2"></i>
              Processing Complete
            </h4>

            {generatedForms.map((form) => (
              <Card key={form.id} className="mb-3">
                <Card.Header>
                  <div className="d-flex justify-content-between align-items-center">
                    <h6 className="mb-0">
                      <i className="bi bi-file-earmark-text me-2"></i>
                      {form.fileName}
                    </h6>
                    <div>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => previewForm(form)}
                        title="Preview generated form"
                      >
                        <i className="bi bi-eye"></i> Preview
                      </Button>
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        className="ms-1"
                        onClick={() => downloadItem('html', form.htmlForm, form.fileName)}
                        title="Download HTML"
                      >
                        <i className="bi bi-download"></i> HTML
                      </Button>
                      <Button
                        variant="outline-info"
                        size="sm"
                        className="ms-1"
                        onClick={() => useGeneratedForm(form)}
                        title="Use this form"
                      >
                        <i className="bi bi-check-circle"></i> Use Form
                      </Button>
                    </div>
                  </div>
                </Card.Header>
                <Card.Body>
                  <p className="text-muted small">
                    {form.formData.fields?.length || 0} form fields extracted
                    {form.formData.metadata?.extractionMethod && ` using ${form.formData.metadata.extractionMethod}`}
                  </p>
                </Card.Body>
              </Card>
            ))}
          </div>
        )}

        {error && (
          <Alert variant="danger" className="mt-3">
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </Alert>
        )}
      </Modal.Body>

      <Modal.Footer>
        <Button
          variant="secondary"
          onClick={handleClose}
          disabled={isProcessing}
        >
          Close
        </Button>
        {uploadedFiles.length > 0 && !isProcessing && (
          <Button
            variant="primary"
            onClick={() => processFiles()}
          >
            <i className="bi bi-gear me-2"></i>
            Process Files
          </Button>
        )}
      </Modal.Footer>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </Modal>
  );
};

export default PDFUploadModal;
