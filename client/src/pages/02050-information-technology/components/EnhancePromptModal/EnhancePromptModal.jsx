import React, { useState, useEffect, useRef } from "react";
import { Modal, Button, Card, Row, Col, Form } from "react-bootstrap";
import { useModal } from "@components/modal/context/00170-ModalProvider.js";
import "./EnhancePromptModal.css";

const EnhancePromptModal = ({
  show = true,
  onClose,
  initialPrompt,
  onEnhance,
}) => {
  // If initialPrompt is an object, extract the content
  const promptContent =
    typeof initialPrompt === "object" ? initialPrompt.content : initialPrompt;
  const { hideModal } = useModal();
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [manualInput, setManualInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [urls, setUrls] = useState([]);
  const [newUrl, setNewUrl] = useState("");
  const [selectedResource, setSelectedResource] = useState({
    type: "equipment",
    id: "",
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    // Load templates from API
    fetch("/api/prompts/templates")
      .then((res) => res.json())
      .then((data) => setTemplates(data))
      .catch(console.error);
  }, []);

  const generateSuggestions = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/prompts/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptContent }),
      });
      const data = await response.json();
      setAiSuggestions(data.suggestions);
    } catch (error) {
      console.error("AI enhancement failed:", error);
    }
    setIsLoading(false);
  };

  const handleFileAttach = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setAttachedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const addUrl = () => {
    if (newUrl.trim()) {
      setUrls((prev) => [...prev, newUrl.trim()]);
      setNewUrl("");
    }
  };

  const removeUrl = (index) => {
    setUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    let enhancedPrompt = promptContent;

    // Add template if selected
    if (selectedTemplate) {
      enhancedPrompt += `\n\nTemplate: ${selectedTemplate}`;
    }

    // Add manual input
    if (manualInput) {
      enhancedPrompt += `\n\nManual Context: ${manualInput}`;
    }

    // Add AI suggestions
    if (aiSuggestions.length > 0) {
      enhancedPrompt += `\n\nAI Suggestions:\n${aiSuggestions.join("\n")}`;
    }

    // Add URLs
    if (urls.length > 0) {
      enhancedPrompt += `\n\nReference URLs:\n${urls.map((url, i) => `${i + 1}. ${url}`).join("\n")}`;
    }

    // Add file references
    if (attachedFiles.length > 0) {
      enhancedPrompt += `\n\nAttached Files:\n${attachedFiles.map((file, i) => `${i + 1}. ${file.name} (${(file.size / 1024).toFixed(2)} KB)`).join("\n")}`;
    }

    onEnhance(enhancedPrompt);
    onClose ? onClose() : hideModal();
  };

  return (
    <Modal
      show={show}
      onHide={onClose || hideModal}
      size="xl"
      centered
      className="enhance-prompt-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="bi bi-magic me-2"></i>
          Enhance Prompt
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Row>
          <Col md={4}>
            <Card className="h-100">
              <Card.Header>AI Suggestions</Card.Header>
              <Card.Body>
                {isLoading ? (
                  <div className="text-center">
                    <div
                      className="spinner-border text-orange"
                      role="status"
                    ></div>
                  </div>
                ) : (
                  <>
                    {aiSuggestions.map((suggestion, index) => (
                      <div key={index} className="suggestion-item mb-2">
                        <span className="badge bg-secondary me-2">
                          {suggestion.storage_service?.toUpperCase() ||
                            "SYSTEM"}
                        </span>
                        {suggestion.content}
                      </div>
                    ))}
                    <Button
                      variant="primary"
                      onClick={generateSuggestions}
                      className="w-100 mt-2"
                    >
                      Generate Suggestions
                    </Button>
                  </>
                )}
              </Card.Body>
            </Card>
          </Col>

          <Col md={8}>
            <Card className="h-100">
              <Card.Header>Manual Enhancements</Card.Header>
              <Card.Body>
                <Form.Group className="mb-3">
                  <Form.Label>Resource Type</Form.Label>
                  <Form.Select
                    value={selectedResource.type}
                    onChange={(e) =>
                      setSelectedResource((prev) => ({
                        ...prev,
                        type: e.target.value,
                      }))
                    }
                  >
                    <option value="equipment">Equipment</option>
                    <option value="material">Materials</option>
                    <option value="service">Services</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>
                    Select{" "}
                    {selectedResource.type.charAt(0).toUpperCase() +
                      selectedResource.type.slice(1)}
                  </Form.Label>
                  <Form.Select
                    value={selectedResource.id}
                    onChange={(e) =>
                      setSelectedResource((prev) => ({
                        ...prev,
                        id: e.target.value,
                      }))
                    }
                  >
                    <option value="">Choose {selectedResource.type}...</option>
                    {templates.map((resource) => (
                      <option key={resource.id} value={resource.id}>
                        {resource.name} - {resource.specifications}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group>
                  <Form.Label>Custom Context</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder="Add custom context..."
                  />
                </Form.Group>

                {/* File Attachment Section */}
                <Form.Group className="mt-3">
                  <Form.Label>Attach Files</Form.Label>
                  <div className="d-flex align-items-center">
                    <Button
                      variant="outline-secondary"
                      onClick={handleFileAttach}
                      size="sm"
                    >
                      Attach Files
                    </Button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      multiple
                      style={{ display: "none" }}
                    />
                    <span className="ms-2 text-muted">
                      {attachedFiles.length} file(s) selected
                    </span>
                  </div>

                  {/* File List */}
                  {attachedFiles.length > 0 && (
                    <div className="mt-2">
                      <ul className="list-group">
                        {attachedFiles.map((file, index) => (
                          <li
                            key={index}
                            className="list-group-item d-flex justify-content-between align-items-center"
                          >
                            <span>
                              {file.name} ({(file.size / 1024).toFixed(2)} KB)
                            </span>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => removeFile(index)}
                            >
                              Remove
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Form.Group>

                {/* URL Section */}
                <Form.Group className="mt-3">
                  <Form.Label>Add URLs</Form.Label>
                  <div className="d-flex">
                    <Form.Control
                      type="url"
                      value={newUrl}
                      onChange={(e) => setNewUrl(e.target.value)}
                      placeholder="https://example.com"
                    />
                    <Button
                      variant="outline-secondary"
                      onClick={addUrl}
                      className="ms-2"
                    >
                      Add
                    </Button>
                  </div>

                  {/* URL List */}
                  {urls.length > 0 && (
                    <div className="mt-2">
                      <ul className="list-group">
                        {urls.map((url, index) => (
                          <li
                            key={index}
                            className="list-group-item d-flex justify-content-between align-items-center"
                          >
                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {url}
                            </a>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => removeUrl(index)}
                            >
                              Remove
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Form.Group>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onClose || hideModal}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={
            !manualInput && !selectedTemplate && aiSuggestions.length === 0
          }
        >
          Apply Enhancements
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

/**
 * @fileoverview Implements prompt enhancement functionality per docs/1300_00220_DOCUMENT_MANAGEMENT_IMPLEMENTATION_PLAN.md
 * @version 1.0.0
 * @requires react
 * @requires react-bootstrap
 * @requires @components/modal/context/00170-ModalProvider
 * @see {@link 1300_02050_MASTER_GUIDE.md} for parent page documentation
 */
export default EnhancePromptModal;
