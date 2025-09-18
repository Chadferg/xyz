import React, { useState, useEffect } from "react";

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
  // Custom CSS styles matching supplier directory design patterns
  const styles = {
    container: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      padding: '20px',
      backgroundColor: '#f8f9fa',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      padding: '16px',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    headerTitle: {
      margin: 0,
      color: '#333',
      fontWeight: 600,
      fontSize: '24px'
    },
    headerSubtitle: {
      margin: '4px 0 0 0',
      color: '#666',
      fontSize: '14px'
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px'
    },
    button: {
      padding: '8px 16px',
      borderRadius: '4px',
      border: '1px solid #ddd',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      color: 'white'
    },
    buttonSuccess: {
      backgroundColor: '#28a745',
      color: 'white'
    },
    buttonInfo: {
      backgroundColor: '#17a2b8',
      color: 'white'
    },
    buttonDanger: {
      backgroundColor: '#dc3545',
      color: 'white'
    },
    buttonWarning: {
      backgroundColor: '#ffc107',
      color: '#212529'
    },
    statsContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: 'white',
      padding: '16px',
      borderRadius: '8px',
      textAlign: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    statIcon: {
      fontSize: '24px',
      marginBottom: '8px'
    },
    statTitle: {
      margin: '0 0 8px 0',
      fontSize: '14px',
      color: '#666'
    },
    statValue: {
      margin: '0 0 4px 0',
      fontSize: '20px',
      fontWeight: 'bold'
    },
    statSubtitle: {
      margin: 0,
      fontSize: '12px',
      color: '#999'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginBottom: '24px'
    },
    cardHeader: {
      padding: '16px',
      borderBottom: '1px solid #eee',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px 8px 0 0'
    },
    cardTitle: {
      margin: 0,
      fontSize: '18px',
      color: '#333'
    },
    cardBody: {
      padding: '16px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    formLabel: {
      display: 'block',
      marginBottom: '4px',
      fontWeight: '500',
      color: '#333'
    },
    formControl: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '14px'
    },
    formSelect: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '14px',
      backgroundColor: 'white'
    },
    row: {
      display: 'flex',
      flexWrap: 'wrap',
      margin: '0 -8px'
    },
    col: {
      padding: '0 8px',
      flex: 1,
      minWidth: '200px'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      backgroundColor: 'white'
    },
    tableHeader: {
      backgroundColor: 'white',
      borderBottom: '2px solid #dee2e6'
    },
    tableHeaderCell: {
      padding: '12px 16px',
      textAlign: 'left',
      fontWeight: '600',
      color: '#000000',
      borderBottom: '1px solid #dee2e6',
      backgroundColor: 'white'
    },
    tableBody: {
      backgroundColor: 'white'
    },
    tableRow: {
      borderBottom: '1px solid #dee2e6',
      backgroundColor: 'white'
    },
    tableCell: {
      padding: '12px 16px',
      verticalAlign: 'top',
      color: '#000000'
    },
    badge: {
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'capitalize'
    },
    badgeSuccess: {
      backgroundColor: '#d4edda',
      color: '#155724'
    },
    badgeDanger: {
      backgroundColor: '#f8d7da',
      color: '#721c24'
    },
    badgeWarning: {
      backgroundColor: '#fff3cd',
      color: '#856404'
    },
    badgeInfo: {
      backgroundColor: '#d1ecf1',
      color: '#0c5460'
    },
    badgeSecondary: {
      backgroundColor: '#e2e3e5',
      color: '#383d41'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    modalHeader: {
      padding: '16px 24px',
      borderBottom: '1px solid #eee',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    modalTitle: {
      margin: 0,
      fontSize: '18px',
      fontWeight: '500'
    },
    modalClose: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#999'
    },
    modalBody: {
      padding: '24px'
    },
    modalFooter: {
      padding: '16px 24px',
      borderTop: '1px solid #eee',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px'
    },
    spinner: {
      display: 'inline-block',
      width: '20px',
      height: '20px',
      border: '2px solid #f3f3f3',
      borderTop: '2px solid #007bff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    alert: {
      padding: '12px 16px',
      borderRadius: '4px',
      marginBottom: '24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    alertSuccess: {
      backgroundColor: '#d4edda',
      color: '#155724',
      border: '1px solid #c3e6cb'
    },
    alertDanger: {
      backgroundColor: '#f8d7da',
      color: '#721c24',
      border: '1px solid #f5c6cb'
    },
    alertWarning: {
      backgroundColor: '#fff3cd',
      color: '#856404',
      border: '1px solid #ffeaa7'
    },
    alertInfo: {
      backgroundColor: '#d1ecf1',
      color: '#0c5460',
      border: '1px solid #bee5eb'
    },
    tabs: {
      display: 'flex',
      borderBottom: '1px solid #dee2e6',
      marginBottom: '16px'
    },
    tab: {
      padding: '8px 16px',
      backgroundColor: 'transparent',
      border: 'none',
      borderBottom: '2px solid transparent',
      cursor: 'pointer',
      fontSize: '14px',
      color: '#666'
    },
    tabActive: {
      borderBottomColor: '#007bff',
      color: '#007bff',
      fontWeight: '500'
    },
    textarea: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '14px',
      fontFamily: 'inherit',
      resize: 'vertical'
    },
    fileInput: {
      width: '100%',
      padding: '8px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      backgroundColor: 'white'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '300px'
    },
    emptyState: {
      textAlign: 'center',
      padding: '32px'
    },
    emojiIcon: {
      fontSize: '48px',
      marginBottom: '16px'
    }
  };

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
      <div style={styles.loadingContainer}>
        <div style={{ textAlign: 'center' }}>
          <div style={styles.spinner}></div>
          <div style={{ marginTop: '12px' }}>Loading Document Version Management...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header Section */}
      <div style={styles.header}>
        <div>
          <h4 style={styles.headerTitle}>
            <span style={{ marginRight: '8px' }}>📄</span>Document Version Management
          </h4>
          <p style={styles.headerSubtitle}>
            Comprehensive document management and approval system for version control
          </p>
        </div>
      </div>

      {/* Dashboard Cards - Updated to match Supplier Directory style with theme emojis */}
      <div style={styles.statsContainer}>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#007bff'}}>📄</div>
          <h6 style={styles.statTitle}>Total Documents</h6>
          <h4 style={{...styles.statValue, color: '#007bff'}}>{stats.totalDocuments}</h4>
          <small style={styles.statSubtitle}>Active documents</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#17a2b8'}}>🔗</div>
          <h6 style={styles.statTitle}>Total Versions</h6>
          <h4 style={{...styles.statValue, color: '#17a2b8'}}>{stats.totalVersions}</h4>
          <small style={styles.statSubtitle}>Version records</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#ffc107'}}>⏳</div>
          <h6 style={styles.statTitle}>Pending Approvals</h6>
          <h4 style={{...styles.statValue, color: '#ffc107'}}>{stats.pendingApprovals}</h4>
          <small style={styles.statSubtitle}>Awaiting review</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#28a745'}}>✅</div>
          <h6 style={styles.statTitle}>Approved Versions</h6>
          <h4 style={{...styles.statValue, color: '#28a745'}}>{stats.approvedVersions}</h4>
          <small style={styles.statSubtitle}>Completed workflows</small>
        </div>
      </div>

      {/* Search and Filters Section */}
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <div style={styles.row}>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Search Documents</label>
                <div style={{ display: 'flex' }}>
                  <span style={{
                    padding: '8px 12px',
                    border: '1px solid #ddd',
                    borderRight: 'none',
                    borderRadius: '4px 0 0 4px',
                    backgroundColor: '#f8f9fa'
                  }}>🔍</span>
                  <input
                    type="text"
                    style={styles.formControl}
                    placeholder="Title, description..."
                    value={searchTerm}
                    onChange={(e) => {
                      const newSearchTerm = e.target.value;
                      console.log("🔎 [DVMP] Search term changed from:", `"${searchTerm}"`, "to:", `"${newSearchTerm}"`);
                      setSearchTerm(newSearchTerm);
                    }}
                  />
                </div>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Version Status</label>
                <select
                  style={styles.formSelect}
                  value={statusFilter}
                  onChange={(e) => {
                    const newStatusFilter = e.target.value;
                    console.log("🔧 [DVMP] Status filter changed from:", statusFilter, "to:", newStatusFilter);
                    setStatusFilter(newStatusFilter);
                  }}
                >
                  <option value="all">All Statuses</option>
                  <option value="draft">Draft</option>
                  <option value="submitted">Submitted</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Approval Status</label>
                <select
                  style={styles.formSelect}
                  value={approvalFilter}
                  onChange={(e) => {
                    const newApprovalFilter = e.target.value;
                    console.log("📋 [DVMP] Approval filter changed from:", approvalFilter, "to:", newApprovalFilter);
                    setApprovalFilter(newApprovalFilter);
                  }}
                >
                  <option value="all">All Approvals</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Sort By</label>
                <select
                  style={styles.formSelect}
                  value={sortField}
                  onChange={(e) => {
                    const newSortField = e.target.value;
                    console.log("🔀 [DVMP] Sort field changed from:", sortField, "to:", newSortField);
                    setSortField(newSortField);
                  }}
                >
                  <option value="uploaded_at">Upload Date</option>
                  <option value="title">Title</option>
                  <option value="totalVersions">Version Count</option>
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Order</label>
                <select
                  style={styles.formSelect}
                  value={sortDirection}
                  onChange={(e) => {
                    const newSortDirection = e.target.value;
                    console.log("⬆️⬇️ [DVMP] Sort direction changed from:", sortDirection, "to:", newSortDirection);
                    setSortDirection(newSortDirection);
                  }}
                >
                  <option value="desc">↓ New First</option>
                  <option value="asc">↑ Old First</option>
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>&nbsp;</label>
                <button
                  style={{
                    width: '100%',
                    backgroundColor: '#FFA500',
                    border: 'none',
                    color: '#000000',
                    fontWeight: 'bold',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    justifyContent: 'center'
                  }}
                  onClick={() => setShowCreateModal(true)}
                >
                  <span>➕</span>
                  Create Version
                </button>
              </div>
            </div>
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '12px'
          }}>
            <small style={{ color: '#666' }}>
              Showing {filteredDocuments.length} of {documents.length} documents
            </small>
            <button
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: '1px solid #ddd',
                backgroundColor: 'transparent',
                color: '#666',
                cursor: 'pointer',
                fontSize: '14px'
              }}
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
                setApprovalFilter("all");
                setSortField("uploaded_at");
                setSortDirection("desc");
              }}
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Section - Scrollable */}
      <div style={{...styles.card, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
        <div style={styles.cardHeader}>
          <div style={styles.tabs}>
            <button
              style={{
                ...styles.tab,
                ...(activeTab === 'overview' ? styles.tabActive : {})
              }}
              onClick={() => {
                const newActiveTab = 'overview';
                console.log("🏷️ [DVMP] Tab switched from:", activeTab, "to:", newActiveTab);
                setActiveTab(newActiveTab);
              }}
            >
              📊 Version Overview
            </button>
            <button
              style={{
                ...styles.tab,
                ...(activeTab === 'versions' ? styles.tabActive : {})
              }}
              onClick={() => {
                const newActiveTab = 'versions';
                console.log("🏷️ [DVMP] Tab switched from:", activeTab, "to:", newActiveTab);
                setActiveTab(newActiveTab);
              }}
            >
              🔗 All Versions
            </button>
            <button
              style={{
                ...styles.tab,
                ...(activeTab === 'pending' ? styles.tabActive : {})
              }}
              onClick={() => {
                const newActiveTab = 'pending';
                console.log("🏷️ [DVMP] Tab switched from:", activeTab, "to:", newActiveTab);
                setActiveTab(newActiveTab);
              }}
            >
              ⏳ Pending Approvals
            </button>
          </div>
        </div>
        <div style={{...styles.cardBody, flex: 1, overflow: 'auto'}}>

          {loading ? (
            <div style={styles.loadingContainer}>
              <div style={styles.spinner}></div>
              <div style={{ marginTop: '12px' }}>Loading document versions...</div>
            </div>
          ) : error ? (
            <div style={{...styles.alert, ...styles.alertDanger}}>
              {error}
              <button
                style={{
                  float: 'right',
                  background: 'none',
                  border: 'none',
                  color: '#721c24',
                  cursor: 'pointer',
                  fontSize: '18px',
                  padding: '0',
                  marginLeft: '12px'
                }}
                onClick={() => setError(null)}
              >
                ×
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div>
                  <h4 style={{ color: '#000000', marginBottom: '20px' }}>Recent Document Versions</h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={styles.table}>
                      <thead style={styles.tableHeader}>
                        <tr>
                          <th style={styles.tableHeaderCell}>Document Title</th>
                          <th style={styles.tableHeaderCell}>Latest Version</th>
                          <th style={styles.tableHeaderCell}>Status</th>
                          <th style={styles.tableHeaderCell}>Created</th>
                          <th style={styles.tableHeaderCell}>Actions</th>
                        </tr>
                      </thead>
                      <tbody style={styles.tableBody}>
                        {filteredDocuments.slice(0, 15).map(doc => (
                          <tr key={doc.id} style={styles.tableRow}>
                            <td style={{...styles.tableCell, fontWeight: 'bold'}}>{doc.title || 'Untitled'}</td>
                            <td style={styles.tableCell}>
                              <span style={{
                                ...styles.badge,
                                ...styles.badgeInfo
                              }}>
                                v{doc.latestVersion?.version_number || 1}
                              </span>
                            </td>
                            <td style={styles.tableCell}>
                              {doc.latestVersion?.status ? (
                                <span style={{
                                  ...styles.badge,
                                  ...(doc.latestVersion.status === 'approved' ? styles.badgeSuccess :
                                      doc.latestVersion.status === 'submitted' ? styles.badgeWarning :
                                      doc.latestVersion.status === 'rejected' ? styles.badgeDanger :
                                      doc.latestVersion.status === 'in_review' ? styles.badgeInfo :
                                      styles.badgeSecondary)
                                }}>
                                  {doc.latestVersion.status.replace('_', ' ').toUpperCase()}
                                </span>
                              ) : (
                                <span style={{
                                  ...styles.badge,
                                  ...styles.badgeSecondary
                                }}>
                                  DRAFT
                                </span>
                              )}
                            </td>
                            <td style={styles.tableCell}>
                              {doc.latestVersion ? new Date(doc.latestVersion.created_at).toLocaleDateString() : 'N/A'}
                            </td>
                            <td style={styles.tableCell}>
                              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                <button
                                  style={{
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    border: '1px solid #FFA500',
                                    backgroundColor: 'transparent',
                                    color: '#FFA500',
                                    cursor: 'pointer',
                                    fontSize: '12px'
                                  }}
                                  onClick={() => setSelectedDocument(doc)}
                                >
                                  View Versions
                                </button>
                                {doc.latestVersion?.status === 'submitted' && (
                                  <button
                                    style={{
                                      padding: '4px 8px',
                                      borderRadius: '4px',
                                      border: 'none',
                                      backgroundColor: '#FF6B35',
                                      color: 'white',
                                      cursor: 'pointer',
                                      fontSize: '12px'
                                    }}
                                    onClick={() => handleApproveVersion(doc.latestVersion.id)}
                                  >
                                    Approve
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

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
                  <div style={{ overflowX: 'auto' }}>
                    <table style={styles.table}>
                      <thead style={styles.tableHeader}>
                        <tr>
                          <th style={styles.tableHeaderCell}>Document Title</th>
                          <th style={styles.tableHeaderCell}>Version</th>
                          <th style={styles.tableHeaderCell}>Status</th>
                          <th style={styles.tableHeaderCell}>Created By</th>
                          <th style={styles.tableHeaderCell}>Actions</th>
                        </tr>
                      </thead>
                      <tbody style={styles.tableBody}>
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
                            <tr key={`${version.id}-${index}`} style={styles.tableRow}>
                              <td style={{...styles.tableCell, fontWeight: 'bold'}}>{doc?.title || 'Untitled'}</td>
                              <td style={styles.tableCell}>
                                <span style={{
                                  ...styles.badge,
                                  ...styles.badgeInfo
                                }}>
                                  v{version.version_number}
                                </span>
                              </td>
                              <td style={styles.tableCell}>
                                <span style={{
                                  ...styles.badge,
                                  ...(version.status === 'approved' ? styles.badgeSuccess :
                                      version.status === 'submitted' ? styles.badgeWarning :
                                      version.status === 'rejected' ? styles.badgeDanger :
                                      version.status === 'in_review' ? styles.badgeInfo :
                                      styles.badgeSecondary)
                                }}>
                                  {version.status?.replace('_', ' ').toUpperCase() || 'UNKNOWN'}
                                </span>
                              </td>
                              <td style={styles.tableCell}>{version.uploaded_by || 'Unknown'}</td>
                              <td style={styles.tableCell}>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                  <button
                                    style={{
                                      padding: '4px 8px',
                                      borderRadius: '4px',
                                      border: '1px solid #17a2b8',
                                      backgroundColor: 'transparent',
                                      color: '#17a2b8',
                                      cursor: 'pointer',
                                      fontSize: '12px'
                                    }}
                                  >
                                    View
                                  </button>
                                  <button
                                    style={{
                                      padding: '4px 8px',
                                      borderRadius: '4px',
                                      border: '1px solid #ffc107',
                                      backgroundColor: 'transparent',
                                      color: '#856404',
                                      cursor: 'pointer',
                                      fontSize: '12px'
                                    }}
                                  >
                                    Edit
                                  </button>
                                  {version.status === 'submitted' && (
                                    <button
                                      style={{
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        border: 'none',
                                        backgroundColor: '#FF6B35',
                                        color: 'white',
                                        cursor: 'pointer',
                                        fontSize: '12px'
                                      }}
                                      onClick={() => handleApproveVersion(version.id)}
                                    >
                                      Approve
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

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
                  <div style={{ overflowX: 'auto' }}>
                    <table style={styles.table}>
                      <thead style={styles.tableHeader}>
                        <tr>
                          <th style={styles.tableHeaderCell}>Document Title</th>
                          <th style={styles.tableHeaderCell}>Version</th>
                          <th style={styles.tableHeaderCell}>Submitted By</th>
                          <th style={styles.tableHeaderCell}>Submitted Date</th>
                          <th style={styles.tableHeaderCell}>Action</th>
                        </tr>
                      </thead>
                      <tbody style={styles.tableBody}>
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
                            <tr key={`${version.id}-${index}`} style={styles.tableRow}>
                              <td style={{...styles.tableCell, fontWeight: 'bold'}}>{doc?.title || 'Untitled'}</td>
                              <td style={styles.tableCell}>
                                <span style={{
                                  ...styles.badge,
                                  ...styles.badgeWarning
                                }}>
                                  v{version.version_number}
                                </span>
                              </td>
                              <td style={styles.tableCell}>{version.uploaded_by || 'Unknown'}</td>
                              <td style={styles.tableCell}>
                                {new Date(version.submitted_at || version.created_at).toLocaleDateString()}
                              </td>
                              <td style={styles.tableCell}>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                  <button
                                    style={{
                                      padding: '4px 8px',
                                      borderRadius: '4px',
                                      border: 'none',
                                      backgroundColor: '#54a0ff',
                                      color: 'white',
                                      cursor: 'pointer',
                                      fontSize: '12px'
                                    }}
                                    onClick={() => handleApproveVersion(version.id)}
                                  >
                                    Approve
                                  </button>
                                  <button
                                    style={{
                                      padding: '4px 8px',
                                      borderRadius: '4px',
                                      border: 'none',
                                      backgroundColor: '#ee5a52',
                                      color: 'white',
                                      cursor: 'pointer',
                                      fontSize: '12px'
                                    }}
                                    onClick={() => alert('Reject functionality would be implemented here')}
                                  >
                                    Reject
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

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
        </div>
      </div>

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

      {/* Create New Version Modal - Custom Implementation */}
      {showCreateModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={{
              ...styles.modalHeader,
              backgroundColor: '#FF8C00',
              color: '#000000',
              borderBottom: '2px solid #FFA500'
            }}>
              <h5 style={styles.modalTitle}>Create New Document Version</h5>
              <button
                onClick={() => setShowCreateModal(false)}
                style={styles.modalClose}
              >
                ×
              </button>
            </div>
            <div style={{...styles.modalBody, backgroundColor: '#FFF8F0'}}>
              <div style={{ padding: '16px' }}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Version Number</label>
                  <input
                    type="number"
                    placeholder="e.g., 2.1"
                    value={versionNumber}
                    onChange={(e) => setVersionNumber(e.target.value)}
                    style={styles.formControl}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Version Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Describe the changes in this version..."
                    value={versionNotes}
                    onChange={(e) => setVersionNotes(e.target.value)}
                    style={styles.textarea}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Document File</label>
                  <input
                    type="file"
                    onChange={(e) => setVersionFile(e.target.files[0])}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
                    style={styles.fileInput}
                  />
                </div>
              </div>
            </div>
            <div style={{...styles.modalFooter, backgroundColor: '#FFF8F0', borderTop: '2px solid #FFA500'}}>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '4px',
                  border: '1px solid #6c757d',
                  backgroundColor: '#6c757d',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateVersion}
                style={{
                  padding: '8px 16px',
                  borderRadius: '4px',
                  border: 'none',
                  backgroundColor: '#FFA500',
                  color: '#000000',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  marginLeft: '12px'
                }}
              >
                Create Version
              </button>
            </div>
          </div>
        </div>
      )}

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
              <span style={{ marginRight: '8px' }}>🌿</span>
              Version Management Features:
            </h6>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
              {["Version Control", "Approval Workflow", "Document History", "Change Tracking", "Compliance Check"].map(feature => (
                <span key={feature} style={{
                  ...styles.badge,
                  ...styles.badgeWarning,
                  fontSize: "10px",
                  padding: "4px 8px"
                }}>
                  {feature}
                </span>
              ))}
            </div>
          </div>
        </ChatbotBase>
      </div>
    </div>
  );
};

export default DocumentVersionManagementPage;
