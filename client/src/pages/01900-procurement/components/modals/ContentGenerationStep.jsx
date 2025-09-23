import React, { useState } from 'react';
import { Card, Button, Spinner, Alert, Row, Col } from 'react-bootstrap';
import { Wand2, Copy, Download, CheckCircle } from 'lucide-react';
import scopeOfWorkGenerationService from '../../../../services/scopeOfWorkGenerationService.js';

/**
 * Content Generation Step Component for SOW Wizard
 * Handles AI-powered content generation with magic wand functionality
 */
function ContentGenerationStep({ formData, onFormDataChange, selectedTemplate, isGenerating, error, success, onGenerate }) {
  // ============================================================================
  // VERBOSE LOGGING FOR COMPONENT INITIALIZATION
  // ============================================================================
  console.log('🔧 [ContentGenerationStep] Component initialized with props:', {
    selectedTemplate: selectedTemplate ? selectedTemplate.name : 'No template',
    isGenerating,
    formDataTitle: formData.title || 'No title',
    formDataDescriptionLength: formData.description ? formData.description.length : 0
  });

  const [activeSection, setActiveSection] = useState('details');
  const [copySuccess, setCopySuccess] = useState(null);

  const handleInputChange = (e) => {
    console.log('📝 [ContentGenerationStep] Input change detected:', {
      field: e.target.name,
      valueLength: e.target.value.length
    });
    const { name, value } = e.target;
    onFormDataChange(prev => ({ ...prev, [name]: value }));
  };

  // Copy functionality
  const handleCopyToClipboard = async (content, successMessage) => {
    try {
      console.log('📋 [Copy] Attempting to copy content to clipboard...');
      await navigator.clipboard.writeText(content);
      setCopySuccess(successMessage);
      setTimeout(() => setCopySuccess(null), 3000);
      console.log('✅ [Copy] Content successfully copied to clipboard');
    } catch (error) {
      console.error('❌ [Copy] Failed to copy to clipboard:', error);
      // Fallback method for older browsers
      try {
        const textArea = document.createElement('a');
        textArea.value = content;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopySuccess(successMessage);
        setTimeout(() => setCopySuccess(null), 3000);
        console.log('✅ [Copy] Content successfully copied using fallback method');
      } catch (fallbackError) {
        console.error('❌ [Copy] Fallback copy method also failed:', fallbackError);
        setCopySuccess('Failed to copy to clipboard. Please select and copy manually.');
        setTimeout(() => setCopySuccess(null), 5000);
      }
    }
  };

  // Download functionality
  const handleDownloadContent = (content, filename) => {
    try {
      console.log('📥 [Download] Attempting to download content...');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none'; // Hide the link
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setCopySuccess('Content downloaded successfully!');
      setTimeout(() => setCopySuccess(null), 3000);
      console.log('✅ [Download] Content successfully downloaded');
    } catch (error) {
      console.error('❌ [Download] Failed to download content:', error);
      setCopySuccess('Failed to download content.');
      setTimeout(() => setCopySuccess(null), 3000);
    }
  };

  const sections = [
    { id: 'details', label: 'Basic Details', icon: React.createElement('span', {className: 'me-2'}, '👤') },
    { id: 'requirements', label: 'Requirements', icon: React.createElement('span', {className: 'me-2'}, '🏢') },
    { id: 'line_items', label: 'Line Items', icon: React.createElement('span', {className: 'me-2'}, '🏷️') },
    { id: 'context', label: 'Context & References', icon: React.createElement('span', {className: 'me-2'}, '📄') },
    { id: 'schedule', label: 'Schedule & Timeline', icon: React.createElement('span', {className: 'me-2'}, '📅') }
  ];

  return (
    <div>
      <div className="mb-4">
        <h4 className="mb-3">
          <Wand2 size={24} className="text-warning me-2" />
          Generate Content with AI
        </h4>
        <p className="text-muted">
          Using template "<strong>{selectedTemplate?.name || 'Standard Template'}</strong>", we'll help generate comprehensive SOW content with AI assistance.
          Fill in the key details below and let AI do the rest!
        </p>
      </div>

      {/* Display Error and Success Messages */}
      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" className="mb-3">
          {success}
        </Alert>
      )}
      {copySuccess && (
        <Alert variant="info" className="mb-3">
          {copySuccess}
        </Alert>
      )}

      {/* Basic Info Card */}
      <Card className="border-success mb-4">
        <Card.Header>
          <h6 className="mb-0 text-success">
            <CheckCircle size={16} className="me-2" />
            Current SOW Setup
          </h6>
        </Card.Header>
        <Card.Body>
          <Row className="g-2">
            <Col md={6}>
              <strong>Title:</strong><br />
              {formData.title || <span className="text-muted">Not set</span>}
            </Col>
            <Col md={6}>
              <strong>Type:</strong><br />
              {formData.scope_type || <span className="text-muted">Not set</span>}
            </Col>
            <Col md={12}>
              <strong>Description:</strong><br />
              {formData.description ?
                (formData.description.length > 100 ?
                  formData.description.substring(0, 100) + '...' :
                  formData.description
                ) :
                <span className="text-muted">No description provided</span>
              }
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Enhanced Description Input */}
      <Card className="mb-4">
        <Card.Header>
          <h6 className="mb-0">
            📝 Enhance Your Description (Optional but Recommended)
          </h6>
        </Card.Header>
        <Card.Body>
          <p className="text-muted small mb-3">
            Provide more details to help AI generate better content. Include objectives, specific deliverables, constraints, budget information, or special requirements.
          </p>
          <textarea
            className="form-control"
            rows={4}
            name="additional_context"
            value={formData.additional_context || ''}
            onChange={handleInputChange}
            placeholder="Add more context for better AI results...&#10;&#10;Example:&#10;• This procurement is for Phase 1 of our facility expansion&#10;• Budget ceiling is $500,000&#10;• Must be completed by Q4 2024&#10;• Equipment must integrate with existing control systems&#10;• Training for 12 operators is required"
          />
        </Card.Body>
      </Card>

      {/* AI Generation Button */}
      <div className="text-center">
        <Button
          size="lg"
          variant="warning"
          onClick={onGenerate}
          disabled={isGenerating || !formData.title || !formData.description}
          className="px-5 py-3 shadow-sm"
        >
          {isGenerating ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Generating Content with AI...
            </>
          ) : (
            <>
              <Wand2 size={20} className="me-2" />
              Generate Content with Magic Wand
            </>
          )}
        </Button>
        {(!formData.title || !formData.description) && (
          <div className="text-muted small mt-2">
            Please fill in the SOW title and description first
          </div>
        )}
      </div>

      {/* Tips Alert */}
      <Alert variant="info" className="mt-3">
        <div className="d-flex">
          <Wand2 size={20} className="me-3 text-info" />
          <div>
            <strong>AI Enhancement Tips:</strong>
            <ul className="mb-0 mt-2">
              <li>The more detailed your description, the better the AI results</li>
              <li>AI will generate a complete professional SOW with proper formatting</li>
              <li>The generated content will maintain consistency with procurement best practices</li>
              <li>You can always edit the generated content before final approval</li>
            </ul>
          </div>
        </div>
      </Alert>

      {/* AI Generated Content Display */}
      {formData.content && (
        <Card className="mt-4 border-success">
          <Card.Header>
            <h6 className="mb-0 text-success">
              <Wand2 size={16} className="me-2" />
              AI Generated Scope of Work Content
            </h6>
          </Card.Header>
          <Card.Body>
            <Alert variant="success" className="mb-3">
              <CheckCircle size={14} className="me-2" />
              AI-generated content successfully created! Review it below or proceed to final step.
            </Alert>
            <div
              className="bg-light p-4 rounded border"
              style={{
                maxHeight: '400px',
                overflow: 'auto',
                whiteSpace: 'pre-wrap',
                fontFamily: 'monospace',
                fontSize: '14px',
                lineHeight: '1.5'
              }}
            >
              {formData.content.split('\n').map((line, i) => (
                <div key={i} className={
                  line.startsWith('##') ? 'fw-bold text-primary mb-2 mt-3' :
                  line.trim() === '' ? 'mb-1' :
                  'text-dark'
                }>
                  {line}
                </div>
              ))}
            </div>
            <div className="text-start mt-3 border-top pt-3">
              <div className="d-flex align-items-center justify-content-between flex-wrap">
                <small className="text-muted mb-2 mb-md-0">
                  Click "Next Step" to proceed to final review, or regenerate content as needed.
                </small>
                <div className="d-flex gap-2 flex-wrap">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => handleCopyToClipboard(formData.content, "Content copied to clipboard successfully!")}
                    disabled={!formData.content}
                  >
                    <Copy size={14} className="me-1" />
                    Copy
                  </Button>
                  <Button
                    variant="outline-success"
                    size="sm"
                    onClick={() => {
                      const filename = `${formData.title || 'Scope-of-Work'}.txt`;
                      handleDownloadContent(formData.content, filename);
                    }}
                    disabled={!formData.content}
                  >
                    <Download size={14} className="me-1" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}

export default ContentGenerationStep;
