import React, { useState, useEffect } from "react";
import {
  getLLMConfigurations,
  saveLLMConfiguration,
  updateLLMConfiguration,
  deleteLLMConfiguration,
  testLLMConfiguration,
  updateDocumentTypeMappings,
} from "../../../services/llmConfigurationService.js";
import { defaultLLMConfigurations } from "../../../common/js/config/00200-ui-display-mappings.js";
import {
  Card,
  Form,
  Button,
  Alert,
  Row,
  Col,
  Badge,
  Spinner,
  InputGroup,
  Table,
  Accordion,
  Modal,
} from "react-bootstrap";

export const LLMSettingsPage = () => {
  const [llmConfigs, setLlmConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Handler functions for button actions
  const handleEdit = (configId) => {
    const config = llmConfigs.find((c) => c.id === configId);
    if (config) {
      setEditingConfig(config);
      setNewConfig({
        name: config.name,
        provider: config.provider,
        model: config.model,
        purposes: config.purposes || ["general"],
        documentTypes: config.documentTypes || [],
        apiKey: "••••••••••••••••", // Masked for security
      });
      setShowEditModal(true);
    }
  };

  const handleTest = async (configId) => {
    setMessage({
      type: "info",
      text: `Testing connection for configuration ${configId}...`,
    });

    try {
      await testLLMConfiguration(configId);
      setMessage({
        type: "success",
        text: `Connection test successful for configuration ${configId}!`,
      });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({
        type: "danger",
        text: `Connection test failed: ${error.message}`,
      });
      setTimeout(() => setMessage({ type: "", text: "" }), 5000);
    }
  };

  const handleDelete = async (configId) => {
    if (
      window.confirm("Are you sure you want to delete this LLM configuration?")
    ) {
      try {
        await deleteLLMConfiguration(configId);
        setLlmConfigs((prev) =>
          prev.filter((config) => config.id !== configId)
        );
        setMessage({
          type: "success",
          text: `Configuration deleted successfully!`,
        });
        setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      } catch (error) {
        setMessage({
          type: "danger",
          text: `Failed to delete configuration: ${error.message}`,
        });
      }
    }
  };

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [newConfig, setNewConfig] = useState({
    name: "",
    provider: "OpenAI",
    model: "gpt-3.5-turbo",
    apiKey: "",
    purposes: ["general"],
    documentTypes: [],
  });

  const availableModels = {
    OpenAI: ["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo"],
    Anthropic: ["claude-3-haiku", "claude-3-sonnet", "claude-3-opus"],
    Mistral: ["mistral-small", "mistral-medium", "mistral-large"],
    Google: ["gemini-pro", "gemini-ultra"],
    Meta: ["llama-2-7b", "llama-2-13b", "llama-2-70b"],
    Cohere: ["command", "command-r", "command-r-plus"],
  };

  const purposeOptions = [
    { id: "document-analysis", label: "Document Analysis & OCR" },
    { id: "chatbot", label: "Chatbot & Customer Support" },
    { id: "content-generation", label: "Content Generation" },
    { id: "code-assistance", label: "Code Review & Assistance" },
    { id: "data-extraction", label: "Data Extraction & Processing" },
    { id: "translation", label: "Translation Services" },
    { id: "summarization", label: "Document Summarization" },
    { id: "general", label: "General Purpose" },
    { id: "backup", label: "Backup/Fallback Model" },
  ];

  const documentTypeOptions = [
    {
      id: "contract",
      label: "Contracts",
      formats: ["pdf", "docx"],
      defaultFormat: "pdf",
    },
    {
      id: "invoice",
      label: "Invoices",
      formats: ["pdf", "jpg", "png"],
      defaultFormat: "pdf",
    },
    {
      id: "report",
      label: "Reports",
      formats: ["pdf", "docx", "pptx"],
      defaultFormat: "docx",
    },
    {
      id: "specification",
      label: "Specifications",
      formats: ["pdf", "docx", "json"],
      defaultFormat: "pdf",
    },
    {
      id: "drawing",
      label: "Drawings",
      formats: ["pdf", "jpg", "png", "dwg"],
      defaultFormat: "pdf",
    },
    {
      id: "email",
      label: "Emails",
      formats: ["eml", "msg", "json"],
      defaultFormat: "json",
    },
    {
      id: "presentation",
      label: "Presentations",
      formats: ["pptx", "pdf"],
      defaultFormat: "pptx",
    },
    {
      id: "json_data",
      label: "JSON Data",
      formats: ["json"],
      defaultFormat: "json",
    },
  ];

  const analysisTypeOptions = [
    { id: "ocr", label: "OCR Processing" },
    { id: "document_analysis", label: "Document Analysis" },
    { id: "metadata_extraction", label: "Metadata Extraction" },
    { id: "data_extraction", label: "Data Extraction" },
    { id: "summarization", label: "Summarization" },
    { id: "image_analysis", label: "Image Analysis" },
    { id: "classification", label: "Classification" },
    { id: "validation", label: "Validation" },
  ];

  const handleAddLLM = () => {
    setNewConfig({
      name: "",
      provider: "OpenAI",
      model: "gpt-3.5-turbo",
      apiKey: "",
    });
    setShowAddModal(true);
  };

  const handleSaveLLM = async () => {
    try {
      setSaving(true);
      const savedConfig = await saveLLMConfiguration(newConfig);

      // Update document type mappings if needed
      if (newConfig.documentTypes.length > 0) {
        await updateDocumentTypeMappings(
          savedConfig.id,
          newConfig.documentTypes
        );
      }

      setLlmConfigs([...llmConfigs, savedConfig]);
      setShowAddModal(false);
      setMessage({
        type: "success",
        text: "LLM configuration added successfully!",
      });
    } catch (error) {
      setMessage({
        type: "danger",
        text: `Failed to save configuration: ${error.message}`,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateLLM = async () => {
    try {
      setSaving(true);
      const updateData = {
        ...newConfig,
        // Only include API key if it's not the masked value
        ...(newConfig.apiKey !== "••••••••••••••••" && {
          api_key: newConfig.apiKey,
        }),
      };

      const updatedConfig = await updateLLMConfiguration(
        editingConfig.id,
        updateData
      );

      // Update document type mappings if needed
      if (newConfig.documentTypes.length > 0) {
        await updateDocumentTypeMappings(
          editingConfig.id,
          newConfig.documentTypes
        );
      }

      setLlmConfigs((prev) =>
        prev.map((config) =>
          config.id === editingConfig.id ? updatedConfig : config
        )
      );
      setShowEditModal(false);
      setEditingConfig(null);
      setMessage({
        type: "success",
        text: "LLM configuration updated successfully!",
      });
    } catch (error) {
      setMessage({
        type: "danger",
        text: `Failed to update configuration: ${error.message}`,
      });
    } finally {
      setSaving(false);
    }
  };

  // Fetch LLM configurations from API
  useEffect(() => {
    const fetchConfigs = async () => {
      try {
        const configs = await getLLMConfigurations();
        // Merge API configs with defaults, preferring API configs when IDs match
        const mergedConfigs = [
          ...defaultLLMConfigurations.filter(
            (defaultConfig) =>
              !configs.some((apiConfig) => apiConfig.id === defaultConfig.id)
          ),
          ...configs,
        ];
        setLlmConfigs(mergedConfigs);
      } catch (error) {
        // If API fails, use default configurations
        setLlmConfigs(defaultLLMConfigurations);
        setMessage({
          type: "warning",
          text: `Using default configurations: ${error.message}`,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchConfigs();
  }, []);

  if (loading) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "300px" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading LLM Configurations...</div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        "--primary-color": "#FFA500",
        "--secondary-color": "#FF8C00",
        "--text-color": "#1f2937",
        "--bg-color": "#f9fafb",
        "--card-bg": "#ffffff",
        "--border-color": "#e5e7eb",
        marginTop: "2rem",
        paddingTop: "1rem",
        paddingLeft: "2rem",
        paddingRight: "2rem",
        position: "relative",
        zIndex: 1,
      }}
    >
      <style>{`
        .settings-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
          transition: all 0.2s ease;
        }
        .settings-card:hover {
          box-shadow: 0 4px 6px rgba(0,0,0,0.03);
        }
        .settings-header {
          background: #FFA500;
          color: black;
          border-radius: 8px 8px 0 0;
        }
        .form-label {
          font-weight: 500;
          color: var(--text-color);
          margin-bottom: 8px;
        }
        .btn-primary {
          background: #FFA500;
          border-color: #FF8C00;
          color: #000000 !important;
        }
        .btn-primary:hover {
          background: #FF8C00;
          border-color: #FF8C00;
          color: #000000 !important;
        }
        /* Ensure all text is black */
        * {
          color: #000000 !important;
        }
        .text-muted {
          color: #6c757d !important;
        }
        .text-primary {
          color: #FFA500 !important;
        }
        .text-success {
          color: #28a745 !important;
        }
        .text-warning {
          color: #ffc107 !important;
        }
        .text-info {
          color: #17a2b8 !important;
        }
        .text-danger {
          color: #dc3545 !important;
        }
        .modal-body, .modal-header, .modal-footer {
          color: #000000 !important;
        }
        .form-control, .form-select {
          color: #000000 !important;
        }
        .table {
          color: #000000 !important;
        }
        .accordion-body {
          color: #000000 !important;
        }
        /* Lighten Bootstrap badge backgrounds for better readability */
        .badge.bg-secondary {
          background-color: #d6d8db !important;
        }
        .badge.bg-info {
          background-color: #b3e5fc !important;
        }
        .badge.bg-success {
          background-color: #c8e6c9 !important;
        }
        .badge.bg-warning {
          background-color: #fff3cd !important;
        }
      `}</style>

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 settings-card">
        <div>
          <h4
            className="mb-0"
            style={{
              color: "var(--text-color)",
              fontWeight: "600",
            }}
          >
            <i className="bi bi-robot me-2"></i>LLM Management
          </h4>
          <p className="mb-0 text-muted small">
            Manage and configure Large Language Model instances
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            variant="primary"
            title="Add a new LLM configuration"
            onClick={handleAddLLM}
          >
            <i className="bi bi-plus-circle me-2"></i>Add LLM
          </Button>
        </div>
      </div>

      {/* Status Messages */}
      {message.text && (
        <Alert
          variant={message.type}
          dismissible
          onClose={() => setMessage({ type: "", text: "" })}
          className="mb-4"
        >
          {message.text}
        </Alert>
      )}

      {/* Quick Stats Summary */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-robot fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total LLMs</h6>
            <h4 className="mb-0 text-primary">{llmConfigs.length}</h4>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Active</h6>
            <h4 className="mb-0 text-success">
              {llmConfigs.filter((c) => c.status === "active").length}
            </h4>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-pause-circle fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Standby</h6>
            <h4 className="mb-0 text-warning">
              {llmConfigs.filter((c) => c.status === "standby").length}
            </h4>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-graph-up fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">Total Requests</h6>
            <h4 className="mb-0 text-info">1,690</h4>
          </div>
        </Col>
      </Row>

      {/* Model Types Summary */}
      <Row className="g-4 mb-4">
        <Col md={12}>
          <div className="settings-card p-4">
            <h5 className="mb-3">
              <i className="bi bi-collection me-2"></i>Model Types Summary
            </h5>
            <Row className="g-3">
              {(() => {
                // Categorize models by their capabilities/types
                const getModelType = (config) => {
                  const model = config.model?.toLowerCase() || '';
                  const purposes = config.purposes || [];
                  
                  // Check for embeddings models
                  if (model.includes('embedding') || model.includes('ada') || purposes.includes('embeddings')) {
                    return 'embeddings';
                  }
                  // Check for image models
                  if (model.includes('dall-e') || model.includes('midjourney') || model.includes('stable-diffusion') || purposes.includes('image-generation')) {
                    return 'image';
                  }
                  // Check for voice/audio models
                  if (model.includes('whisper') || model.includes('tts') || model.includes('voice') || purposes.includes('voice') || purposes.includes('audio')) {
                    return 'voice';
                  }
                  // Check for code models
                  if (model.includes('codex') || model.includes('code') || purposes.includes('code-assistance')) {
                    return 'code';
                  }
                  // Default to language models
                  return 'language';
                };

                const typeCounts = llmConfigs.reduce((acc, config) => {
                  const type = getModelType(config);
                  acc[type] = (acc[type] || 0) + 1;
                  return acc;
                }, {});
                
                const typeConfig = {
                  'language': { icon: 'bi-chat-text', label: 'Language Models', color: 'text-primary' },
                  'embeddings': { icon: 'bi-vector-pen', label: 'Embeddings', color: 'text-success' },
                  'image': { icon: 'bi-image', label: 'Image Models', color: 'text-warning' },
                  'voice': { icon: 'bi-mic', label: 'Voice Models', color: 'text-info' },
                  'code': { icon: 'bi-code-slash', label: 'Code Models', color: 'text-secondary' }
                };

                return Object.entries(typeCounts).map(([type, count]) => {
                  const config = typeConfig[type];
                  return (
                    <Col md={2} key={type}>
                      <div className="text-center p-3 border rounded">
                        <i className={`${config.icon} fs-3 ${config.color} mb-2 d-block`}></i>
                        <h6 className="mb-1">{config.label}</h6>
                        <Badge bg="secondary">{count} model{count !== 1 ? 's' : ''}</Badge>
                      </div>
                    </Col>
                  );
                });
              })()}
            </Row>
          </div>
        </Col>
      </Row>

      {/* LLM Configurations Accordion */}
      <Accordion defaultActiveKey="0" className="mb-4">
        <Accordion.Item eventKey="0" className="settings-card">
          <Accordion.Header
            className="settings-header"
            style={{ textAlign: "center", justifyContent: "center" }}
          >
            <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
              <i className="bi bi-list-ul me-2"></i>Configured LLMs
            </h5>
          </Accordion.Header>
          <Accordion.Body>
            {/* Grid Header */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "1.8fr 1.2fr 1.8fr 2fr 1fr 1.2fr 1.2fr 1.8fr",
                gap: "1rem",
                padding: "1rem",
                backgroundColor: "#f8f9fa",
                borderBottom: "1px solid #dee2e6",
                fontWeight: "bold",
                fontSize: "14px",
                color: "#495057",
              }}
            >
              <div>Name</div>
              <div>Provider</div>
              <div>Model</div>
              <div>Purpose</div>
              <div>Status</div>
              <div>Usage</div>
              <div>Last Used</div>
              <div>Actions</div>
            </div>

            {/* Grid Body */}
            <div style={{ backgroundColor: "#ffffff" }}>
              {llmConfigs.map((config, index) => (
                <div
                  key={config.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "1.8fr 1.2fr 1.8fr 2fr 1fr 1.2fr 1.2fr 1.8fr",
                    gap: "1rem",
                    padding: "1rem",
                    borderBottom:
                      index < llmConfigs.length - 1
                        ? "1px solid #e9ecef"
                        : "none",
                    alignItems: "center",
                    minHeight: "60px",
                  }}
                >
                  <div style={{ fontWeight: "600", fontSize: "14px" }}>
                    {config.name}
                  </div>
                  <div>
                    <Badge bg="secondary">{config.provider}</Badge>
                  </div>
                  <div>
                    <code
                      className="small"
                      style={{
                        backgroundColor: "#f8f9fa",
                        padding: "0.25rem 0.5rem",
                        borderRadius: "4px",
                        border: "1px solid #e9ecef",
                      }}
                    >
                      {config.model}
                    </code>
                  </div>
                  <div className="d-flex flex-wrap gap-1">
                    {config.purposes?.map((purpose) => (
                      <Badge
                        key={purpose}
                        bg="info"
                        className="small"
                        style={{ fontSize: "11px" }}
                      >
                        {purposeOptions.find((p) => p.id === purpose)?.label ||
                          purpose}
                      </Badge>
                    ))}
                  </div>
                  <div>
                    <Badge
                      bg={config.status === "active" ? "success" : "warning"}
                    >
                      {config.status}
                    </Badge>
                  </div>
                  <div className="text-muted small">{config.usage}</div>
                  <div className="text-muted small">{config.lastUsed}</div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      title="Edit configuration"
                      onClick={() => handleEdit(config.id)}
                      style={{ fontSize: "12px", padding: "0.25rem 0.5rem" }}
                    >
                      <i className="bi bi-pencil"></i>
                    </Button>
                    <Button
                      variant="outline-success"
                      size="sm"
                      title="Test connection"
                      onClick={() => handleTest(config.id)}
                      style={{ fontSize: "12px", padding: "0.25rem 0.5rem" }}
                    >
                      <i className="bi bi-play-circle"></i>
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      title="Delete configuration"
                      onClick={() => handleDelete(config.id)}
                      style={{ fontSize: "12px", padding: "0.25rem 0.5rem" }}
                    >
                      <i className="bi bi-trash"></i>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      {/* Add LLM Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New LLM Configuration</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Configuration Name</Form.Label>
              <Form.Control
                type="text"
                value={newConfig.name}
                onChange={(e) =>
                  setNewConfig({ ...newConfig, name: e.target.value })
                }
                placeholder="e.g. Primary GPT-4"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Provider</Form.Label>
              <Form.Select
                value={newConfig.provider}
                onChange={(e) =>
                  setNewConfig({
                    ...newConfig,
                    provider: e.target.value,
                    model: availableModels[e.target.value][0],
                  })
                }
              >
                {Object.keys(availableModels).map((provider) => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Model</Form.Label>
              <Form.Select
                value={newConfig.model}
                onChange={(e) =>
                  setNewConfig({ ...newConfig, model: e.target.value })
                }
              >
                {availableModels[newConfig.provider]?.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Purposes</Form.Label>
              <div className="d-flex flex-wrap gap-3">
                {purposeOptions.map((purpose) => (
                  <Form.Check
                    key={purpose.id}
                    type="checkbox"
                    id={`purpose-${purpose.id}`}
                    label={purpose.label}
                    checked={newConfig.purposes.includes(purpose.id)}
                    onChange={(e) => {
                      const newPurposes = e.target.checked
                        ? [...newConfig.purposes, purpose.id]
                        : newConfig.purposes.filter((p) => p !== purpose.id);
                      setNewConfig({ ...newConfig, purposes: newPurposes });
                    }}
                  />
                ))}
              </div>
              <Form.Text className="text-muted">
                Select all purposes this LLM will be used for
              </Form.Text>
            </Form.Group>

            {newConfig.purposes.includes("document-analysis") && (
              <Form.Group className="mb-3">
                <Form.Label>Document Type Mappings</Form.Label>
                <div className="border p-3 rounded">
                  <h6 className="mb-3">OCR & Document Analysis</h6>
                  <Table striped bordered>
                    <thead>
                      <tr>
                        <th>Document Type</th>
                        <th>Analysis Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documentTypeOptions.map((docType) => (
                        <tr key={docType.id}>
                          <td>
                            <Form.Check
                              type="checkbox"
                              label={docType.label}
                              checked={newConfig.documentTypes.some(
                                (dt) => dt.document_type === docType.id
                              )}
                              onChange={(e) => {
                                const newDocTypes = e.target.checked
                                  ? [
                                      ...newConfig.documentTypes,
                                      {
                                        document_type: docType.id,
                                        analysis_type: "ocr",
                                      },
                                    ]
                                  : newConfig.documentTypes.filter(
                                      (dt) => dt.document_type !== docType.id
                                    );
                                setNewConfig({
                                  ...newConfig,
                                  documentTypes: newDocTypes,
                                });
                              }}
                            />
                          </td>
                          <td>
                            {newConfig.documentTypes.some(
                              (dt) => dt.document_type === docType.id
                            ) && (
                              <div className="d-flex flex-column gap-2">
                                <Form.Select
                                  value={
                                    newConfig.documentTypes.find(
                                      (dt) => dt.document_type === docType.id
                                    )?.analysis_type || "ocr"
                                  }
                                  onChange={(e) => {
                                    const updatedDocTypes =
                                      newConfig.documentTypes.map((dt) =>
                                        dt.document_type === docType.id
                                          ? {
                                              ...dt,
                                              analysis_type: e.target.value,
                                            }
                                          : dt
                                      );
                                    setNewConfig({
                                      ...newConfig,
                                      documentTypes: updatedDocTypes,
                                    });
                                  }}
                                >
                                  {analysisTypeOptions.map((type) => (
                                    <option key={type.id} value={type.id}>
                                      {type.label}
                                    </option>
                                  ))}
                                </Form.Select>
                                <Form.Select
                                  value={
                                    newConfig.documentTypes.find(
                                      (dt) => dt.document_type === docType.id
                                    )?.file_format || docType.defaultFormat
                                  }
                                  onChange={(e) => {
                                    const updatedDocTypes =
                                      newConfig.documentTypes.map((dt) =>
                                        dt.document_type === docType.id
                                          ? {
                                              ...dt,
                                              file_format: e.target.value,
                                            }
                                          : dt
                                      );
                                    setNewConfig({
                                      ...newConfig,
                                      documentTypes: updatedDocTypes,
                                    });
                                  }}
                                >
                                  {docType.formats.map((format) => (
                                    <option key={format} value={format}>
                                      {format.toUpperCase()}
                                    </option>
                                  ))}
                                </Form.Select>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Form.Group>
            )}

            <Form.Group className="mb-3">
              <Form.Label>API Key</Form.Label>
              <Form.Control
                type="password"
                value={newConfig.apiKey}
                onChange={(e) =>
                  setNewConfig({ ...newConfig, apiKey: e.target.value })
                }
                placeholder="Enter API key"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSaveLLM}>
            Save Configuration
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit LLM Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit LLM Configuration</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Configuration Name</Form.Label>
              <Form.Control
                type="text"
                value={newConfig.name}
                onChange={(e) =>
                  setNewConfig({ ...newConfig, name: e.target.value })
                }
                placeholder="e.g. Primary GPT-4"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Provider</Form.Label>
              <Form.Select
                value={newConfig.provider}
                onChange={(e) =>
                  setNewConfig({
                    ...newConfig,
                    provider: e.target.value,
                    model: availableModels[e.target.value][0],
                  })
                }
              >
                {Object.keys(availableModels).map((provider) => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Model</Form.Label>
              <Form.Select
                value={newConfig.model}
                onChange={(e) =>
                  setNewConfig({ ...newConfig, model: e.target.value })
                }
              >
                {availableModels[newConfig.provider]?.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Purposes</Form.Label>
              <div className="d-flex flex-wrap gap-3">
                {purposeOptions.map((purpose) => (
                  <Form.Check
                    key={purpose.id}
                    type="checkbox"
                    id={`purpose-${purpose.id}`}
                    label={purpose.label}
                    checked={newConfig.purposes.includes(purpose.id)}
                    onChange={(e) => {
                      const newPurposes = e.target.checked
                        ? [...newConfig.purposes, purpose.id]
                        : newConfig.purposes.filter((p) => p !== purpose.id);
                      setNewConfig({ ...newConfig, purposes: newPurposes });
                    }}
                  />
                ))}
              </div>
              <Form.Text className="text-muted">
                Select all purposes this LLM will be used for
              </Form.Text>
            </Form.Group>

            {newConfig.purposes.includes("document-analysis") && (
              <Form.Group className="mb-3">
                <Form.Label>Document Type Mappings</Form.Label>
                <div className="border p-3 rounded">
                  <h6 className="mb-3">OCR & Document Analysis</h6>
                  <Table striped bordered>
                    <thead>
                      <tr>
                        <th>Document Type</th>
                        <th>Analysis Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documentTypeOptions.map((docType) => (
                        <tr key={docType.id}>
                          <td>
                            <Form.Check
                              type="checkbox"
                              label={docType.label}
                              checked={newConfig.documentTypes.some(
                                (dt) => dt.document_type === docType.id
                              )}
                              onChange={(e) => {
                                const newDocTypes = e.target.checked
                                  ? [
                                      ...newConfig.documentTypes,
                                      {
                                        document_type: docType.id,
                                        analysis_type: "ocr",
                                      },
                                    ]
                                  : newConfig.documentTypes.filter(
                                      (dt) => dt.document_type !== docType.id
                                    );
                                setNewConfig({
                                  ...newConfig,
                                  documentTypes: newDocTypes,
                                });
                              }}
                            />
                          </td>
                          <td>
                            {newConfig.documentTypes.some(
                              (dt) => dt.document_type === docType.id
                            ) && (
                              <Form.Select
                                value={
                                  newConfig.documentTypes.find(
                                    (dt) => dt.document_type === docType.id
                                  )?.analysis_type || "ocr"
                                }
                                onChange={(e) => {
                                  const updatedDocTypes =
                                    newConfig.documentTypes.map((dt) =>
                                      dt.document_type === docType.id
                                        ? {
                                            ...dt,
                                            analysis_type: e.target.value,
                                          }
                                        : dt
                                    );
                                  setNewConfig({
                                    ...newConfig,
                                    documentTypes: updatedDocTypes,
                                  });
                                }}
                              >
                                {analysisTypeOptions.map((type) => (
                                  <option key={type.id} value={type.id}>
                                    {type.label}
                                  </option>
                                ))}
                              </Form.Select>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Form.Group>
            )}

            <Form.Group className="mb-3">
              <Form.Label>API Key</Form.Label>
              <Form.Control
                type="password"
                value={newConfig.apiKey}
                onChange={(e) =>
                  setNewConfig({ ...newConfig, apiKey: e.target.value })
                }
                placeholder="Leave unchanged or enter new API key"
              />
              <Form.Text className="text-muted">
                Leave as •••••••••••••••• to keep existing API key unchanged
              </Form.Text>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateLLM}>
            Update Configuration
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};
