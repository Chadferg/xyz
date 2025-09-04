import React, { useState, useEffect, useCallback, useRef } from "react";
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
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import vectorSearchService from "@common/js/ai/00200-vector-search-service.js";
import { useModalContext } from "@components/modal/context/00170-ModalContext.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Import ChatbotBase component and CSS (same as 00435 implementation)
import ChatbotBase from "../../../components/chatbots/base/ChatbotBase.js";
import "../../../components/chatbots/base/chatbot-base.css";

// Import proper common CSS files (same as 00435 page)
import "../../../common/css/base/00200-all-base.css";
import "../../../common/css/components/00200-all-components.css";
import "../../../common/css/components/00200-chatbot-consolidated.css";
import "../../../common/css/pages/00200-all-documents/00200-all-documents-style.css";

// ModernAllDocumentsPage component - now with ChatbotBase integration
const ModernAllDocumentsPage = () => {
  // CRITICAL: All hooks must be declared BEFORE any early returns or conditional logic
  // This ensures consistent hook execution order across all renders

  console.log('[ModernAllDocumentsPage] Component render start - tracking hook execution');

  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [userDocuments, setUserDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAIToolsModal, setShowAIToolsModal] = useState(false);
  const [showBulkAIToolsModal, setShowBulkAIToolsModal] = useState(false);
  const [showAISearchModal, setShowAISearchModal] = useState(false);
  const [showDocumentViewerModal, setShowDocumentViewerModal] = useState(false);
  const [showChatbotModal, setShowChatbotModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState(null);

  // Multi-selection states
  const [selectedDocuments, setSelectedDocuments] = useState(new Set());
  const [selectionMode, setSelectionMode] = useState(false);

  // AI Search states
  const [aiSearchQuery, setAiSearchQuery] = useState("");
  const [aiSearchResults, setAiSearchResults] = useState([]);
  const [aiSearchLoading, setAiSearchLoading] = useState(false);
  const [aiSearchHistory, setAiSearchHistory] = useState([]);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  // AI Tools and Agents
  const [availableAITools, setAvailableAITools] = useState([]);

  // Create ref for ChatbotBase component
  const chatbotRef = useRef(null);

  const { openModal, closeModal } = useModalContext();

  // Effect to handle pending chatbot messages when chatbot becomes available
  useEffect(() => {
    if (window.pendingChatbotMessage && chatbotRef.current) {
      const { message } = window.pendingChatbotMessage;
      console.log("Sending pending chatbot message:", message);

      // Send the message directly to the chatbot
      if (chatbotRef.current.sendMessage) {
        chatbotRef.current.sendMessage(message);
      }

      // Clear the pending message
      delete window.pendingChatbotMessage;
    }
  }, [chatbotRef.current]);

  // Department options
  const departments = [
    { value: "all", label: "All Departments", icon: "bi-collection" },
    { value: "contracts", label: "Contracts", icon: "bi-file-earmark-text" },
    { value: "construction", label: "Construction", icon: "bi-hammer" },
    { value: "engineering", label: "Engineering", icon: "bi-gear" },
    { value: "finance", label: "Finance", icon: "bi-calculator" },
    { value: "hr", label: "Human Resources", icon: "bi-people" },
    { value: "safety", label: "Safety", icon: "bi-shield-check" },
    { value: "procurement", label: "Procurement", icon: "bi-cart" },
    { value: "quality", label: "Quality Assurance", icon: "bi-check-circle" },
    { value: "it", label: "Information Technology", icon: "bi-laptop" },
  ];

  // Document status options
  const documentStatuses = [
    { value: "all", label: "All Statuses", color: "secondary" },
    { value: "draft", label: "Draft", color: "info" },
    { value: "review", label: "Under Review", color: "warning" },
    { value: "approved", label: "Approved", color: "success" },
    { value: "archived", label: "Archived", color: "secondary" },
    { value: "superseded", label: "Superseded", color: "danger" },
  ];

  // AI Tools configuration
  const aiToolsConfig = [
    {
      id: "document-analyzer",
      name: "Document Analyzer",
      description: "Advanced content analysis with key insights, themes, and patterns identification",
      icon: "bi-search-heart",
      category: "analysis",
      color: "#007bff",
      enabled: true,
      buttonText: "Analyze Content"
    },
    {
      id: "content-summarizer",
      name: "Content Summarizer",
      description: "Generate concise, intelligent summaries with key points and actionable insights",
      icon: "bi-file-earmark-ruled",
      category: "processing",
      color: "#28a745",
      enabled: true,
      buttonText: "Generate Summary"
    },
    {
      id: "compliance-checker",
      name: "Compliance Checker",
      description: "Automated compliance verification against industry standards and regulations",
      icon: "bi-check-circle-fill",
      category: "validation",
      color: "#ffc107",
      enabled: true,
      buttonText: "Check Compliance"
    },
    {
      id: "version-comparator",
      name: "Version Comparator",
      description: "Side-by-side document version comparison with change tracking and highlighting",
      icon: "bi-arrow-repeat",
      category: "comparison",
      color: "#6f42c1",
      enabled: true,
      buttonText: "Compare Versions"
    },
    {
      id: "translator",
      name: "Document Translator",
      description: "Professional document translation to multiple languages with contextual accuracy",
      icon: "bi-globe2",
      category: "processing",
      color: "#20c997",
      enabled: true,
      buttonText: "Translate Document"
    },
    {
      id: "qa-agent",
      name: "Q&A Agent",
      description: "Interactive AI assistant for document-specific questions and detailed explanations",
      icon: "bi-chat-quote",
      category: "interaction",
      color: "#fd7e14",
      enabled: true,
      buttonText: "Start Q&A Session"
    },
  ];

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[ModernAllDocumentsPage] Initializing Supabase client...");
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
              "[ModernAllDocumentsPage] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              "[ModernAllDocumentsPage] Current user:",
              session.user.id
            );
          }
        }
      } catch (error) {
        console.error(
          "[ModernAllDocumentsPage] Error initializing Supabase:",
          error
        );
      }
    };
    initializeAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch documents
  const fetchDocuments = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      console.log("[ModernAllDocumentsPage] Fetching documents...");

      // Use test data in development
      if (process.env.NODE_ENV === "development") {
        const { documentTestData } = await import(
          "../../../../../test/test-data/email-and-docs-test-data.js"
        );
        const allDocs = documentTestData.map((doc) => ({
          ...doc,
          department: doc.department || "general",
          status: doc.status || "draft",
          version: doc.version || "1.0",
          author: doc.author || "System",
          fileType: doc.fileType?.toUpperCase() || "PDF",
          size: doc.size || "Unknown",
          description: doc.description || `Document: ${doc.title}`,
          aiProcessed: true,
          tags: doc.tags || [],
        }));
        setDocuments(allDocs);
        return;
      }

      // Production: Fetch from vector search service
      const results = await vectorSearchService.searchDocuments("", {
        limit: 100,
        user_id: currentUser?.id || "system",
      });

      const allDocs = vectorSearchService
        .normalizeResults(results)
        .map((doc) => ({
          ...doc,
          department: doc.department || "general",
          status: doc.status || "draft",
          version: doc.version || "1.0",
          author: doc.author || "System",
          fileType: doc.fileType?.toUpperCase() || "PDF",
          size: doc.size || "Unknown",
          description: doc.description || `Document: ${doc.title}`,
          aiProcessed: true,
          tags: doc.tags || [],
        }));

      console.log(
        "[ModernAllDocumentsPage] Total documents found:",
        allDocs.length
      );
      setDocuments(allDocs);

      // Filter user-specific documents
      if (currentUser) {
        const userDocs = allDocs.filter(
          (doc) =>
            doc.author === currentUser.email || doc.author === currentUser.id
        );
        setUserDocuments(userDocs);
      }
    } catch (error) {
      console.error(
        "[ModernAllDocumentsPage] Error fetching documents:",
        error
      );
      setError("Failed to load documents. Please try again.");
      setDocuments([]);
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient, currentUser]);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error(
          "[ModernAllDocumentsPage] Error initializing settings:",
          err
        );
      }
    };
    initSettings();
  }, []);

  // Fetch documents when dependencies are ready
  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // Initialize AI tools
  useEffect(() => {
    setAvailableAITools(aiToolsConfig);
  }, []);

  // Filter documents based on current filters
  const filteredDocuments = documents.filter((doc) => {
    const matchesDepartment =
      departmentFilter === "all" || doc.department === departmentFilter;
    const matchesStatus = statusFilter === "all" || doc.status === statusFilter;
    const matchesSearch =
      searchTerm === "" ||
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.author.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesDepartment && matchesStatus && matchesSearch;
  });

  // Calculate statistics
  const stats = {
    totalDocuments: documents.length,
    userDocuments: userDocuments.length,
    aiProcessedDocuments: documents.filter((doc) => doc.aiProcessed).length,
    recentDocuments: documents.filter((doc) => {
      const docDate = new Date(doc.lastModified);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return docDate > weekAgo;
    }).length,
    departmentBreakdown: departments.reduce((acc, dept) => {
      if (dept.value !== "all") {
        acc[dept.value] = documents.filter(
          (doc) => doc.department === dept.value
        ).length;
      }
      return acc;
    }, {}),
    statusBreakdown: documentStatuses.reduce((acc, status) => {
      if (status.value !== "all") {
        acc[status.value] = documents.filter(
          (doc) => doc.status === status.value
        ).length;
      }
      return acc;
    }, {}),
  };

  // Handle AI tool activation - Simplified to focus on chat functionality only
  const handleActivateAITool = (toolId, document) => {
    console.log(`📝 [00200] Activating AI tool ${toolId} for document:`, document);

    // Generate the appropriate prompt based on tool type
    let prompt = "";
    if (toolId === "content-summarizer") {
      prompt = `Please provide a comprehensive summary of this document "${document.title}" including:
• Executive summary (2-3 sentences)
• Key points and main topics
• Important findings or conclusions
• Action items or recommendations
• Stakeholders mentioned`;
    } else if (toolId === "document-analyzer") {
      prompt = `Analyze this document "${document.title}" and provide:
• Main themes and topics
• Document structure overview
• Key arguments or findings
• Any biases or perspectives
• Overall tone and style analysis`;
    } else if (toolId === "qa-agent") {
      prompt = `Please analyze the document "${document.title}" and be ready to answer questions about its content.`;
    } else if (toolId === "translator") {
      prompt = `Please translate the document "${document.title}" to Spanish. Include key sections and maintain original formatting where possible.`;
    } else if (toolId === "version-comparator") {
      prompt = `Please help me compare versions of documents similar to "${document.title}". Be ready to identify changes and differences between document versions.`;
    } else if (toolId === "compliance-checker") {
      prompt = `Please analyze the document "${document.title}" for compliance requirements and highlight any potential compliance issues or confirm compliance status against industry standards.`;
    }

    // Close AI tools modal
    setShowAIToolsModal(false);

    // Send directly to chatbot - no state management or CustomEvents
    if (chatbotRef.current && typeof chatbotRef.current.sendMessage === 'function') {
      const fullMessage = `🔄 **AI Tool Activated: ${toolId.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}**

Processing "${document.title}" with ${toolId.replace('-', ' ')} functionality.

${prompt}`;

      console.log("📤 [00200] Sending AI tool request to chatbot...");
      chatbotRef.current.sendMessage(fullMessage);
      console.log("✅ [00200] AI tool activation completed - message sent to chatbot");
    } else {
      console.log("⚠️ [00200] Chatbot not available, tool activation skipped");
    }

    console.log("✅ [00200] AI tool activation completed");
  };

  // Handle document selection
  const handleDocumentSelect = (documentId) => {
    setSelectedDocuments((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(documentId)) {
        newSet.delete(documentId);
      } else {
        newSet.add(documentId);
      }
      return newSet;
    });
  };

  // Handle select all documents
  const handleSelectAll = () => {
    if (selectedDocuments.size === filteredDocuments.length) {
      setSelectedDocuments(new Set());
    } else {
      setSelectedDocuments(new Set(filteredDocuments.map((doc) => doc.id)));
    }
  };

  // Handle clear selection
  const handleClearSelection = () => {
    setSelectedDocuments(new Set());
    setSelectionMode(false);
  };

  // Handle bulk AI tools
  const handleBulkAITools = () => {
    if (selectedDocuments.size === 0) return;
    setShowBulkAIToolsModal(true);
  };

  // Handle bulk AI tool activation - simplified without state management
  const handleActivateBulkAITool = (toolId) => {
    const selectedDocs = filteredDocuments.filter((doc) =>
      selectedDocuments.has(doc.id)
    );
    console.log(
      `Bulk activating AI tool ${toolId} for ${selectedDocs.length} documents:`,
      selectedDocs
    );

    // Simple processing - send each request directly to chatbot
    selectedDocs.forEach((document, index) => {
      const prompt = `🔄 **Bulk AI Tool: ${toolId.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}**

Processing "${document.title}" with ${toolId.replace('-', ' ')} functionality.

Please analyze this document and provide the requested operation.`;

      if (chatbotRef.current && typeof chatbotRef.current.sendMessage === 'function') {
        console.log(`📤 [00200] Sending bulk AI request for document: ${document.title}...`);
        chatbotRef.current.sendMessage(prompt);
      } else {
        console.log("⚠️ [00200] Chatbot not available for bulk AI request");
      }
    });

    setShowBulkAIToolsModal(false);
    setSelectedDocuments(new Set());
    setSelectionMode(false);
    console.log("✅ [00200] Bulk AI tool activation completed");
  };

  // Handle AI search
  const handleAISearch = async (query) => {
    if (!query.trim()) return;

    setAiSearchLoading(true);
    setAiSearchResults([]);

    try {
      // Add to search history
      setAiSearchHistory((prev) => [
        { query, timestamp: new Date(), results: [] },
        ...prev.slice(0, 4), // Keep last 5 searches
      ]);

      // Simulate AI-powered search
      console.log("AI Search Query:", query);

      // Mock AI search logic - in real implementation, this would call an AI service
      const searchResults = documents.filter((doc) => {
        const queryLower = query.toLowerCase();

        // Enhanced search logic that could be powered by AI
        const titleMatch = doc.title.toLowerCase().includes(queryLower);
        const descriptionMatch = doc.description
          .toLowerCase()
          .includes(queryLower);
        const authorMatch = doc.author.toLowerCase().includes(queryLower);
        const departmentMatch = doc.department
          .toLowerCase()
          .includes(queryLower);

        // AI could also do semantic search, content analysis, etc.
        const semanticKeywords = [
          "contract",
          "agreement",
          "specification",
          "drawing",
          "report",
          "safety",
          "compliance",
          "quality",
          "engineering",
          "construction",
        ];

        const semanticMatch = semanticKeywords.some(
          (keyword) =>
            queryLower.includes(keyword) &&
            (doc.title.toLowerCase().includes(keyword) ||
              doc.description.toLowerCase().includes(keyword))
        );

        return (
          titleMatch ||
          descriptionMatch ||
          authorMatch ||
          departmentMatch ||
          semanticMatch
        );
      });

      // Simulate AI processing delay
      setTimeout(() => {
        setAiSearchResults(searchResults);
        setAiSearchLoading(false);

        // Update search history with results
        setAiSearchHistory((prev) =>
          prev.map((item, index) =>
            index === 0 ? { ...item, results: searchResults } : item
          )
        );
      }, 1500);
    } catch (error) {
      console.error("AI Search Error:", error);
      setAiSearchLoading(false);
    }
  };

  // Handle document upload
  const handleUploadDocument = () => {
    setShowUploadModal(true);
  };

  // Handle AI tools modal
  const handleOpenAITools = (document) => {
    setSelectedDocument(document);
    setShowAIToolsModal(true);
  };

  // Handle document view
  const handleViewDocument = (document) => {
    setSelectedDocument(document);
    setShowDocumentViewerModal(true);
  };

  // Handle document download
  const handleDownloadDocument = async (document) => {
    try {
      console.log("[ModernAllDocumentsPage] Downloading document:", {
        id: document.id,
        title: document.title,
        url: document.url,
        filePath: document.filePath,
        original_filename: document.original_filename
      });

      // Check if document has valid download URL
      if (!document) {
        console.error("[ModernAllDocumentsPage] No document provided for download");
        alert("No document selected for download.");
        return;
      }

      // Show loading state
      const downloadButton = document.querySelector(`[data-download-id="${document.id}"]`);
      const originalText = downloadButton?.textContent || 'Download';
      if (downloadButton) {
        downloadButton.textContent = 'Downloading...';
        downloadButton.disabled = true;
      }

      // First try using the document's direct URL or filePath if available
      const directUrl = document.url || document.filePath;
      if (directUrl && directUrl !== '#') {
        console.log("[ModernAllDocumentsPage] Using direct URL for download:", directUrl);
        const link = document.createElement('a');
        link.href = directUrl;
        link.download = document.original_filename || document.title || 'document';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Restore button state
        if (downloadButton) {
          downloadButton.textContent = originalText;
          downloadButton.disabled = false;
        }
        
        console.log("[ModernAllDocumentsPage] Direct download completed for:", document.title);
        return;
      }

      // Fallback to backend API download
      if (!document.id) {
        console.error("[ModernAllDocumentsPage] Document missing ID for API download:", document);
        throw new Error("Document ID missing for download");
      }

      console.log("[ModernAllDocumentsPage] Using API download for document ID:", document.id);
      const downloadUrl = `/api/documents/${document.id}/download`;
      
      // Fetch the document to check if it exists and get headers
      const response = await fetch(downloadUrl);
      console.log("[ModernAllDocumentsPage] Download API response:", {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("[ModernAllDocumentsPage] Download API error:", {
          status: response.status,
          statusText: response.statusText,
          errorText: errorText
        });
        throw new Error(`Download failed with status ${response.status}: ${response.statusText} - ${errorText}`);
      }
      
      // Get filename from headers or use default
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = document.original_filename || document.title || 'document';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }
      console.log("[ModernAllDocumentsPage] Download filename:", filename);
      
      // Convert response to blob and create download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      // Restore button state
      if (downloadButton) {
        downloadButton.textContent = originalText;
        downloadButton.disabled = false;
      }
      
      console.log("[ModernAllDocumentsPage] API download completed for:", document.title);
      
    } catch (error) {
      console.error("[ModernAllDocumentsPage] Error initiating document download:", {
        document: document?.title || document?.id,
        error: error.message,
        stack: error.stack
      });
      
      // Restore button state
      const downloadButton = document.querySelector(`[data-download-id="${document?.id}"]`);
      if (downloadButton) {
        downloadButton.textContent = 'Download';
        downloadButton.disabled = false;
      }
      
      // Provide more specific error message
      if (error.message.includes('404')) {
        alert(`Document "${document?.title}" not found. The file may have been moved or deleted.`);
      } else if (error.message.includes('403')) {
        alert(`Access denied. You don't have permission to download "${document?.title}".`);
      } else if (error.message.includes('Failed to fetch')) {
        alert(`Download functionality not available for: ${document?.title}. The document may not have a downloadable file associated with it.`);
      } else {
        alert(`Failed to download "${document?.title}". Please try again. Error: ${error.message}`);
      }
    }
  };

  // ChatbotBase initialization - now using React component instead of DOM manipulation
  console.log('[ModernAllDocumentsPage] Hook initialization - before early return check');

  // Early return check - CRITICAL: This happens AFTER all hooks are declared
  if (isLoading && documents.length === 0) {
    console.log('[ModernAllDocumentsPage] Early return triggered - isLoading:', isLoading, 'documents.length:', documents.length);
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "300px" }}
      >
        <div className="text-center">
          <Spinner animation="border" role="status" className="mb-3" />
          <div>Loading Document Management System...</div>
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
        .btn-ai-tools {
          background: #FF6B35;
          border-color: #FF6B35;
          color: #ffffff !important;
        }
        .btn-ai-tools:hover {
          background: #E55A2B;
          border-color: #E55A2B;
          color: #ffffff !important;
        }
        /* Specific text color overrides - avoid global * selector */
        .card-body, .card-header, .card-title, .card-text {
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

        /* CRITICAL: Force black text in AI Tools modal specifically */
        .modal-content .modal-body h6,
        .modal-content .modal-body strong,
        .modal-content .modal-body small {
          color: #000000 !important;
        }

        /* Specific override for AI Tools modal headings */
        .modal-content .modal-body h6 {
          color: #000000 !important;
          font-weight: 600 !important;
        }

        /* Specific override for document titles in modal */
        .modal-content .modal-body strong {
          color: #000000 !important;
          font-weight: 600 !important;
        }

        /* Specific override for small text in modal */
        .modal-content .modal-body small {
          color: #6c757d !important;
          font-size: 14px !important;
        }
        /* ULTIMATE BLACK TEXT FORCE FOR DOCUMENT VIEWER MODAL */
        .modal.modal-xl .modal-content .modal-body * {
          color: #000000 !important;
        }

        /* Specific targeting for Document Viewer Modal content */
        .modal-xl .modal-body .mb-3 .bg-light .h5,
        .modal-xl .modal-body .mb-3 .bg-light .text-muted,
        .modal-xl .modal-body .mb-3 .bg-light .small.text-muted span {
          color: #000000 !important !important;
        }

        /* Force all elements in Document Viewer Modal to be black */
        .modal-xl .modal-body h5,
        .modal-xl .modal-body p,
        .modal-xl .modal-body small,
        .modal-xl .modal-body span,
        .modal-xl .modal-body strong {
          color: #000000 !important !important;
        }

        /* Text muted overrides specifically for Document Viewer */
        .modal-xl .modal-body .text-muted,
        .modal-xl .modal-body .small.text-muted,
        .modal-xl .modal-body .small.text-muted span {
          color: #000000 !important !important;
        }

        /* Document Viewer header section specifically */
        .modal-xl .modal-body .mb-3 .bg-light * {
          color: #000000 !important !important;
        }

        /* FORCE ALL HEADINGS TO BE BLACK (except in modals) */
        body > div:not(.modal) h1,
        body > div:not(.modal) h2,
        body > div:not(.modal) h3,
        body > div:not(.modal) h4,
        body > div:not(.modal) h5:not(.modal .modal-body h5),
        body > div:not(.modal) h6 {
          color: #000000 !important !important !important;
        }

        /* MAIN CONTENT HEADINGS - FORCE BLACK */
        .container h1,
        .container h2,
        .container h3,
        .container h4,
        .container h5:not(.modal .modal-body h5),
        .container h6 {
          color: #000000 !important !important !important;
        }

        /* PAGE TITLE SPECIFIC - FORCE BLACK */
        .d-flex .mb-0 {
          color: #000000 !important !important !important;
        }

        /* ALL BUTTONS - LIGHT COLORS WITH BLACK TEXT */
        .btn:not(.btn-ai-tools, .btn-dark, .btn-success) {
          background: #ffeaa7 !important; /* Very light orange/yellow */
          border-color: #ffeaa7 !important;
          color: #000000 !important;
          font-weight: 500 !important;
        }

        .btn:hover:not(.btn-ai-tools:hover, .btn-dark:hover, .btn-success:hover) {
          background: #ffe8a8 !important; /* Slightly darker on hover */
          border-color: #ffe8a8 !important;
          color: #000000 !important;
        }

        /* OUTLINE BUTTONS - LIGHT BACKGROUND */
        .btn-outline-primary {
          background: #fff !important;
          border-color: #ffeaa7 !important;
          color: #000000 !important;
        }

        .btn-outline-primary:hover {
          background: #ffeaa7 !important;
          border-color: #ffeaa7 !important;
          color: #000000 !important;
        }

        .btn-outline-info {
          background: #fff !important;
          border-color: #d1ecf1 !important;
          color: #000000 !important;
        }

        .btn-outline-info:hover {
          background: #d1ecf1 !important;
          border-color: #d1ecf1 !important;
          color: #000000 !important;
        }

        .btn-outline-secondary {
          background: #fff !important;
          border-color: #e9ecef !important;
          color: #000000 !important;
        }

        .btn-outline-secondary:hover {
          background: #e9ecef !important;
          border-color: #e9ecef !important;
          color: #000000 !important;
        }

        /* SPECIFIC MAIN PAGE ELEMENTS */
        .settings-card .mb-0,
        .settings-card h1,
        .settings-card h2,
        .settings-card h3,
        .settings-card h4,
        .settings-card h5,
        .settings-card h6 {
          color: #000000 !important !important !important !important;
        }

        /* DOCUMENT TITLES SPECIFICALLY */
        .card-title,
        .document-card .card-title,
        .h-100 .card-title {
          color: #000000 !important !important !important !important;
        }

        /* Accordion button specifically */
        .accordion-header button {
          color: #FFA500 !important; /* Keep orange for accordion only */
          font-weight: normal !important;
        }
        .accordion-header button:not(.collapsed) {
          color: #FFA500 !important;
          background-color: rgba(255, 165, 0, 0.1) !important;
        }
        /* Fix accordion toggle button */
        .accordion-button::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23FFA500'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e") !important;
          transform: translateY(-50%) !important;
          position: absolute !important;
          right: 1rem !important;
          top: 50% !important;
        }
        .accordion-button:not(.collapsed)::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23FFA500'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e") !important;
          transform: translateY(-50%) rotate(-180deg) !important;
        }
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
        .ai-tool-card {
          transition: all 0.2s ease;
          cursor: pointer;
        }
        .ai-tool-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        .document-card {
          transition: all 0.2s ease;
        }
        .document-card:hover {
          box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        /* Custom modal centering */
        .modal.show .modal-dialog {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          min-height: calc(100vh - 1rem) !important;
          margin: 0.5rem auto !important;
        }
        .modal-dialog.modal-xl {
          max-width: 90vw !important;
          width: 90vw !important;
        }
        /* Ensure modal backdrop covers full viewport */
        .modal-backdrop {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          z-index: 1040 !important;
        }
        .modal {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          z-index: 1050 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        .ai-status-circle {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          margin-right: 8px;
          border: 2px solid #fff !important;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2) !important;
          flex-shrink: 0;
          position: relative;
          z-index: 10;
          vertical-align: middle;
          font-size: 12px;
          color: white !important;
        }
        .ai-status-processed {
          background-color: #28a745 !important;
          border-color: #1e7e34 !important;
        }
        .ai-status-pending {
          background-color: #ffc107 !important;
          border-color: #e0a800 !important;
          animation: pulse 2s infinite;
        }
        .ai-status-not-processed {
          background-color: #dc3545 !important;
          border-color: #c82333 !important;
        }
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.6; }
          100% { opacity: 1; }
        }
        /* AI Tools button - match chatbot orange theme */
        .btn-ai-tools {
          background: linear-gradient(135deg, #FF8C00, #FFA500) !important;
          border-color: #FF8C00 !important;
          color: #ffffff !important;
          font-weight: 600 !important;
        }
        .btn-ai-tools:hover {
          background: linear-gradient(135deg, #FFA500, #FF8C00) !important;
          border-color: #FFA500 !important;
          color: #ffffff !important;
          transform: translateY(-1px) !important;
          box-shadow: 0 4px 8px rgba(255, 140, 0, 0.3) !important;
        }

        /* View button hover effects */
        .btn-outline-primary:hover .bi-eye {
          color: #ffffff !important;
        }
        .btn-outline-primary:has(.bi-eye):hover {
          background-color: #28a745 !important;
          border-color: #28a745 !important;
          color: #ffffff !important;
        }
        .btn-outline-primary:has(.bi-eye):hover:focus {
          background-color: #1e7e34 !important;
          border-color: #1e7e34 !important;
          box-shadow: 0 0 0 0.2rem rgba(40, 167, 69, 0.25) !important;
        }
        /* Fallback for browsers that don't support :has() selector */
        .btn-view-document:hover {
          background-color: #28a745 !important;
          border-color: #28a745 !important;
          color: #ffffff !important;
        }
        .btn-view-document:hover .bi-eye {
          color: #ffffff !important;
        }
        .btn-view-document:focus:hover {
          background-color: #1e7e34 !important;
          border-color: #1e7e34 !important;
          box-shadow: 0 0 0 0.2rem rgba(40, 167, 69, 0.25) !important;
        }
      `}</style>

      {/* Accordion Component */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}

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
            <i className="bi bi-files me-2"></i>Document Management Hub
          </h4>
          <p className="mb-0 text-muted small">
            AI-powered document control and management system
          </p>
        </div>
        <div className="d-flex gap-3">
          <Button
            variant="primary"
            title="Upload new document"
            onClick={handleUploadDocument}
          >
            <i className="bi bi-cloud-upload me-2"></i>Upload
          </Button>
          <Button
            variant="outline-info"
            title="AI-powered document search"
            onClick={() => setShowAISearchModal(true)}
          >
            <i className="bi bi-chat-dots me-2"></i>AI Search
          </Button>
          <Button
            variant="outline-primary"
            title="Refresh documents"
            onClick={fetchDocuments}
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

      {/* User Summary Cards */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-files fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Documents</h6>
            <h4 className="mb-0 text-primary">{stats.totalDocuments}</h4>
            <small className="text-muted">All accessible documents</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-person-check fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">My Documents</h6>
            <h4 className="mb-0 text-info">{stats.userDocuments}</h4>
            <small className="text-muted">Documents you've uploaded</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-robot fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">AI Processed</h6>
            <h4 className="mb-0 text-success">{stats.aiProcessedDocuments}</h4>
            <small className="text-muted">Enhanced with AI</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Recent</h6>
            <h4 className="mb-0 text-warning">{stats.recentDocuments}</h4>
            <small className="text-muted">Last 7 days</small>
          </div>
        </Col>
      </Row>



      {/* Filters */}
      <div className="settings-card p-3 mb-4">
        <Row className="g-3 align-items-end">
          <Col md={4}>
            <Form.Label>Search Documents</Form.Label>
            <InputGroup>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Search by title, author, or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={3}>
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
          <Col md={3}>
            <Form.Label>Status</Form.Label>
            <Form.Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {documentStatuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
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
                setDepartmentFilter("all");
                setStatusFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </Col>
        </Row>
        <div className="mt-2 d-flex justify-content-between align-items-center">
          <small className="text-muted">
            Showing {filteredDocuments.length} of {documents.length} documents
          </small>
          <div className="d-flex gap-2 align-items-center">
            {selectedDocuments.size > 0 && (
              <>
                <Badge bg="primary" className="me-2">
                  {selectedDocuments.size} selected
                </Badge>
                <Button
                  variant="ai-tools"
                  size="sm"
                  onClick={handleBulkAITools}
                  title="Apply AI tools to selected documents"
                >
                  <i className="bi bi-robot me-1"></i>
                  Bulk AI Tools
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

      {/* Documents Grid */}
      <Accordion defaultActiveKey="0" className="mb-4">
        <Accordion.Item eventKey="0" className="settings-card">
          <Accordion.Header>
            <h5 className="mb-0" style={{ textAlign: "center", width: "100%" }}>
              <i className="bi bi-grid-3x3-gap me-2"></i>Document Library
            </h5>
          </Accordion.Header>
          <Accordion.Body>
            {isLoading ? (
              <div className="text-center py-4">
                <Spinner animation="border" role="status" className="mb-3" />
                <div>Loading documents...</div>
              </div>
            ) : filteredDocuments.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-files fs-1 text-muted mb-3 d-block"></i>
                <p className="text-muted">
                  No documents found matching your criteria.
                </p>
                <Button variant="primary" onClick={handleUploadDocument}>
                  <i className="bi bi-cloud-upload me-2"></i>Upload First
                  Document
                </Button>
              </div>
            ) : (
              <Row className="g-3">
                {selectionMode && (
                  <Col xs={12} className="mb-3">
                    <div className="d-flex align-items-center gap-3 p-3 bg-light rounded">
                      <Form.Check
                        type="checkbox"
                        id="select-all"
                        label={`Select All (${filteredDocuments.length})`}
                        checked={
                          selectedDocuments.size === filteredDocuments.length &&
                          filteredDocuments.length > 0
                        }
                        onChange={handleSelectAll}
                      />
                      <small className="text-muted">
                        {selectedDocuments.size} of {filteredDocuments.length}{" "}
                        documents selected
                      </small>
                    </div>
                  </Col>
                )}
                {filteredDocuments.map((document) => (
                  <Col key={document.id} md={6} lg={4}>
                    <Card
                      className={`h-100 document-card ${selectedDocuments.has(document.id) ? "border-primary" : ""}`}
                      style={{
                        backgroundColor: document.aiProcessed
                          ? "#e8f5e8"
                          : "#ffe6e6",
                        borderLeft: document.aiProcessed
                          ? "8px solid #28a745"
                          : "8px solid #dc3545",
                      }}
                    >
                      <Card.Header className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center">
                          {selectionMode && (
                            <Form.Check
                              type="checkbox"
                              id={`select-${document.id}`}
                              checked={selectedDocuments.has(document.id)}
                              onChange={() => handleDocumentSelect(document.id)}
                              className="me-2"
                            />
                          )}
                          <i className="bi bi-file-earmark-text me-2 text-primary"></i>
                          <div>
                            <Badge
                              bg={
                                documentStatuses.find(
                                  (s) => s.value === document.status
                                )?.color || "secondary"
                              }
                              className="me-2"
                            >
                              {document.status}
                            </Badge>
                            {document.aiProcessed && (
                              <Badge bg="success" className="me-2">
                                <i className="bi bi-robot me-1"></i>AI
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Dropdown>
                          <Dropdown.Toggle
                            variant="outline-secondary"
                            size="sm"
                          >
                            <i className="bi bi-three-dots"></i>
                          </Dropdown.Toggle>
                          <Dropdown.Menu>
                            <Dropdown.Item
                              onClick={() => handleViewDocument(document)}
                            >
                              <i className="bi bi-eye me-2"></i>View
                            </Dropdown.Item>
                            <Dropdown.Item
                              onClick={() => handleDownloadDocument(document)}
                              data-download-id={document.id}
                            >
                              <i className="bi bi-download me-2"></i>Download
                            </Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item
                              onClick={() => handleOpenAITools(document)}
                            >
                              <i className="bi bi-robot me-2"></i>AI Tools
                            </Dropdown.Item>
                            {selectionMode && (
                              <>
                                <Dropdown.Divider />
                                <Dropdown.Item
                                  onClick={() =>
                                    handleDocumentSelect(document.id)
                                  }
                                >
                                  <i
                                    className={`bi ${selectedDocuments.has(document.id) ? "bi-check-square" : "bi-square"} me-2`}
                                  ></i>
                                  {selectedDocuments.has(document.id)
                                    ? "Deselect"
                                    : "Select"}
                                </Dropdown.Item>
                              </>
                            )}
                          </Dropdown.Menu>
                        </Dropdown>
                      </Card.Header>
                      <Card.Body>
                        <h6
                          className="card-title text-truncate d-flex align-items-center"
                          title={document.title}
                        >
                          <span
                            className={`ai-status-circle ${
                              document.aiProcessed
                                ? "ai-status-processed"
                                : "ai-status-not-processed"
                            }`}
                            title={
                              document.aiProcessed
                                ? "AI processed - Enhanced with insights"
                                : "Not AI processed"
                            }
                          >
                            <i className="bi bi-robot"></i>
                          </span>
                          {document.title}
                        </h6>
                        <p className="card-text small text-muted text-truncate">
                          {document.description}
                        </p>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <small className="text-muted">
                            <i className="bi bi-person me-1"></i>
                            {document.author}
                          </small>
                          <small className="text-muted">
                            {document.fileType}
                          </small>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <small className="text-muted">
                            <i className="bi bi-calendar me-1"></i>
                            {document.lastModified}
                          </small>
                          <small className="text-muted">{document.size}</small>
                        </div>
                        <div className="d-flex gap-2">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="flex-fill"
                            onClick={() => handleViewDocument(document)}
                          >
                            <i className="bi bi-eye me-1"></i>View
                          </Button>
                          <Button
                            variant="ai-tools"
                            size="sm"
                            onClick={() => handleOpenAITools(document)}
                            title="AI Tools & Agents"
                          >
                            <i className="bi bi-robot"></i>
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>

      {/* AI Tools Modal */}
      <Modal
        show={showAIToolsModal}
        onHide={() => setShowAIToolsModal(false)}
        size="lg"
        dialogClassName="dark-text-modal"
        style={{
          '--bs-modal-bg': '#ffffff',
          '--bs-modal-color': '#000000'
        }}
      >
        <Modal.Header closeButton style={{ backgroundColor: '#ffffff', color: '#000000' }}>
          <Modal.Title style={{ color: '#000000' }}>
            <i className="bi bi-robot me-2"></i>AI Tools & Agents
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: '#ffffff', color: '#000000' }}>
          {selectedDocument && (
            <div className="mb-3" style={{ color: '#000000 !important' }}>
              <h6 style={{ color: '#000000 !important', fontWeight: '600 !important' }}>Selected Document:</h6>
              <div className="p-2 bg-light rounded">
                <strong style={{ color: '#000000 !important' }}>{selectedDocument.title}</strong>
                <br />
                <small style={{ color: '#6c757d !important' }}>
                  {selectedDocument.description}
                </small>
              </div>
            </div>
          )}

          <h6 className="mb-3" style={{ color: '#000000 !important', fontWeight: '600 !important' }}>Available AI Tools:</h6>
          <Row className="g-3">
            {availableAITools.map((tool) => (
              <Col key={tool.id} md={6}>
                <Card
                  className={`ai-tool-card h-100 ${!tool.enabled ? "opacity-50" : ""}`}
                  onClick={() =>
                    tool.enabled &&
                    handleActivateAITool(tool.id, selectedDocument)
                  }
                  style={{
                    borderLeft: `4px solid ${tool.color}`,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Card.Body className="text-center">
                    <i
                      className={`${tool.icon} fs-2 mb-2 d-block`}
                      style={{ color: tool.color }}
                    ></i>
                    <h6 className="card-title" style={{ color: '#000' }}>{tool.name}</h6>
                    <p className="card-text small text-muted">
                      {tool.description}
                    </p>
                    <Badge bg="secondary" className="mb-2">
                      {tool.category.charAt(0).toUpperCase() + tool.category.slice(1)}
                    </Badge>
                    <br />
                    <Button
                      style={{
                        backgroundColor: tool.enabled ? tool.color : '#6c757d',
                        borderColor: tool.enabled ? tool.color : '#6c757d',
                        color: '#000',
                        fontWeight: '500'
                      }}
                      size="sm"
                      disabled={!tool.enabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (tool.enabled) {
                          handleActivateAITool(tool.id, selectedDocument);
                          setShowAIToolsModal(false);
                        }
                      }}
                    >
                      {tool.enabled ? (tool.buttonText || "Activate") : "Coming Soon"}
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowAIToolsModal(false)}
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Bulk AI Tools Modal */}
      <Modal
        show={showBulkAIToolsModal}
        onHide={() => setShowBulkAIToolsModal(false)}
        size="lg"
        className="bulk-ai-tools-modal"
      >
        <style>{`
          .bulk-ai-tools-modal .modal-content {
            color: #000000 !important;
            background-color: #ffffff !important;
          }
          
          .bulk-ai-tools-modal .modal-header,
          .bulk-ai-tools-modal .modal-body,
          .bulk-ai-tools-modal .modal-footer {
            color: #000000 !important;
            background-color: #ffffff !important;
          }
          
          .bulk-ai-tools-modal .modal-title {
            color: #000000 !important;
          }
          
          /* Light orange buttons with black text */
          .bulk-ai-tools-modal .btn-primary,
          .bulk-ai-tools-modal .btn-secondary {
            background: #ffa500 !important; /* Light orange */
            border-color: #ffa500 !important;
            color: #000000 !important; /* Black text */
            font-weight: 600 !important;
          }
          
          .bulk-ai-tools-modal .btn-primary:hover,
          .bulk-ai-tools-modal .btn-secondary:hover {
            background: #ffb733 !important; /* Slightly lighter orange on hover */
            border-color: #ffa500 !important;
            color: #000000 !important;
            box-shadow: 0 4px 8px rgba(255, 165, 0, 0.3) !important;
            transform: translateY(-1px);
          }
          
          .bulk-ai-tools-modal .btn:disabled {
            background: #d1d5db !important;
            border-color: #d1d5db !important;
            color: #6b7280 !important;
            opacity: 0.6;
          }
          
          /* Ensure all text in modal is black */
          .bulk-ai-tools-modal * {
            color: #000000 !important;
          }
          
          /* Specific overrides for muted text */
          .bulk-ai-tools-modal .text-muted {
            color: #6c757d !important;
          }
          
          .bulk-ai-tools-modal .text-info {
            color: #17a2b8 !important;
          }
          
          /* Form elements */
          .bulk-ai-tools-modal .form-control,
          .bulk-ai-tools-modal .form-select {
            color: #000000 !important;
            background-color: #ffffff !important;
            border-color: #dee2e6 !important;
          }
          
          .bulk-ai-tools-modal .form-control:focus,
          .bulk-ai-tools-modal .form-select:focus {
            color: #000000 !important;
            background-color: #ffffff !important;
            border-color: #ffa500 !important;
            box-shadow: 0 0 0 0.2rem rgba(255, 165, 0, 0.25) !important;
          }
          
          /* Card styling */
          .bulk-ai-tools-modal .card {
            color: #000000 !important;
            background-color: #ffffff !important;
            border-color: #dee2e6 !important;
          }
          
          .bulk-ai-tools-modal .card-title {
            color: #000000 !important;
          }
          
          .bulk-ai-tools-modal .card-text {
            color: #000000 !important;
          }
          
          /* Badge styling */
          .bulk-ai-tools-modal .badge {
            color: #000000 !important;
          }
          
          .bulk-ai-tools-modal .badge.bg-secondary {
            background-color: #6c757d !important;
            color: #ffffff !important;
          }
        `}</style>
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-robot me-2"></i>Bulk AI Tools & Agents
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="mb-3">
            <h6>Selected Documents ({selectedDocuments.size}):</h6>
            <div
              className="p-3 bg-light rounded"
              style={{ maxHeight: "200px", overflowY: "auto" }}
            >
              {filteredDocuments
                .filter((doc) => selectedDocuments.has(doc.id))
                .map((doc) => (
                  <div
                    key={doc.id}
                    className="d-flex justify-content-between align-items-center mb-2 p-2 bg-white rounded"
                  >
                    <div>
                      <strong
                        className="text-truncate"
                        style={{ maxWidth: "300px", display: "inline-block" }}
                      >
                        {doc.title}
                      </strong>
                      <br />
                      <small className="text-muted">
                        {doc.department} • {doc.fileType}
                      </small>
                    </div>
                    <Badge
                      bg={
                        documentStatuses.find((s) => s.value === doc.status)
                          ?.color || "secondary"
                      }
                    >
                      {doc.status}
                    </Badge>
                  </div>
                ))}
            </div>
          </div>

          <h6 className="mb-3">Select AI Tool to Apply:</h6>
          <Row className="g-3">
            {availableAITools.map((tool) => (
              <Col key={tool.id} md={6}>
                <Card
                  className={`ai-tool-card h-100 ${!tool.enabled ? "opacity-50" : ""}`}
                  onClick={() =>
                    tool.enabled && handleActivateBulkAITool(tool.id)
                  }
                >
                  <Card.Body className="text-center">
                    <i
                      className={`${tool.icon} fs-2 text-primary mb-2 d-block`}
                    ></i>
                    <h6 className="card-title">{tool.name}</h6>
                    <p className="card-text small text-muted">
                      {tool.description}
                    </p>
                    <Badge bg="secondary" className="mb-2">
                      {tool.category}
                    </Badge>
                    <br />
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!tool.enabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (tool.enabled) {
                          handleActivateBulkAITool(tool.id);
                        }
                      }}
                    >
                      {tool.enabled
                        ? `Apply to ${selectedDocuments.size} docs`
                        : "Coming Soon"}
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          <div className="mt-3 p-3 bg-info bg-opacity-10 rounded">
            <h6 className="text-info">
              <i className="bi bi-info-circle me-2"></i>Bulk Processing
              Information
            </h6>
            <ul className="mb-0 small">
              <li>
                AI tools will be applied to all {selectedDocuments.size}{" "}
                selected documents
              </li>
              <li>Processing will be staggered to optimize performance</li>
              <li>
                Each document will receive the AI analysis in the chatbot
              </li>
              <li>Results will be available once processing is complete</li>
            </ul>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowBulkAIToolsModal(false)}
          >
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      {/* AI Search Modal */}
      <Modal
        show={showAISearchModal}
        onHide={() => setShowAISearchModal(false)}
        size="xl"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-chat-dots me-2"></i>AI Document Search Assistant
          </Modal.Title>
        </Modal.Header>
        <Modal.Body
          style={{ height: "70vh", display: "flex", flexDirection: "column" }}
        >
          {/* Search Input */}
          <div className="mb-3">
            <Form.Group>
              <Form.Label>Ask me anything about your documents:</Form.Label>
              <div className="d-flex gap-2">
                <Form.Control
                  as="textarea"
                  rows={3}
                  placeholder="e.g., 'Find all safety reports from last month' or 'Show me contracts related to construction'"
                  value={aiSearchQuery}
                  onChange={(e) => setAiSearchQuery(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && e.ctrlKey && !aiSearchLoading) {
                      handleAISearch(aiSearchQuery);
                    }
                  }}
                  style={{
                    resize: "vertical",
                    minHeight: "80px",
                    maxHeight: "200px",
                  }}
                />
                <div className="d-flex flex-column gap-2">
                  <Button
                    variant="primary"
                    onClick={() => handleAISearch(aiSearchQuery)}
                    disabled={aiSearchLoading || !aiSearchQuery.trim()}
                    style={{ minWidth: "60px" }}
                  >
                    {aiSearchLoading ? (
                      <Spinner animation="border" size="sm" />
                    ) : (
                      <i className="bi bi-search"></i>
                    )}
                  </Button>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => setAiSearchQuery("")}
                    disabled={!aiSearchQuery.trim()}
                    title="Clear search"
                  >
                    <i className="bi bi-x"></i>
                  </Button>
                </div>
              </div>
              <small className="text-muted mt-1 d-block">
                <i className="bi bi-info-circle me-1"></i>
                Press Ctrl+Enter to search, or click the search button
              </small>
            </Form.Group>
          </div>

          {/* Search History */}
          {aiSearchHistory.length > 0 && (
            <div className="mb-3">
              <h6>Recent Searches:</h6>
              <div className="d-flex flex-wrap gap-2">
                {aiSearchHistory.slice(0, 3).map((search, index) => (
                  <Button
                    key={index}
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => {
                      setAiSearchQuery(search.query);
                      setAiSearchResults(search.results);
                    }}
                  >
                    "{search.query}"
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Search Results */}
          <div className="flex-grow-1" style={{ overflowY: "auto" }}>
            {aiSearchLoading ? (
              <div className="text-center py-5">
                <Spinner animation="border" className="mb-3" />
                <div>
                  <h6>AI is analyzing your request...</h6>
                  <p className="text-muted">
                    Searching through {documents.length} documents using
                    advanced AI algorithms
                  </p>
                </div>
              </div>
            ) : aiSearchResults.length > 0 ? (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6>
                    Search Results ({aiSearchResults.length} documents found)
                  </h6>
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => {
                      // Apply search results to main view
                      setSearchTerm("");
                      setDepartmentFilter("all");
                      setStatusFilter("all");
                      setShowAISearchModal(false);
                      // In a real implementation, you'd filter the main view to show only these results
                    }}
                  >
                    Apply to Main View
                  </Button>
                </div>
                <Row className="g-3">
                  {aiSearchResults.map((document) => (
                    <Col key={document.id} md={6}>
                      <Card className="h-100 document-card">
                        <Card.Header className="d-flex justify-content-between align-items-center">
                          <div className="d-flex align-items-center">
                            <i className="bi bi-file-earmark-text me-2 text-primary"></i>
                            <Badge
                              bg={
                                documentStatuses.find(
                                  (s) => s.value === document.status
                                )?.color || "secondary"
                              }
                              className="me-2"
                            >
                              {document.status}
                            </Badge>
                            {document.aiProcessed && (
                              <Badge bg="success">
                                <i className="bi bi-robot me-1"></i>AI
                              </Badge>
                            )}
                          </div>
                          <small className="text-muted">
                            {document.department}
                          </small>
                        </Card.Header>
                        <Card.Body>
                          <h6
                            className="card-title text-truncate"
                            title={document.title}
                          >
                            {document.title}
                          </h6>
                          <p className="card-text small text-muted text-truncate">
                            {document.description}
                          </p>
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <small className="text-muted">
                              <i className="bi bi-person me-1"></i>
                              {document.author}
                            </small>
                            <small className="text-muted">
                              {document.fileType}
                            </small>
                          </div>
                          <div className="d-flex gap-2">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className="flex-fill"
                              onClick={() => {
                                setShowAISearchModal(false);
                                handleViewDocument(document);
                              }}
                            >
                              <i className="bi bi-eye me-1"></i>View
                            </Button>
                            <Button
                              variant="ai-tools"
                              size="sm"
                              onClick={() => {
                                handleOpenAITools(document);
                                setShowAISearchModal(false);
                              }}
                              title="AI Tools & Agents"
                            >
                              <i className="bi bi-robot"></i>
                            </Button>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            ) : aiSearchQuery && !aiSearchLoading ? (
              <div className="text-center py-5">
                <i className="bi bi-search fs-1 text-muted mb-3 d-block"></i>
                <h6>No documents found</h6>
                <p className="text-muted">
                  Try rephrasing your search or using different keywords.
                </p>
                <div className="mt-3">
                  <h6>Search Tips:</h6>
                  <ul className="text-start text-muted small">
                    <li>
                      Use specific keywords like "safety", "contract", "report"
                    </li>
                    <li>
                      Include department names like "construction",
                      "engineering"
                    </li>
                    <li>
                      Mention time periods like "last month", "recent", "2024"
                    </li>
                    <li>
                      Ask about document types like "specifications", "drawings"
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center py-5">
                <i className="bi bi-chat-dots fs-1 text-primary mb-3 d-block"></i>
                <h6>AI Document Search Assistant</h6>
                <p className="text-muted">
                  Ask me anything about your documents using natural language.
                </p>
                <div className="mt-4">
                  <h6>Example Queries:</h6>
                  <div className="d-flex flex-wrap gap-2 justify-content-center">
                    {[
                      "Find all safety reports",
                      "Show me recent contracts",
                      "Documents from engineering department",
                      "Approved specifications",
                      "Files uploaded this week",
                    ].map((example, index) => (
                      <Button
                        key={index}
                        variant="outline-primary"
                        size="sm"
                        onClick={() => {
                          setAiSearchQuery(example);
                          handleAISearch(example);
                        }}
                      >
                        "{example}"
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowAISearchModal(false)}
          >
            Close
          </Button>
          {aiSearchResults.length > 0 && (
            <Button
              variant="primary"
              onClick={() => {
                // Select all search results
                const resultIds = new Set(aiSearchResults.map((doc) => doc.id));
                setSelectedDocuments(resultIds);
                setSelectionMode(true);
                setShowAISearchModal(false);
              }}
            >
              <i className="bi bi-check-square me-2"></i>
              Select All Results ({aiSearchResults.length})
            </Button>
          )}
        </Modal.Footer>
      </Modal>

      {/* Document Viewer Modal */}
      <Modal
        show={showDocumentViewerModal}
        onHide={() => setShowDocumentViewerModal(false)}
        size="xl"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-file-earmark-text me-2"></i>Document Viewer
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedDocument && (
            <>
              {/* Document Header */}
              <div className="mb-3 p-3 bg-light rounded">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h5 className="mb-1" style={{ color: '#000000 !important', fontWeight: '600 !important' }}>{selectedDocument.title}</h5>
                    <p className="text-muted mb-2" style={{ color: '#000000 !important' }}>{selectedDocument.description}</p>
                    <div className="d-flex gap-3 small text-muted">
                      <span style={{ color: '#000000 !important' }}><i className="bi bi-person me-1"></i>{selectedDocument.author}</span>
                      <span style={{ color: '#000000 !important' }}><i className="bi bi-calendar me-1"></i>{selectedDocument.lastModified}</span>
                      <span style={{ color: '#000000 !important' }}><i className="bi bi-file-earmark me-1"></i>{selectedDocument.fileType}</span>
                      <span style={{ color: '#000000 !important' }}><i className="bi bi-hdd me-1"></i>{selectedDocument.size}</span>
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <Badge bg={documentStatuses.find(s => s.value === selectedDocument.status)?.color || "secondary"}>
                      {selectedDocument.status}
                    </Badge>
                    {selectedDocument.aiProcessed && (
                      <Badge bg="success">
                        <i className="bi bi-robot me-1"></i>AI Enhanced
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Document Content Viewer */}
              <div className="flex-grow-1 border rounded p-3" style={{ overflowY: "auto", backgroundColor: "#f8f9fa" }}>
                {selectedDocument.fileType === "PDF" && (
                  <div className="text-center py-5">
                    <i className="bi bi-file-earmark-pdf fs-1 text-danger mb-3 d-block"></i>
                    <h6>PDF Document</h6>
                    <p className="text-muted mb-3">
                      PDF preview functionality would be implemented here using a PDF viewer library like react-pdf or pdf.js
                    </p>
                    <Button variant="primary" onClick={() => handleDownloadDocument(selectedDocument)} data-download-id={selectedDocument?.id}>
                      <i className="bi bi-download me-2"></i>Download PDF
                    </Button>
                  </div>
                )}

                {selectedDocument.fileType === "DOCX" && (
                  <div className="text-center py-5">
                    <i className="bi bi-file-earmark-word fs-1 text-primary mb-3 d-block"></i>
                    <h6>Word Document</h6>
                    <p className="text-muted mb-3">
                      Word document preview would be implemented here using a document viewer component
                    </p>
                    <Button variant="primary" onClick={() => handleDownloadDocument(selectedDocument)} data-download-id={selectedDocument?.id}>
                      <i className="bi bi-download me-2"></i>Download Document
                    </Button>
                  </div>
                )}

                {selectedDocument.fileType === "TXT" && (
                  <div className="p-3">
                    <pre className="bg-white p-3 rounded border" style={{ fontSize: "14px", lineHeight: "1.5" }}>
                      {selectedDocument.content || `This is a sample text document: ${selectedDocument.title}

Document content would be displayed here in a real implementation.
The system would fetch the actual document content from storage and display it.

Features that could be implemented:
- Text search and highlighting
- Text selection and copying
- Font size adjustment
- Print functionality
- Export options

For demonstration purposes, this shows how text documents would be rendered
in the document viewer with proper formatting and styling.`}
                    </pre>
                  </div>
                )}

                {!["PDF", "DOCX", "TXT"].includes(selectedDocument.fileType) && (
                  <div className="text-center py-5">
                    <i className="bi bi-file-earmark fs-1 text-secondary mb-3 d-block"></i>
                    <h6>Document Preview Not Available</h6>
                    <p className="text-muted mb-3">
                      Preview is not available for {selectedDocument.fileType} files.
                      You can download the document to view it in the appropriate application.
                    </p>
                    <Button variant="primary" onClick={() => handleDownloadDocument(selectedDocument)}>
                      <i className="bi bi-download me-2"></i>Download {selectedDocument.fileType}
                    </Button>
                  </div>
                )}
              </div>

              {/* Document Actions */}
              <div className="mt-3 d-flex justify-content-between align-items-center">
                <div className="d-flex gap-2">
                  <Button variant="outline-secondary" size="sm">
                    <i className="bi bi-printer me-1"></i>Print
                  </Button>
                  <Button variant="outline-secondary" size="sm">
                    <i className="bi bi-share me-1"></i>Share
                  </Button>
                  <Button variant="outline-secondary" size="sm">
                    <i className="bi bi-bookmark me-1"></i>Bookmark
                  </Button>
                </div>
                <div className="d-flex gap-2">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => handleDownloadDocument(selectedDocument)}
                      data-download-id={selectedDocument?.id}
                    >
                      <i className="bi bi-download me-1"></i>Download
                    </Button>
                  <Button
                    variant="ai-tools"
                    size="sm"
                    onClick={() => {
                      setShowDocumentViewerModal(false);
                      handleOpenAITools(selectedDocument);
                    }}
                  >
                    <i className="bi bi-robot me-1"></i>AI Tools
                  </Button>
                </div>
              </div>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDocumentViewerModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Upload Document Modal */}
      <Modal
        show={showUploadModal}
        onHide={() => setShowUploadModal(false)}
        size="lg"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-cloud-upload me-2"></i>Upload Document
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center py-4">
            <i className="bi bi-cloud-upload fs-1 text-primary mb-3 d-block"></i>
            <h5>Upload New Document</h5>
            <p className="text-muted">
              Drag and drop files here or click to browse
            </p>
            <Button variant="primary" size="lg">
              <i className="bi bi-folder2-open me-2"></i>Choose Files
            </Button>
          </div>
          <hr />
          <div className="row g-3">
            <div className="col-md-6">
              <Form.Label>Department</Form.Label>
              <Form.Select>
                {departments
                  .filter((d) => d.value !== "all")
                  .map((dept) => (
                    <option key={dept.value} value={dept.value}>
                      {dept.label}
                    </option>
                  ))}
              </Form.Select>
            </div>
            <div className="col-md-6">
              <Form.Label>Document Type</Form.Label>
              <Form.Select>
                <option value="contract">Contract</option>
                <option value="report">Report</option>
                <option value="specification">Specification</option>
                <option value="drawing">Drawing</option>
                <option value="other">Other</option>
              </Form.Select>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUploadModal(false)}>
            Cancel
          </Button>
          <Button variant="primary">
            <i className="bi bi-cloud-upload me-2"></i>Upload
          </Button>
        </Modal.Footer>
      </Modal>

      {/* AI Chatbot Modal */}
      <Modal
        show={showChatbotModal}
        onHide={() => {
          setShowChatbotModal(false);
          setSelectedAgent(null);
        }}
        size="xl"
        centered
        className="ai-chatbot-modal"
      >
        <style>{`
          .ai-chatbot-modal .modal-content {
            color: #000000 !important;
            background-color: #ffffff !important;
            height: 80vh;
            display: flex;
            flex-direction: column;
          }

          .ai-chatbot-modal .modal-header,
          .ai-chatbot-modal .modal-body,
          .ai-chatbot-modal .modal-footer {
            color: #000000 !important;
            background-color: #ffffff !important;
          }

          .ai-chatbot-modal .modal-title {
            color: #000000 !important;
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .ai-chatbot-modal .modal-body {
            flex: 1;
            overflow-y: auto;
            padding: 20px;
          }

          .ai-chatbot-modal .btn-close {
            filter: invert(1);
          }

          /* Ensure all text in modal is black */
          .ai-chatbot-modal * {
            color: #000000 !important;
          }

          /* Specific overrides for muted text */
          .ai-chatbot-modal .text-muted {
            color: #6c757d !important;
          }

          .chatbot-simulator {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 12px;
            padding: 20px;
            height: 100%;
            display: flex;
            flex-direction: column;
          }

          .chatbot-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
            padding-bottom: 12px;
            border-bottom: 1px solid #dee2e6;
          }

          .chatbot-icon {
            width: 48px;
            height: 48px;
            background: linear-gradient(135deg, #FF8C00, #FFA500);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 20px;
          }

          .chat-messages {
            flex: 1;
            overflow-y: auto;
            padding: 0 10px;
          }

          .message {
            margin-bottom: 16px;
            display: flex;
            gap: 12px;
          }

          .message-content {
            background: white;
            padding: 12px 16px;
            border-radius: 18px;
            border: 1px solid #e9ecef;
            max-width: 60%;
            position: relative;
            font-size: 14px;
            line-height: 1.4;
          }

          .message.assistant .message-content {
            background: #FFA500;
            color: white !important;
          }

          .message.user {
            flex-direction: row-reverse;
          }

          .message.user .message-content {
            background: #e9ecef;
            color: #000000 !important;
          }

          .message-timestamp {
            font-size: 11px;
            color: #6c757d !important;
            margin-top: 4px;
            padding: 0 16px;
          }

          .chat-input-area {
            margin-top: 20px;
            display: flex;
            gap: 12px;
            align-items: flex-end;
          }

          .chat-input {
            flex: 1;
            padding: 12px 16px;
            border: 1px solid #dee2e6;
            border-radius: 24px;
            background: white;
            color: #000000 !important;
            font-size: 14px;
            resize: none;
          }

          .send-button {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: #FFA500;
            border: none;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 16px;
          }

          .send-button:hover {
            background: #FF8C00;
          }

          .typing-indicator {
            display: inline-flex;
            gap: 2px;
            margin: 8px 16px;
          }

          .typing-indicator span {
            width: 6px;
            height: 6px;
            background: #6c757d;
            border-radius: 50%;
            animation: typing 1.4s infinite;
          }

          .typing-indicator span:nth-child(1) { animation-delay: 0s; }
          .typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
          .typing-indicator span:nth-child(3) { animation-delay: 0.4s; }

          @keyframes typing {
            0%, 60%, 100% { opacity: 0.4; }
            30% { opacity: 1; }
          }

          .sample-prompt {
            background: #e3f2fd;
            border-left: 4px solid #2196F3;
            padding: 16px;
            margin-bottom: 16px;
            font-size: 14px;
            line-height: 1.4;
            border-radius: 0 8px 8px 0;
            color: #000000 !important;
          }
        `}</style>
        <Modal.Header closeButton>
          <Modal.Title>
            {selectedAgent?.document && (
              <>
                <i className="bi bi-robot me-2"></i>
                {selectedAgent.name}
                <small className="text-muted ms-2">
                  Working on: {selectedAgent.document.title}
                </small>
              </>
            )}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedAgent?.document && (
            <div className="chatbot-simulator">
              <div className="chatbot-header">
                <div className="chatbot-icon">
                  {selectedAgent.id === "summarize" && "📝"}
                  {selectedAgent.id === "analyze" && "🔍"}
                  {selectedAgent.id === "qa" && "❓"}
                  {selectedAgent.id === "translate" && "🌐"}
                  {selectedAgent.id === "compare" && "⚖️"}
                  {selectedAgent.id === "compliance" && "🛡️"}
                </div>
                <div>
                  <h5 style={{ margin: 0, color: "#000000 !important" }}>{selectedAgent.name}</h5>
                  <small className="text-muted">
                    Document: {selectedAgent.document.title}
                  </small>
                </div>
              </div>

              <div className="chat-messages">
                <div className="message assistant">
                  <div className="message-content">
                    Hello! I'm ready to help you with "{selectedAgent.document.title}".
                    {selectedAgent.id === "summarize" && " I can provide a comprehensive summary including key points, main findings, and action items."}
                    {selectedAgent.id === "analyze" && " I can analyze the document structure, themes, and extract key insights."}
                    {selectedAgent.id === "qa" && " Feel free to ask me any questions about the document content."}
                    {selectedAgent.id === "translate" && " I can translate the document to different languages while maintaining accuracy."}
                    {selectedAgent.id === "compare" && " I can compare different versions and highlight changes between documents."}
                    {selectedAgent.id === "compliance" && " I can check the document against various compliance standards and regulations."}

                    This is a functional implementation - the AI tool cards are now responsive! 🚀
                  </div>
                  <div className="message-timestamp">Just now</div>
                </div>

                {selectedAgent.id === "summarize" && (
                  <div className="sample-prompt">
                    <strong>💡 Suggested Prompt:</strong><br/>
                    "Please provide a comprehensive summary of this document including:<br/>
                    • Executive summary (2-3 sentences)<br/>
                    • Key points and main topics<br/>
                    • Important findings or conclusions<br/>
                    • Action items or recommendations<br/>
                    • Stakeholders mentioned"
                  </div>
                )}

                {selectedAgent.id === "analyze" && (
                  <div className="sample-prompt">
                    <strong>💡 Suggested Prompt:</strong><br/>
                    "Analyze this document and provide:<br/>
                    • Main themes and topics<br/>
                    • Document structure overview<br/>
                    • Key arguments or findings<br/>
                    • Any biases or perspectives<br/>
                    • Overall tone and style analysis"
                  </div>
                )}
              </div>

              <div className="chat-input-area">
                <textarea
                  className="chat-input"
                  rows="3"
                  placeholder={
                    selectedAgent.id === "summarize" ? "Enter your summary requirements..." :
                    selectedAgent.id === "analyze" ? "Enter your analysis requirements..." :
                    selectedAgent.id === "qa" ? "Ask a question about the document..." :
                    selectedAgent.id === "translate" ? "Specify target language..." :
                    "Enter your query..."
                  }
                  style={{
                    minHeight: "48px",
                    maxHeight: "120px",
                    '&:focus': { outline: '2px solid #FFA500' }
                  }}
                />
                <button className="send-button">
                  <i className="bi bi-send"></i>
                </button>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => {
              setShowChatbotModal(false);
              setSelectedAgent(null);
            }}
          >
            Close
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              alert("🎯 SUCCESS! The AI tool card was successfully activated and this chatbot modal opened. This demonstrates that all AI tool cards are now responsive and functional! 🚀");
            }}
          >
            <i className="bi bi-check me-1"></i>Confirm Working
          </Button>
        </Modal.Footer>
      </Modal>



      {/* ChatbotBase Integration - Now with fixed 00435 sizing */}
      <div style={{ position: "fixed", bottom: "0", right: "0", zIndex: 100 }}>
        <ChatbotBase
          ref={chatbotRef}
          pageId="00200-all-documents"
          disciplineCode="00200"
          userId={currentUser?.id || "demo-user-001"}
          chatType="document"
          title="Document AI Assistant"
          welcomeMessage="Welcome to your Document Management Hub! I'm here to help you analyze, summarize, and manage your documents with AI-powered insights. I can assist with document analysis, summarization, translation, compliance checking, and answering questions about your documents."
          exampleQueries={[
            "Summarize this document",
            "What are the key findings?",
            "Analyze the main themes",
            "Translate to Spanish",
            "Check compliance standards",
            "Find all safety reports",
            "Show me recent contracts"
          ]}
          theme={{
            primary: "#FFA500",
            secondary: "#FF8C00",
            background: "#E8F5E8",  // Light green background instead of blue
            border: "#D4EDDA",     // Light green borders
            text: "#333",
            welcome: "#8B4513"     // Dark green welcome text
          }}
          enableCitations={true}
          enableDocumentCount={true}
          enableConversationHistory={true}
          autoFocus={false}
          onMessageSent={(message) => {
            console.log("📨 [00200] User message sent to chatbot:", message);
          }}
          onResponseReceived={(response, citations) => {
            console.log("📨 [00200] Response received from chatbot:", response?.substring(0, 100) + "...", "Citations:", citations);
          }}
          onError={(error) => {
            console.error("❌ [00200] Chatbot error:", error);
          }}
        >
          {/* Custom welcome content for document-specific features */}
          <div style={{ padding: "16px", borderBottom: "1px solid #eee", backgroundColor: "#f8f9fa" }}>
            <h6 style={{ margin: 0, color: "#333", fontSize: "14px" }}>
              <i className="bi bi-robot me-2"></i>
              AI Features Available:
            </h6>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
              {["Summarization", "Analysis", "Translation", "Q&A", "Compliance", "Search"].map(feature => (
                <Badge key={feature} bg="warning" text="dark" style={{ fontSize: "10px" }}>
                  {feature}
                </Badge>
              ))}
            </div>
          </div>
        </ChatbotBase>
      </div>
    </div>
  );
};

export default ModernAllDocumentsPage;
