import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  Button,
  Alert,
  Row,
  Col,
  Badge,
  Spinner,
  Modal,
  Form,
  Accordion,
  Table,
  InputGroup,
  Dropdown,
  ProgressBar,
  OverlayTrigger,
  Popover,
  Toast,
  ToastContainer,
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModalContext } from "@components/modal/context/00170-ModalContext.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import { createDocumentChatbot } from '@components/chatbots/chatbotService.js';
import PromptsService from "@common/js/services/promptsService.js";
import "../css/01500-hr-cv-processing.css";

const CVProcessingPage = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [cvApplications, setCvApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Modal states
  const [showAddApplicationModal, setShowAddApplicationModal] = useState(false);
  const [showBulkActionModal, setShowBulkActionModal] = useState(false);
  const [showApplicationDetailModal, setShowApplicationDetailModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  // Multi-selection states
  const [selectedApplications, setSelectedApplications] = useState(new Set());
  const [selectionMode, setSelectionMode] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [positionFilter, setPositionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [experienceFilter, setExperienceFilter] = useState("all");

  // Sort state
  const [sortField, setSortField] = useState("application_date");
  const [sortDirection, setSortDirection] = useState("desc");

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const { openModal, closeModal } = useModalContext();

  // Position types configuration
  const positionTypes = [
    { value: "all", label: "All Positions", icon: "bi-collection" },
    { value: "engineer", label: "Engineer", icon: "bi-gear" },
    { value: "manager", label: "Manager", icon: "bi-person-badge" },
    { value: "technician", label: "Technician", icon: "bi-tools" },
    { value: "supervisor", label: "Supervisor", icon: "bi-person-check" },
    { value: "administrator", label: "Administrator", icon: "bi-clipboard" },
    { value: "specialist", label: "Specialist", icon: "bi-award" },
    { value: "analyst", label: "Analyst", icon: "bi-graph-up" },
  ];

  // Application status options
  const applicationStatuses = [
    { value: "all", label: "All Statuses", color: "secondary" },
    { value: "received", label: "Received", color: "info" },
    { value: "screening", label: "Initial Screening", color: "warning" },
    { value: "interview_scheduled", label: "Interview Scheduled", color: "primary" },
    { value: "interviewed", label: "Interviewed", color: "info" },
    { value: "reference_check", label: "Reference Check", color: "warning" },
    { value: "offer_extended", label: "Offer Extended", color: "success" },
    { value: "hired", label: "Hired", color: "success" },
    { value: "rejected", label: "Rejected", color: "danger" },
    { value: "withdrawn", label: "Withdrawn", color: "secondary" },
  ];

  // Department options
  const departments = [
    { value: "all", label: "All Departments" },
    { value: "engineering", label: "Engineering" },
    { value: "construction", label: "Construction" },
    { value: "finance", label: "Finance" },
    { value: "hse", label: "Health, Safety & Environment" },
    { value: "procurement", label: "Procurement" },
    { value: "logistics", label: "Logistics" },
    { value: "hr", label: "Human Resources" },
    { value: "it", label: "Information Technology" },
  ];

  // Experience levels
  const experienceLevels = [
    { value: "all", label: "All Experience Levels" },
    { value: "entry", label: "Entry Level (0-2 years)" },
    { value: "mid", label: "Mid Level (3-5 years)" },
    { value: "senior", label: "Senior (6-10 years)" },
    { value: "lead", label: "Lead/Principal (10+ years)" },
  ];

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[CVProcessingPage] Component mounting - setting title and initializing settings");
    document.title = "CV Processing & Recruitment";
    window.pageName = "01500-hr-cv-processing";

    const initSettings = async () => {
      try {
        console.log("[CVProcessingPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[CVProcessingPage] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        console.log("[CVProcessingPage] Calling settingsManager.initialize()...");
        await settingsManager.initialize();
        console.log("[CVProcessingPage] Settings manager initialized successfully");
        try {
          console.log("[CVProcessingPage] Calling settingsManager.applySettings()...");
          await settingsManager.applySettings();
          console.log("[CVProcessingPage] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[CVProcessingPage] Could not apply settings, using defaults:",
            applyError
          );
        }
        console.log("[CVProcessingPage] Setting isSettingsInitialized to true");
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[CVProcessingPage] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        console.log("[CVProcessingPage] Setting isSettingsInitialized to true after error");
        setIsSettingsInitialized(true);
      }
    };

    console.log("[CVProcessingPage] Starting initSettings()");
    initSettings();
    console.log("[CVProcessingPage] initSettings() completed");

    // Cleanup function
    return () => {
      console.log("[CVProcessingPage] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[CVProcessingPage] Initializing Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function" && isMounted) {
          setSupabaseClient(client);

          // Get current user session
          const {
            data: { session },
            error: sessionError,
          } = await client.auth.getSession();
          if (sessionError) {
            console.error(
              "[CVProcessingPage] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              "[CVProcessingPage] Current user:",
              session.user.id
            );
          }
        }
      } catch (error) {
        console.error(
          "[CVProcessingPage] Error initializing Supabase:",
          error
        );
      }
    };
    initializeAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  // Generate mock CV applications data
  const generateMockCVApplications = () => {
    const mockApplications = [
      {
        id: 'cv_001',
        applicant_name: 'John Smith',
        email: 'john.smith@email.com',
        phone: '+1-555-0123',
        position_applied: 'Senior Civil Engineer',
        department: 'engineering',
        experience_level: 'senior',
        years_experience: 8,
        application_date: '2025-08-25',
        status: 'interview_scheduled',
        cv_file: 'john_smith_cv.pdf',
        cover_letter: 'john_smith_cover.pdf',
        rating: 4.5,
        notes: 'Strong technical background, excellent project management experience',
        interview_date: '2025-08-30',
        salary_expectation: 75000,
        availability: 'Immediate',
        skills: ['AutoCAD', 'Project Management', 'Site Supervision', 'Structural Design']
      },
      {
        id: 'cv_002',
        applicant_name: 'Sarah Johnson',
        email: 'sarah.johnson@email.com',
        phone: '+1-555-0124',
        position_applied: 'HSE Manager',
        department: 'hse',
        experience_level: 'senior',
        years_experience: 10,
        application_date: '2025-08-24',
        status: 'reference_check',
        cv_file: 'sarah_johnson_cv.pdf',
        cover_letter: 'sarah_johnson_cover.pdf',
        rating: 4.8,
        notes: 'Exceptional safety record, NEBOSH certified, strong leadership skills',
        interview_date: '2025-08-28',
        salary_expectation: 82000,
        availability: '2 weeks notice',
        skills: ['NEBOSH', 'Risk Assessment', 'Safety Training', 'Incident Investigation']
      },
      {
        id: 'cv_003',
        applicant_name: 'Michael Chen',
        email: 'michael.chen@email.com',
        phone: '+1-555-0125',
        position_applied: 'Project Controls Analyst',
        department: 'engineering',
        experience_level: 'mid',
        years_experience: 5,
        application_date: '2025-08-23',
        status: 'screening',
        cv_file: 'michael_chen_cv.pdf',
        cover_letter: 'michael_chen_cover.pdf',
        rating: 4.2,
        notes: 'Good analytical skills, Primavera P6 certified',
        interview_date: null,
        salary_expectation: 65000,
        availability: 'Immediate',
        skills: ['Primavera P6', 'Cost Control', 'Schedule Management', 'Excel/VBA']
      },
      {
        id: 'cv_004',
        applicant_name: 'Emily Rodriguez',
        email: 'emily.rodriguez@email.com',
        phone: '+1-555-0126',
        position_applied: 'Procurement Specialist',
        department: 'procurement',
        experience_level: 'mid',
        years_experience: 6,
        application_date: '2025-08-22',
        status: 'offer_extended',
        cv_file: 'emily_rodriguez_cv.pdf',
        cover_letter: 'emily_rodriguez_cover.pdf',
        rating: 4.6,
        notes: 'Strong vendor relationships, excellent negotiation skills',
        interview_date: '2025-08-26',
        salary_expectation: 68000,
        availability: '3 weeks notice',
        skills: ['Contract Negotiation', 'Vendor Management', 'SAP', 'Cost Analysis']
      },
      {
        id: 'cv_005',
        applicant_name: 'David Wilson',
        email: 'david.wilson@email.com',
        phone: '+1-555-0127',
        position_applied: 'Construction Supervisor',
        department: 'construction',
        experience_level: 'senior',
        years_experience: 12,
        application_date: '2025-08-21',
        status: 'hired',
        cv_file: 'david_wilson_cv.pdf',
        cover_letter: 'david_wilson_cover.pdf',
        rating: 4.9,
        notes: 'Outstanding field experience, excellent safety record',
        interview_date: '2025-08-25',
        salary_expectation: 78000,
        availability: 'Immediate',
        skills: ['Site Management', 'Quality Control', 'Team Leadership', 'Safety Management']
      },
      {
        id: 'cv_006',
        applicant_name: 'Lisa Thompson',
        email: 'lisa.thompson@email.com',
        phone: '+1-555-0128',
        position_applied: 'Finance Analyst',
        department: 'finance',
        experience_level: 'entry',
        years_experience: 2,
        application_date: '2025-08-20',
        status: 'rejected',
        cv_file: 'lisa_thompson_cv.pdf',
        cover_letter: 'lisa_thompson_cover.pdf',
        rating: 3.5,
        notes: 'Limited experience, but showed enthusiasm during interview',
        interview_date: '2025-08-24',
        salary_expectation: 45000,
        availability: 'Immediate',
        skills: ['Excel', 'Financial Analysis', 'Accounting Principles', 'Data Entry']
      }
    ];
    return mockApplications;
  };


  // Fetch CV applications data
  const fetchCVApplications = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      console.log("[CVProcessingPage] Fetching CV applications...");

      if (!supabaseClient) {
        console.log("[CVProcessingPage] No Supabase client, using mock data");
        const mockData = generateMockCVApplications();
        setCvApplications(mockData);
        setIsLoading(false);
        return;
      }

      // Try to fetch from Supabase, fall back to mock data
      const { data, error } = await supabaseClient
        .from('cv_applications')
        .select('*')
        .order('application_date', { ascending: false });

      if (error) {
        console.warn("[CVProcessingPage] Supabase error, using mock data:", error);
        const mockData = generateMockCVApplications();
        setCvApplications(mockData);
      } else {
        setCvApplications(data || []);
      }

      console.log("[CVProcessingPage] CV applications loaded:", cvApplications.length);
    } catch (error) {
      console.error("[CVProcessingPage] Error fetching applications:", error);
      // Use mock data as fallback
      const mockData = generateMockCVApplications();
      setCvApplications(mockData);
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient]);

  // Fetch applications when dependencies are ready
  useEffect(() => {
    if (isSettingsInitialized) {
      fetchCVApplications();
    }
  }, [isSettingsInitialized, fetchCVApplications]);

  // Filter and sort applications
  const filteredAndSortedApplications = cvApplications
    .filter((app) => {
      const matchesSearch =
        searchTerm === "" ||
        app.applicant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.position_applied.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.phone.includes(searchTerm);

      const matchesPosition =
        positionFilter === "all" || 
        app.position_applied.toLowerCase().includes(positionFilter);

      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "all" || app.department === departmentFilter;

      const matchesExperience =
        experienceFilter === "all" || app.experience_level === experienceFilter;

      return matchesSearch && matchesPosition && matchesStatus && matchesDepartment && matchesExperience;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle numeric fields
      if (sortField === "rating" || sortField === "years_experience" || sortField === "salary_expectation") {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }

      // Handle date fields
      if (sortField === "application_date" || sortField === "interview_date") {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      // Handle string fields
      if (typeof aValue === "string") {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Calculate statistics
  const stats = {
    totalApplications: cvApplications.length,
    newApplications: cvApplications.filter((a) => a.status === "received").length,
    interviewsScheduled: cvApplications.filter((a) => a.status === "interview_scheduled").length,
    hired: cvApplications.filter((a) => a.status === "hired").length,
    averageRating: cvApplications.length > 0 
      ? (cvApplications.reduce((sum, a) => sum + parseFloat(a.rating || 0), 0) / cvApplications.length).toFixed(1)
      : "0.0",
    statusBreakdown: applicationStatuses.reduce((acc, status) => {
      if (status.value !== "all") {
        acc[status.value] = cvApplications.filter(
          (a) => a.status === status.value
        ).length;
      }
      return acc;
    }, {}),
    departmentBreakdown: departments.reduce((acc, dept) => {
      if (dept.value !== "all") {
        acc[dept.value] = cvApplications.filter(
          (a) => a.department === dept.value
        ).length;
      }
      return acc;
    }, {}),
  };

  // Handle application selection
  const handleApplicationSelect = (applicationId) => {
    setSelectedApplications((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(applicationId)) {
        newSet.delete(applicationId);
      } else {
        newSet.add(applicationId);
      }
      return newSet;
    });
  };

  // Handle select all applications
  const handleSelectAll = () => {
    if (selectedApplications.size === filteredAndSortedApplications.length) {
      setSelectedApplications(new Set());
    } else {
      setSelectedApplications(new Set(filteredAndSortedApplications.map((a) => a.id)));
    }
  };

  // Handle clear selection
  const handleClearSelection = () => {
    setSelectedApplications(new Set());
    setSelectionMode(false);
  };

  // Handle sort
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Handle status actions
  const handleStatusAction = async (application, newStatus) => {
    try {
      console.log(`[CVProcessingPage] Updating status to ${newStatus}:`, application.id);
      
      // Update local state
      setCvApplications((prev) =>
        prev.map((a) =>
          a.id === application.id
            ? {
                ...a,
                status: newStatus,
                last_updated: new Date().toISOString().split('T')[0],
              }
            : a
        )
      );

      addToast({
        title: `Status Updated`,
        message: `${application.applicant_name} status changed to ${newStatus.replace('_', ' ')}`,
        variant: newStatus === "hired" ? "success" : newStatus === "rejected" ? "danger" : "info",
      });

    } catch (error) {
      console.error(`[CVProcessingPage] Error updating status:`, error);
      addToast({
        title: "Error",
        message: `Failed to update application status. Please try again.`,
        variant: "danger",
      });
    }
  };

  // Add toast notification
  const addToast = (toast) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { ...toast, id, show: true }]);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // Handle export
  const handleExport = (format) => {
    console.log(`[CVProcessingPage] Exporting applications as ${format}`);
    
    const dataToExport = filteredAndSortedApplications;
    
    if (format === "csv") {
      const headers = [
        "Applicant Name",
        "Email",
        "Phone",
        "Position Applied",
        "Department",
        "Experience Level",
        "Years Experience",
        "Status",
        "Rating",
        "Application Date",
        "Salary Expectation",
      ];
      
      const csvContent = [
        headers.join(","),
        ...dataToExport.map((a) =>
          [
            `"${a.applicant_name}"`,
            `"${a.email}"`,
            `"${a.phone}"`,
            `"${a.position_applied}"`,
            `"${a.department}"`,
            `"${a.experience_level}"`,
            a.years_experience,
            `"${a.status}"`,
            a.rating,
            a.application_date,
            a.salary_expectation,
          ].join(",")
        ),
      ].join("\n");
      
      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cv_applications_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    }
    
    setShowExportModal(false);
    addToast({
      title: "Export Complete",
      message: `CV applications exported as ${format.toUpperCase()}`,
      variant: "success",
    });
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  console.log("[CVProcessingPage] Rendering - isSettingsInitialized:", isSettingsInitialized);
  if (!isSettingsInitialized) {
    console.log("[CVProcessingPage] Showing loading state");
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "100vh" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Settings...</div>
          <div className="mt-2 text-muted small">Please wait while we initialize the page...</div>
        </div>
      </div>
    );
  }
  console.log("[CVProcessingPage] Settings initialized, rendering main content");

  return (
    <div className="cv-processing-container">
      {/* Toast Container */}
      <ToastContainer
        position="top-end"
        className="p-3 cv-toast-container"
        style={{ zIndex: 9999 }}
      >
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            show={toast.show}
            onClose={() =>
              setToasts((prev) => prev.filter((t) => t.id !== toast.id))
            }
            delay={5000}
            autohide
            bg={toast.variant}
            className="cv-toast"
          >
            <Toast.Header closeButton={true}>
              <strong className="me-auto">{toast.title}</strong>
            </Toast.Header>
            <Toast.Body className="text-white">{toast.message}</Toast.Body>
          </Toast>
        ))}
      </ToastContainer>

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-4 cv-processing-header">
        <div>
          <h4
            className="mb-0"
            style={{
              color: "var(--text-color)",
              fontWeight: "600",
            }}
          >
            <i className="bi bi-file-person me-2"></i>CV Processing & Recruitment
          </h4>
          <p className="mb-0 text-muted small">
            Comprehensive candidate evaluation and hiring management system
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            variant="outline-primary"
            title="Import CV applications from file"
            onClick={() => setShowImportModal(true)}
          >
            <i className="bi bi-upload me-2"></i>Import CVs
          </Button>
          <Button
            variant="outline-primary"
            title="Export application data"
            onClick={() => setShowExportModal(true)}
          >
            <i className="bi bi-download me-2"></i>Export
          </Button>
          <Button
            variant="outline-primary"
            title="Refresh applications list"
            onClick={fetchCVApplications}
            disabled={isLoading}
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <Alert
          variant="danger"
          dismissible
          onClose={() => setError(null)}
          className="mb-4"
        >
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-file-earmark-person fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Applications</h6>
            <h4 className="mb-0 text-primary">{stats.totalApplications}</h4>
            <small className="text-muted">Received applications</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-inbox fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">New Applications</h6>
            <h4 className="mb-0 text-info">{stats.newApplications}</h4>
            <small className="text-muted">Awaiting review</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-calendar-check fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Interviews</h6>
            <h4 className="mb-0 text-warning">{stats.interviewsScheduled}</h4>
            <small className="text-muted">Scheduled</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-person-check fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Hired</h6>
            <h4 className="mb-0 text-success">{stats.hired}</h4>
            <small className="text-muted">Successful placements</small>
          </div>
        </Col>
      </Row>

      {/* Search and Filters */}
      <div className="settings-card p-3 mb-4">
        <Row className="g-3 align-items-end">
          <Col md={3}>
            <Form.Label>Search Applications</Form.Label>
            <InputGroup>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by name, email, position..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={2}>
            <Form.Label>Position</Form.Label>
            <Form.Select
              value={positionFilter}
              onChange={(e) => setPositionFilter(e.target.value)}
            >
              {positionTypes.map((type) => (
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
              {applicationStatuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={2}>
            <Form.Label>Department</Form.Label>
            <Form.Select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              {departments.map((dept) => (
                <option key={dept.value} value={dept.value}>
                  {dept.label}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={2}>
            <Form.Label>Experience</Form.Label>
            <Form.Select
              value={experienceFilter}
              onChange={(e) => setExperienceFilter(e.target.value)}
            >
              {experienceLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </Form.Select>
          </Col>
          <Col md={1}>
            <Button
              variant="outline-secondary"
              className="w-100"
              onClick={() => {
                setSearchTerm("");
                setPositionFilter("all");
                setStatusFilter("all");
                setDepartmentFilter("all");
                setExperienceFilter("all");
              }}
            >
              Clear
            </Button>
          </Col>
        </Row>
        <div className="mt-2 d-flex justify-content-between align-items-center">
          <small className="text-muted">
            Showing {filteredAndSortedApplications.length} of {cvApplications.length} applications
          </small>
              <div className="d-flex gap-2 align-items-center">
            {selectedApplications.size > 0 && (
              <>
                <Badge bg="primary" className="me-2">
                  {selectedApplications.size} selected
                </Badge>
                <Button
                  variant="outline-primary"
                  size="sm"
                  onClick={() => setShowBulkActionModal(true)}
                  title="Bulk actions for selected applications"
                >
                  <i className="bi bi-check-circle me-1"></i>
                  Bulk Actions
                </Button>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={handleClearSelection}
                  title="Clear selection"
                >
                  <i className="bi bi-x-circle me-1"></i>
                  Clear
                </Button>
              </>
            )}
            <Button
              variant={selectionMode ? "primary" : "outline-primary"}
              size="sm"
              onClick={() => setSelectionMode(!selectionMode)}
              title="Toggle selection mode"
            >
              <i className="bi bi-check-square me-1"></i>
              {selectionMode ? "Exit Selection" : "Select Mode"}
            </Button>
          </div>
        </div>
      </div>

      {/* CV Applications Table */}
      <Accordion defaultActiveKey="0" className="mb-4">
        <Accordion.Item eventKey="0" className="settings-card">
          <Accordion.Header>
            <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
              <i className="bi bi-table me-2"></i>CV Applications
            </h5>
          </Accordion.Header>
          <Accordion.Body className="p-0">
            {isLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" role="status" className="mb-3" />
                <div>Loading applications...</div>
              </div>
            ) : filteredAndSortedApplications.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-file-earmark-person fs-1 text-muted mb-3 d-block"></i>
                <p className="text-muted">
                  No applications found matching your criteria.
                </p>
                <Button 
                  variant="outline-primary"
                  onClick={() => setShowAddApplicationModal(true)}
                >
                  <i className="bi bi-plus-circle me-2"></i>Add First Application
                </Button>
              </div>
            ) : (
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      {selectionMode && (
                        <th style={{ width: "50px" }}>
                          <Form.Check
                            type="checkbox"
                            checked={
                              selectedApplications.size === filteredAndSortedApplications.length &&
                              filteredAndSortedApplications.length > 0
                            }
                            onChange={handleSelectAll}
                            title="Select all visible applications"
                          />
                        </th>
                      )}
                      <th 
                        className={sortField === "applicant_name" ? "sorted" : ""}
                        onClick={() => handleSort("applicant_name")}
                        style={{ cursor: "pointer" }}
                        title="Click to sort by name"
                      >
                        Applicant{" "}
                        {sortField === "applicant_name" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "position_applied" ? "sorted" : ""}
                        onClick={() => handleSort("position_applied")}
                        style={{ cursor: "pointer" }}
                        title="Click to sort by position"
                      >
                        Position{" "}
                        {sortField === "position_applied" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "department" ? "sorted" : ""}
                        onClick={() => handleSort("department")}
                        style={{ cursor: "pointer" }}
                        title="Click to sort by department"
                      >
                        Department{" "}
                        {sortField === "department" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "experience_level" ? "sorted" : ""}
                        onClick={() => handleSort("experience_level")}
                        style={{ cursor: "pointer" }}
                        title="Click to sort by experience"
                      >
                        Experience{" "}
                        {sortField === "experience_level" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "status" ? "sorted" : ""}
                        onClick={() => handleSort("status")}
                        style={{ cursor: "pointer" }}
                        title="Click to sort by status"
                      >
                        Status{" "}
                        {sortField === "status" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "rating" ? "sorted" : ""}
                        onClick={() => handleSort("rating")}
                        style={{ cursor: "pointer" }}
                        title="Click to sort by rating"
                      >
                        Rating{" "}
                        {sortField === "rating" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th 
                        className={sortField === "application_date" ? "sorted" : ""}
                        onClick={() => handleSort("application_date")}
                        style={{ cursor: "pointer" }}
                        title="Click to sort by application date"
                      >
                        Applied{" "}
                        {sortField === "application_date" && (
                          <i className={`bi bi-arrow-${sortDirection === "asc" ? "up" : "down"}`}></i>
                        )}
                      </th>
                      <th style={{ width: "150px" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAndSortedApplications.map((application) => (
                      <tr
                        key={application.id}
                        style={{
                          cursor: "pointer",
                        }}
                        onClick={() => {
                          setSelectedApplication(application);
                          setShowApplicationDetailModal(true);
                        }}
                      >
                        {selectionMode && (
                          <td onClick={(e) => e.stopPropagation()}>
                            <Form.Check
                              type="checkbox"
                              checked={selectedApplications.has(application.id)}
                              onChange={() => handleApplicationSelect(application.id)}
                            />
                          </td>
                        )}
                        <td>
                          <div className="d-flex align-items-center">
                            <i className="bi bi-person-circle me-2 text-primary fs-4"></i>
                            <div>
                              <strong>{application.applicant_name}</strong>
                              <br />
                              <small className="text-muted">{application.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <strong>{application.position_applied}</strong>
                          <br />
                          <small className="text-muted">{application.years_experience} years exp.</small>
                        </td>
                        <td>
                          <Badge bg="info" className="text-capitalize">
                            {application.department.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td>
                          <Badge bg="secondary" className="text-capitalize">
                            {application.experience_level.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td>
                          <Badge 
                            bg={applicationStatuses.find(s => s.value === application.status)?.color || "secondary"}
                            className="text-capitalize"
                          >
                            {application.status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <div className="me-2">
                              {[...Array(5)].map((_, i) => (
                                <i
                                  key={i}
                                  className={`bi bi-star${i < Math.floor(application.rating) ? "-fill" : ""} text-warning`}
                                  style={{ fontSize: "12px" }}
                                ></i>
                              ))}
                            </div>
                            <small>{application.rating}</small>
                          </div>
                        </td>
                        <td>
                          <small>{application.application_date}</small>
                        </td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div className="d-flex gap-1">
                            {application.status === "received" && (
                              <>
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  onClick={() => handleStatusAction(application, "screening")}
                                  title="Start screening"
                                >
                                  <i className="bi bi-search"></i>
                                </Button>
                              </>
                            )}
                            {application.status === "screening" && (
                              <Button
                                variant="outline-primary"
                                size="sm"
                                onClick={() => handleStatusAction(application, "interview_scheduled")}
                                title="Schedule interview"
                              >
                                <i className="bi bi-calendar-check"></i>
                              </Button>
                            )}
                            <Dropdown>
                              <Dropdown.Toggle 
                                variant="outline-secondary" 
                                size="sm"
                              >
                                <i className="bi bi-three-dots"></i>
                              </Dropdown.Toggle>
                              <Dropdown.Menu>
                                <Dropdown.Item
                                  onClick={() => {
                                    setSelectedApplication(application);
                                    setShowApplicationDetailModal(true);
                                  }}
                                >
                                  <i className="bi bi-eye me-2"></i>View Details
                                </Dropdown.Item>
                                <Dropdown.Divider />
                                <Dropdown.Item
                                  onClick={() => handleStatusAction(application, "hired")}
                                >
                                  <i className="bi bi-person-check me-2 text-success"></i>Hire
                                </Dropdown.Item>
                                <Dropdown.Item
                                  onClick={() => handleStatusAction(application, "rejected")}
                                >
                                  <i className="bi bi-person-x me-2 text-danger"></i>Reject
                                </Dropdown.Item>
                              </Dropdown.Menu>
                            </Dropdown>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      {/* Export Modal */}
      <Modal
        show={showExportModal}
        onHide={() => setShowExportModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title style={{ color: "#000000" }}>
            <i className="bi bi-download me-2"></i>Export CV Applications
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ color: "#000000" }}>
          <div className="text-center mb-4">
            <p>Export {filteredAndSortedApplications.length} applications in your preferred format:</p>
          </div>
          <div className="d-grid gap-2">
            <Button
              variant="outline-primary"
              onClick={() => handleExport("csv")}
              className="text-start"
            >
              <i className="bi bi-filetype-csv me-3"></i>
              <div>
                <strong>CSV Format</strong>
                <br />
                <small className="text-muted">Compatible with Excel and Google Sheets</small>
              </div>
            </Button>
            <Button
              variant="outline-primary"
              onClick={() => handleExport("excel")}
              className="text-start"
            >
              <i className="bi bi-file-earmark-excel me-3"></i>
              <div>
                <strong>Excel Format</strong>
                <br />
                <small className="text-muted">Native Excel file with formatting</small>
              </div>
            </Button>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowExportModal(false)}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Application Detail Modal */}
      <Modal
        show={showApplicationDetailModal}
        onHide={() => setShowApplicationDetailModal(false)}
        size="xl"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title style={{ color: "#000000" }}>
            <i className="bi bi-person-badge me-2"></i>
            Application Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ color: "#000000" }}>
          {selectedApplication && (
            <Row className="g-4">
              <Col md={8}>
                <Card>
                  <Card.Header style={{ backgroundColor: "#FFA500", color: "#000000" }}>
                    <h5 className="mb-0" style={{ color: "#000000" }}>
                      {selectedApplication.applicant_name}
                      <Badge
                        bg={
                          applicationStatuses.find(
                            (s) => s.value === selectedApplication.status
                          )?.color || "secondary"
                        }
                        className="ms-2"
                      >
                        {selectedApplication.status.replace("_", " ")}
                      </Badge>
                    </h5>
                  </Card.Header>
                  <Card.Body>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Label className="fw-bold" style={{ color: "#000000" }}>Position Applied:</Form.Label>
                        <p className="mb-0" style={{ color: "#000000" }}>{selectedApplication.position_applied}</p>
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold" style={{ color: "#000000" }}>Department:</Form.Label>
                        <p className="mb-0" style={{ color: "#000000" }}>{selectedApplication.department}</p>
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold" style={{ color: "#000000" }}>Email:</Form.Label>
                        <p className="mb-0">
                          <a href={`mailto:${selectedApplication.email}`} style={{ color: "#000000" }}>
                            {selectedApplication.email}
                          </a>
                        </p>
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold" style={{ color: "#000000" }}>Phone:</Form.Label>
                        <p className="mb-0">
                          <a href={`tel:${selectedApplication.phone}`} style={{ color: "#000000" }}>
                            {selectedApplication.phone}
                          </a>
                        </p>
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold" style={{ color: "#000000" }}>Experience Level:</Form.Label>
                        <p className="mb-0 text-capitalize" style={{ color: "#000000" }}>
                          {selectedApplication.experience_level.replace("_", " ")} ({selectedApplication.years_experience} years)
                        </p>
                      </Col>
                      <Col md={6}>
                        <Form.Label className="fw-bold" style={{ color: "#000000" }}>Availability:</Form.Label>
                        <p className="mb-0" style={{ color: "#000000" }}>{selectedApplication.availability}</p>
                      </Col>
                      <Col md={12}>
                        <Form.Label className="fw-bold" style={{ color: "#000000" }}>Notes:</Form.Label>
                        <p className="mb-0" style={{ color: "#000000" }}>{selectedApplication.notes}</p>
                      </Col>
                      <Col md={12}>
                        <Form.Label className="fw-bold" style={{ color: "#000000" }}>Skills:</Form.Label>
                        <div className="d-flex flex-wrap gap-2">
                          {selectedApplication.skills?.map((skill, index) => (
                            <Badge key={index} bg="light" text="dark" className="border">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={4}>
                <Card>
                  <Card.Header>
                    <h6 className="mb-0" style={{ color: "#000000" }}>Application Summary</h6>
                  </Card.Header>
                  <Card.Body>
                    <div className="text-center mb-3">
                      <div className="display-4 text-warning">
                        {selectedApplication.rating}
                      </div>
                      <div className="mb-2">
                        {[...Array(5)].map((_, i) => (
                          <i
                            key={i}
                            className={`bi bi-star${
                              i < Math.floor(selectedApplication.rating) ? "-fill" : ""
                            } text-warning`}
                          ></i>
                        ))}
                      </div>
                      <small className="text-muted" style={{ color: "#000000" }}>Application Rating</small>
                    </div>
                    
                    <div className="border-top pt-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span style={{ color: "#000000" }}>Application Date:</span>
                        <small style={{ color: "#000000" }}>{selectedApplication.application_date}</small>
                      </div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span style={{ color: "#000000" }}>Salary Expectation:</span>
                        <Badge bg="info">${selectedApplication.salary_expectation?.toLocaleString()}</Badge>
                      </div>
                      {selectedApplication.interview_date && (
                        <div className="d-flex justify-content-between align-items-center">
                          <span style={{ color: "#000000" }}>Interview Date:</span>
                          <small style={{ color: "#000000" }}>{selectedApplication.interview_date}</small>
                        </div>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowApplicationDetailModal(false)}>
            Close
          </Button>
          <Button 
            variant="outline-primary"
            onClick={() => {
              setShowApplicationDetailModal(false);
              // Open edit modal or perform other actions
            }}
          >
            Edit Application
          </Button>
        </Modal.Footer>
      </Modal>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
      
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

      {/* Chatbot Integration */}
      {currentUser && (
        <div className="document-chatbot-container">
          {createDocumentChatbot({
            pageId: "01500-hr-cv-processing",
            disciplineCode: "01500",
            userId: currentUser.id,
            chatType: "agent-hr-recruitment",
            title: "HR Recruitment Assistant",
            welcomeMessage: PromptsService.getPromptByKey("hr_recruitment_assistant_default", "I'll help you with CV screening, candidate evaluation, and recruitment processes. How can I assist with hiring today?"),
            exampleQueries: [
              "Screen CVs for specific technical requirements",
              "Generate interview questions for engineering positions",
              "Compare candidate qualifications and experience",
              "Provide hiring recommendations based on job requirements"
            ],
            theme: {
              primary: "#FFA500",
              secondary: "#FFB84D"
            }
          })}
        </div>
      )}
    </div>
  );
};

export default CVProcessingPage;
