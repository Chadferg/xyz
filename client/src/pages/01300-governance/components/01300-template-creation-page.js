// PRE-COMPONENT DEBUG
console.log("=== DOCUMENT MANAGEMENT PAGE FILE LOADED ===");
console.log("Current timestamp:", new Date().toISOString());
console.log("Window object available:", !!window);
console.log("=== END PRE-COMPONENT DEBUG ===");

// Import statements
import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import {
  Card,
  Button,
  Row,
  Col,
  Tabs,
  Tab,
  Spinner,
  Alert,
  Modal,
  Form,
  Badge,
  Table,
  InputGroup,
  Dropdown,
  DropdownButton,
  ProgressBar,
} from "react-bootstrap";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  FileText,
  Settings,
  FileUp,
  ArrowLeft,
} from "lucide-react";

// MANDATORY: Core imports for ALL pages - Using ES modules with webpack aliases
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Supabase integration
import { getSupabase } from "../../../common/js/auth/00175-supabase-client.js";

// PDF Processing utilities
import EnhancedPDFFormExtractor from "@common/js/pdf/EnhancedPDFFormExtractor.js";
import FormGenerator from "@common/js/pdf/FormGenerator.js";

// AI Enhancement utilities
import FormIntelligence from "@common/js/ai/FormIntelligence.js";

// Organization & Discipline Selection
import OrganizationDisciplineSelector from "./OrganizationDisciplineSelector.js";

// Organization Config
import organizationConfig from "../../../common/js/config/00200-organization-config.js";

// Chatbot imports - using sample from 00900 version management page
import ChatbotBase from "@components/chatbots/base/ChatbotBase.js";
import "@components/chatbots/base/chatbot-base.css";

// Page-specific imports
import "./css/01300-template-creation-style.css";

const TemplateCreationPage = () => {
  // Test logging at component start
  console.log("[DEBUG] DocumentManagementPage COMPONENT STARTING");

  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Page state
  const [activeTab, setActiveTab] = useState("templates");
  const [templates, setTemplates] = useState([]);
  const [categories, setCategories] = useState([
    { id: 1, name: "Legal Documents", description: "Contracts, agreements, and legal forms", count: 15, color: "#007bff" },
    { id: 2, name: "HR Forms", description: "Employee onboarding, evaluations, and HR paperwork", count: 8, color: "#28a745" },
    { id: 3, name: "Financial Reports", description: "Budget templates, expense reports, and financial statements", count: 12, color: "#ffc107" },
    { id: 4, name: "Project Management", description: "Project plans, timelines, and status reports", count: 20, color: "#17a2b8" },
    { id: 5, name: "Quality Assurance", description: "Inspection forms, checklists, and quality control documents", count: 6, color: "#dc3545" },
    { id: 6, name: "Safety Documents", description: "Safety protocols, incident reports, and compliance forms", count: 10, color: "#6f42c1" },
    { id: 7, name: "Procurement", description: "Purchase orders, vendor forms, and procurement templates", count: 14, color: "#fd7e14" },
    { id: 8, name: "Training Materials", description: "Training guides, certificates, and educational documents", count: 5, color: "#20c997" }
  ]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDiscipline, setSelectedDiscipline] = useState("all");
  const [disciplines, setDisciplines] = useState([]);
  const [selectedTemplates, setSelectedTemplates] = useState([]);

  // Categories tab specific state for Option 2 implementation
  const [selectedCategoryTabFilter, setSelectedCategoryTabFilter] = useState("");
  const [viewMode, setViewMode] = useState("overview"); // 'overview' or 'templates'

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    template_type: "document",
    content: "",
    fields: [],
    settings: {},
  });

  // Dashboard stats
  const [dashboardStats, setDashboardStats] = useState({
    totalTemplates: 0,
    activeTemplates: 0,
    documentsGenerated: 0,
    recentActivity: 0,
  });

  // Chatbot state
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");

  // PDF Processing state
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [processingFiles, setProcessingFiles] = useState([]);
  const [processedForms, setProcessedForms] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [showProcessingSettings, setShowProcessingSettings] = useState(false);
  const [processingSettings, setProcessingSettings] = useState({
    formStyle: "default",
    fieldValidation: "basic",
    includeMetadata: true,
    preserveFormatting: true,
  });

  // Debug state for PDF tab
  console.log("[DEBUG] DocumentManagement Render - activeTab:", activeTab);
  console.log("[DEBUG] DocumentManagement Render - isProcessing:", isProcessing);
  console.log(
    "[DEBUG] DocumentManagement Render - uploadedFiles:",
    uploadedFiles.length
  );

  // Organization & Discipline Selection state
  const [showOrgDisciplineSelector, setShowOrgDisciplineSelector] =
    useState(false);
  const [selectedOrganizations, setSelectedOrganizations] = useState([]);
  const [selectedDisciplines, setSelectedDisciplines] = useState([]);
  const [selectedSectors, setSelectedSectors] = useState([]);
  const [selectionMetadata, setSelectionMetadata] = useState(null);

  // File upload refs
  const fileInputRef = useRef(null);

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log(
      "[TemplateCreation] Component mounting - setting title and initializing settings"
    );
    document.title = "Document Management - Governance";

    // Set page name for Accordion system
    window.pageName = "01300-document-management";

    const initSettings = async () => {
      try {
        console.log("[TemplateCreation] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[TemplateCreation] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[TemplateCreation] Settings manager initialized");
        try {
          if (
            settingsManager &&
            typeof settingsManager.applySettings === "function"
          ) {
            await settingsManager.applySettings();
            console.log("[TemplateCreation] Settings applied successfully");
          } else {
            console.log(
              "[TemplateCreation] Settings manager applySettings not available, skipping"
            );
          }
        } catch (applyError) {
          console.warn(
            "[TemplateCreation] Could not apply settings, using defaults:",
            applyError.message || applyError
          );
          // Continue with initialization despite settings error
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[TemplateCreation] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        // Still set as initialized to allow component to load
        setIsSettingsInitialized(true);
      }
    };

    initSettings();

    // Cleanup function
    return () => {
      console.log("[TemplateCreation] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Drag and Drop Functionality
  useEffect(() => {
    const uploadArea = document.getElementById("pdf-upload-area");
    if (uploadArea) {
      const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadArea.classList.add("dragover");
      };

      const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.target === uploadArea) {
          uploadArea.classList.remove("dragover");
        }
      };

      const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        uploadArea.classList.remove("dragover");

        const files = e.dataTransfer.files;
        if (files.length > 0) {
          handleDroppedFiles(files);
        }
      };

      uploadArea.addEventListener("dragover", handleDragOver);
      uploadArea.addEventListener("dragleave", handleDragLeave);
      uploadArea.addEventListener("drop", handleDrop);

      return () => {
        uploadArea.removeEventListener("dragover", handleDragOver);
        uploadArea.removeEventListener("dragleave", handleDragLeave);
        uploadArea.removeEventListener("drop", handleDrop);
      };
    }
  }, []);

  // Handle dropped files
  const handleDroppedFiles = (files) => {
    const pdfFiles = Array.from(files).filter(
      (file) => file.type === "application/pdf"
    );

    if (pdfFiles.length === 0) {
      addChatMessage(
        "agent",
        "No PDF files found in dropped files. Please drop PDF files only.",
        "Error Agent"
      );
      return;
    }

    if (files.length > pdfFiles.length) {
      addChatMessage(
        "agent",
        `${files.length - pdfFiles.length} non-PDF files were skipped. Only PDF files are supported.`,
        "Error Agent"
      );
    }

    const newFiles = pdfFiles.map((file) => ({
      file,
      id: Date.now() + Math.random(),
      status: "pending",
      progress: 0,
    }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);

    addChatMessage(
      "agent",
      `Added ${newFiles.length} PDF file(s) from drag and drop. Click "Generate HTML Forms" when ready.`,
      "PDF Processing Agent"
    );
  };

  // Add chat message helper function
  const addChatMessage = (sender, message, agentName = "") => {
    const chatMessage = {
      id: Date.now(),
      sender: sender,
      message: message,
      timestamp: new Date().toISOString(),
      agentName: agentName || (sender === "agent" ? "System Agent" : ""),
    };
    setChatMessages((prev) => [...prev, chatMessage]);
  };

  // Load initial data
  useEffect(() => {
    if (isSettingsInitialized) {
      loadTemplates();
      loadCategories();
      loadDisciplines();
      loadDashboardStats();
      initializeChatbot();
    }
  }, [isSettingsInitialized]);

  // Load templates from Supabase
  const loadTemplates = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if we have Supabase connection
      const supabase = getSupabase();
      if (!supabase) {
        console.error(
          "[TemplateCreation] Supabase client not available - using mock data for development"
        );
        setTemplates(generateMockTemplates());
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("governance_document_templates")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn(
          "[TemplateCreation] Database table doesn't exist - using mock data:",
          error.message
        );
        setTemplates(generateMockTemplates());
      } else {
        setTemplates(data || []);
      }
    } catch (err) {
      console.error("[TemplateCreation] Error in loadTemplates:", err);
      setTemplates(generateMockTemplates());
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load categories
  const loadCategories = useCallback(async () => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        console.error(
          "[TemplateCreation] Supabase client not available for categories"
        );
        setCategories([]);
        return;
      }

      // First, load templates to calculate actual counts
      const { data: templatesData } = await supabase
        .from("governance_document_templates")
        .select("category");

      // Load categories from database
      const { data, error } = await supabase
        .from("template_categories")
        .select("*");

      if (error) {
        console.warn(
          "[TemplateCreation] Categories table does not exist - loading mock categories:",
          error.message
        );
        setCategories([
          { id: "forms", name: "Forms", count: 15 },
          { id: "policies", name: "Policies", count: 8 },
          { id: "approvals", name: "Approval Matrices", count: 12 },
          { id: "reports", name: "Reports", count: 6 },
        ]);
      } else {
        // Calculate actual counts based on templates
        const categoryCounts = {};
        if (templatesData) {
          templatesData.forEach((template) => {
            if (template.category) {
              categoryCounts[template.category] =
                (categoryCounts[template.category] || 0) + 1;
            }
          });
        }

        // Update categories with actual counts
        const updatedCategories = data.map((category) => ({
          ...category,
          count: categoryCounts[category.id] || category.count || 0,
        }));

        setCategories(updatedCategories);
      }
    } catch (err) {
      console.error("[TemplateCreation] Error loading categories:", err);
      setCategories([]);
    }
  }, []);

  // Load disciplines from API (now using proper disciplines endpoint)
  const loadDisciplines = useCallback(async () => {
    try {
      console.log("[TemplateCreation] Fetching disciplines from SUPABASE disciplines table...");

      // Get active organization context for filtering
      let organizationId = null;
      let activeOrganizations = organizationConfig.getActiveOrganization();

      // Set default organization to "EPCM Organization" if none is active
      if (!activeOrganizations || activeOrganizations.length === 0) {
        console.log("[TemplateCreation] No active organization found, setting default to 'EPCM Organization'");
        const defaultOrgSet = organizationConfig.setActiveOrganization("EPCM Organization");
        if (defaultOrgSet) {
          console.log("[TemplateCreation] Default organization 'EPCM Organization' set successfully");
          activeOrganizations = organizationConfig.getActiveOrganization();
        } else {
          console.warn("[TemplateCreation] Failed to set default organization 'EPCM Organization'");
        }
      }

      if (activeOrganizations && activeOrganizations.length > 0) {
        organizationId = activeOrganizations[0].organization_id;
        console.log("[TemplateCreation] Filtering disciplines by active organization:", {
          organizationId: `${organizationId.substring(0, 8)}...`,
          organizationName: activeOrganizations[0].organization_name || 'Unknown'
        });
      } else {
        console.log("[TemplateCreation] No organization context found - fetching all active disciplines");
      }

      // Create API URL with organization filtering
      const apiUrl = `/api/disciplines${organizationId ? `?organization_id=${organizationId}` : ""}`;
      console.log("[TemplateCreation] API URL:", apiUrl);

      // Fetch from the disciplines API endpoint with organization filtering
      const response = await fetch(apiUrl);
      console.log("[TemplateCreation] API Response Status:", response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("[TemplateCreation] API Error Response:", errorText);
        throw new Error(
          `API request failed: ${response.status} ${response.statusText} - ${errorText}`
        );
      }

      const data = await response.json();
      console.log("[TemplateCreation] API Response Data:", {
        dataType: Array.isArray(data) ? 'array' : typeof data,
        dataLength: Array.isArray(data) ? data.length : 'N/A',
        firstItem: data && Array.isArray(data) && data.length > 0 ? data[0] : null,
        totalItems: Array.isArray(data) ? data.length : 0
      });

      // Validate data structure and provide clear logging
      if (!Array.isArray(data)) {
        console.warn("[TemplateCreation] API returned non-array data:", data);
        throw new Error("API did not return expected array format for disciplines");
      }

      if (data.length === 0) {
        console.warn("[TemplateCreation] API returned empty disciplines array");
        console.warn("This might be because:");
        console.warn("- No disciplines exist for the organization");
        console.warn("- Organization filter is too restrictive");
        console.warn("- Database 'disciplines' table is empty");
        if (organizationId) {
          console.warn("- Organization ID might be incorrect:", organizationId);
        }
      }

      console.log(`[TemplateCreation] Successfully loaded ${data.length} disciplines from API`);

      if (data.length > 0) {
        console.log("[TemplateCreation] Sample discipline:", JSON.stringify(data[0], null, 2));
        console.log("[TemplateCreation] Available fields:", Object.keys(data[0]).join(', '));
      }

      // Set the disciplines directly from API response
      setDisciplines(data);

    } catch (err) {
      console.error("[TemplateCreation] Error loading disciplines from API:", {
        message: err.message,
        stack: err.stack,
        apiUrl: err.apiUrl || 'N/A',
        responseStatus: err.responseStatus || 'N/A'
      });

      // Use mock data as fallback
      console.warn("[TemplateCreation] Using mock disciplines data as fallback");
      const mockDisciplines = [
        { id: "construction", name: "Construction", code: "00300", category: "engineering", organization_id: null, is_active: true },
        { id: "contracts", name: "Contracts", code: "00400", category: "management", organization_id: null, is_active: true },
        { id: "design", name: "Design", code: "00800", category: "engineering", organization_id: null, is_active: true },
        { id: "finance", name: "Finance", code: "01200", category: "business", organization_id: null, is_active: true },
        { id: "governance", name: "Governance", code: "01300", category: "management", organization_id: null, is_active: true },
        { id: "hr", name: "Human Resources", code: "01500", category: "business", organization_id: null, is_active: true },
        { id: "logistics", name: "Logistics", code: "01700", category: "operations", organization_id: null, is_active: true },
        { id: "operations", name: "Operations", code: "01800", category: "operations", organization_id: null, is_active: true },
        { id: "procurement", name: "Procurement", code: "01900", category: "business", organization_id: null, is_active: true },
        { id: "safety", name: "Safety", code: "02400", category: "compliance", organization_id: null, is_active: true }
      ];

      console.log("[TemplateCreation] Setting mock disciplines:", mockDisciplines.length, "items");
      setDisciplines(mockDisciplines);
    }
  }, []);

  // Load dashboard statistics from Supabase
  const loadDashboardStats = useCallback(async () => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        console.error(
          "[TemplateCreation] Supabase client not available for dashboard stats"
        );
        setDashboardStats({
          totalTemplates: 0,
          activeTemplates: 0,
          documentsGenerated: 0,
          recentActivity: 0,
        });
        return;
      }

      // 1. Get total templates from governance_document_templates table
      console.log("[DEBUG] Executing total templates query...");
      const totalResult = await supabase
        .from("governance_document_templates")
        .select("*", { count: "exact", head: true });
      const { count: totalTemplates, error: templatesError } = totalResult;
      console.log("[DEBUG] Total templates result:", totalResult);

      // 2. Get active templates count
      console.log("[DEBUG] Executing active templates query...");
      const activeResult = await supabase
        .from("governance_document_templates")
        .select("*", { count: "exact", head: true })
        .eq("status", "active");
      const { count: activeTemplates, error: activeError } = activeResult;
      console.log("[DEBUG] Active templates result:", activeResult);

      // 3. Get documents generated from contract documents (this month)
      console.log("[DEBUG] Executing documents generated query...");
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      const docsResult = await supabase
        .from("a_00435_contracts_post_data")
        .select("*", { count: "exact", head: true })
        .gte("created_at", startOfMonth.toISOString());
      const { count: documentsGenerated, error: docsError } = docsResult;
      console.log("[DEBUG] Documents generated result:", docsResult);

      // 4. Get recent activity (templates modified today)
      console.log("[DEBUG] Executing recent activity query...");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const activityResult = await supabase
        .from("governance_document_templates")
        .select("*", { count: "exact", head: true })
        .gte("updated_at", today.toISOString())
        .neq("updated_at", "created_at"); // Ensure it's a modification, not creation
      const { count: recentActivity, error: activityError } = activityResult;
      console.log("[DEBUG] Recent activity result:", activityResult);

      // Handle errors gracefully with default values of 0
      const stats = {
        totalTemplates: templatesError ? 0 : totalTemplates || 0,
        activeTemplates: activeError ? 0 : activeTemplates || 0,
        documentsGenerated: docsError ? 0 : documentsGenerated || 0,
        recentActivity: activityError ? 0 : recentActivity || 0,
      };

      // Log any errors for debugging
      // Test Supabase client connection
      console.log("[TemplateCreation] Supabase client available:", !!supabase);
      console.log("[TemplateCreation] Stats query results:");
      console.log(
        "- Total templates count:",
        totalTemplates,
        "Error:",
        templatesError
      );
      console.log(
        "- Active templates count:",
        activeTemplates,
        "Error:",
        activeError
      );
      console.log(
        "- Documents generated count:",
        documentsGenerated,
        "Error:",
        docsError
      );
      console.log(
        "- Recent activity count:",
        recentActivity,
        "Error:",
        activityError
      );

      console.log("[TemplateCreation] Loaded dashboard stats:", stats);
      setDashboardStats(stats);
    } catch (err) {
      console.error("[TemplateCreation] Error loading dashboard stats:", err);
      // No fallback - set all to 0
      setDashboardStats({
        totalTemplates: 0,
        activeTemplates: 0,
        documentsGenerated: 0,
        recentActivity: 0,
      });
    }
  }, []);

  // Initialize chatbot
  const initializeChatbot = () => {
    setChatMessages([
      {
        id: 1,
        sender: "agent",
        message:
          "Welcome to Template Creation! I can help you create, manage, and optimize document templates for governance processes. What would you like to work on today?",
        timestamp: new Date().toISOString(),
        agentName: "Template Assistant",
      },
    ]);
  };

  // Filter templates based on search, category, and discipline
  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      const matchesSearch =
        template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        template.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" || template.category === selectedCategory;
      const matchesDiscipline =
        selectedDiscipline === "all" ||
        template.discipline === selectedDiscipline;
      return matchesSearch && matchesCategory && matchesDiscipline;
    });
  }, [templates, searchTerm, selectedCategory, selectedDiscipline]);

  // Generate development/demo templates when database is not available
  const generateMockTemplates = useCallback(() => {
    console.log("[TemplateCreation] Database not available - showing demo templates for development");

    // Only show demo data in development environment
    const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    if (!isDevelopment) {
      return []; // Empty array for production
    }

    // Comprehensive demo data showcasing different combinations of categories and disciplines
    const demoTemplates = [
      // FORMS Category (3 templates across different disciplines)
      {
        id: 1,
        name: "[DEMO] Safety Incident Report Form",
        description: "[DEMO] Sample form showing safety incident reporting functionality",
        category: "forms",
        discipline: ["construction", "safety"],
        template_type: "form",
        status: "active",
        usage_count: 12,
        created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        updated_at: new Date().toISOString(),
        fields: [
          { name: "incident_date", type: "date", required: true },
          { name: "location", type: "text", required: true },
          { name: "description", type: "textarea", required: true }
        ]
      },
      {
        id: 8,
        name: "[DEMO] Employee Onboarding Form",
        description: "[DEMO] HR form for new employee onboarding and documentation",
        category: "forms",
        discipline: ["hr", "human-resources"],
        template_type: "form",
        status: "active",
        usage_count: 8,
        created_at: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        updated_at: new Date().toISOString()
      },

      // POLICIES Category (2 templates)
      {
        id: 2,
        name: "[DEMO] Quality Management Policy",
        description: "[DEMO] Sample policy demonstrating quality management standards",
        category: "policies",
        discipline: ["quality", "management"],
        template_type: "policy",
        status: "active",
        usage_count: 15,
        created_at: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
        updated_at: new Date().toISOString()
      },
      {
        id: 9,
        name: "[DEMO] IT Security Policy",
        description: "[DEMO] Information technology security standards and procedures",
        category: "policies",
        discipline: ["it", "information-technology"],
        template_type: "policy",
        status: "active",
        usage_count: 22,
        created_at: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
        updated_at: new Date().toISOString()
      },

      // APPROVALS Category (2 templates)
      {
        id: 6,
        name: "[DEMO] Purchase Approval Matrix",
        description: "[DEMO] Approval workflows for purchase requests and spending limits",
        category: "approvals",
        discipline: ["procurement", "finance"],
        template_type: "matrix",
        status: "active",
        usage_count: 35,
        created_at: new Date(Date.now() - 432000000).toISOString(), // 5 days ago
        updated_at: new Date().toISOString()
      },
      {
        id: 7,
        name: "[DEMO] Contractor Approval Sheet",
        description: "[DEMO] Contractor selection and approval process documentation",
        category: "approvals",
        discipline: ["contracts", "procurement"],
        template_type: "sheet",
        status: "active",
        usage_count: 18,
        created_at: new Date(Date.now() - 518400000).toISOString(), // 6 days ago
        updated_at: new Date().toISOString()
      },

      // REPORTS Category (6 templates across different disciplines - your expectation!)
      {
        id: 3,
        name: "[DEMO] Project Progress Report",
        description: "[DEMO] Sample report for tracking project milestones and progress",
        category: "reports",
        discipline: ["project-management", "reporting"],
        template_type: "report",
        status: "active",
        usage_count: 25,
        created_at: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
        updated_at: new Date().toISOString()
      },
      {
        id: 10,
        name: "[DEMO] Monthly Financial Report",
        description: "[DEMO] Financial performance summary and budget analysis report",
        category: "reports",
        discipline: ["finance", "reporting"],
        template_type: "report",
        status: "active",
        usage_count: 31,
        created_at: new Date(Date.now() - 691200000).toISOString(), // 8 days ago
        updated_at: new Date().toISOString()
      },
      {
        id: 11,
        name: "[DEMO] Safety Compliance Report",
        description: "[DEMO] Monthly safety incident and compliance metrics report",
        category: "reports",
        discipline: ["safety", "compliance"],
        template_type: "report",
        status: "active",
        usage_count: 19,
        created_at: new Date(Date.now() - 777600000).toISOString(), // 9 days ago
        updated_at: new Date().toISOString()
      },
      {
        id: 12,
        name: "[DEMO] Quality Control Report",
        description: "[DEMO] Inspection results and quality assurance metrics report",
        category: "reports",
        discipline: ["quality", "quality-assurance"],
        template_type: "report",
        status: "active",
        usage_count: 23,
        created_at: new Date(Date.now() - 864000000).toISOString(), // 10 days ago
        updated_at: new Date().toISOString()
      },
      {
        id: 13,
        name: "[DEMO] Procurement Status Report",
        description: "[DEMO] Supplier performance and procurement pipeline report",
        category: "reports",
        discipline: ["procurement", "reporting"],
        template_type: "report",
        status: "active",
        usage_count: 14,
        created_at: new Date(Date.now() - 950400000).toISOString(), // 11 days ago
        updated_at: new Date().toISOString()
      },
      {
        id: 14,
        name: "[DEMO] HR Monthly Report",
        description: "[DEMO] Human resources metrics, recruitment and personnel changes report",
        category: "reports",
        discipline: ["hr", "human-resources"],
        template_type: "report",
        status: "active",
        usage_count: 16,
        created_at: new Date(Date.now() - 1036800000).toISOString(), // 12 days ago
        updated_at: new Date().toISOString()
      }
    ];

    console.log("[TemplateCreation] Generated", demoTemplates.length, "demo templates for development");
    return demoTemplates;
  }, []);

  // Reset category filter when discipline changes - fixes dynamic category refresh
  useEffect(() => {
    // When discipline changes, reset the selected category tab filter
    setSelectedCategoryTabFilter("");
    console.log(`[TemplateCreation] Discipline changed to ${selectedDiscipline}, resetting category filter`);
  }, [selectedDiscipline]);

  // Filter categories based on selected discipline (if any)
  const filteredCategories = useMemo(() => {
    if (selectedDiscipline === "all" || !selectedDiscipline) {
      return categories; // Show all categories when no discipline selected
    }

    // Map discipline page names to relevant category types (updated for pages from /api/pages)
    const pageNameCategoryMap = {
      // Contracts-related disciplines
      "contracts-post-award": ["contracts", "forms", "reports", "approvals"],
      "contracts": ["contracts", "forms", "reports", "approvals"],

      // Engineering disciplines (based on page names)
      "electrical-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
      "mechanical-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
      "civil-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
      "process-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
      "structural-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
      "architectural": ["forms", "reports", "policies", "procedures", "checklists"],

      // Management disciplines
      "project-management": ["forms", "reports", "policies", "procedures", "approvals"],
      "construction-management": ["forms", "reports", "policies", "procedures", "approvals"],
      "quality-assurance": ["forms", "reports", "policies", "procedures", "checklists"],
      "health-and-safety": ["forms", "reports", "policies", "procedures", "checklists"],
      "environmental": ["forms", "reports", "policies", "procedures", "compliance"],

      // Support disciplines
      "information-technology": ["forms", "reports", "policies", "procedures"],
      "it-communications": ["forms", "reports", "policies", "procedures"],
      "logistics": ["forms", "reports", "policies", "procedures"],
      "procurement": ["contracts", "forms", "reports", "policies", "procedures"],
      "finance": ["finance", "forms", "reports", "policies", "procedures"],
      "human-resources": ["forms", "reports", "policies", "procedures"],
      "legal": ["contracts", "forms", "reports", "policies", "legal"],
      "risk-management": ["forms", "reports", "policies", "procedures"],
      "operations": ["forms", "reports", "policies", "procedures"],
      "supply-chain": ["forms", "reports", "policies", "procedures"],
      "scheduling": ["forms", "reports", "policies", "procedures"],
      "document-control": ["forms", "reports", "policies", "procedures"],

      // Commercial & General
      "commercial": ["contracts", "forms", "reports", "policies"],
      "construction": ["forms", "reports", "policies", "procedures"],
    };

    // Find the selected discipline
    const discipline = disciplines.find((d) => d.id === selectedDiscipline);
    if (!discipline) {
      return categories; // If discipline not found, show all categories
    }

    // Get relevant category IDs for this discipline using slug
    const relevantCategoryIds = pageNameCategoryMap[discipline.slug] || [
      "forms",
      "reports",
      "policies",
    ]; // Default categories

    // Filter categories to only show relevant ones
    return categories.filter(
      (category) =>
        relevantCategoryIds.includes(category.id) ||
        relevantCategoryIds.includes(category.name.toLowerCase())
    );
  }, [categories, selectedDiscipline, disciplines]);

  // Handle template creation
  const handleCreateTemplate = async () => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        // Mock creation
        const newTemplate = {
          id: Date.now(),
          ...formData,
          status: "draft",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          usage_count: 0,
        };
        setTemplates((prev) => [newTemplate, ...prev]);
        setShowCreateModal(false);
        setFormData({
          name: "",
          description: "",
          category: "",
          template_type: "document",
          content: "",
          fields: [],
          settings: {},
        });
        showToast("Template created successfully!", "success");
        return;
      }

      const { data, error } = await supabase
        .from("governance_document_templates")
        .insert([formData])
        .select();

      if (error) throw error;

      setTemplates((prev) => [data[0], ...prev]);
      setShowCreateModal(false);
      setFormData({
        name: "",
        description: "",
        category: "",
        template_type: "document",
        content: "",
        fields: [],
        settings: {},
      });
      showToast("Template created successfully!", "success");
    } catch (err) {
      console.error("[TemplateCreation] Error creating template:", err);
      showToast("Error creating template", "error");
    }
  };

  // Handle template update
  const handleUpdateTemplate = async () => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        // Mock update
        setTemplates((prev) =>
          prev.map((t) =>
            t.id === currentTemplate.id
              ? { ...t, ...formData, updated_at: new Date().toISOString() }
              : t
          )
        );
        setShowEditModal(false);
        setCurrentTemplate(null);
        showToast("Template updated successfully!", "success");
        return;
      }

      const { data, error } = await supabase
        .from("governance_document_templates")
        .update(formData)
        .eq("id", currentTemplate.id)
        .select();

      if (error) throw error;

      setTemplates((prev) =>
        prev.map((t) => (t.id === currentTemplate.id ? data[0] : t))
      );
      setShowEditModal(false);
      setCurrentTemplate(null);
      showToast("Template updated successfully!", "success");
    } catch (err) {
      console.error("[TemplateCreation] Error updating template:", err);
      showToast("Error updating template", "error");
    }
  };

  // Handle template deletion
  const handleDeleteTemplate = async () => {
    try {
      const supabase = getSupabase();
      if (!supabase) {
        // Mock deletion
        setTemplates((prev) => prev.filter((t) => t.id !== currentTemplate.id));
        setShowDeleteModal(false);
        setCurrentTemplate(null);
        showToast("Template deleted successfully!", "success");
        return;
      }

      const { error } = await supabase
        .from("governance_document_templates")
        .delete()
        .eq("id", currentTemplate.id);

      if (error) throw error;

      setTemplates((prev) => prev.filter((t) => t.id !== currentTemplate.id));
      setShowDeleteModal(false);
      setCurrentTemplate(null);
      showToast("Template deleted successfully!", "success");
    } catch (err) {
      console.error("[TemplateCreation] Error deleting template:", err);
      showToast("Error deleting template", "error");
    }
  };

  // Show toast notification
  const showToast = (message, type = "success") => {
    // Simple toast implementation - could be enhanced with a proper toast library
    console.log(`[${type.toUpperCase()}] ${message}`);
  };

  // Handle chatbot message
  const handleChatMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      message: chatInput,
      timestamp: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");

    // Simulate AI response
    setTimeout(() => {
      const responses = [
        "I can help you create templates for various governance documents. What type of template do you need?",
        "For contract templates, I recommend including fields for contractor details, values, dates, and approval workflows.",
        "Policy templates should include effective dates, review cycles, and stakeholder approval matrices.",
        "Would you like me to guide you through creating a specific template type?",
        "Upload PDFs to the PDF Processing tab to automatically convert them to HTML templates.",
        "The PDF processor extracts all form fields and creates individual card layouts for each field.",
      ];

      const agentMessage = {
        id: Date.now() + 1,
        sender: "agent",
        message: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date().toISOString(),
        agentName: "Template Assistant",
      };

      setChatMessages((prev) => [...prev, agentMessage]);
    }, 1000);
  };

  // PDF Processing handlers
  const handlePDFFilesSelect = (event) => {
    const files = Array.from(event.target.files);

    const newFiles = files.map((file, index) => ({
      file,
      id: Date.now() + index,
      status: "pending",
      progress: 0,
    }));

    setUploadedFiles((prev) => [...prev, ...newFiles]);

    // Add chatbot message
    const agentMessage = {
      id: Date.now(),
      sender: "agent",
      message: `Added ${files.length} PDF file(s) for processing. Click "Generate HTML Forms" when ready.`,
      timestamp: new Date().toISOString(),
      agentName: "PDF Processing Agent",
    };
    setChatMessages((prev) => [...prev, agentMessage]);
  };

  const removePDFFile = (index) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const processPDFFiles = async () => {
    if (uploadedFiles.length === 0) return;

    setIsProcessing(true);
    setProcessingProgress(0);
    setProcessedForms([]);

    try {
      const extractor = new EnhancedPDFFormExtractor();
      const generator = new FormGenerator();

      const totalFiles = uploadedFiles.length;
      const newProcessedForms = [];

      for (let i = 0; i < totalFiles; i++) {
        const fileObj = uploadedFiles[i];

        // Update file status
        setUploadedFiles((prev) =>
          prev.map((f) =>
            f.id === fileObj.id ? { ...f, status: "processing" } : f
          )
        );

        try {
          // Extract form data
          const formData = await extractor.extractFormFields(fileObj.file);

          // Generate HTML
          const htmlForm = generator.generateForm(formData, fileObj.file.name);
          const jsonData = JSON.stringify(formData, null, 2);

          // Store processed form
          const processedForm = {
            id: fileObj.id,
            fileName: fileObj.file.name,
            formData,
            htmlForm,
            jsonData,
          };

          newProcessedForms.push(processedForm);

          // Update file status
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.id === fileObj.id ? { ...f, status: "success" } : f
            )
          );

          // Update progress
          setProcessingProgress(((i + 1) / totalFiles) * 100);

          // Add chatbot message
          const agentMessage = {
            id: Date.now() + i,
            sender: "agent",
            message: `Successfully processed ${fileObj.file.name} - Extracted ${formData.fields.length} fields`,
            timestamp: new Date().toISOString(),
            agentName: "PDF Processing Agent",
          };
          setChatMessages((prev) => [...prev, agentMessage]);

          // Small delay for visual feedback
          await new Promise((resolve) => setTimeout(resolve, 500));
        } catch (error) {
          console.error(`Error processing ${fileObj.file.name}:`, error);

          // Update file status to error
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.id === fileObj.id
                ? { ...f, status: "error", error: error.message }
                : f
            )
          );

          // Add error message
          const errorMessage = {
            id: Date.now() + i,
            sender: "agent",
            message: `Error processing ${fileObj.file.name}: ${error.message}`,
            timestamp: new Date().toISOString(),
            agentName: "Error Agent",
          };
          setChatMessages((prev) => [...prev, errorMessage]);
        }
      }

      setProcessedForms(newProcessedForms);

      if (newProcessedForms.length > 0) {
        const successMessage = {
          id: Date.now(),
          sender: "agent",
          message: `Processing complete! Successfully generated ${newProcessedForms.length} HTML forms with individual field cards.`,
          timestamp: new Date().toISOString(),
          agentName: "Processing Complete",
        };
        setChatMessages((prev) => [...prev, successMessage]);
      }
    } catch (error) {
      console.error("PDF processing error:", error);
      showToast("Error processing PDF files", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const previewGeneratedForm = (formObj, index) => {
    // Open a new window with the form
    const previewWindow = window.open("", "_blank");
    if (previewWindow) {
      const generator = new FormGenerator();
      const previewHTML = generator.generatePreview(
        formObj.formData,
        formObj.fileName
      );

      previewWindow.document.write(`
        <html>
          <head>
            <title>Form Preview: ${formObj.fileName}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .form-header { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; text-align: center; }
              .cards-container { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
              .field-card { background-color: #f8f9fa; border-radius: 8px; padding: 15px; border: 1px solid #e9ecef; }
              .field-card h4 { color: #495057; margin-bottom: 10px; }
              .form-control { width: 100%; padding: 8px; border: 1px solid #ced4da; border-radius: 4px; }
            </style>
          </head>
          <body>
            ${previewHTML}
          </body>
        </html>
      `);
      previewWindow.document.close();
    }
  };

  const downloadGeneratedHTML = (formObj) => {
    const blob = new Blob([formObj.htmlForm], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = formObj.fileName.replace(".pdf", ".html");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(
      `Downloaded ${formObj.fileName.replace(".pdf", ".html")}`,
      "success"
    );
  };

  const downloadGeneratedJSON = (formObj) => {
    const blob = new Blob([formObj.jsonData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = formObj.fileName.replace(".pdf", ".json");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(
      `Downloaded ${formObj.fileName.replace(".pdf", ".json")}`,
      "success"
    );
  };

  return (
    <div className="template-creation-container">
      {/* Page Header */}
      <div className="template-creation-header">
        <div className="header-icon">
          <FileText size={40} />
        </div>
        <div className="header-content">
          <h1>Document Management</h1>
          <p>
            Comprehensive document management and template generation system
          </p>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div className="template-dashboard">
        <Card className="stats-card">
          <Card.Body>
            <h3>{dashboardStats.totalTemplates}</h3>
            <h4>Total Templates</h4>
            <p>Active templates in system</p>
          </Card.Body>
        </Card>
        <Card className="stats-card">
          <Card.Body>
            <h3>{dashboardStats.activeTemplates}</h3>
            <h4>Active Templates</h4>
            <p>Ready for use</p>
          </Card.Body>
        </Card>
        <Card className="stats-card">
          <Card.Body>
            <h3>{dashboardStats.documentsGenerated}</h3>
            <h4>Documents Generated</h4>
            <p>From templates this month</p>
          </Card.Body>
        </Card>
        <Card className="stats-card">
          <Card.Body>
            <h3>{dashboardStats.recentActivity}</h3>
            <h4>Recent Activity</h4>
            <p>Templates modified today</p>
          </Card.Body>
        </Card>
      </div>

      {/* Search and Filter Section */}
      <Card className="search-card">
        <Card.Body>
          <Row>
            <Col md={5}>
              <InputGroup>
                <InputGroup.Text>
                  <Search size={16} />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select
                value={selectedDiscipline}
                onChange={(e) => setSelectedDiscipline(e.target.value)}
                className="discipline-select"
              >
                <option value="all">All Disciplines</option>
                {disciplines.map((discipline) => (
                  <option key={discipline.id} value={discipline.id}>
                    {discipline.name}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col md={4}>
              <Button
                variant="primary"
                className="create-btn"
                onClick={() => setShowCreateModal(true)}
                style={{ width: "100%" }}
              >
                <Plus size={16} className="me-2" />
                Create Template
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Main Content Tabs */}
      <Card className="content-card">
        <Card.Header>
          <Tabs
            activeKey={activeTab}
            onSelect={(k) => {
              console.log("Tab changed to:", k);
              console.log("Previous activeTab was:", activeTab);
              setActiveTab(k);
            }}
            className="template-tabs"
            id="template-tabs"
          >
            <Tab eventKey="templates" title="Templates">
              {/* Templates content */}
            </Tab>
            <Tab
              eventKey="pdf-processing"
              title={
                <span>
                  <FileUp size={16} className="me-1" />
                  PDF Processing
                </span>
              }
            >
              {/* PDF Processing content */}
            </Tab>
            <Tab eventKey="categories" title="Categories">
              {/* Categories content */}
            </Tab>
            <Tab eventKey="analytics" title="Analytics">
              {/* Analytics content */}
            </Tab>
          </Tabs>
        </Card.Header>
        <Card.Body>
          {isLoading ? (
            <div className="text-center py-5">
              <Spinner animation="border" className="mb-3" />
              <div>Loading templates...</div>
            </div>
          ) : error ? (
            <Alert variant="warning">{error}</Alert>
          ) : (
            <>
              {activeTab === "templates" && (
                <div className="templates-grid">
                  {filteredTemplates.map((template) => (
                    <Card key={template.id} className="template-card">
                      <Card.Body>
                        <div className="template-header">
                          <h5>{template.name}</h5>
                          <Badge
                            bg={
                              template.status === "active"
                                ? "success"
                                : "secondary"
                            }
                            className="status-badge"
                          >
                            {template.status}
                          </Badge>
                        </div>
                        <p className="template-description">
                          {template.description}
                        </p>
                        <div className="template-meta">
                          <small className="text-muted">
                            Category: {template.category} | Used{" "}
                            {template.usage_count} times
                          </small>
                        </div>
                        <div className="template-actions">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => {
                              setCurrentTemplate(template);
                              setShowPreviewModal(true);
                            }}
                          >
                            <Eye size={14} className="me-1" />
                            Preview
                          </Button>
                          <Button
                            variant="outline-warning"
                            size="sm"
                            onClick={() => {
                              setCurrentTemplate(template);
                              setFormData({ ...template });
                              setShowEditModal(true);
                            }}
                          >
                            <Edit size={14} className="me-1" />
                            Edit
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => {
                              setCurrentTemplate(template);
                              setShowDeleteModal(true);
                            }}
                          >
                            <Trash2 size={14} className="me-1" />
                            Delete
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              )}

              {activeTab === "pdf-processing" && (
                <div
                  className="pdf-processing-content"
                  key={`pdf-tab-${activeTab}`}
                >
                  {/* PDF Processing Header */}
                  <div className="mb-4">
                    <h3 className="text-primary mb-3">
                      <FileUp size={20} className="me-2" />
                      PDF Form Processor
                    </h3>
                    <p className="text-muted">
                      Upload filled PDF governance forms to automatically
                      convert them into web-friendly HTML forms
                    </p>
                  </div>

                  {/* PDF Upload Area */}
                  <Card className="upload-card mb-4">
                    <Card.Body className="text-center">
                      <div className="upload-area mb-4" id="pdf-upload-area">
                        <FileUp size={64} className="text-primary mb-3" />
                        <h4>Upload PDF Forms</h4>
                        <p className="text-muted">
                          Drag and drop filled PDF forms here, or click "Select
                          PDF Files"
                        </p>
                        <input
                          type="file"
                          id="pdf-file-input"
                          multiple
                          accept=".pdf"
                          style={{ display: "none" }}
                          onChange={handlePDFFilesSelect}
                          ref={fileInputRef}
                        />
                        <Button
                          variant="primary"
                          size="lg"
                          onClick={() => {
                            const fileInput =
                              document.getElementById("pdf-file-input");
                            if (fileInput) fileInput.click();
                          }}
                        >
                          <Upload size={16} className="me-2" />
                          Select PDF Files
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>

                  {/* Processing Progress */}
                  {isProcessing && (
                    <Card className="progress-card mb-4">
                      <Card.Body>
                        <div className="progress-container">
                          <h4 className="text-center mb-3">
                            Processing PDF Files...
                          </h4>
                          <ProgressBar now={processingProgress} />
                          <div className="text-center mt-2">
                            <small className="text-muted">
                              {Math.round(processingProgress)}% complete
                            </small>
                          </div>
                        </div>

                        <div className="text-center mt-3">
                          <small className="text-muted">
                            Extracting form fields and generating HTML templates
                          </small>
                        </div>
                      </Card.Body>
                    </Card>
                  )}

                  {/* Generated Forms */}
                  {processedForms.length > 0 && (
                    <Card className="generated-forms-card">
                      <Card.Header>
                        <h4>Generated HTML Forms</h4>
                        <Badge bg="success" className="ms-2">
                          {processedForms.length} forms created
                        </Badge>
                      </Card.Header>
                      <Card.Body>
                        <div className="generated-forms-grid">
                          {processedForms.map((formObj, index) => (
                            <Card
                              key={formObj.id}
                              className="generated-form-card"
                            >
                              <Card.Body>
                                <h5>{formObj.fileName.replace(".pdf", "")}</h5>
                                <p className="text-muted mb-3">
                                  Extracted{" "}
                                  {formObj.formData.fields?.length || 0} fields
                                </p>
                                <div className="form-actions">
                                  <Button
                                    variant="outline-primary"
                                    size="sm"
                                    onClick={() =>
                                      previewGeneratedForm(formObj, index)
                                    }
                                  >
                                    <Eye size={14} className="me-1" />
                                    Preview
                                  </Button>
                                  <Button
                                    variant="outline-success"
                                    size="sm"
                                    onClick={() =>
                                      downloadGeneratedHTML(formObj)
                                    }
                                  >
                                    <Download size={14} className="me-1" />
                                    HTML
                                  </Button>
                                  <Button
                                    variant="outline-info"
                                    size="sm"
                                    onClick={() =>
                                      downloadGeneratedJSON(formObj)
                                    }
                                  >
                                    <Download size={14} className="me-1" />
                                    JSON
                                  </Button>
                                </div>
                              </Card.Body>
                            </Card>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  )}

                  {/* File List */}
                  {uploadedFiles.length > 0 && (
                    <Card className="file-list-card">
                      <Card.Header>
                        <h4>Selected Files ({uploadedFiles.length})</h4>
                      </Card.Header>
                      <Card.Body>
                        <div className="file-list">
                          {uploadedFiles.map((fileObj, index) => (
                            <div key={fileObj.id} className="file-item">
                              <div className="file-info">
                                <FileUp size={20} className="text-primary" />
                                <div className="file-details">
                                  <strong>{fileObj.file.name}</strong>
                                  <small className="text-muted">
                                    {(fileObj.file.size / 1024).toFixed(1)} KB
                                  </small>
                                </div>
                              </div>
                              <div className="file-status">
                                <Badge
                                  bg={
                                    fileObj.status === "success"
                                      ? "success"
                                      : fileObj.status === "error"
                                        ? "danger"
                                        : "secondary"
                                  }
                                >
                                  {fileObj.status}
                                </Badge>
                              </div>
                              <div className="file-actions">
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => removePDFFile(index)}
                                >
                                  Remove
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="text-center mt-3">
                          <div className="d-flex gap-2 justify-content-center">
                            <Button
                              variant="outline-secondary"
                              onClick={() => setShowOrgDisciplineSelector(true)}
                              disabled={
                                selectedOrganizations.length === 0 &&
                                selectedDisciplines.length === 0
                              }
                            >
                              {selectedOrganizations.length +
                                selectedDisciplines.length >
                              0 ? (
                                <>
                                  Categories Selected (
                                  {selectedOrganizations.length +
                                    selectedDisciplines.length}
                                  )
                                </>
                              ) : (
                                <>Select Organizations & Disciplines</>
                              )}
                            </Button>
                            <Button
                              variant="success"
                              onClick={processPDFFiles}
                              disabled={
                                isProcessing ||
                                selectedOrganizations.length === 0 ||
                                selectedDisciplines.length === 0
                              }
                            >
                              {isProcessing ? (
                                <>
                                  <Spinner
                                    animation="border"
                                    size="sm"
                                    className="me-2"
                                  />
                                  Processing...
                                </>
                              ) : (
                                <>Generate HTML Forms</>
                              )}
                            </Button>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  )}
                </div>
              )}

              {activeTab === "categories" && (
                <div className="categories-content">
                  {!selectedCategoryTabFilter ? (
                    <>
                      {/* Category Overview Mode */}
                      <div className="row mb-4">
                        <div className="col-12">
                          <Card>
                            <Card.Body>
                              <h4>
                                <FileText size={20} className="me-2" />
                                Template Categories
                              </h4>
                              <p className="text-muted">
                                Select a category to view and manage templates within that category
                              </p>
                              <Form.Select
                                value={selectedCategoryTabFilter}
                                onChange={(e) => {
                                  const categoryId = e.target.value;
                                  setSelectedCategoryTabFilter(categoryId);
                                  console.log(`Selected category: ${categoryId}`);
                                }}
                                className="mb-3"
                              >
                                <option value="">-- Select a category --</option>
                                {filteredCategories.map((category) => (
                                  <option key={category.id} value={category.id}>
                                    {category.name} ({category.count} templates)
                                  </option>
                                ))}
                              </Form.Select>
                            </Card.Body>
                          </Card>
                        </div>
                      </div>

                      {/* Category Grid */}
                      <div className="categories-grid">
                        {filteredCategories.map((category) => (
                          <Card key={category.id} className="category-card">
                            <Card.Body>
                              <h5>{category.name}</h5>
                              <p className="text-muted">{category.count} templates</p>
                              <Badge bg="secondary" className="mb-3">
                                {category.id}
                              </Badge>
                              <div className="d-grid gap-2">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedCategoryTabFilter(category.id);
                                    console.log(`Viewing templates for category: ${category.id}`);
                                  }}
                                >
                                  <Eye size={14} className="me-1" />
                                  View Templates
                                </Button>
                                <Button
                                  variant="outline-secondary"
                                  size="sm"
                                  onClick={() => {
                                    console.log("Manage category:", category.id);
                                    alert(
                                      `${category.name} Category\n\nDetails:\n- Templates: ${category.count}\n- ID: ${category.id}\n- Description: ${
                                        category.description || "No description"
                                      }\n\nCategory management features coming soon!`
                                    );
                                  }}
                                >
                                  <Settings size={14} className="me-1" />
                                  Manage
                                </Button>
                              </div>
                            </Card.Body>
                          </Card>
                        ))}
                        {filteredCategories.length === 0 && (
                          <div className="text-center py-4 w-100">
                            <Card className="border-0 bg-light">
                              <Card.Body>
                                <FileText size={48} className="text-muted mb-3" />
                                <h5 className="text-muted">No categories found</h5>
                                <p className="text-muted">
                                  No categories are available for the selected discipline.
                                  Try selecting "All Disciplines" or a different discipline.
                                </p>
                              </Card.Body>
                            </Card>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Category Templates Mode */}
                      <div className="mb-4">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => {
                            setSelectedCategoryTabFilter("");
                            console.log("Returning to category overview");
                          }}
                          className="mb-3"
                        >
                          <ArrowLeft size={14} className="me-1" />
                          Back to Categories
                        </Button>
                        <Card>
                          <Card.Body>
                            <h4>
                              <FileText size={20} className="me-2" />
                              Templates in '{filteredCategories.find(cat => cat.id === selectedCategoryTabFilter)?.name || selectedCategoryTabFilter}'
                            </h4>
                            <p className="text-muted">
                              Showing templates from the selected category. Click on templates to preview, edit, or manage them.
                            </p>
                            <Badge bg="primary" className="mb-2">
                              {templates.filter(template => template.category === selectedCategoryTabFilter).length} templates found
                            </Badge>
                          </Card.Body>
                        </Card>
                      </div>

                      <div className="templates-grid">
                        {templates.filter(template => template.category === selectedCategoryTabFilter).map((template) => (
                          <Card key={template.id} className="template-card">
                            <Card.Body>
                              <div className="template-header">
                                <h5>{template.name}</h5>
                                <Badge
                                  bg={
                                    template.status === "active"
                                      ? "success"
                                      : template.status === "draft"
                                        ? "warning"
                                        : "secondary"
                                  }
                                  className="status-badge"
                                >
                                  {template.status}
                                </Badge>
                              </div>
                              <p className="template-description">
                                {template.description}
                              </p>
                              <div className="template-meta">
                                <small className="text-muted">
                                  Discipline: {template.discipline || "General"} |
                                  Used {template.usage_count || 0} times |
                                  Created {new Date(template.created_at || Date.now()).toLocaleDateString()}
                                </small>
                              </div>
                              <div className="template-actions">
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  onClick={() => {
                                    setCurrentTemplate(template);
                                    setShowPreviewModal(true);
                                  }}
                                >
                                  <Eye size={14} className="me-1" />
                                  Preview
                                </Button>
                                <Button
                                  variant="outline-warning"
                                  size="sm"
                                  onClick={() => {
                                    setCurrentTemplate(template);
                                    setFormData({ ...template });
                                    setShowEditModal(true);
                                  }}
                                >
                                  <Edit size={14} className="me-1" />
                                  Edit
                                </Button>
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => {
                                    setCurrentTemplate(template);
                                    setShowDeleteModal(true);
                                  }}
                                >
                                  <Trash2 size={14} className="me-1" />
                                  Delete
                                </Button>
                              </div>
                            </Card.Body>
                          </Card>
                        ))}
                        {templates.filter(template => template.category === selectedCategoryTabFilter).length === 0 && (
                          <div className="text-center py-4 w-100">
                            <Card className="border-0 bg-light">
                              <Card.Body>
                                <FileText size={48} className="text-muted mb-3" />
                                <h5 className="text-muted">No templates found</h5>
                                <p className="text-muted">
                                  This category doesn't have any templates yet.
                                  Create new templates to get started.
                                </p>
                                <Button
                                  variant="primary"
                                  onClick={() => {
                                    setFormData({ ...formData, category: selectedCategoryTabFilter });
                                    setShowCreateModal(true);
                                  }}
                                >
                                  <Plus size={16} className="me-2" />
                                  Create First Template
                                </Button>
                              </Card.Body>
                            </Card>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {activeTab === "analytics" && (
                <div className="analytics-content">
                  {/* Template Usage Analytics Dashboard */}
                  <h5 className="mb-4">
                    <Settings size={20} className="me-2" />
                    Template Usage Analytics
                  </h5>

                  {/* Key Metrics Cards */}
                  <Row className="g-4 mb-4">
                    <Col md={3}>
                      <Card className="analytics-card border-left-primary">
                        <Card.Body className="text-center">
                          <div className="analytics-icon mb-3">
                            <FileText size={32} className="text-primary" />
                          </div>
                          <h4 className="text-primary fw-bold">
                            {templates.length}
                          </h4>
                          <p className="text-muted mb-0 small">Total Templates</p>
                          <small className="text-muted">
                            Across all categories
                          </small>
                        </Card.Body>
                      </Card>
                    </Col>

                    <Col md={3}>
                      <Card className="analytics-card border-left-success">
                        <Card.Body className="text-center">
                          <div className="analytics-icon mb-3">
                            <Eye size={32} className="text-success" />
                          </div>
                          <h4 className="text-success fw-bold">
                            {templates.filter(t => t.status === 'active').length}
                          </h4>
                          <p className="text-muted mb-0 small">Active Templates</p>
                          <small className="text-muted">Ready for use</small>
                        </Card.Body>
                      </Card>
                    </Col>

                    <Col md={3}>
                      <Card className="analytics-card border-left-warning">
                        <Card.Body className="text-center">
                          <div className="analytics-icon mb-3">
                            <Download size={32} className="text-warning" />
                          </div>
                          <h4 className="text-warning fw-bold">
                            {Math.round(templates.reduce((sum, t) => sum + (t.usage_count || 0), 0) / Math.max(templates.length, 1))}
                          </h4>
                          <p className="text-muted mb-0 small">Avg. Usage Count</p>
                          <small className="text-muted">Per template</small>
                        </Card.Body>
                      </Card>
                    </Col>

                    <Col md={3}>
                      <Card className="analytics-card border-left-info">
                        <Card.Body className="text-center">
                          <div className="analytics-icon mb-3">
                            <Plus size={32} className="text-info" />
                          </div>
                          <h4 className="text-info fw-bold">
                            {filteredCategories.length}
                          </h4>
                          <p className="text-muted mb-0 small">Template Categories</p>
                          <small className="text-muted">Organized groups</small>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>

                  {/* Usage Statistics Row */}
                  <Row className="g-4 mb-4">
                    <Col md={6}>
                      <Card>
                        <Card.Header>
                          <h6 className="mb-0">
                            <FileUp size={16} className="me-2" />
                            Template Categories Distribution
                          </h6>
                        </Card.Header>
                        <Card.Body>
                          <div className="chart-container">
                            {filteredCategories.map((category, index) => {
                              const categoryTemplates = templates.filter(t => t.category === category.id);
                              const percentage = Math.round((categoryTemplates.length / Math.max(templates.length, 1)) * 100);
                              return (
                                <div key={category.id || index} className="mb-3">
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="text-capitalize">{category.name}</span>
                                    <span className="fw-bold">{categoryTemplates.length} ({percentage}%)</span>
                                  </div>
                                  <ProgressBar
                                    now={percentage}
                                    variant={index % 4 === 0 ? 'primary' : index % 4 === 1 ? 'success' : index % 4 === 2 ? 'info' : 'warning'}
                                    style={{ height: '8px' }}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>

                    <Col md={6}>
                      <Card>
                        <Card.Header>
                          <h6 className="mb-0">
                            <FileText size={16} className="me-2" />
                            Template Status Distribution
                          </h6>
                        </Card.Header>
                        <Card.Body>
                          <div className="chart-container">
                            {['active', 'draft', 'archived'].map((status, index) => {
                              const count = templates.filter(t => t.status === status).length;
                              const percentage = Math.round((count / Math.max(templates.length, 1)) * 100);
                              return (
                                <div key={status} className="mb-3">
                                  <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="text-capitalize">{status}</span>
                                    <span className="fw-bold">{count} ({percentage}%)</span>
                                  </div>
                                  <ProgressBar
                                    now={percentage}
                                    variant={status === 'active' ? 'success' : status === 'draft' ? 'warning' : 'secondary'}
                                    style={{ height: '8px' }}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>

                  {/* Top Templates Table */}
                  <Row className="g-4 mb-4">
                    <Col md={12}>
                      <Card>
                        <Card.Header>
                          <h6 className="mb-0">
                            <Eye size={16} className="me-2" />
                            Most Used Templates
                          </h6>
                        </Card.Header>
                        <Card.Body>
                          <div className="table-responsive">
                            <Table striped hover>
                              <thead>
                                <tr>
                                  <th>Template Name</th>
                                  <th>Category</th>
                                  <th>Status</th>
                                  <th>Usage Count</th>
                                  <th>Last Updated</th>
                                </tr>
                              </thead>
                              <tbody>
                                {templates
                                  .sort((a, b) => (b.usage_count || 0) - (a.usage_count || 0))
                                  .slice(0, 10)
                                  .map((template) => (
                                    <tr key={template.id}>
                                      <td>
                                        <strong>{template.name}</strong>
                                        <br />
                                        <small className="text-muted">
                                          {template.description?.substring(0, 50)}...
                                        </small>
                                      </td>
                                      <td>
                                        <Badge bg="info">
                                          {template.category}
                                        </Badge>
                                      </td>
                                      <td>
                                        <Badge
                                          bg={
                                            template.status === 'active' ? 'success' :
                                            template.status === 'draft' ? 'warning' : 'secondary'
                                          }
                                        >
                                          {template.status}
                                        </Badge>
                                      </td>
                                      <td>
                                        <div className="d-flex align-items-center">
                                          <ProgressBar
                                            now={(template.usage_count || 0) / Math.max(1, Math.max(...templates.map(t => t.usage_count || 0))) * 100}
                                            style={{ flex: 1, height: '6px' }}
                                            className="me-2"
                                          />
                                          <span className="small fw-bold">{template.usage_count || 0}</span>
                                        </div>
                                      </td>
                                      <td>
                                        <small className="text-muted">
                                          {new Date(template.updated_at || template.created_at).toLocaleDateString()}
                                        </small>
                                      </td>
                                    </tr>
                                  ))}
                              </tbody>
                            </Table>
                          </div>
                          {templates.length === 0 && (
                            <div className="text-center py-4">
                              <FileText size={48} className="text-muted mb-3" />
                              <p className="text-muted">No templates available for analysis</p>
                            </div>
                          )}
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>

                  {/* Template Creation Timeline */}
                  <Row className="g-4 mb-4">
                    <Col md={12}>
                      <Card>
                        <Card.Header>
                          <h6 className="mb-0">
                            <Plus size={16} className="me-2" />
                            Template Creation Timeline (Last 30 Days)
                          </h6>
                        </Card.Header>
                        <Card.Body>
                          <div className="timeline-analytics">
                            {[0, 1, 2, 3].map((weekIndex) => {
                              const weekStart = new Date();
                              weekStart.setDate(weekStart.getDate() - (weekIndex * 7));
                              const weekEnd = new Date(weekStart);
                              weekEnd.setDate(weekEnd.getDate() + 7);

                              const weekTemplates = templates.filter(template => {
                                const createdDate = new Date(template.created_at);
                                const updatedDate = new Date(template.updated_at || template.created_at);
                                return (createdDate >= weekStart && createdDate <= weekEnd) ||
                                       (updatedDate >= weekStart && updatedDate <= weekEnd);
                              });

                              return (
                                <div key={weekIndex} className="timeline-item mb-3">
                                  <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                      <strong>
                                        {weekIndex === 0 ? 'This Week' :
                                         weekIndex === 1 ? 'Last Week' :
                                         `Week ${5 - weekIndex} Months Ago`}
                                      </strong>
                                      <span className="text-muted ms-2">
                                        ({weekTemplates.length} templates)
                                      </span>
                                    </div>
                                    <div className="text-end">
                                      <Badge bg="primary">{weekTemplates.length} created</Badge>
                                      <Badge bg="warning" className="ms-1">
                                        {weekTemplates.filter(t => t.updated_at !== t.created_at).length} updated
                                      </Badge>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>

                  {/* Template Usage Insights */}
                  <Row className="g-4">
                    <Col md={12}>
                      <Card>
                        <Card.Header>
                          <h6 className="mb-0">
                            <Settings size={16} className="me-2" />
                            Template Management Insights
                          </h6>
                        </Card.Header>
                        <Card.Body>
                          <Row className="g-4">
                            <Col md={6}>
                              <div className="insight-card p-3 bg-light rounded">
                                <h6 className="text-primary mb-2">
                                  <FileText size={16} className="me-2" />
                                  Most Popular Category
                                </h6>
                                <p className="mb-0">
                                  {(filteredCategories.find(cat => templates.filter(t => t.category === cat.id).length ===
                                    Math.max(...filteredCategories.map(c => templates.filter(t => t.category === c.id).length)))
                                    || filteredCategories[0] || { name: 'No categories', count: 0 })
                                  .name + ` (${Math.max(...filteredCategories.map(c => templates.filter(t => t.category === c.id).length))} templates)`}
                                </p>
                              </div>
                            </Col>

                            <Col md={6}>
                              <div className="insight-card p-3 bg-light rounded">
                                <h6 className="text-warning mb-2">
                                  <Eye size={16} className="me-2" />
                                  Most Used Template
                                </h6>
                                <p className="mb-0">
                                  {templates.length > 0
                                    ? (templates.reduce((prev, current) =>
                                        (prev.usage_count || 0) > (current.usage_count || 0) ? prev : current
                                      ).name || 'No usage data')
                                    : 'No templates available'}
                                  {templates.length > 0 &&
                                    ` (${Math.max(...templates.map(t => t.usage_count || 0))} uses)`
                                  }
                                </p>
                              </div>
                            </Col>

                            <Col md={6}>
                              <div className="insight-card p-3 bg-light rounded">
                                <h6 className="text-success mb-2">
                                  <Settings size={16} className="me-2" />
                                  Template Health
                                </h6>
                                <p className="mb-0">
                                  {templates.filter(t => t.status === 'active').length} of {templates.length} templates are active
                                  ({templates.length > 0
                                    ? Math.round((templates.filter(t => t.status === 'active').length / templates.length) * 100)
                                    : 0}% healthy)
                                </p>
                              </div>
                            </Col>

                            <Col md={6}>
                              <div className="insight-card p-3 bg-light rounded">
                                <h6 className="text-info mb-2">
                                  <Plus size={16} className="me-2" />
                                  Recent Activity
                                </h6>
                                <p className="mb-0">
                                  {templates.filter(t => {
                                    const updated = new Date(t.updated_at || t.created_at);
                                    const oneWeekAgo = new Date();
                                    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                                    return updated >= oneWeekAgo;
                                  }).length} templates modified in the last week
                                </p>
                              </div>
                            </Col>
                          </Row>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      {/* Advanced ChatbotBase Integration - Based on 00900 Version Management sample */}
      <div style={{ position: "fixed", bottom: "0", right: "0", zIndex: 100 }}>
        <ChatbotBase
          pageId="01300-template-creation"
          disciplineCode="01300"
          userId="demo-user-001"
          chatType="document"
          title="Template Creation Assistant"
          welcomeMessage="Welcome to your Template Creation! I can help you create, customize, and optimize document templates for governance processes. I can assist with PDF processing, template design, field configuration, and best practices for document workflows."
          exampleQueries={[
            "How do I create a new template?",
            "What are the best practices for template fields?",
            "Help me configure PDF processing settings",
            "Show me different template categories",
            "How do I use the organization selector?",
            "What makes a good form template?",
            "Can you help with template validation rules?",
            "Show me examples of approval matrix templates",
          ]}
          theme={{
            primary: "#FFA500",
            secondary: "#FF8C00",
            background: "#FFF8F0",
            border: "#FFE8CC",
            text: "#000000",
            welcome: "#8B4513",
          }}
          enableCitations={true}
          enableDocumentCount={true}
          enableConversationHistory={true}
          autoFocus={false}
          onMessageSent={(message) => {
            console.log("[01300] User message sent to chatbot:", message);
          }}
          onResponseReceived={(response, citations) => {
            console.log(
              "[01300] Response received from chatbot:",
              response?.substring(0, 100) + "...",
              "Citations:",
              citations
            );
          }}
          onError={(error) => {
            console.error("[01300] Chatbot error:", error);
          }}
        >
          {/* Custom welcome content for template creation features */}
          <div
            style={{
              padding: "16px",
              borderBottom: "1px solid #eee",
              backgroundColor: "#f8f9fa",
            }}
          >
            <h6 style={{ margin: 0, color: "#000000", fontSize: "14px" }}>
              <FileText
                size={16}
                style={{ marginRight: "8px", color: "#FFA500" }}
              />
              Template Creation Features
            </h6>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginTop: "8px",
              }}
            >
              {[
                "PDF Processing",
                "Form Generation",
                "Template Design",
                "Field Configuration",
                "Approval Workflows",
                "Organization Setup",
              ].map((feature) => (
                <Badge
                  key={feature}
                  bg="warning"
                  text="dark"
                  style={{ fontSize: "10px" }}
                >
                  {feature}
                </Badge>
              ))}
            </div>
          </div>
        </ChatbotBase>
      </div>

      {/* Create Template Modal */}
      <Modal
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        size="lg"
      >
        <Modal.Header closeButton className="modal-header-custom">
          <Modal.Title>Create New Template</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-custom">
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Template Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Enter template name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                  >
                    <option value="">Select category</option>
                    <option value="forms">Forms</option>
                    <option value="policies">Policies</option>
                    <option value="approvals">Approval Matrices</option>
                    <option value="reports">Reports</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe what this template is used for"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Template Type</Form.Label>
              <Form.Select
                value={formData.template_type}
                onChange={(e) =>
                  setFormData({ ...formData, template_type: e.target.value })
                }
              >
                <option value="document">Document</option>
                <option value="policy">Policy</option>
                <option value="matrix">Approval Matrix</option>
                <option value="form">Form</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="modal-footer-custom">
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreateTemplate}>
            Create Template
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Template Modal */}
      <Modal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        size="lg"
      >
        <Modal.Header closeButton className="modal-header-custom">
          <Modal.Title>Edit Template</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-custom">
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Template Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Enter template name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                  >
                    <option value="">Select category</option>
                    <option value="forms">Forms</option>
                    <option value="policies">Policies</option>
                    <option value="approvals">Approval Matrices</option>
                    <option value="reports">Reports</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe what this template is used for"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="modal-footer-custom">
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateTemplate}>
            Update Template
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton className="modal-header-custom">
          <Modal.Title>Confirm Deletion</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-custom">
          <p>
            Are you sure you want to delete the template "
            {currentTemplate?.name}"?
          </p>
          <p className="text-danger">This action cannot be undone.</p>
        </Modal.Body>
        <Modal.Footer className="modal-footer-custom">
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteTemplate}>
            Delete Template
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Preview Modal */}
      <Modal
        show={showPreviewModal}
        onHide={() => setShowPreviewModal(false)}
        size="lg"
      >
        <Modal.Header closeButton className="modal-header-custom">
          <Modal.Title>Template Preview: {currentTemplate?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-custom">
          {currentTemplate && (
            <div style={{ color: "#000000 !important" }}>
              <h6 style={{ color: "#000000 !important", fontWeight: "bold" }}>
                Description:
              </h6>
              <p style={{ color: "#000000 !important" }}>
                {currentTemplate.description}
              </p>
              <h6 style={{ color: "#000000 !important", fontWeight: "bold" }}>
                Category:
              </h6>
              <p style={{ color: "#000000 !important" }}>
                {currentTemplate.category}
              </p>
              <h6 style={{ color: "#000000 !important", fontWeight: "bold" }}>
                Fields:
              </h6>
              {currentTemplate.fields && currentTemplate.fields.length > 0 ? (
                <ul style={{ color: "#000000 !important" }}>
                  {currentTemplate.fields.map((field, index) => (
                    <li key={index} style={{ color: "#000000 !important" }}>
                      <strong
                        style={{
                          color: "#000000 !important",
                          fontWeight: "bold",
                        }}
                      >
                        {field.name}
                      </strong>{" "}
                      <span style={{ color: "#000000 !important" }}>
                        ({field.type})
                      </span>{" "}
                      {field.required && <span className="text-danger">*</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ color: "#000000 !important" }}>No fields defined</p>
              )}
              <h6 style={{ color: "#000000 !important", fontWeight: "bold" }}>
                Status:
              </h6>
              <Badge
                bg={
                  currentTemplate.status === "active" ? "success" : "secondary"
                }
              >
                {currentTemplate.status}
              </Badge>
              <div className="mt-3">
                <small style={{ color: "#6c757d" }}>
                  Created:{" "}
                  {new Date(currentTemplate.created_at).toLocaleDateString()} |
                  Updated:{" "}
                  {new Date(currentTemplate.updated_at).toLocaleDateString()} |
                  Usage Count: {currentTemplate.usage_count}
                </small>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer className="modal-footer-custom">
          <Button
            variant="secondary"
            onClick={() => setShowPreviewModal(false)}
          >
            Close
          </Button>
          <Button variant="primary">Use Template</Button>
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

      {/* Processing Settings Modal */}
      <Modal
        show={showProcessingSettings}
        onHide={() => setShowProcessingSettings(false)}
        size="md"
      >
        <Modal.Header closeButton className="modal-header-custom">
          <Modal.Title>Processing Settings</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-body-custom">
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Form Style</Form.Label>
              <Form.Select
                value={processingSettings.formStyle}
                onChange={(e) =>
                  setProcessingSettings({
                    ...processingSettings,
                    formStyle: e.target.value,
                  })
                }
              >
                <option value="default">Default Style</option>
                <option value="compact">Compact Style</option>
                <option value="modern">Modern Style</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Field Validation</Form.Label>
              <Form.Select
                value={processingSettings.fieldValidation}
                onChange={(e) =>
                  setProcessingSettings({
                    ...processingSettings,
                    fieldValidation: e.target.value,
                  })
                }
              >
                <option value="basic">Basic Validation</option>
                <option value="strict">Strict Validation</option>
                <option value="none">No Validation</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Include Form Metadata"
                checked={processingSettings.includeMetadata}
                onChange={(e) =>
                  setProcessingSettings({
                    ...processingSettings,
                    includeMetadata: e.target.checked,
                  })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Preserve Original Formatting"
                checked={processingSettings.preserveFormatting}
                onChange={(e) =>
                  setProcessingSettings({
                    ...processingSettings,
                    preserveFormatting: e.target.checked,
                  })
                }
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="modal-footer-custom">
          <Button
            variant="secondary"
            onClick={() => setShowProcessingSettings(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setShowProcessingSettings(false);
              addChatMessage(
                "agent",
                "Processing settings updated successfully",
                "Settings Agent"
              );
            }}
          >
            Apply Settings
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Organization & Discipline Selector Modal */}
      <OrganizationDisciplineSelector
        show={showOrgDisciplineSelector}
        onHide={() => setShowOrgDisciplineSelector(false)}
        onSelectionComplete={(selection, selectionDetails) => {
          setSelectedOrganizations(selection.organizations || []);
          setSelectedDisciplines(selection.disciplines || []);
          setSelectedSectors(selection.sectors || []);
          setSelectionMetadata(selectionDetails);

          // Update chatbot with selection info
          const agentMessage = {
            id: Date.now(),
            sender: "agent",
            message: `✅ Selection complete! Forms will be categorized with:
• Organizations: ${selectionDetails.selectedOrganizations.map((org) => org.name).join(", ")}
• Disciplines: ${selectionDetails.selectedDisciplines.map((dis) => dis.name).join(", ")}
• Sectors: ${selectionDetails.selectedSectors.map((sec) => sec.name).join(", ")}

Ready to generate HTML forms!`,
            timestamp: new Date().toISOString(),
            agentName: "Organization Selector Agent",
          };
          setChatMessages((prev) => [...prev, agentMessage]);
        }}
      />

      {/* MANDATORY: Logout Button */}
      <button
        id="logout-button"
        onClick={() => {
          if (window.handleLogout) {
            window.handleLogout();
          } else {
            console.error("Global handleLogout function not found.");
          }
        }}
        className="logout-button"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points="16,17 21,12 16,7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="21"
            y1="12"
            x2="9"
            y2="12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
};

export default TemplateCreationPage;
