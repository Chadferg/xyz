import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Tabs, Tab, Chip, TextField, MenuItem, FormControl, InputLabel, Select } from '@mui/material';
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { DataGrid } from '@mui/x-data-grid';
import { useModalContext } from '@components/modal/context/00170-ModalContext.js';
import DocumentUploadModal from './modals/DocumentUploadModal.js';
import DocumentVersionsView from './DocumentVersionsView.js';
import DocumentSearchView from './DocumentSearchView.js';
import FlowiseDocumentsView from './FlowiseDocumentsView.js';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Helper component for TabPanel content
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`documents-tabpanel-${index}`}
      aria-labelledby={`documents-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const AllDocumentsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [selectedDocumentForAgents, setSelectedDocumentForAgents] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [userDepartment, setUserDepartment] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { openModal, closeModal } = useModalContext();
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  
  // User access control state
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [accessibleDocuments, setAccessibleDocuments] = useState([]);
  const [isLoadingAccess, setIsLoadingAccess] = useState(true);

  // Department mapping for filtering
  const departments = [
    { value: 'all', label: 'All Departments' },
    { value: 'admin', label: 'Administration' },
    { value: 'hr', label: 'Human Resources' },
    { value: 'finance', label: 'Finance' },
    { value: 'construction', label: 'Construction' },
    { value: 'engineering', label: 'Engineering' },
    { value: 'safety', label: 'Safety' },
    { value: 'procurement', label: 'Procurement' },
    { value: 'quality', label: 'Quality Assurance' },
    { value: 'it', label: 'Information Technology' },
  ];

  const documentStatuses = [
    { value: 'all', label: 'All Statuses' },
    { value: 'draft', label: 'Draft' },
    { value: 'review', label: 'Under Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'archived', label: 'Archived' },
    { value: 'superseded', label: 'Superseded' },
  ];

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[AllDocumentsPage] Initializing Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === 'function' && isMounted) {
          setSupabaseClient(client);
          
          // Get current user session
          const { data: { session }, error: sessionError } = await client.auth.getSession();
          if (sessionError) {
            console.error("[AllDocumentsPage] Error getting session:", sessionError);
            return;
          }
          
          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log("[AllDocumentsPage] Current user:", session.user.id);
          }
        }
      } catch (error) {
        console.error("[AllDocumentsPage] Error initializing Supabase:", error);
      }
    };
    initializeAuth();
    return () => { isMounted = false; };
  }, []);

  // Fetch accessible documents based on user permissions
  useEffect(() => {
    if (!supabaseClient) return;

    const fetchAccessibleDocuments = async () => {
      try {
        setIsLoadingAccess(true);
        console.log("[AllDocumentsPage] Fetching accessible documents...");
        
        // For now, bypass access control and allow all documents
        // TODO: Implement proper access control later
        console.log("[AllDocumentsPage] Bypassing access control - showing all documents");
        setAccessibleDocuments([]);
      } catch (error) {
        console.error("[AllDocumentsPage] Error in fetchAccessibleDocuments:", error);
        setAccessibleDocuments([]);
      } finally {
        setIsLoadingAccess(false);
      }
    };

    fetchAccessibleDocuments();
  }, [supabaseClient]);

  // Load real documents from Flowise database and filter by access
  useEffect(() => {
    if (!supabaseClient) return;
    
    // Simulate user department detection (would come from auth context)
    setUserDepartment('admin'); // This would be dynamic based on logged-in user
    
    // Fetch documents from both Flowise API and Supabase
    const fetchDocuments = async () => {
      try {
        console.log("[AllDocumentsPage] Starting document fetch...");
        
        // Fetch from Flowise API
        let flowiseDocs = [];
        try {
          const flowiseResponse = await fetch('/api/flowise/documents');
          const data = await flowiseResponse.json();
          
          if (data.success && data.documents) {
            flowiseDocs = data.documents.map(doc => ({
              id: doc.id,
              title: doc.title,
              department: doc.department,
              status: doc.status === 'upserted' ? 'approved' : doc.status,
              version: doc.version || '1.0',
              author: doc.author || 'System',
              lastModified: doc.lastModified,
              fileType: doc.fileType,
              size: doc.size,
              description: doc.description,
            }));
          }
        } catch (flowiseError) {
          console.error("[AllDocumentsPage] Flowise fetch error:", flowiseError);
        }

  // Fetch from backend API instead of direct Supabase query
  let supabaseDocs = [];
  console.log("[AllDocumentsPage] Fetching from backend API...");
  try {
    const response = await fetch('/api/documents/all?company_id=b0b02729-7b30-4995-9593-bf890adec756&organization_id=d823e44c-844b-4a2e-9b10-9356d497dc2b');
    const result = await response.json();
          
          console.log("[AllDocumentsPage] API query result:", { success: result.success, total: result.total });
          
          if (!result.success) {
            console.error("[AllDocumentsPage] API error:", result.error);
          } else if (result.documents && result.documents.length > 0) {
            console.log("[AllDocumentsPage] Raw API data:", result.documents);
            supabaseDocs = result.documents.map(doc => ({
              id: doc.id,
              title: doc.file_name || doc.original_filename || 'Unknown Document',
              department: doc.discipline || 'contracts', // Map discipline to department
              status: doc.status || 'draft',
              version: '1.0', // Default version for doccontrol docs
              author: doc.uploaded_by || 'System',
              lastModified: doc.updated_at ? new Date(doc.updated_at).toLocaleDateString() : new Date(doc.created_at).toLocaleDateString(),
              fileType: doc.file_extension?.toUpperCase() || 'PDF',
              size: doc.size ? `${Math.round(doc.size / 1024)} KB` : 'Unknown',
              description: `Document: ${doc.file_name || doc.original_filename} (${doc.discipline})`,
              source: 'doccontrol',
              storage_url: doc.storage_url,
              page_number: doc.page_number,
              discipline: doc.discipline,
              // Add the required filtering properties
              company_id: doc.company_id || 'b0b02729-7b30-4995-9593-bf890adec756',
              organization_id: doc.organization_id || 'd823e44c-844b-4a2e-9b10-9356d497dc2b',
            }));
            console.log("[AllDocumentsPage] Mapped Supabase docs:", supabaseDocs);
          } else {
            console.log("[AllDocumentsPage] No documents found in Supabase");
          }
        } catch (supabaseError) {
          console.error("[AllDocumentsPage] Supabase fetch error:", supabaseError);
        }

        // Combine and filter documents
        const allDocs = [...flowiseDocs, ...supabaseDocs];
        
        // For now, bypass access control and show all documents
        // TODO: Implement proper access control later
        console.log("[AllDocumentsPage] Total documents found:", allDocs.length);
        console.log("[AllDocumentsPage] Flowise docs:", flowiseDocs.length);
        console.log("[AllDocumentsPage] Supabase docs:", supabaseDocs.length);
        console.log("[AllDocumentsPage] All documents:", allDocs);
        
        setDocuments(allDocs);
      } catch (error) {
        console.error('[AllDocumentsPage] Error fetching documents:', error);
        setDocuments([]);
      }
    };

    fetchDocuments();
  }, [supabaseClient]);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        await settingsManager.initialize();
        await settingsManager.applySettings();
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[AllDocumentsPage] Error initializing settings:", err);
      }
    };
    initSettings();
  }, []);

  const handleTabChange = (event, newValue) => {
    console.log('[AllDocumentsPage] Tab changed to:', newValue);
    setActiveTab(newValue);
    setIsUploadOpen(false);
  };

  const handleViewDocument = (document) => {
    setSelectedDocument(document);
    openModal('documentDetailModal', { 
      document, 
      onClose: () => {
        setSelectedDocument(null);
        closeModal();
      }
    });
  };

  const handleCloseDocumentDetail = () => {
    setSelectedDocument(null);
    closeModal();
  };

  const handleOpenAgentsModal = (document) => {
    console.log('[AllDocumentsPage] handleOpenAgentsModal called with document:', document);
    console.log('[AllDocumentsPage] openModal function:', typeof openModal);
    setSelectedDocumentForAgents(document);
    try {
      openModal('documentAgentsModal', { document });
      console.log('[AllDocumentsPage] openModal called successfully');
    } catch (error) {
      console.error('[AllDocumentsPage] Error opening modal:', error);
    }
  };

  const handleCloseAgentsModal = () => {
    console.log('[AllDocumentsPage] handleCloseAgentsModal called');
    setSelectedDocumentForAgents(null);
    closeModal('documentAgentsModal');
    console.log('[AllDocumentsPage] Modal closed and state cleared');
  };

  const handleUploadClick = () => {
    console.log('[AllDocumentsPage] Upload button clicked');
    setIsUploadOpen(true);
    setActiveTab(0);
  };

  const handleCloseUpload = () => {
    console.log('[AllDocumentsPage] Upload view closed');
    setIsUploadOpen(false);
  };

  // Filter documents based on department, status, and search term
  const filteredDocuments = documents.filter(doc => {
    const matchesDepartment = departmentFilter === 'all' || doc.department === departmentFilter;
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    const matchesSearch = searchTerm === '' || 
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.author.toLowerCase().includes(searchTerm.toLowerCase());
    
    // The API endpoint already filters by company_id and organization_id, so we don't need to filter again
    // But we can still check if these properties exist for documents from different sources
    const matchesCompany = !doc.company_id || doc.company_id === 'b0b02729-7b30-4995-9593-bf890adec756';
    const matchesOrganization = !doc.organization_id || doc.organization_id === 'd823e44c-844b-4a2e-9b10-9356d497dc2b';
    
    return matchesDepartment && matchesStatus && matchesSearch && matchesCompany && matchesOrganization;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'success';
      case 'review': return 'warning';
      case 'draft': return 'info';
      case 'archived': return 'default';
      case 'superseded': return 'error';
      default: return 'default';
    }
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'title', headerName: 'Document Title', width: 300 },
    { 
      field: 'department', 
      headerName: 'Department', 
      width: 150,
      renderCell: (params) => (
        <Chip 
          label={departments.find(d => d.value === params.value)?.label || params.value} 
          size="small" 
          variant="outlined"
        />
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 200,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            onClick={() => handleViewDocument(params.row)}
          >
            View
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => handleOpenAgentsModal(params.row)}
            sx={{ 
              backgroundColor: '#FFA500', 
              color: 'white',
              borderColor: '#FFA500',
              '&:hover': {
                backgroundColor: '#FF8C00',
                borderColor: '#FF8C00'
              }
            }}
          >
            AI TOOLS
          </Button>
        </Box>
      ),
    },
    { field: 'version', headerName: 'Version', width: 100 },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          size="small" 
          color={getStatusColor(params.value)}
        />
      )
    },
    { field: 'author', headerName: 'Author', width: 150 },
    { field: 'lastModified', headerName: 'Last Modified', width: 130 },
    { field: 'fileType', headerName: 'Type', width: 80 },
    { field: 'size', headerName: 'Size', width: 100 },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Document Control - All Documents
      </Typography>
      
      {/* Filters Section */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          label="Search Documents"
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ minWidth: 200 }}
        />
        
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Department</InputLabel>
          <Select
            value={departmentFilter}
            label="Department"
            onChange={(e) => setDepartmentFilter(e.target.value)}
          >
            {departments.map((dept) => (
              <MenuItem key={dept.value} value={dept.value}>
                {dept.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {documentStatuses.map((status) => (
              <MenuItem key={status.value} value={status.value}>
                {status.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Typography variant="body2" color="text.secondary">
          Showing {filteredDocuments.length} of {documents.length} documents
        </Typography>
      </Box>

      {/* Tabs and Action Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange} 
          aria-label="document management tabs"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="All Documents" id="documents-tab-0" aria-controls="documents-tabpanel-0" />
          <Tab label="My Documents" id="documents-tab-1" aria-controls="documents-tabpanel-1" />
          <Tab label="Recent" id="documents-tab-2" aria-controls="documents-tabpanel-2" />
          <Tab label="Versions" id="documents-tab-3" aria-controls="documents-tabpanel-3" />
          <Tab label="AI Search" id="documents-tab-4" aria-controls="documents-tabpanel-4" />
          <Tab label="Flowise Documents" id="documents-tab-5" aria-controls="documents-tabpanel-5" />
        </Tabs>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleUploadClick}
            disabled={isUploadOpen}
          >
            {isUploadOpen ? 'Uploading...' : 'Upload Document'}
          </Button>
        </Box>
      </Box>

      {/* Show upload view overlay if upload is open */}
      {isUploadOpen && (
        <Box sx={{ mb: 3, p: 2, border: '1px solid #ccc', borderRadius: 1, backgroundColor: '#f9f9f9' }}>
          <Typography variant="h6" gutterBottom>
            Upload New Document
          </Typography>
          <DocumentUploadModal onClose={handleCloseUpload} inline={true} />
        </Box>
      )}

      {/* Tab content - only show when not uploading */}
      {!isUploadOpen && (
        <>
          <TabPanel value={activeTab} index={0}>
            <Box sx={{ height: 600, width: '100%' }}>
              <DataGrid
                rows={filteredDocuments}
                columns={columns}
                pageSize={10}
                rowsPerPageOptions={[5, 10, 25, 50]}
                checkboxSelection
                disableSelectionOnClick
                density="compact"
              />
            </Box>
          </TabPanel>
          <TabPanel value={activeTab} index={1}>
            <Box sx={{ height: 600, width: '100%' }}>
              <DataGrid
                rows={filteredDocuments.filter(doc => doc.author === 'John Smith')} // Mock current user filter
                columns={columns}
                pageSize={10}
                rowsPerPageOptions={[5, 10, 25]}
                checkboxSelection
                disableSelectionOnClick
                density="compact"
              />
            </Box>
          </TabPanel>
          <TabPanel value={activeTab} index={2}>
            <Box sx={{ height: 600, width: '100%' }}>
              <DataGrid
                rows={filteredDocuments.sort((a, b) => new Date(b.lastModified) - new Date(a.lastModified)).slice(0, 10)}
                columns={columns}
                pageSize={10}
                rowsPerPageOptions={[5, 10, 25]}
                checkboxSelection
                disableSelectionOnClick
                density="compact"
              />
            </Box>
          </TabPanel>
          <TabPanel value={activeTab} index={3}>
            <DocumentVersionsView documents={filteredDocuments} />
          </TabPanel>
          <TabPanel value={activeTab} index={4}>
            <DocumentSearchView documents={filteredDocuments} />
          </TabPanel>
          <TabPanel value={activeTab} index={5}>
            <FlowiseDocumentsView 
              onViewDocument={handleViewDocument}
              onOpenAgentsModal={handleOpenAgentsModal}
            />
          </TabPanel>
        </>
      )}

      {/* Modals are now handled by ModalProvider */}
      {/* Accordion Component */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}
    </Box>
  );
};

export default AllDocumentsPage;
