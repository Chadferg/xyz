import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Button,
  Card,
  Table,
  Badge,
  Alert,
  Spinner,
  Modal,
  Form,
  Row,
  Col,
  InputGroup,
} from "react-bootstrap";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { createDocumentChatbot } from "@components/chatbots/chatbotService.js";
import "../../../components/chatbots/base/chatbot-base.css";

const ScopeOfWorkPage = () => {
  console.log("[ScopeOfWorkPage] 🔧 Component initializing...");
  
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [scopes, setScopes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showModal, setShowModal] = useState(false);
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
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  
  // Log when projects state changes
  useEffect(() => {
    console.log("[ScopeOfWorkPage] 📊 Projects state updated:", {
      projectCount: projects.length,
      sampleProjects: projects.slice(0, 3)
    });
  }, [projects]);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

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
  const fileInputRef = useRef(null);

  // Load templates when enhancement modal opens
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
            console.warn("Templates data is not an array:", typeof data, data);
            setTemplates([]);
          }
        })
        .catch((error) => {
          console.error("Error loading templates:", error);
        });
    }
  }, [showEnhanceModal]);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        console.log("[ScopeOfWorkPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[ScopeOfWorkPage] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[ScopeOfWorkPage] Settings manager initialized");
        // applySettings is not a method in settingsManager, skip this call
        console.log("[ScopeOfWorkPage] Skipping applySettings - not implemented");
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[ScopeOfWorkPage] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        setIsSettingsInitialized(true);
      }
    };

    initSettings();
  }, []);

  // Initialize Supabase client and get current user
  useEffect(() => {
    const initializeClient = async () => {
      try {
        // Check if we're in development mode - bypass auth
        const isDevelopment = window.location.hostname === 'localhost' || 
                            window.location.hostname === '127.0.0.1' ||
                            window.location.hostname.startsWith('192.168.') ||
                            window.location.hostname.startsWith('10.') ||
                            window.location.hostname.includes('.local');
        
        console.log("[ScopeOfWorkPage] Development mode check:", {
          hostname: window.location.hostname,
          isDevelopment: isDevelopment
        });
        
        if (isDevelopment) {
          console.log("[ScopeOfWorkPage] 🚀 Development mode - bypassing Supabase auth but allowing real data access");
          // In development mode, don't set a mock client that interferes with Supabase methods
          // Just set a mock user for UI purposes
          setCurrentUser({ id: 'dev-user-123', email: 'developer@localhost' });
          console.log("[ScopeOfWorkPage] 🎯 Development mode - using mock user, attempting real Supabase connection");
          
          // Still try to get real Supabase client in development for data access
          try {
            const client = await supabaseClientModule.getSupabase();
            if (client && typeof client.from === 'function') {
              setSupabaseClient(client);
              console.log("[ScopeOfWorkPage] 🎯 Development mode - real Supabase client available");
            } else {
              console.log("[ScopeOfWorkPage] 🎯 Development mode - no valid Supabase client, using empty data");
              setSupabaseClient(null); // Set to null instead of mock object
            }
          } catch (supabaseError) {
            console.log("[ScopeOfWorkPage] 🎯 Development mode - Supabase connection failed, using empty data");
            setSupabaseClient(null); // Set to null instead of mock object
          }
          return;
        }
        
        // Production mode - use real Supabase client
        const client = await supabaseClientModule.getSupabase();
        setSupabaseClient(client);

        if (client) {
          // Get current user session
          const {
            data: { session },
            error: sessionError,
          } = await client.auth.getSession();

          if (sessionError) {
            console.error(
              "[ScopeOfWorkPage] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user) {
            setCurrentUser(session.user);
            console.log("[ScopeOfWorkPage] Current user:", session.user.id);
          }
        }
      } catch (error) {
        console.error("[ScopeOfWorkPage] Error initializing Supabase:", error);
        console.log("[ScopeOfWorkPage] 🚨 Supabase init failed");
        // Don't set mock client that interferes with Supabase methods
        setSupabaseClient(null);
        setCurrentUser({ id: 'fallback-dev-user', email: 'fallback@localhost' });
      }
    };

    initializeClient();
  }, []);

  // Fetch data when component mounts
  useEffect(() => {
    console.log("[ScopeOfWorkPage] useEffect triggered - fetching data");
    fetchScopes();
    fetchProjects();
    fetchUsers();
  }, []);

  const fetchScopes = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log("[ScopeOfWorkPage] 🔍 Fetching scopes from API...");
      console.log("[ScopeOfWorkPage] 🔍 API endpoint:", '/api/scope-of-work');
      
      const startTime = Date.now();
      console.log("[ScopeOfWorkPage] 🔍 Making fetch request at:", new Date().toISOString());
      
      const response = await fetch('/api/scope-of-work', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const fetchTime = Date.now() - startTime;
      console.log("[ScopeOfWorkPage] 🔍 Response received after", fetchTime, "ms");
      console.log("[ScopeOfWorkPage] 🔍 Response status:", response.status);
      console.log("[ScopeOfWorkPage] 🔍 Response ok:", response.ok);
      console.log("[ScopeOfWorkPage] 🔍 Response headers:", Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error("[ScopeOfWorkPage] ❌ HTTP Error Response:", {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
          url: response.url
        });
        throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      }

      console.log("[ScopeOfWorkPage] 🔍 Reading response JSON...");
      const data = await response.json();
      console.log("[ScopeOfWorkPage] ✅ Successfully fetched scopes:", {
        count: data?.length || 0,
        fetchTimeMs: fetchTime,
        sampleScopes: data ? data.slice(0, 3) : []
      });
      
      if (data && Array.isArray(data)) {
        console.log("[ScopeOfWorkPage] ✅ Setting scopes state with", data.length, "scopes");
        setScopes(data);
      } else {
        console.warn("[ScopeOfWorkPage] ⚠️  Unexpected data format:", typeof data, data);
        setScopes([]);
      }
    } catch (error) {
      console.error("[ScopeOfWorkPage] ❌ Error fetching scopes:", {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      
      // Try to get more details about the error
      if (error instanceof TypeError) {
        console.error("[ScopeOfWorkPage] ❌ Network error - API might be unreachable");
      }
      
      setError("Failed to fetch scope of work records: " + error.message);
      setScopes([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      console.log("[ScopeOfWorkPage] 🔍 Fetching projects from API...");
      console.log("[ScopeOfWorkPage] 🔍 API endpoint:", '/api/projects');
      console.log("[ScopeOfWorkPage] 🔍 Current URL:", window.location.href);
      console.log("[ScopeOfWorkPage] 🔍 Supabase client available:", !!supabaseClient);
      
      const startTime = Date.now();
      console.log("[ScopeOfWorkPage] 🔍 Making fetch request at:", new Date().toISOString());
      
      const response = await fetch('/api/projects', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const fetchTime = Date.now() - startTime;
      console.log("[ScopeOfWorkPage] 🔍 Response received after", fetchTime, "ms");
      console.log("[ScopeOfWorkPage] 🔍 Response status:", response.status);
      console.log("[ScopeOfWorkPage] 🔍 Response ok:", response.ok);
      console.log("[ScopeOfWorkPage] 🔍 Response headers:", Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error("[ScopeOfWorkPage] ❌ HTTP Error Response:", {
          status: response.status,
          statusText: response.statusText,
          body: errorText,
          url: response.url
        });
        throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      }

      console.log("[ScopeOfWorkPage] 🔍 Reading response JSON...");
      const data = await response.json();
      console.log("[ScopeOfWorkPage] ✅ Successfully fetched projects:", {
        count: data?.length || 0,
        fetchTimeMs: fetchTime,
        sampleProjects: data ? data.slice(0, 3) : []
      });
      
      if (data && Array.isArray(data)) {
        console.log("[ScopeOfWorkPage] ✅ Setting projects state with", data.length, "projects");
        setProjects(data);
      } else {
        console.warn("[ScopeOfWorkPage] ⚠️  Unexpected data format:", typeof data, data);
        setProjects([]);
      }
    } catch (error) {
      console.error("[ScopeOfWorkPage] ❌ Error fetching projects:", {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      
      // Try to get more details about the error
      if (error instanceof TypeError) {
        console.error("[ScopeOfWorkPage] ❌ Network error - API might be unreachable");
      }
      
      // Set empty array on error - let user know there's an API issue
      setProjects([]);
    }
  };

  const fetchUsers = async () => {
    if (!supabaseClient) return;

    try {
      console.log("[ScopeOfWorkPage] Fetching users from database...");
      
      // First try to get user data from personnel_records which has full_name
      let { data: personnelData, error: personnelError } = await supabaseClient
        .from("personnel_records")
        .select("user_id, full_name, email")
        .order("full_name");

      if (personnelError) {
        console.log("[ScopeOfWorkPage] personnel_records query failed, trying user_management:", personnelError.message);
        
        // Fallback to user_management if personnel_records fails
        const { data: userData, error: userError } = await supabaseClient
          .from("user_management")
          .select("user_id, email")
          .order("email");

        if (userError) {
          console.error("[ScopeOfWorkPage] Both personnel_records and user_management queries failed:", userError.message);
          setUsers([]);
          return;
        }

        console.log("[ScopeOfWorkPage] Successfully fetched users from user_management:", userData?.length || 0);
        
        // Add placeholder names for users without personnel records
        const usersWithNames = userData.map((user) => ({
          id: user.user_id,
          user_id: user.user_id,
          email: user.email,
          full_name: user.email.split("@")[0] || "Unknown User",
        }));

        setUsers(usersWithNames || []);
        return;
      }

      console.log("[ScopeOfWorkPage] Successfully fetched users from personnel_records:", personnelData?.length || 0);
      setUsers(personnelData || []);
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error fetching users:", error.message);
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
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      let response;

      if (editingId) {
        // Update existing scope
        response = await fetch(`/api/scope-of-work/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            updated_at: new Date().toISOString(),
          }),
        });
      } else {
        // Create new scope
        response = await fetch('/api/scope-of-work', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }),
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save scope of work');
      }

      const result = await response.json();
      setSuccess(editingId ? "Scope of work updated successfully" : "Scope of work created successfully");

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
      setShowModal(false);
      fetchScopes();
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error saving scope:", error);
      setError("Failed to save scope of work: " + error.message);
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
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this scope of work?")) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/scope-of-work/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete scope of work');
      }

      setSuccess("Scope of work deleted successfully");
      fetchScopes();
    } catch (error) {
      console.error("[ScopeOfWorkPage] Error deleting scope:", error);
      setError("Failed to delete scope of work: " + error.message);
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

  const handleOpenModal = () => {
    resetForm();
    setShowModal(true);
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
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

  const applyEnhancements = () => {
    let enhancedDescription = formData.description;

    // Add template if selected
    if (selectedTemplate) {
      enhancedDescription += `\n\nTemplate: ${selectedTemplate}`;
    }

    // Add selected resource
    if (selectedResource.id) {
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

  // Filter scopes based on search and filters
  const filteredScopes = scopes.filter((scope) => {
    const matchesSearch =
      searchTerm === "" ||
      scope.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (scope.description &&
        scope.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = typeFilter === "all" || scope.scope_type === typeFilter;
    const matchesStatus =
      statusFilter === "all" || scope.status === statusFilter;
    const matchesPriority =
      priorityFilter === "all" || scope.priority === priorityFilter;

    return matchesSearch && matchesType && matchesStatus && matchesPriority;
  });

  return (
    <div className="page-container">
      {/* Page Content */}
      <div className="content-wrapper">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="mb-0">
              <i className="bi bi-file-earmark-text me-2"></i>Scope of Work
              Management
            </h2>
            <p className="text-muted mb-0">
              Manage project scopes, assignments, and deliverables
            </p>
          </div>
          <Button
            variant="primary"
            onClick={handleOpenModal}
            style={{ backgroundColor: "#FFA500", borderColor: "#FFA500" }}
          >
            <i className="bi bi-plus-circle me-2"></i>New Scope
          </Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        {/* Search and Filters */}
        <Card className="mb-4">
          <Card.Body>
            <Row className="g-3 align-items-end">
              <Col md={4}>
                <Form.Label>Search Scopes</Form.Label>
                <InputGroup>
                  <InputGroup.Text>
                    <i className="bi bi-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search by title, description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </Col>
              <Col md={2}>
                <Form.Label>Type</Form.Label>
                <Form.Select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">All Types</option>
                  {scopeTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={2}>
                <Form.Label>Status</Form.Label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  {statuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={2}>
                <Form.Label>Priority</Form.Label>
                <Form.Select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="all">All Priorities</option>
                  {priorities.map((priority) => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={2}>
                <Button
                  variant="outline-secondary"
                  className="w-100"
                  onClick={() => {
                    setSearchTerm("");
                    setTypeFilter("all");
                    setStatusFilter("all");
                    setPriorityFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Scope of Work Table */}
        <Card className="mb-4">
          <Card.Header className="bg-light">
            <h5 className="mb-0">
              <i className="bi bi-list me-2"></i>Scopes of Work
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
                    {filteredScopes.map((scope) => (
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

        {/* Scope of Work Modal */}
        <Modal
          show={showModal}
          onHide={() => {
            setShowModal(false);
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
              {editingId ? "Edit Scope of Work" : "Create New Scope of Work"}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body
            className="p-0"
            style={{ maxHeight: "85vh", overflowY: "auto" }}
          >
            <div className="p-4">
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
                            {project.name}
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
            </div>
          </Modal.Body>
        </Modal>
      </div>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}

  {/* Document Chatbot - ALWAYS available for document-related operations (debug mode) */}
  <div
    className="document-chatbot-container"
    style={{
      position: 'fixed',
      bottom: '90px',
      right: '20px',
      zIndex: 10070,
      width: '350px'
    }}
  >
    {createDocumentChatbot({
      pageId: "01900-scope-of-work",
      disciplineCode: "01900",
      userId: currentUser?.id || "development-user", // Use proper fallback user ID
      title: "Scope of Work Chat",
      welcomeMessage:
        "Ask me anything about your scope of work documents. I can help you find information, summarize content, and answer questions about your project scopes.",
      exampleQueries: [
        "What scopes are currently in progress?",
        "Find scopes with high priority",
        "Show me all purchase order scopes",
        "What is the status of scope XYZ?",
      ],
      autoFocus: false,
      // Remove custom theme to let chatbot use its default appearance
    })}
  </div>

      {/* MANDATORY: Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="logout-button"
      >
        <svg
          className="logout-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      {/* Enhancement Modal */}
      <Modal
        show={showEnhanceModal}
        onHide={handleCloseEnhanceModal}
        size="xl"
        centered
        className="enhance-prompt-modal"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-magic me-2"></i>
            Enhance Description
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Row>
            <Col md={4}>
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
          <Button variant="secondary" onClick={handleCloseEnhanceModal}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={applyEnhancements}
            disabled={
              !manualInput && !selectedTemplate && aiSuggestions.length === 0 && selectedResource.id === ""
            }
          >
            Apply Enhancements
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ScopeOfWorkPage;
