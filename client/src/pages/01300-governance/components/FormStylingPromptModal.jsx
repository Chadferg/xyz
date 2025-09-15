import React, { useState, useEffect, useRef } from "react";
import { Modal, Button, Card, Row, Col, Form, Badge, Alert, Tabs, Tab } from "react-bootstrap";
import EnhancePromptModal from "../../02050-information-technology/components/EnhancePromptModal/EnhancePromptModal.jsx";
import "./FormStylingPromptModal.css";

const FormStylingPromptModal = ({
  show = true,
  onClose,
  onApplyStyling,
  currentStyling = {}
}) => {
  const [stylingPrompts, setStylingPrompts] = useState([]);
  const [selectedPrompt, setSelectedPrompt] = useState("default");
  const [showEnhanceModal, setShowEnhanceModal] = useState(false);
  const [customSettings, setCustomSettings] = useState({
    primaryColor: "#FFA500",
    secondaryColor: "#E69500",
    backgroundColor: "#f8f9fa",
    textColor: "#333",
    borderColor: "#e9ecef",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    logoUrl: "",
    companyName: "",
    headerText: "",
    footerText: "",
    includeValidation: true,
    includeHoverEffects: true,
    responsiveDesign: true,
    useCards: true,
    useShadows: true,
    buttonStyle: "rounded"
  });

  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Pre-defined styling prompts
  const defaultPrompts = [
    {
      id: "business-professional",
      name: "Business Professional",
      description: "Clean, corporate styling with subtle branding",
      category: "business",
      prompt: `Generate professional business form styling with clean typography and corporate color scheme. Use subtle shadows, modern card layouts, and professional spacing. Include hover effects, smooth transitions, and mobile-responsive design.`,
      settings: {
        primaryColor: "#2c3e50",
        secondaryColor: "#34495e",
        backgroundColor: "#f8f9fa",
        textColor: "#2c3e50",
        fontFamily: "'Open Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        useCards: true,
        useShadows: true,
        buttonStyle: "professional"
      }
    },
    {
      id: "creative-modern",
      name: "Creative Modern",
      description: "Bold, creative design with vibrant colors",
      category: "creative",
      prompt: `Create vibrant, modern form styling with bold typography and creative layouts. Use gradient backgrounds, animations, and striking visual elements. Include innovative button designs and dynamic hover effects.`,
      settings: {
        primaryColor: "#ff6b6b",
        secondaryColor: "#4ecdc4",
        backgroundColor: "#ffffff",
        textColor: "#2d414e",
        fontFamily: "'Montserrat', sans-serif",
        useCards: true,
        useShadows: true,
        buttonStyle: "gradient"
      }
    },
    {
      id: "corporate-clean",
      name: "Corporate Clean",
      description: "Minimalist corporate design with maximum readability",
      category: "business",
      prompt: `Design ultra-clean, minimalist corporate form styling focused on readability and efficiency. Use white space effectively, high contrast for accessibility, and professional typography. Minimize visual clutter while maximizing usability.`,
      settings: {
        primaryColor: "#1a73e8",
        secondaryColor: "#4285f4",
        backgroundColor: "#ffffff",
        textColor: "#202124",
        fontFamily: "system-ui, -apple-system, sans-serif",
        useCards: false,
        useShadows: false,
        buttonStyle: "minimal"
      }
    },
    {
      id: "educational-friendly",
      name: "Educational Friendly",
      description: "Warm, approachable design for educational forms",
      category: "education",
      prompt: `Create warm, friendly educational form styling that's approachable and easy to understand. Use soft colors, clear instructions, and warm typography. Include helpful hints, progress indicators, and reassuring messaging.`,
      settings: {
        primaryColor: "#42a5f5",
        secondaryColor: "#90caf9",
        backgroundColor: "#fff3e0",
        textColor: "#1a237e",
        fontFamily: "'Roboto', sans-serif",
        useCards: true,
        useShadows: true,
        buttonStyle: "friendly"
      }
    },
    {
      id: "medical-professional",
      name: "Medical Professional",
      description: "Clean, sterile design for medical forms",
      category: "healthcare",
      prompt: `Design medical form styling with clean, sterile appearance suitable for healthcare organizations. Use clinical color schemes, clear field labels, and professional layout. Focus on data security and user comfort.`,
      settings: {
        primaryColor: "#1976d2",
        secondaryColor: "#42a5f5",
        backgroundColor: "#fafafa",
        textColor: "#263238",
        fontFamily: "'Nunito Sans', sans-serif",
        useCards: true,
        useShadows: false,
        buttonStyle: "professional"
      }
    }
  ];

  useEffect(() => {
    // Load user's saved prompts
    loadUserPrompts();
    // Apply current settings if provided
    if (Object.keys(currentStyling).length > 0) {
      setCustomSettings({ ...customSettings, ...currentStyling });
    }
  }, [currentStyling]);

  const loadUserPrompts = async () => {
    try {
      // Load user-customized prompts from database
      const response = await fetch('/api/agents/form-styling-prompts');
      if (response.ok) {
        const userPrompts = await response.json();
        setStylingPrompts([...defaultPrompts, ...userPrompts]);
      } else {
        setStylingPrompts(defaultPrompts);
      }
    } catch (error) {
      console.error('Failed to load styling prompts:', error);
      setStylingPrompts(defaultPrompts);
    }
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Create object URL for preview
      const logoUrl = URL.createObjectURL(file);
      setCustomSettings(prev => ({
        ...prev,
        logoUrl: logoUrl,
        logoFile: file
      }));

      // Store the original file for database upload
      console.log('Logo uploaded:', file.name, `( ${(file.size / 1024).toFixed(2)} KB)`);
    }
  };

  const removeLogo = () => {
    if (customSettings.logoUrl) {
      URL.revokeObjectURL(customSettings.logoUrl);
    }
    setCustomSettings(prev => ({
      ...prev,
      logoUrl: "",
      logoFile: undefined
    }));
  };

  const handleSettingChange = (setting, value) => {
    setCustomSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const selectPreset = (promptId) => {
    const prompt = stylingPrompts.find(p => p.id === promptId);
    setSelectedPrompt(promptId);

    if (prompt && prompt.settings) {
      setCustomSettings(prev => ({
        ...prev,
        ...prompt.settings
      }));
    }
  };

  const generatePrompt = () => {
    let prompt = `Generate custom HTML form styling with the following specifications:\n\n`;

    prompt += `## DESIGN SPECIFICATIONS\n`;
    prompt += `Primary Color: ${customSettings.primaryColor} (main buttons and accents)\n`;
    prompt += `Secondary Color: ${customSettings.secondaryColor} (hover states and secondary elements)\n`;
    prompt += `Background Color: ${customSettings.backgroundColor}\n`;
    prompt += `Text Color: ${customSettings.textColor}\n`;
    prompt += `Font Family: ${customSettings.fontFamily}\n`;
    prompt += `Border Color: ${customSettings.borderColor}\n\n`;

    prompt += `## LAYOUT OPTIONS\n`;
    prompt += `Use Cards: ${customSettings.useCards ? 'Yes' : 'No'}\n`;
    prompt += `Include Shadows: ${customSettings.useShadows ? 'Yes' : 'No'}\n`;
    prompt += `Responsive Design: ${customSettings.responsiveDesign ? 'Yes' : 'No'}\n`;
    prompt += `Button Style: ${customSettings.buttonStyle}\n\n`;

    prompt += `## INTERACTION FEATURES\n`;
    prompt += `Form Validation: ${customSettings.includeValidation ? 'Yes' : 'No'}\n`;
    prompt += `Hover Effects: ${customSettings.includeHoverEffects ? 'Yes' : 'No'}\n\n`;

    prompt += `## BRANDING ELEMENTS\n`;
    if (customSettings.companyName) {
      prompt += `Company Name: ${customSettings.companyName}\n`;
    }
    if (customSettings.headerText) {
      prompt += `Header Text: ${customSettings.headerText}\n`;
    }
    if (customSettings.footerText) {
      prompt += `Footer Text: ${customSettings.footerText}\n`;
    }
    prompt += `\n`;

    prompt += `## LOGO INTEGRATION\n`;
    if (customSettings.logoUrl) {
      prompt += `Logo: Include company logo at top of form\n`;
    }

    prompt += `\n## REQUIREMENTS\n`;
    prompt += `• Generate complete HTML document with embedded CSS\n`;
    prompt += `• Include <script> section with form validation\n`;
    prompt += `• Make form responsive and accessible\n`;
    prompt += `• Use modern CSS practices (flexbox, grid, CSS custom properties)\n`;
    prompt += `• Ensure form is professional and user-friendly\n`;

    return prompt;
  };

  const applyStyling = () => {
    const finalPrompt = generatePrompt();
    const stylingConfig = {
      ...customSettings,
      generatedPrompt: finalPrompt,
      selectedTemplate: selectedPrompt,
      timestamp: new Date().toISOString()
    };

    onApplyStyling(stylingConfig);
    onClose();
  };

  const saveStylingAsTemplate = async () => {
    const newTemplate = {
      name: `Custom ${new Date().toLocaleDateString()}`,
      description: `Custom styling with ${customSettings.buttonStyle} buttons`,
      category: "custom",
      prompt: generatePrompt(),
      settings: { ...customSettings },
      isCustom: true
    };

    try {
      setIsLoading(true);
      const response = await fetch('/api/agents/form-styling-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTemplate)
      });

      if (response.ok) {
        const savedTemplate = await response.json();
        setStylingPrompts(prev => [...prev, savedTemplate]);
        alert('Custom styling saved as template!');
      } else {
        alert('Failed to save template');
      }
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Error saving template');
    }
    setIsLoading(false);
  };

  const deleteTemplate = async (templateId) => {
    if (confirm('Are you sure you want to delete this template?')) {
      try {
        await fetch(`/api/agents/form-styling-prompts/${templateId}`, {
          method: 'DELETE'
        });

        setStylingPrompts(prev => prev.filter(t => t.id !== templateId));
        if (selectedPrompt === templateId) {
          setSelectedPrompt("default");
        }
      } catch (error) {
        console.error('Error deleting template:', error);
        alert('Failed to delete template');
      }
    }
  };

  return (
    <>
      <Modal
        show={show}
        onHide={onClose}
        size="xl"
        centered
        className="form-styling-prompt-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-palette me-2"></i>
            Customize Form Styling
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Tabs defaultActiveKey="presets" className="mb-4">
            {/* PRESETS TAB */}
            <Tab eventKey="presets" title="Style Presets">
              <Row>
                {stylingPrompts.map((preset) => (
                  <Col md={6} className="mb-3" key={preset.id}>
                    <Card
                      className={`preset-card ${selectedPrompt === preset.id ? 'selected' : ''}`}
                      onClick={() => selectPreset(preset.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <Card.Body>
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <h6 className="mb-0">{preset.name}</h6>
                          {preset.id === selectedPrompt &&
                            <Badge bg="primary">Selected</Badge>
                          }
                        </div>
                        <p className="text-muted small mb-2">{preset.description}</p>
                        <div className="preset-preview">
                          <div style={{
                            backgroundColor: preset.settings?.primaryColor,
                            width: '20px',
                            height: '20px',
                            borderRadius: '3px',
                            display: 'inline-block',
                            marginRight: '8px'
                          }}></div>
                          <small className="text-muted">{preset.category}</small>
                          {preset.isCustom && (
                            <Badge bg="info" className="float-end">Custom</Badge>
                          )}
                        </div>
                      </Card.Body>
                      {preset.isCustom && (
                        <Card.Footer className="p-2">
                          <Button
                            variant="outline-danger"
                            size="sm"
                            className="float-end"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTemplate(preset.id);
                            }}
                          >
                            Delete
                          </Button>
                        </Card.Footer>
                      )}
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tab>

            {/* CUSTOM STYLING TAB */}
            <Tab eventKey="custom" title="Custom Styling">
              <Row>
                <Col md={8}>
                  <Card>
                    <Card.Header>Visual Customizations</Card.Header>
                    <Card.Body>
                      {/* Color Settings */}
                      <Row className="mb-4">
                        <Col md={4}>
                          <Form.Group>
                            <Form.Label>Primary Color</Form.Label>
                            <Form.Control
                              type="color"
                              value={customSettings.primaryColor}
                              onChange={(e) => handleSettingChange('primaryColor', e.target.value)}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={4}>
                          <Form.Group>
                            <Form.Label>Secondary Color</Form.Label>
                            <Form.Control
                              type="color"
                              value={customSettings.secondaryColor}
                              onChange={(e) => handleSettingChange('secondaryColor', e.target.value)}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={4}>
                          <Form.Group>
                            <Form.Label>Background</Form.Label>
                            <Form.Control
                              type="color"
                              value={customSettings.backgroundColor}
                              onChange={(e) => handleSettingChange('backgroundColor', e.target.value)}
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      {/* Fonts */}
                      <Row className="mb-3">
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label>Font Family</Form.Label>
                            <Form.Select
                              value={customSettings.fontFamily}
                              onChange={(e) => handleSettingChange('fontFamily', e.target.value)}
                            >
                              <option value="'Segoe UI', sans-serif">Segoe UI (Modern)</option>
                              <option value="'Roboto', sans-serif">Roboto</option>
                              <option value="'Open Sans', sans-serif">Open Sans</option>
                              <option value="'Montserrat', sans-serif">Montserrat</option>
                              <option value="'Nunito Sans', sans-serif">Nunito Sans</option>
                              <option value="system-ui, sans-serif">System UI</option>
                            </Form.Select>
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label>Button Style</Form.Label>
                            <Form.Select
                              value={customSettings.buttonStyle}
                              onChange={(e) => handleSettingChange('buttonStyle', e.target.value)}
                            >
                              <option value="rounded">Rounded</option>
                              <option value="square">Square</option>
                              <option value="gradient">Gradient</option>
                              <option value="minimal">Minimal</option>
                              <option value="professional">Professional</option>
                            </Form.Select>
                          </Form.Group>
                        </Col>
                      </Row>

                      {/* Options */}
                      <Row className="mb-3">
                        <Col md={3}>
                          <Form.Check
                            type="checkbox"
                            label="Use Cards"
                            checked={customSettings.useCards}
                            onChange={(e) => handleSettingChange('useCards', e.target.checked)}
                          />
                        </Col>
                        <Col md={3}>
                          <Form.Check
                            type="checkbox"
                            label="Include Shadows"
                            checked={customSettings.useShadows}
                            onChange={(e) => handleSettingChange('useShadows', e.target.checked)}
                          />
                        </Col>
                        <Col md={3}>
                          <Form.Check
                            type="checkbox"
                            label="Form Validation"
                            checked={customSettings.includeValidation}
                            onChange={(e) => handleSettingChange('includeValidation', e.target.checked)}
                          />
                        </Col>
                        <Col md={3}>
                          <Form.Check
                            type="checkbox"
                            label="Hover Effects"
                            checked={customSettings.includeHoverEffects}
                            onChange={(e) => handleSettingChange('includeHoverEffects', e.target.checked)}
                          />
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>

                  <Card className="mt-3">
                    <Card.Header>Branding & Content</Card.Header>
                    <Card.Body>
                      <Row>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Company Name</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Your Company Name"
                              value={customSettings.companyName}
                              onChange={(e) => handleSettingChange('companyName', e.target.value)}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label>Header Text</Form.Label>
                            <Form.Control
                              type="text"
                              placeholder="Welcome to our form"
                              value={customSettings.headerText}
                              onChange={(e) => handleSettingChange('headerText', e.target.value)}
                            />
                          </Form.Group>
                        </Col>
                      </Row>

                      <Form.Group className="mb-3">
                        <Form.Label>Footer Text</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="© 2024 Your Company"
                          value={customSettings.footerText}
                          onChange={(e) => handleSettingChange('footerText', e.target.value)}
                        />
                      </Form.Group>

                      {/* Logo Upload */}
                      <Form.Group className="mb-3">
                        <Form.Label>Company Logo</Form.Label>
                        <div className="d-flex align-items-center">
                          <Button
                            variant="outline-secondary"
                            onClick={() => fileInputRef.current?.click()}
                            size="sm"
                          >
                            <i className="bi bi-upload me-2"></i>
                            Upload Logo
                          </Button>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            style={{ display: 'none' }}
                          />
                          {customSettings.logoUrl && (
                            <div className="ms-3 d-flex align-items-center">
                              <img
                                src={customSettings.logoUrl}
                                alt="Logo"
                                style={{ height: '30px', marginRight: '10px' }}
                              />
                              <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={removeLogo}
                              >
                                Remove
                              </Button>
                            </div>
                          )}
                        </div>
                      </Form.Group>
                    </Card.Body>
                  </Card>
                </Col>

                <Col md={4}>
                  <Card>
                    <Card.Header>Preview</Card.Header>
                    <Card.Body>
                      <Alert variant="info">
                        <small>Live preview of your form styling will appear here as you make changes.</small>
                      </Alert>
                    </Card.Body>
                  </Card>

                  <Card className="mt-3">
                    <Card.Header>Actions</Card.Header>
                    <Card.Body className="text-center">
                      <Button
                        variant="success"
                        className="w-100 mb-2"
                        onClick={applyStyling}
                        style={{ backgroundColor: '#FFA500', borderColor: '#FFA500' }}
                      >
                        <i className="bi bi-paint-bucket me-2"></i>
                        Apply Styling
                      </Button>

                      <Button
                        variant="outline-primary"
                        className="w-100 mb-2"
                        onClick={() => setShowEnhanceModal(true)}
                      >
                        <i className="bi bi-wand me-2"></i>
                        AI Enhancement
                      </Button>

                      <Button
                        variant="outline-secondary"
                        className="w-100"
                        onClick={saveStylingAsTemplate}
                        disabled={isLoading}
                      >
                        <i className="bi bi-save me-2"></i>
                        Save as Template
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Tab>

            {/* GENERATED PROMPT TAB */}
            <Tab eventKey="prompt" title="Generated Prompt">
              <Card>
                <Card.Header>Current Styling Prompt</Card.Header>
                <Card.Body>
                  <pre
                    style={{
                      background: '#f8f9fa',
                      padding: '15px',
                      borderRadius: '5px',
                      fontSize: '0.9em',
                      overflow: 'auto',
                      maxHeight: '400px'
                    }}
                  >
{generatePrompt()}
                  </pre>
                </Card.Body>
              </Card>
            </Tab>
          </Tabs>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={applyStyling}
            style={{ backgroundColor: '#FFA500', borderColor: '#FFA500' }}
          >
            <i className="bi bi-brush me-2"></i>
            Apply Form Styling
          </Button>
        </Modal.Footer>
      </Modal>

      {/* AI Enhancement Modal */}
      {showEnhanceModal && (
        <EnhancePromptModal
          show={showEnhanceModal}
          onClose={() => setShowEnhanceModal(false)}
          initialPrompt={generatePrompt()}
          onEnhance={(enhancedPrompt) => {
            console.log('Enhanced styling prompt:', enhancedPrompt);
            setShowEnhanceModal(false);
            // Apply the enhanced prompt
            onApplyStyling({
              ...customSettings,
              generatedPrompt: enhancedPrompt,
              enhancedWithAI: true
            });
            onClose();
          }}
        />
      )}
    </>
  );
};

export default FormStylingPromptModal;
