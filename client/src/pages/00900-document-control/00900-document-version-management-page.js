import React, { useState, useEffect } from "react";
import { Card, Button, Row, Col, Tabs, Tab, Spinner, Alert, Table, Badge, Modal, Form, InputGroup } from "react-bootstrap";

// MANDATORY: Core accordion imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Import ChatbotBase component (similar to 00200 all docs page implementation)
import ChatbotBase from "@components/chatbots/base/ChatbotBase.js";
import "@components/chatbots/base/chatbot-base.css";

// Import proper common CSS files (same as 00200 page)
import "@common/css/base/00200-all-base.css";
import "@common/css/components/00200-all-components.css";
import "@common/css/components/00200-chatbot-consolidated.css";

// Import Supabase client (with correct import path)
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const DocumentVersionManagementPage = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Page states
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [sortField, setSortField] = useState("uploaded_at");
  const [sortDirection, setSortDirection] = useState("desc");

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);

  // Form states
  const [versionNumber, setVersionNumber] = useState("");
  const [versionNotes, setVersionNotes] = useState("");
  const [versionFile, setVersionFile] = useState(null);

  // Dashboard statistics
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalVersions: 0,
    pendingApprovals: 0,
    approvedVersions: 0
  });

  // Initialize Supabase client once
  const [supabase, setSupabase] = useState(null);

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("🏁 [DVMP] ===== COMPONENT MOUNT STARTED =====");
    console.log("🏰 [DVMP] Initializing Document Version Management Page");

    const init = async () => {
      console.log("🔧 [DVMP] useEffect init started.");

      try {
        console.log("⚙️ [DVMP] Initializing settings manager...");
        await settingsManager.initialize();
        console.log("✅ [DVMP] Settings initialized successfully");
        setIsSettingsInitialized(true);
        console.log("🔄 [DVMP] isSettingsInitialized set to true");
      } catch (error) {
        console.error("❌ [DVMP] Error initializing settings:", error);
        setIsSettingsInitialized(true); // Continue with defaults
        console.log("⚠️ [DVMP] Continuing with defaults after settings error");
      }
    };

    init().then(() => {
      console.log("📱 [DVMP] Page title set to 'Document Version Management'");
      document.title = "Document Version Management";
      window.pageName = "00900-document-version-management";

      console.log("🌟 [DVMP] Document Version Management page initialization complete");
      console.log("🏁 [DVMP] ===== COMPONENT MOUNT COMPLETED =====");
    });

    return () => {
      console.log("🧹 [DVMP] Component unmounting - cleaning up");
      window.pageName = null;
    };
  }, []);

  // Load data from Supabase
  useEffect(() => {
    console.log("🔄 [DVMP] Data loading useEffect triggered - isSettingsInitialized:", isSettingsInitialized);

    if (isSettingsInitialized) {
      console.log("📦 [DVMP] Settings initialized, calling fetchDocuments and fetchStats");
      fetchDocuments();
      fetchStats();
    } else {
      console.log("⏳ [DVMP] Settings not initialized yet, skipping data fetch");
    }
  }, [isSettingsInitialized]);

  const fetchDocuments = async () => {
    console.log("🚀 [FVMP] fetchDocuments() function STARTED");

    console.log("⏳ [FVMP] Setting loading to true");
    setLoading(true);

    console.log("📝 [00900] Fetching documents from Supabase database...");

    // Get actual Supabase client
    console.log("🔗 [FVMP] Getting Supabase client...");
    let supabase;
    try {
      supabase = await supabaseClientModule.getSupabase();
      console.log("✅ [FVMP] Supabase client retrieved:", supabase ? "SUCCESS" : "FAILED", supabase);
    } catch (clientError) {
      console.error("❌ [FVMP] ERROR getting Supabase client:", clientError);
      setDocuments([]);
      setLoading(false);
      return;
    }

    try {
      console.log("🔍 [FVMP] GETTING SUPABASE CLIENT TO DEBUG...");
      let currentClient = null;
      try {
        currentClient = await supabaseClientModule.getSupabase();
        console.log("✅ [FVMP] Client retrieved, getting user session info...");

        // Get current authentication status
        const { data: { user }, error: authError } = await currentClient.auth.getUser();
        console.log("👤 [FVMP] Current auth status:");
        console.log("   - User ID:", user?.id || 'No authenticated user');
        console.log("   - Auth error:", authError?.message || 'None');
        console.log("   - Is anonymous?", !user);
      } catch (clientError) {
        console.log("❌ [FVMP] Client error:", clientError.message);
      }

      console.log("🔍 [FVMP] Now executing main query...");
      console.log("📋 [FVMP] Looking for tables:");
      console.log("   - a_00900_doccontrol_documents");
      console.log("   - a_00900_doccontrol_document_versions");

      const queryStart = performance.now();
      const { data: documentsData, error: documentsError } = await supabase
        .from('a_00900_doccontrol_documents')
        .select(`
          *,
          a_00900_doccontrol_document_versions (
            id,
            document_id,
            version_number,
            status,
            submitted_at,
            approved_at,
            uploaded_at,
            uploaded_by,
            changes_summary,
            created_at
          )
        `)
        .order('uploaded_at', { ascending: false })
        .limit(50);

      const queryEnd = performance.now();
      console.log("⏱️ [FVMP] Query execution time:", queryEnd - queryStart, "ms");

      if (documentsError) {
        console.error("❌ [FVMP] Error fetching documents:", documentsError);
        console.error("🔍 [FVMP] Error details:", {
          message: documentsError.message,
          hint: documentsError.hint,
          code: documentsError.code,
          details: documentsError.details
        });

        // Check if it's a "relation does not exist" error
        if (documentsError.code === 'PGRST116' ||
            documentsError.message?.includes('does not exist') ||
            documentsError.message?.includes('relation') ||
            documentsError.message?.includes('table')) {

          console.log("🚨 [FVMP] TABLE DOES NOT EXIST ERROR:");
          console.log("   - The required tables might not be created yet");
          console.log("   - Need to create: a_00900_doccontrol_documents and a_00900_doccontrol_document_versions");
          console.log("   - Check if tables exist using SQL or Supabase dashboard");

          alert("Database tables not found. Please ensure the document control tables are created. See console logs for details.");

          setError("Database tables not found. Contact administrator to set up document control tables.");
          setDocuments([]);
          setLoading(false);
          return;
        }

        // Other errors
        setError(`Database error: ${documentsError.message}`);
        setDocuments([]);
        setLoading(false);
        return;
      }

      if (!documentsData) {
        console.log("⚠️ [FVMP] Query succeeded but returned null/undefined");
        console.log("   - This might indicate RLS policies are blocking access");
        console.log("   - Check Supabase RLS policies for the document control tables");

        alert("No data returned. This might be due to access permissions. Check console logs.");
        setError("No data returned from database. Check access permissions.");
        setDocuments([]);
        setLoading(false);
        return;
      }

      console.log("📊 [FVMP] Database response successful:");
      console.log("   - Data type:", typeof documentsData);
      console.log("   - Length:", documentsData.length);
      console.log("   - Sample:", documentsData.length > 0 ? {
        id: documentsData[0].id,
        title: documentsData[0].title,
        versions: documentsData[0]?.a_00900_doccontrol_document_versions?.length || 0
      } : "No records");

          if (documentsData.length === 0) {
            console.log("ℹ️ [FVMP] No documents found in database");
            console.log("🎯 [FVMP] Tables exist but are empty - run mock_document_control_data.sql to seed sample data");
            alert("No documents found! Please run the mock_document_control_data.sql file in your Supabase SQL editor to add sample data, or create your first document.");
            setError(null); // Clear any error messages since the connection works
            setDocuments([]);
            setLoading(false);
            return;
          }

      // Process documents to get latest version info
      console.log("🔄 [FVMP] Processing document data...");

      const processedDocuments = (documentsData || []).map(doc => {
        console.log(`📄 [FVMP] Processing document: ${doc.title || 'Untitled'} (ID: ${doc.id})`);
        const versions = doc.a_00900_doccontrol_document_versions || [];

        console.log(`   📋 [FVMP] Document has ${versions.length} versions`);

        // Sort versions by version number in descending order
        const sortedVersions = versions.sort((a, b) =>
          (b.version_number || 0) - (a.version_number || 0)
        );

        const latestVersion = sortedVersions.length > 0 ? sortedVersions[0] : null;
        console.log(`   🌟 [FVMP] Latest version:`, latestVersion);

        return {
          ...doc,
          latestVersion: latestVersion ? {
            id: latestVersion.id,
            version_number: latestVersion.version_number,
            status: latestVersion.status,
            created_at: latestVersion.created_at,
            uploaded_at: latestVersion.uploaded_at,
            version_notes: latestVersion.changes_summary,
            uploaded_by: latestVersion.uploaded_by,
            submitted_at: latestVersion.submitted_at,
            approved_at: latestVersion.approved_at
          } : null,
          totalVersions: versions.length,
          allVersions: versions.map(version => ({
            id: version.id,
            version_number: version.version_number,
            status: version.status,
            created_at: version.created_at,
            uploaded_at: version.uploaded_at,
            version_notes: version.changes_summary,
            uploaded_by: version.uploaded_by,
            submitted_at: version.submitted_at,
            approved_at: version.approved_at
          }))
        };
      });

      console.log(`✅ [FVMP] Processing complete: ${processedDocuments.length} documents processed`);
      console.log("🚀 [FVMP] Setting documents state:", processedDocuments);
      setDocuments(processedDocuments);

      console.log("⏳ [FVMP] Setting loading to false");
      setLoading(false);

      console.log("🎉 [FVMP] fetchDocuments() function COMPLETED");

    } catch (procError) {
      console.error("❌ [FVMP] Error in processing block:", procError);
      console.log("🚨 [FVMP] Processing failed - setting empty documents array");
      setDocuments([]);
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      console.log("📊 [00900] Fetching real statistics from database...");

      const supabase = await supabaseClientModule.getSupabase();

      // Get total documents count
      const { count: totalDocuments, error: docError } = await supabase
        .from('a_00900_doccontrol_documents')
        .select('*', { count: 'exact', head: true });

      if (docError) {
        console.error("Error fetching document count:", docError);
      }

      // Get version status statistics
      const { data: versionData, error: versionError } = await supabase
        .from('a_00900_doccontrol_document_versions')
        .select('status');

      if (versionError) {
        console.error("Error fetching version stats:", versionError);
      }

      const versionStats = versionData || [];

      // Calculate statistics
      const pendingApprovals = versionStats.filter(v =>
        v.status === 'submitted' || v.status === 'in_review'
      ).length;

      const approvedVersions = versionStats.filter(v =>
        v.status === 'approved'
      ).length;

      const finalStats = {
        totalDocuments: totalDocuments || 0,
        totalVersions: versionStats.length,
        pendingApprovals,
        approvedVersions
      };

      console.log("📈 [00900] Stats calculated:", finalStats);
      setStats(finalStats);

    } catch (error) {
      console.error("Error fetching stats:", error);
      // Set empty stats on error
      setStats({
        totalDocuments: 0,
        totalVersions: 0,
        pendingApprovals: 0,
        approvedVersions: 0
      });
    }
  };

  const handleCreateVersion = async () => {
    if (!selectedDocument || !versionNumber) {
      alert("Please select a document and enter a version number.");
      return;
    }

    try {
      // Get Supabase client
      const supabase = await supabaseClientModule.getSupabase();

      let storagePath = null;

      // Upload file to Supabase Storage if provided
      if (versionFile) {
        const fileExt = versionFile.name.split('.').pop();
        const fileName = `version_${Date.now()}_${selectedDocument.id}_v${versionNumber}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('document-versions')
          .upload(fileName, versionFile);

        if (uploadError) {
          console.error("File upload error:", uploadError);
          alert("File upload failed, but version record will be created without file attachment.");
        } else {
          storagePath = uploadData.path;
        }
      }

      // Create new version record using correct field names from schema
      const { error: versionError } = await supabase
        .from('a_00900_doccontrol_document_versions')
        .insert({
          document_id: selectedDocument.id,
          version_number: parseInt(versionNumber),
          changes_summary: versionNotes || `Version ${versionNumber} created`,
          storage_path: storagePath,
          status: 'draft',
          uploaded_at: new Date().toISOString(),
          // uploaded_by will be set automatically by the trigger or RLS policy
        });

      if (versionError) {
        console.error("Version creation error:", versionError);
        throw versionError;
      }

      // Close modal and refresh data
      setShowCreateModal(false);
      setSelectedDocument(null);
      setVersionNumber("");
      setVersionNotes("");
      setVersionFile(null);
      fetchDocuments();
      fetchStats();

      alert("Document version created successfully!");
    } catch (error) {
      console.error("Error creating version:", error);
      alert("Error creating version. Please try again.");
    }
  };

  const handleApproveVersion = async (versionId) => {
    try {
      const { error } = await supabase
        .from('a_00900_doccontrol_document_versions')
        .update({
          status: 'approved',
          approved_at: new Date().toISOString()
        })
        .eq('id', versionId);

      if (error) throw error;

      fetchDocuments();
      fetchStats();
      alert("Version approved successfully!");
    } catch (error) {
      console.error("Error approving version:", error);
      alert("Error approving version. Please try again.");
    }
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      'draft': 'secondary',
      'submitted': 'warning',
      'in_review': 'info',
      'approved': 'success',
      'rejected': 'danger',
      'superseded': 'light'
    };

    return (
      <Badge bg={variants[status] || 'secondary'} className="text-black">
        {status?.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  // Advanced filtering logic that combines search and status filters
  const filteredDocuments = (() => {
    console.log("🔍 [DVMP] ===== APPLYING DOCUMENT FILTERS =====");
    console.log("🗂️ [DVMP] Total documents before filtering:", documents.length);
    console.log("🔎 [DVMP] Current search term:", `"${searchTerm}"`);
    console.log("🔧 [DVMP] Status filter:", statusFilter);
    console.log("📋 [DVMP] Approval filter:", approvalFilter);

    const filtered = documents.filter(doc => {
      console.log("📄 [DVMP] Checking document:", `"${doc.title || 'Untitled'}"`, "ID:", doc.id);

      // Search filter: title or description contains search term
      const matchesSearch =
        searchTerm === "" ||
        doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.description?.toLowerCase().includes(searchTerm.toLowerCase());

      console.log("   🔎 [DVMP] Search match:", matchesSearch);

      // Version status filter for documents (if document has versions matching status)
      let hasMatchingVersions = true;
      if (statusFilter !== "all") {
        hasMatchingVersions = (doc.allVersions || []).some(version => version.status === statusFilter);
        console.log("   🔧 [DVMP] Version status match:", hasMatchingVersions, "- Has version with status:", statusFilter);
      }

      // Approval status filter for documents
      let hasMatchingApproval = true;
      if (approvalFilter !== "all") {
        if (approvalFilter === "pending") {
          hasMatchingApproval = (doc.allVersions || []).some(version =>
            version.status === 'submitted' || version.status === 'in_review'
          );
        } else if (approvalFilter === "approved") {
          hasMatchingApproval = (doc.allVersions || []).some(version =>
            version.status === 'approved'
          );
        } else if (approvalFilter === "rejected") {
          hasMatchingApproval = (doc.allVersions || []).some(version =>
            version.status === 'rejected'
          );
        }
        console.log("   📋 [DVMP] Approval status match:", hasMatchingApproval, "- Has version with approval status:", approvalFilter);
      }

      const includeInResults = matchesSearch && hasMatchingVersions && hasMatchingApproval;
      console.log("   📝 [DVMP] Document INCLUDE in results:", includeInResults);

      return includeInResults;
    });

    console.log("🎯 [DVMP] Documents after filtering:", filtered.length);
    console.log("🔍 [DVMP] ===== FILTERING COMPLETE =====");

    return filtered;
  })();

  // Sort filtered documents
  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    let aValue, bValue;

    if (sortField === "uploaded_at") {
      aValue = new Date(a.uploaded_at || a.created_at);
      bValue = new Date(b.uploaded_at || b.created_at);
    } else if (sortField === "title") {
      aValue = (a.title || "").toLowerCase();
      bValue = (b.title || "").toLowerCase();
    } else if (sortField === "totalVersions") {
      aValue = (a.allVersions || []).length;
      bValue = (b.allVersions || []).length;
    } else {
      aValue = a.uploaded_at || a.created_at;
      bValue = b.uploaded_at || b.created_at;
    }

    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  if (!isSettingsInitialized) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" role="status" />
        <span className="ms-2">Loading Document Version Management...</span>
      </div>
    );
  }

  return (
    <div className="supplier-directory-container" style={{ padding: '20px', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
      {/* Header Section - Updated to plain white background with black text */}
      <div
        className="d-flex justify-content-between align-items-center mb-4 p-4"
        style={{
          background: '#ffffff',
          color: '#000000',
          borderRadius: '12px',
          border: '2px solid #e9ecef'
        }}
      >
        <div>
          <h4
            style={{
              margin: '0',
              fontWeight: '600',
              color: '#000000'
            }}
          >
            <i className="bi bi-file-earmark-diff me-2"></i>Document Version Management
          </h4>
          <p className="mb-0 small" style={{ opacity: '0.8', color: '#000000' }}>
            Comprehensive document management and approval system for version control
          </p>
        </div>
      </div>

      {/* Dashboard Cards - Updated to match Supplier Directory style */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-file-earmark-text fs-1 text-primary mb-2 d-block"></i>
            <h6 className="mb-1">Total Documents</h6>
            <h4 className="mb-0 text-primary">{stats.totalDocuments}</h4>
            <small className="text-muted">Active documents</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-diagram-3 fs-1 text-info mb-2 d-block"></i>
            <h6 className="mb-1">Total Versions</h6>
            <h4 className="mb-0 text-info">{stats.totalVersions}</h4>
            <small className="text-muted">Version records</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-clock-history fs-1 text-warning mb-2 d-block"></i>
            <h6 className="mb-1">Pending Approvals</h6>
            <h4 className="mb-0 text-warning">{stats.pendingApprovals}</h4>
            <small className="text-muted">Awaiting review</small>
          </div>
        </Col>
        <Col md={3}>
          <div className="settings-card p-3 text-center">
            <i className="bi bi-check-circle fs-1 text-success mb-2 d-block"></i>
            <h6 className="mb-1">Approved Versions</h6>
            <h4 className="mb-0 text-success">{stats.approvedVersions}</h4>
            <small className="text-muted">Completed workflows</small>
          </div>
        </Col>
      </Row>

      {/* Search and Filters Row - Matching Supplier Directory */}
      <div className="settings-card p-3 mb-4">
        <Row className="g-3 align-items-end">
          <Col md={3}>
            <Form.Label>Search Documents</Form.Label>
            <InputGroup>
              <InputGroup.Text>
                <i className="bi bi-search"></i>
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Title, description..."
                value={searchTerm}
                onChange={(e) => {
                  const newSearchTerm = e.target.value;
                  console.log("🔎 [DVMP] Search term changed from:", `"${searchTerm}"`, "to:", `"${newSearchTerm}"`);
                  setSearchTerm(newSearchTerm);
                }}
              />
            </InputGroup>
          </Col>
          <Col md={2}>
            <Form.Label>Version Status</Form.Label>
            <Form.Select value={statusFilter} onChange={(e) => {
              const newStatusFilter = e.target.value;
              console.log("🔧 [DVMP] Status filter changed from:", statusFilter, "to:", newStatusFilter);
              setStatusFilter(newStatusFilter);
            }}>
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </Form.Select>
          </Col>
          <Col md={2}>
            <Form.Label>Approval Status</Form.Label>
            <Form.Select value={approvalFilter} onChange={(e) => {
              const newApprovalFilter = e.target.value;
              console.log("📋 [DVMP] Approval filter changed from:", approvalFilter, "to:", newApprovalFilter);
              setApprovalFilter(newApprovalFilter);
            }}>
              <option value="all">All Approvals</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </Form.Select>
          </Col>
          <Col md={2}>
            <Form.Label>Sort By</Form.Label>
            <Form.Select value={sortField} onChange={(e) => {
              const newSortField = e.target.value;
              console.log("🔀 [DVMP] Sort field changed from:", sortField, "to:", newSortField);
              setSortField(newSortField);
            }}>
              <option value="uploaded_at">Upload Date</option>
              <option value="title">Title</option>
              <option value="totalVersions">Version Count</option>
            </Form.Select>
          </Col>
          <Col md={1}>
            <Form.Label>Order</Form.Label>
            <Form.Select value={sortDirection} onChange={(e) => {
              const newSortDirection = e.target.value;
              console.log("⬆️⬇️ [DVMP] Sort direction changed from:", sortDirection, "to:", newSortDirection);
              setSortDirection(newSortDirection);
            }}>
              <option value="desc">↓ New First</option>
              <option value="asc">↑ Old First</option>
            </Form.Select>
          </Col>
          <Col md={2}>
            <Button
              variant="info"
              style={{
                width: '100%',
                backgroundColor: '#FFA500',
                border: 'none',
                color: '#000000',
                fontWeight: 'bold'
              }}
              onClick={() => setShowCreateModal(true)}
            >
              <i className="bi bi-plus-circle me-2"></i>
              Create Version
            </Button>
          </Col>
        </Row>
        <div className="mt-2 d-flex justify-content-between align-items-center">
          <small className="text-muted">
            Showing {filteredDocuments.length} of {documents.length} documents
          </small>
          <Button
            variant="outline-secondary"
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
              setApprovalFilter("all");
              setSortField("uploaded_at");
              setSortDirection("desc");
            }}
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Card style={{
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        border: '2px solid #e9ecef',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
      }}>
        <Card.Header style={{ backgroundColor: '#f8f9fa', color: '#000000', fontWeight: 'bold', borderBottom: '1px solid #e9ecef' }}>
          <Tabs activeKey={activeTab} onSelect={(k) => {
            const newActiveTab = k;
            console.log("🏷️ [DVMP] Tab switched from:", activeTab, "to:", newActiveTab);
            setActiveTab(newActiveTab);
          }} className="mb-0">
            <Tab eventKey="overview" title="Version Overview" />
            <Tab eventKey="versions" title="All Versions" />
            <Tab eventKey="pending" title="Pending Approvals" />
          </Tabs>
        </Card.Header>
        <Card.Body>

          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" role="status" />
              <div className="mt-3">Loading document versions...</div>
            </div>
          ) : error ? (
            <Alert variant="danger">{error}</Alert>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div>
                  <h4 style={{ color: '#000000', marginBottom: '20px' }}>Recent Document Versions</h4>
                  <Table striped bordered hover responsive style={{
                    backgroundColor: 'white',
                    border: '1px solid #e9ecef'
                  }}>
                    <thead style={{ backgroundColor: '#f8f9fa', color: '#000000', borderBottom: '2px solid #e9ecef' }}>
                      <tr>
                        <th>Document Title</th>
                        <th>Latest Version</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDocuments.slice(0, 15).map(doc => (
                        <tr key={doc.id}>
                          <td style={{ fontWeight: 'bold', color: '#000000' }}>{doc.title || 'Untitled'}</td>
                          <td>
                            <Badge bg="info" className="text-black">
                              v{doc.latestVersion?.version_number || 1}
                            </Badge>
                          </td>
                          <td>{doc.latestVersion?.status ? getStatusBadge(doc.latestVersion.status) : getStatusBadge('draft')}</td>
                          <td>{doc.latestVersion ? new Date(doc.latestVersion.created_at).toLocaleDateString() : 'N/A'}</td>
                          <td>
                            <div className="d-flex gap-2 justify-content-center">
                              <Button
                                size="sm"
                                variant="outline-warning"
                                className="text-black"
                                onClick={() => setSelectedDocument(doc)}
                                style={{ borderColor: '#FFA500', color: '#000000' }}
                              >
                                View Versions
                              </Button>
                              {doc.latestVersion?.status === 'submitted' && (
                                <Button
                                  size="sm"
                                  style={{ backgroundColor: '#FF6B35', border: 'none', color: '#000000' }}
                                  onClick={() => handleApproveVersion(doc.latestVersion.id)}
                                >
                                  Approve
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>

                  {filteredDocuments.length === 0 && (
                    <div className="text-center py-4">
                      <h5 style={{ color: '#000000' }}>No documents found</h5>
                      <p style={{ color: '#6c757d' }}>Get started by uploading your first document.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'versions' && (
                <div>
                  <h4 style={{ color: '#000000', marginBottom: '20px' }}>All Document Versions</h4>
                  <Table striped bordered hover responsive style={{
                    backgroundColor: 'white',
                    border: '1px solid #e9ecef'
                  }}>
                    <thead style={{ backgroundColor: '#f8f9fa', color: '#000000', borderBottom: '2px solid #e9ecef' }}>
                      <tr>
                        <th>Document Title</th>
                        <th>Version</th>
                        <th>Status</th>
                        <th>Created By</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documents.flatMap(doc =>
                        (doc.allVersions || [])
                        // Filter versions based on status filter
                        .filter(version => statusFilter === "all" || version.status === statusFilter)
                        // Filter search across version notes and document info
                        .filter(version => searchTerm === "" ||
                          doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          version.changes_summary?.toLowerCase().includes(searchTerm.toLowerCase()))
                        .slice(0, 100) // Show more versions in this tab
                      ).map((version, index) => {
                        const doc = documents.find(d => d.id === version.document_id);
                        return (
                          <tr key={`${version.id}-${index}`}>
                            <td style={{ fontWeight: 'bold', color: '#000000' }}>{doc?.title || 'Untitled'}</td>
                            <td>
                              <Badge bg="info" className="text-black">v{version.version_number}</Badge>
                            </td>
                            <td>{getStatusBadge(version.status)}</td>
                            <td>{version.uploaded_by || 'Unknown'}</td>
                            <td>
                              <div className="d-flex gap-1 justify-content-center">
                                <Button size="sm" variant="outline-info" className="text-black">View</Button>
                                <Button size="sm" variant="outline-warning" className="text-black">Edit</Button>
                                {version.status === 'submitted' && (
                                  <Button
                                    size="sm"
                                    style={{ backgroundColor: '#FF6B35', border: 'none', color: '#000000' }}
                                    onClick={() => handleApproveVersion(version.id)}
                                  >
                                    Approve
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>

                  {documents.flatMap(doc =>
                    (doc.allVersions || [])
                    .filter(version => statusFilter === "all" || version.status === statusFilter)
                    .filter(version => searchTerm === "" ||
                      doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      version.changes_summary?.toLowerCase().includes(searchTerm.toLowerCase()))
                  ).length === 0 && (
                    <div className="text-center py-4">
                      <h5 style={{ color: '#000000' }}>No versions found</h5>
                      <p style={{ color: '#6c757d' }}>Try adjusting your search or filter criteria.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'pending' && (
                <div>
                  <h4 style={{ color: '#000000', marginBottom: '20px' }}>Pending Approvals</h4>
                  <Table striped bordered hover responsive style={{
                    backgroundColor: 'white',
                    border: '1px solid #e9ecef'
                  }}>
                    <thead style={{ backgroundColor: '#f8f9fa', color: '#000000', borderBottom: '2px solid #e9ecef' }}>
                      <tr>
                        <th>Document Title</th>
                        <th>Version</th>
                        <th>Submitted By</th>
                        <th>Submitted Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documents.flatMap(doc =>
                        (doc.allVersions || [])
                        .filter(version => version.status === 'submitted' || version.status === 'in_review')
                        // Apply search filter to document title and version notes
                        .filter(version => searchTerm === "" ||
                          doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          version.changes_summary?.toLowerCase().includes(searchTerm.toLowerCase()))
                        .slice(0, 50)
                      ).map((version, index) => {
                        const doc = documents.find(d => d.id === version.document_id);
                        return (
                          <tr key={`${version.id}-${index}`}>
                            <td style={{ fontWeight: 'bold', color: '#000000' }}>{doc?.title || 'Untitled'}</td>
                            <td>
                              <Badge bg="warning" className="text-black">v{version.version_number}</Badge>
                            </td>
                            <td>{version.uploaded_by || 'Unknown'}</td>
                            <td>{new Date(version.submitted_at || version.created_at).toLocaleDateString()}</td>
                            <td>
                              <div className="d-flex gap-1 justify-content-center">
                                <Button
                                  size="sm"
                                  style={{ backgroundColor: '#54a0ff', border: 'none', color: '#000000' }}
                                  onClick={() => handleApproveVersion(version.id)}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  style={{ backgroundColor: '#ee5a52', border: 'none', color: '#000000' }}
                                >
                                  Reject
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>

                  {documents.flatMap(doc =>
                    (doc.allVersions || [])
                    .filter(version => version.status === 'submitted' || version.status === 'in_review')
                    .filter(version => searchTerm === "" ||
                      doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      version.changes_summary?.toLowerCase().includes(searchTerm.toLowerCase()))
                  ).length === 0 && (
                    <div className="text-center py-4">
                      <h5 style={{ color: '#000000' }}>No pending approvals</h5>
                      <p style={{ color: '#6c757d' }}>All versions have been processed or check your search criteria.</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized && (
        <>
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        </>
      )}

      {/* MANDATORY: Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="logout-button"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #FF8C00, #FFA500)',
          color: '#000000',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 20px rgba(255, 140, 0, 0.3)',
          zIndex: '6000',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px'
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      {/* Create New Version Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header style={{
          backgroundColor: '#FF8C00',
          color: '#000000',
          borderBottom: '2px solid #FFA500'
        }}>
          <Modal.Title>Create New Document Version</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: '#FFF8F0' }}>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>Version Number</Form.Label>
              <Form.Control
                type="number"
                placeholder="e.g., 2.1"
                value={versionNumber}
                onChange={(e) => setVersionNumber(e.target.value)}
                style={{
                  border: '2px solid #FF8C00',
                  backgroundColor: 'white',
                  color: '#000000'
                }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>Version Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Describe the changes in this version..."
                value={versionNotes}
                onChange={(e) => setVersionNotes(e.target.value)}
                style={{
                  border: '2px solid #FF8C00',
                  backgroundColor: 'white',
                  color: '#000000'
                }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>Document File</Form.Label>
              <Form.Control
                type="file"
                onChange={(e) => setVersionFile(e.target.files[0])}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                style={{
                  border: '2px solid #FF8C00',
                  backgroundColor: 'white'
                }}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer style={{ backgroundColor: '#FFF8F0', borderTop: '2px solid #FFA500' }}>
          <Button
            variant="secondary"
            onClick={() => setShowCreateModal(false)}
            style={{
              backgroundColor: '#6c757d',
              border: 'none',
              color: '#000000'
            }}
          >
            Cancel
          </Button>
          <Button
            style={{
              backgroundColor: '#FFA500',
              border: 'none',
              color: '#000000',
              fontWeight: 'bold'
            }}
            onClick={handleCreateVersion}
          >
            Create Version
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ChatbotBase Integration - Similar to 00200 all docs page (document-focused, no complex states) */}
      <div style={{ position: "fixed", bottom: "0", right: "0", zIndex: 100 }}>
        <ChatbotBase
          pageId="00900-document-version-management"
          disciplineCode="00900"
          userId="demo-user-001"
          chatType="document"
          title="Document Version Assistant"
          welcomeMessage="Welcome to your Document Version Management! I'm here to help you manage document versions, track approvals, and answer questions about version control workflows. I can assist with document comparisons, approval processes, and version management best practices."
          exampleQueries={[
            "Show version history for this document",
            "What are the approval requirements?",
            "Compare these two versions",
            "How do I create a new document version?",
            "Show pending approvals",
            "What changed in version 2.1?",
            "Help me understand version control workflow"
          ]}
          theme={{
            primary: "#FFA500",
            secondary: "#FF8C00",
            background: "#E8F5E8",
            border: "#D4EDDA",
            text: "#333",
            welcome: "#8B4513"
          }}
          enableCitations={true}
          enableDocumentCount={true}
          enableConversationHistory={true}
          autoFocus={false}
          onMessageSent={(message) => {
            console.log("📨 [00900] User message sent to chatbot:", message);
          }}
          onResponseReceived={(response, citations) => {
            console.log("📨 [00900] Response received from chatbot:", response?.substring(0, 100) + "...", "Citations:", citations);
          }}
          onError={(error) => {
            console.error("❌ [00900] Chatbot error:", error);
          }}
        >
          {/* Custom welcome content for document version management features */}
          <div style={{ padding: "16px", borderBottom: "1px solid #eee", backgroundColor: "#f8f9fa" }}>
            <h6 style={{ margin: 0, color: "#333", fontSize: "14px" }}>
              <i className="bi bi-git-branch me-2"></i>
              Version Management Features:
            </h6>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
              {["Version Control", "Approval Workflow", "Document History", "Change Tracking", "Compliance Check"].map(feature => (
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

export default DocumentVersionManagementPage;
