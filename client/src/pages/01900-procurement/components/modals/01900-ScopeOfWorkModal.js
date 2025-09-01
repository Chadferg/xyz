import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  Button,
  Form,
  Table,
  Card,
  Badge,
  Alert,
  Spinner,
} from "react-bootstrap";
import { useModal } from "@components/modal/hooks/00170-useModal.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const ScopeOfWorkModal = ({ show, onHide, modalTitle, triggerPage }) => {
  
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [scopes, setScopes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    project_id: "",
    status: "draft",
    priority: "medium",
    estimated_cost: "",
    target_completion_date: "",
    assigned_to: "",
    scope_type: "purchase_order",
  });
  const [editingId, setEditingId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  // Prompt enhancement state
  const [showEnhanceModal, setShowEnhanceModal] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [manualInput, setManualInput] = useState("");
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [urls, setUrls] = useState([]);
  const [newUrl, setNewUrl] = useState("");
  const [selectedResource, setSelectedResource] = useState({
    type: "equipment",
    id: "",
  });
  const [equipment, setEquipment] = useState([]);
  const [selectedEquipment, setSelectedEquipment] = useState([]);
  const fileInputRef = useRef(null);

  // Initialize Supabase client
  useEffect(() => {
    const initializeClient = async () => {
      try {
        const client = await supabaseClientModule.getSupabase();
        setSupabaseClient(client);
      } catch (error) {
        console.error("[ScopeOfWorkModal] Error initializing Supabase:", error);
        setError("Failed to initialize database connection");
      }
    };

    initializeClient();
  }, []);

  // Fetch data when modal opens
  useEffect(() => {
    if (show && supabaseClient) {
      fetchScopes();
      fetchProjects();
      fetchUsers();
    }
  }, [show, supabaseClient]);

  // Load templates and equipment when enhancement modal opens
  useEffect(() => {
    if (showEnhanceModal) {
      // Load templates from API
      fetch("/api/prompts/templates")
        .then((res) => res.json())
        .then((data) => {
          // Ensure data is an array before setting state
          if (Array.isArray(data)) {
            setTemplates(data);
          } else {
            console.warn("[ScopeOfWorkModal] Templates data is not an array:", typeof data, data);
            setTemplates([]);
          }
        })
        .catch((error) => {
          console.error("[ScopeOfWorkModal] Error loading templates:", error);
        });

      // Load equipment from API
      const fetchEquipment = async () => {
        try {
          const response = await fetch("/api/procurement/equipment");
          if (response.ok) {
            const data = await response.json();
            setEquipment(Array.isArray(data.data) ? data.data : []);
          } else {
            console.error("[ScopeOfWorkModal] Error loading equipment:", response.status);
            setEquipment([]);
          }
        } catch (error) {
          console.error("[ScopeOfWorkModal] Error loading equipment:", error);
          setEquipment([]);
        }
      };

      fetchEquipment();
    }
  }, [showEnhanceModal]);

  const fetchScopes = async () => {
    if (!supabaseClient) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabaseClient
        .from("scope_of_work")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setScopes(data || []);
    } catch (error) {
      console.error("[ScopeOfWorkModal] Error fetching scopes:", error);
      setError("Failed to fetch scope of work records");
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    if (!supabaseClient) return;

    try {
      const { data, error } = await supabaseClient
        .from("projects")
        .select("id, name, project_code")
        .order("name");

      if (error) throw error;

      setProjects(data || []);
    } catch (error) {
      console.error("[ScopeOfWorkModal] Error fetching projects:", error);
    }
  };

  const fetchUsers = async () => {
    if (!supabaseClient) return;

    try {
      // First try to get user data from personnel_records which has full_name
      let { data: personnelData, error: personnelError } = await supabaseClient
        .from("personnel_records")
        .select("user_id, full_name, email")
        .order("full_name");

      if (personnelError) {
        // Fallback to user_management if personnel_records fails
        const { data: userData, error: userError } = await supabaseClient
          .from("user_management")
          .select("user_id as id, email")
          .order("email");

        if (userError) throw userError;

        // Add placeholder names for users without personnel records
        const usersWithNames = userData.map((user) => ({
          ...user,
          full_name: user.email.split("@")[0] || "Unknown User",
        }));

        setUsers(usersWithNames || []);
        return;
      }

      setUsers(personnelData || []);
    } catch (error) {
      console.error("[ScopeOfWorkModal] Error fetching users:", error);
      // Fallback to empty array if all methods fail
      setUsers([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabaseClient) return;

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let result;

      if (editingId) {
        // Update existing scope
        const { error } = await supabaseClient
          .from("scope_of_work")
          .update({
            ...formData,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingId);

        if (error) throw error;
        setSuccess("Scope of work updated successfully");
      } else {
        // Create new scope
        const { error } = await supabaseClient.from("scope_of_work").insert([
          {
            ...formData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ]);

        if (error) throw error;
        setSuccess("Scope of work created successfully");
      }

      // Reset form and refresh data
      setFormData({
        title: "",
        description: "",
        project_id: "",
        status: "draft",
        priority: "medium",
        estimated_cost: "",
        target_completion_date: "",
        assigned_to: "",
        scope_type: "purchase_order",
      });
      setEditingId(null);
      fetchScopes();
    } catch (error) {
      console.error("[ScopeOfWorkModal] Error saving scope:", error);
      setError("Failed to save scope of work");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (scope) => {
    setFormData({
      title: scope.title || "",
      description: scope.description || "",
      project_id: scope.project_id || "",
      status: scope.status || "draft",
      priority: scope.priority || "medium",
      estimated_cost: scope.estimated_cost || "",
      target_completion_date: scope.target_completion_date || "",
      assigned_to: scope.assigned_to || "",
      scope_type: scope.scope_type || "purchase_order",
    });
    setEditingId(scope.id);
  };

  const handleDelete = async (id) => {
    if (
      !supabaseClient ||
      !window.confirm("Are you sure you want to delete this scope of work?")
    )
      return;

    setLoading(true);
    setError(null);

    try {
      const { error } = await supabaseClient
        .from("scope_of_work")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setSuccess("Scope of work deleted successfully");
      fetchScopes();
    } catch (error) {
      console.error("[ScopeOfWorkModal] Error deleting scope:", error);
      setError("Failed to delete scope of work");
    } finally {
      setLoading(false);
    }
  };

  const handleView = (scope) => {
    // In a real implementation, this would open a detailed view
    alert(`Viewing scope: ${scope.title}\n\nDescription: ${scope.description}`);
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      project_id: "",
      status: "draft",
      priority: "medium",
      estimated_cost: "",
      target_completion_date: "",
      assigned_to: "",
      scope_type: "purchase_order",
    });
    setEditingId(null);
    setError(null);
    setSuccess(null);
  };

  // Prompt enhancement functions
  const handleEnhanceDescription = () => {
    setShowEnhanceModal(true);
  };

  const handleCloseEnhanceModal = () => {
    setShowEnhanceModal(false);
    // Reset enhancement state
    setSelectedTemplate("");
    setAiSuggestions([]);
    setManualInput("");
    setAttachedFiles([]);
    setUrls([]);
    setNewUrl("");
    setSelectedResource({
      type: "equipment",
      id: "",
    });
    setSelectedEquipment([]);
  };

  const generateSuggestions = async () => {
    setIsLoadingSuggestions(true);
    try {
      const response = await fetch("/api/prompts/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: formData.description }),
      });
      const data = await response.json();
      setAiSuggestions(data.suggestions || []);
    } catch (error) {
      console.error("AI enhancement failed:", error);
    }
    setIsLoadingSuggestions(false);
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

  const toggleEquipmentSelection = (equipmentId) => {
    setSelectedEquipment(prev => {
      if (prev.includes(equipmentId)) {
        return prev.filter(id => id !== equipmentId);
      } else {
        return [...prev, equipmentId];
      }
    });
  };

  const applyEnhancements = () => {
    let enhancedDescription = formData.description;

    // Add template if selected
    if (selectedTemplate) {
      enhancedDescription += `\n\nTemplate: ${selectedTemplate}`;
    }

    // Add selected resource or equipment
    if (selectedResource.type === "equipment" && selectedEquipment.length > 0) {
      enhancedDescription += `\n\nSelected Equipment:`;
      selectedEquipment.forEach(equipId => {
        const equipmentItem = equipment.find(e => e.id === equipId);
        if (equipmentItem) {
          enhancedDescription += `\n- ${equipmentItem.equipment_type || equipmentItem.name} (${equipmentItem.model || 'N/A'})`;
        }
      });
    } else if (selectedResource.id) {
      const resource = templates.find(t => t.id === selectedResource.id);
      if (resource) {
        enhancedDescription += `\n\nSelected ${selectedResource.type}: ${resource.name} - ${resource.specifications}`;
      }
    }

    // Add manual input
    if (manualInput) {
      enhancedDescription += `\n\nManual Context: ${manualInput}`;
    }

    // Add AI suggestions
    if (aiSuggestions.length > 0) {
      enhancedDescription += `\n\nAI Suggestions:\n${aiSuggestions.join("\n")}`;
    }

    // Add URLs
    if (urls.length > 0) {
      enhancedDescription += `\n\nReference URLs:\n${urls.map((url, i) => `${i + 1}. ${url}`).join("\n")}`;
    }

    // Add file references
    if (attachedFiles.length > 0) {
      enhancedDescription += `\n\nAttached Files:\n${attachedFiles.map((file, i) => `${i + 1}. ${file.name} (${(file.size / 1024).toFixed(2)} KB)`).join("\n")}`;
    }

    // Update the description in form data
    setFormData((prev) => ({
      ...prev,
      description: enhancedDescription,
    }));

    handleCloseEnhanceModal();
  };

  const scopeTypes = [
    { value: "purchase_order", label: "Purchase Order" },
    { value: "work_order", label: "Work Order" },
    { value: "service_order", label: "Service Order" },
  ];

  const priorities = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "critical", label: "Critical" },
  ];

  const statuses = [
    { value: "draft", label: "Draft" },
    { value: "pending_approval", label: "Pending Approval" },
    { value: "approved", label: "Approved" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <Modal
      show={show}
      onHide={() => {
        onHide();
        resetForm();
      }}
      size="xl"
      centered
      className="scope-of-work-modal"
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header closeButton className="bg-primary text-white">
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-file-earmark-text me-2"></i>
          {modalTitle || "Scope of Work Management"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body
        className="p-0"
        style={{ maxHeight: "85vh", overflowY: "auto" }}
      >
        <div className="p-4">
          {/* Form Section */}
          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">
                {editingId ? "Edit Scope of Work" : "Create New Scope of Work"}
              </h5>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger">{error}</Alert>}
              {success && <Alert variant="success">{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6">
                    <Form.Group className="mb-3">
                      <Form.Label>Title *</Form.Label>
                      <Form.Control
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="Enter scope title"
                        required
                      />
                    </Form.Group>
                  </div>
                  <div className="col-md-6">
                    <Form.Group className="mb-3">
                      <Form.Label>Scope Type *</Form.Label>
                      <Form.Select
                        name="scope_type"
                        value={formData.scope_type}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select type...</option>
                        {scopeTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </div>
                </div>

                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <div className="d-flex gap-2">
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Enter detailed description of the scope of work..."
                    />
                    <Button
                      variant="outline-secondary"
                      onClick={(e) => {
                        e.preventDefault();
                        handleEnhanceDescription();
                      }}
                      title="Enhance description with AI and templates"
                      style={{ 
                        minWidth: '40px', 
                        minHeight: '40px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        border: '2px solid #000000',
                        backgroundColor: '#f8f9fa'
                      }}
                    >
                      <i 
                        className="bi bi-magic"
                        style={{ fontSize: '1.2rem', color: '#000000' }}
                      ></i>
                    </Button>
                  </div>
                </Form.Group>

                <div className="row">
                  <div className="col-md-6">
                    <Form.Group className="mb-3">
                      <Form.Label>Project</Form.Label>
                      <Form.Select
                        name="project_id"
                        value={formData.project_id}
                        onChange={handleInputChange}
                      >
                        <option value="">Select project...</option>
                        {projects.map((project) => (
                          <option key={project.id} value={project.id}>
                            {project.name} ({project.project_code})
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </div>
                  <div className="col-md-6">
                    <Form.Group className="mb-3">
                      <Form.Label>Assigned To</Form.Label>
                      <Form.Select
                        name="assigned_to"
                        value={formData.assigned_to}
                        onChange={handleInputChange}
                      >
                        <option value="">Select assignee...</option>
                        {users.map((user) => (
                          <option key={user.id} value={user.id}>
                            {user.full_name} ({user.email})
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-4">
                    <Form.Group className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                      >
                        {statuses.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </div>
                  <div className="col-md-4">
                    <Form.Group className="mb-3">
                      <Form.Label>Priority</Form.Label>
                      <Form.Select
                        name="priority"
                        value={formData.priority}
                        onChange={handleInputChange}
                      >
                        {priorities.map((priority) => (
                          <option key={priority.value} value={priority.value}>
                            {priority.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </div>
                  <div className="col-md-4">
                    <Form.Group className="mb-3">
                      <Form.Label>Estimated Cost</Form.Label>
                      <Form.Control
                        type="number"
                        name="estimated_cost"
                        value={formData.estimated_cost}
                        onChange={handleInputChange}
                        placeholder="Enter estimated cost"
                      />
                    </Form.Group>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <Form.Group className="mb-3">
                      <Form.Label>Target Completion Date</Form.Label>
                      <Form.Control
                        type="date"
                        name="target_completion_date"
                        value={formData.target_completion_date}
                        onChange={handleInputChange}
                      />
                    </Form.Group>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <Button type="submit" variant="primary" disabled={loading}>
                    {loading ? (
                      <>
                        <Spinner
                          animation="border"
                          size="sm"
                          className="me-2"
                        />
                        Saving...
                      </>
                    ) : editingId ? (
                      <>
                        <i className="bi bi-save me-2"></i>
                        Update Scope
                      </>
                    ) : (
                      <>
                        <i className="bi bi-plus-circle me-2"></i>
                        Create Scope
                      </>
                    )}
                  </Button>

                  {editingId && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={resetForm}
                    >
                      <i className="bi bi-x-circle me-2"></i>
                      Cancel
                    </Button>
                  )}
                </div>
              </Form>
            </Card.Body>
          </Card>

          {/* Scopes Table */}
          <Card>
            <Card.Header className="bg-light">
              <h5 className="mb-0">
                <i className="bi bi-list me-2"></i>
                Existing Scopes of Work
              </h5>
            </Card.Header>
            <Card.Body>
              {loading ? (
                <div className="text-center py-4">
                  <Spinner animation="border" />
                  <p>Loading scopes...</p>
                </div>
              ) : scopes.length === 0 ? (
                <div className="text-center py-4">
                  <i className="bi bi-file-earmark-text fs-1 text-muted mb-3"></i>
                  <p className="text-muted">
                    No scopes of work found. Create your first scope above.
                  </p>
                </div>
              ) : (
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Type</th>
                        <th>Project</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopes.map((scope) => (
                        <tr key={scope.id}>
                          <td>
                            <strong>{scope.title}</strong>
                            <br />
                            <small className="text-muted">
                              {new Date(scope.created_at).toLocaleDateString()}
                            </small>
                          </td>
                          <td>
                            <Badge bg="info">
                              {scopeTypes.find(
                                (t) => t.value === scope.scope_type
                              )?.label || scope.scope_type}
                            </Badge>
                          </td>
                          <td>
                            {projects.find((p) => p.id === scope.project_id)
                              ?.name || "Unassigned"}
                          </td>
                          <td>
                            <Badge
                              bg={
                                scope.status === "approved"
                                  ? "success"
                                  : scope.status === "pending_approval"
                                    ? "warning"
                                    : scope.status === "completed"
                                      ? "primary"
                                      : scope.status === "cancelled"
                                        ? "danger"
                                        : "secondary"
                              }
                            >
                              {scope.status.replace("_", " ")}
                            </Badge>
                          </td>
                          <td>
                            <Badge
                              bg={
                                scope.priority === "critical"
                                  ? "danger"
                                  : scope.priority === "high"
                                    ? "warning"
                                    : scope.priority === "medium"
                                      ? "info"
                                      : "secondary"
                              }
                            >
                              {scope.priority}
                            </Badge>
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <Button
                                size="sm"
                                variant="outline-primary"
                                onClick={() => handleView(scope)}
                                title="View details"
                              >
                                <i className="bi bi-eye"></i>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline-secondary"
                                onClick={() => handleEdit(scope)}
                                title="Edit scope"
                              >
                                <i className="bi bi-pencil"></i>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => handleDelete(scope.id)}
                                title="Delete scope"
                              >
                                <i className="bi bi-trash"></i>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </div>
      </Modal.Body>

      {/* Prompt Enhancement Modal - Moved outside main modal body */}
      <Modal
        show={showEnhanceModal}
        onHide={handleCloseEnhanceModal}
        size="xl"
        centered
        className="enhance-prompt-modal"
        style={{ zIndex: 10000 }}
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-magic me-2"></i>
            Enhance Description
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="row">
            <div className="col-md-4">
              <Card className="h-100">
                <Card.Header>AI Suggestions</Card.Header>
                <Card.Body>
                  {isLoadingSuggestions ? (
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
            </div>

            <div className="col-md-8">
              <Card className="h-100">
                <Card.Header>Manual Enhancements</Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>Template</Form.Label>
                    <Form.Select
                      value={selectedTemplate}
                      onChange={(e) => setSelectedTemplate(e.target.value)}
                    >
                      <option value="">Select template...</option>
                      {templates.map((template) => (
                        <option key={template.id} value={template.content}>
                          {template.name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>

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

                  {selectedResource.type === "equipment" && (
                    <Form.Group className="mb-3">
                      <Form.Label>Select Equipment</Form.Label>
                      <div className="equipment-checkboxes" style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ddd', padding: '10px', borderRadius: '4px' }}>
                        {equipment.length > 0 ? (
                          equipment.map((item) => (
                            <Form.Check
                              key={item.id}
                              type="checkbox"
                              id={`equipment-${item.id}`}
                              label={`${item.equipment_type || item.name} - ${item.model || 'N/A'}`}
                              checked={selectedEquipment.includes(item.id)}
                              onChange={() => toggleEquipmentSelection(item.id)}
                              style={{ marginBottom: '5px' }}
                            />
                          ))
                        ) : (
                          <div className="text-muted">No equipment available</div>
                        )}
                      </div>
                    </Form.Group>
                  )}

                  {selectedResource.type !== "equipment" && (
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
                  )}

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
                                {file.name} ({(file.size / 1024).toFixed(2)}{" "}
                                KB)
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
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseEnhanceModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={applyEnhancements}>
            Apply Enhancements
          </Button>
        </Modal.Footer>
      </Modal>

      <style jsx>{`
        .scope-of-work-modal .modal-dialog {
          max-width: 95vw;
          width: 95vw;
          margin: 1rem auto;
        }
        
        /* Ensure Bootstrap Icons are visible */
        .bi::before {
          display: inline-block;
          font-family: "bootstrap-icons" !important;
          font-style: normal;
          font-weight: normal !important;
          font-variant: normal;
          text-transform: none;
          line-height: 1;
          vertical-align: -.125em;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        
        .bi-magic::before {
          content: "\\F481";
        }

        .scope-of-work-modal .modal-content {
          border: none;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }

        .scope-of-work-modal .modal-header {
          background: linear-gradient(
            135deg,
            #ffa500 0%,
            #ff8c00 100%
          ) !important;
          border-radius: 12px 12px 0 0;
          border-bottom: none;
          padding: 1rem 1.5rem;
        }

        .scope-of-work-modal .modal-title {
          color: #000000 !important;
          font-weight: 600;
          font-size: 1.25rem;
        }

        .scope-of-work-modal .btn-close {
          filter: invert(1);
          opacity: 0.8;
        }

        .scope-of-work-modal .btn-close:hover {
          opacity: 1;
        }

        .scope-of-work-modal .modal-body {
          padding: 0 !important;
          background: #f9fafb;
        }

        /* Ensure proper scrolling */
        .scope-of-work-modal .modal-body::-webkit-scrollbar {
          width: 8px;
        }

        .scope-of-work-modal .modal-body::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }

        .scope-of-work-modal .modal-body::-webkit-scrollbar-thumb {
          background: #ffa500;
          border-radius: 4px;
        }

        .scope-of-work-modal .modal-body::-webkit-scrollbar-thumb:hover {
          background: #ff8c00;
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .scope-of-work-modal .modal-dialog {
            max-width: 100vw;
            width: 100vw;
            margin: 0;
            height: 100vh;
          }

          .scope-of-work-modal .modal-content {
            height: 100vh;
            border-radius: 0;
          }

          .scope-of-work-modal .modal-header {
            border-radius: 0;
          }

          .scope-of-work-modal .modal-body {
            max-height: calc(100vh - 70px);
          }
        }

        /* Enhancement Modal Styles */
        .enhance-prompt-modal .modal-dialog {
          max-width: 95vw;
          width: 95vw;
          margin: 1rem auto;
        }

        .enhance-prompt-modal .modal-content {
          border: none;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }

        .enhance-prompt-modal .modal-header {
          background: #ffffff;
          border-bottom: 2px solid #ffa500;
          border-radius: 12px 12px 0 0;
        }

        .enhance-prompt-modal .modal-title {
          color: #000000;
          font-weight: 600;
          font-size: 1.3rem;
        }

        .enhance-prompt-modal .card {
          border: 2px solid #ffa500;
          border-radius: 8px;
          margin-bottom: 1rem;
        }

        .enhance-prompt-modal .card-header {
          background: #fff8f0;
          font-weight: 600;
          border-bottom: 1px solid #ffa500;
        }

        .suggestion-item {
          padding: 0.5rem;
          background: #fff8f0;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .suggestion-item:hover {
          background: #ffe4b3;
          transform: translateX(5px);
        }

        .text-orange {
          color: #ffa500 !important;
        }

        @media (max-width: 768px) {
          .enhance-prompt-modal .modal-dialog {
            max-width: 100vw;
            width: 100vw;
            margin: 0;
          }

          .enhance-prompt-modal .modal-content {
            height: 100vh;
            border-radius: 0;
          }
        }
      `}</style>
    </Modal>
  );
};

export default ScopeOfWorkModal;
