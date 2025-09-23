/*
PROMPT MANAGEMENT SYSTEM - FULL CONVERSION COMPLETE

Converted from React Bootstrap/Antd to Pure CSS and HTML Elements
- Includes: Header, Statistics Cards, Search/Filters, Data Table, Pagination, Modal Form
- Design consistent with Supplier Directory pattern
- Zero external library dependencies for UI components
- Responsive design with CSS Grid and Flexbox
- Enhanced performance and reduced bundle size
*/

import React, { useState, useEffect } from 'react';
import '../../../../common/css/pages/02050-information-technology/02050-prompts-management.css';

const PromptsManagement = () => {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    organization_id: '',
    category: '',
    sector_id: '',
    is_active: true,
    description: '',
    tags: [],
    content: '',
    metadata: '{}'
  });

  // Form instance created with useForm hook
  const [organizations, setOrganizations] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPrompts, setTotalPrompts] = useState(0);
  const [filters, setFilters] = useState({
    type: null,
    category: null,
    organization_id: null,
    sector_id: null,
    is_active: null,
    discipline_category: null,
    role_type: null // Add role_type filter for RBAC
  });
  const [userRole, setUserRole] = useState('user');
  const [isDevMode, setIsDevMode] = useState(false);

  const promptTypes = [
    { value: 'coding', label: 'Coding', color: 'blue' },
    { value: 'analysis', label: 'Analysis', color: 'green' },
    { value: 'chat', label: 'Chat', color: 'purple' },
    { value: 'template', label: 'Template', color: 'orange' },
    { value: 'document', label: 'Document', color: 'cyan' },
    { value: 'summary', label: 'Summary', color: 'gold' },
    { value: 'review', label: 'Review', color: 'geekblue' },
    { value: 'general', label: 'General', color: 'default' }
  ];

  // Get disciplines for a specific organization
  const getDisciplinesForOrganization = (orgId) => {
    if (!orgId) return allDisciplines;
    
    const orgKey = orgId;
    if (organizationDisciplineMapping[orgKey]) {
      return allDisciplines.filter(discipline => 
        organizationDisciplineMapping[orgKey].includes(discipline.value)
      );
    }
    
    // Default to all disciplines if no mapping found
    return allDisciplines;
  };

  // All disciplines extracted from page directories
  const allDisciplines = [
    { value: 'accounting-finance', label: 'Accounting Finance' },
    { value: 'administration', label: 'Administration' },
    { value: 'all-documents', label: 'All Documents' },
    { value: 'architectural', label: 'Architectural' },
    { value: 'auth-callback', label: 'Auth Callback' },
    { value: 'board-of-directors', label: 'Board Of Directors' },
    { value: 'chatbot-management', label: 'Chatbot Management' },
    { value: 'chemical-engineering', label: 'Chemical Engineering' },
    { value: 'civil-engineering', label: 'Civil Engineering' },
    { value: 'client-and-project-management', label: 'Client And Project Management' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'company-secretarial-services', label: 'Company Secretarial Services' },
    { value: 'construction', label: 'Construction' },
    { value: 'contracts', label: 'Contracts' },
    { value: 'contracts-post-award', label: 'Contracts Post Award' },
    { value: 'contracts-pre-award', label: 'Contracts Pre Award' },
    { value: 'contracts-subcontracts', label: 'Contracts Subcontracts' },
    { value: 'contributor-hub', label: 'Contributor Hub' },
    { value: 'corporate-and-ma-support', label: 'Corporate And Ma Support' },
    { value: 'corporate-commercial', label: 'Corporate Commercial' },
    { value: 'debug-panel', label: 'Debug Panel' },
    { value: 'design', label: 'Design' },
    { value: 'developer', label: 'Developer' },
    { value: 'director-construction', label: 'Director Construction' },
    { value: 'director-contracts', label: 'Director Contracts' },
    { value: 'director-engineering', label: 'Director Engineering' },
    { value: 'director-finance', label: 'Director Finance' },
    { value: 'director-hse', label: 'Director Hse' },
    { value: 'director-logistics', label: 'Director Logistics' },
    { value: 'director-procurement', label: 'Director Procurement' },
    { value: 'director-project', label: 'Director Project' },
    { value: 'director-projects', label: 'Director Projects' },
    { value: 'document-control', label: 'Document Control' },
    { value: 'durban', label: 'Durban' },
    { value: 'electrical-engineering', label: 'Electrical Engineering' },
    { value: 'email-management', label: 'Email Management' },
    { value: 'employment-law', label: 'Employment Law' },
    { value: 'engineering', label: 'Engineering' },
    { value: 'environmental', label: 'Environmental' },
    { value: 'environmental-sustainable-dev', label: 'Environmental Sustainable Dev' },
    { value: 'estate-planning-trusts', label: 'Estate Planning Trusts' },
    { value: 'estimating', label: 'Estimating' },
    { value: 'ethics', label: 'Ethics' },
    { value: 'field-engineering', label: 'Field Engineering' },
    { value: 'finance', label: 'Finance' },
    { value: 'governance', label: 'Governance' },
    { value: 'health', label: 'Health' },
    { value: 'home', label: 'Home' },
    { value: 'hse', label: 'Hse' },
    { value: 'human-resources', label: 'Human Resources' },
    { value: 'information-technology', label: 'Information Technology' },
    { value: 'inspection', label: 'Inspection' },
    { value: 'intellectual-property', label: 'Intellectual Property' },
    { value: 'johannesburg', label: 'Johannesburg' },
    { value: 'landscaping', label: 'Landscaping' },
    { value: 'leasing-eviction', label: 'Leasing Eviction' },
    { value: 'legal', label: 'Legal' },
    { value: 'litigation-alternative-dispute-mgmt', label: 'Litigation Alternative Dispute Mgmt' },
    { value: 'local-content', label: 'Local Content' },
    { value: 'logistics', label: 'Logistics' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'marketing-and-business-development', label: 'Marketing And Business Development' },
    { value: 'materials-management', label: 'Materials Management' },
    { value: 'mechanical-engineering', label: 'Mechanical Engineering' },
    { value: 'mining', label: 'Mining' },
    { value: 'mining-infrastructure', label: 'Mining Infrastructure' },
    { value: 'modal-management', label: 'Modal Management' },
    { value: 'notary-public', label: 'Notary Public' },
    { value: 'operations', label: 'Operations' },
    { value: 'operations-and-maintenance', label: 'Operations And Maintenance' },
    { value: 'other-parties', label: 'Other Parties' },
    { value: 'oversight-africa-group', label: 'Oversight Africa Group' },
    { value: 'partner-commercial', label: 'Partner Commercial' },
    { value: 'partner-corporate', label: 'Partner Corporate' },
    { value: 'partner-corporate-commercial', label: 'Partner Corporate Commercial' },
    { value: 'partner-disputes', label: 'Partner Disputes' },
    { value: 'partner-employment-law', label: 'Partner Employment Law' },
    { value: 'partner-international-arbitration', label: 'Partner International Arbitration' },
    { value: 'partner-mining-infrastructure', label: 'Partner Mining Infrastructure' },
    { value: 'partners-key', label: 'Partners Key' },
    { value: 'partners-managing', label: 'Partners Managing' },
    { value: 'password-reset', label: 'Password Reset' },
    { value: 'privacy-and-protection', label: 'Privacy And Protection' },
    { value: 'pro-bono', label: 'Pro Bono' },
    { value: 'process-engineering', label: 'Process Engineering' },
    { value: 'procurement', label: 'Procurement' },
    { value: 'procurement-and-supply', label: 'Procurement And Supply' },
    { value: 'project-controls', label: 'Project Controls' },
    { value: 'project-management', label: 'Project Management' },
    { value: 'public-relations', label: 'Public Relations' },
    { value: 'purchasing', label: 'Purchasing' },
    { value: 'qaqc', label: 'Qaqc' },
    { value: 'quality-assurance', label: 'Quality Assurance' },
    { value: 'quality-control', label: 'Quality Control' },
    { value: 'quantity-surveying', label: 'Quantity Surveying' },
    { value: 'real-estate', label: 'Real Estate' },
    { value: 'risk-management', label: 'Risk Management' },
    { value: 'safety', label: 'Safety' },
    { value: 'sales', label: 'Sales' },
    { value: 'scheduling', label: 'Scheduling' },
    { value: 'scheduling-and-planning', label: 'Scheduling And Planning' },
    { value: 'security', label: 'Security' },
    { value: 'strategy', label: 'Strategy' },
    { value: 'subcontracts', label: 'Subcontracts' },
    { value: 'sundry', label: 'Sundry' },
    { value: 'tax', label: 'Tax' },
    { value: 'timesheet', label: 'Timesheet' },
    { value: 'travel-arrangements', label: 'Travel Arrangements' },
    { value: 'ui-settings', label: 'Ui Settings' },
    { value: 'user-login', label: 'User Login' },
    { value: 'user-management', label: 'User Management' },
    { value: 'user-signup', label: 'User Signup' }
  ];

  // Organization-specific discipline mappings (disciplines can be common to multiple orgs)
  const organizationDisciplineMapping = {
    'org-default-uuid': [
      'information-technology', 'safety', 'procurement', 'contracts', 
      'human-resources', 'all-documents', 'project-controls', 'engineering',
      'construction', 'finance', 'legal', 'quality-assurance', 'quality-control'
    ],
    'org-epcm-uuid': [
      'engineering', 'construction', 'project-management', 'design',
      'civil-engineering', 'mechanical-engineering', 'electrical-engineering',
      'safety', 'quality-assurance', 'quality-control', 'hse', 'project-controls'
    ],
    'org-contractor-uuid': [
      'safety', 'quality-assurance', 'quality-control', 'hse',
      'construction', 'field-engineering', 'engineering'
    ]
  };

  // Discipline categories for secondary filtering
  const disciplineCategories = [
    { value: 'technical', label: 'Technical' },
    { value: 'management', label: 'Management' },
    { value: 'administrative', label: 'Administrative' },
    { value: 'specialized', label: 'Specialized' },
    { value: 'support', label: 'Support' }
  ];

  // Map disciplines to categories
  const disciplineToCategoryMap = {
    // Technical
    'engineering': 'technical',
    'civil-engineering': 'technical',
    'mechanical-engineering': 'technical',
    'electrical-engineering': 'technical',
    'chemical-engineering': 'technical',
    'process-engineering': 'technical',
    'architectural': 'technical',
    'design': 'technical',
    'information-technology': 'technical',
    'developer': 'technical',
    'qaqc': 'technical',
    'quality-assurance': 'technical',
    'quality-control': 'technical',
    'field-engineering': 'technical',
    
    // Management
    'project-management': 'management',
    'project-controls': 'management',
    'construction': 'management',
    'contracts': 'management',
    'procurement': 'management',
    'human-resources': 'management',
    'finance': 'management',
    'legal': 'management',
    'safety': 'management',
    'hse': 'management',
    
    // Administrative
    'administration': 'administrative',
    'document-control': 'administrative',
    'timesheet': 'administrative',
    'travel-arrangements': 'administrative',
    'user-management': 'administrative',
    
    // Specialized
    'contracts-post-award': 'specialized',
    'contracts-pre-award': 'specialized',
    'contracts-subcontracts': 'specialized',
    'procurement-and-supply': 'specialized',
    'purchasing': 'specialized',
    'estimating': 'specialized',
    'quantity-surveying': 'specialized',
    'risk-management': 'specialized',
    
    // Support
    'support': 'support',
    'chatbot-management': 'support',
    'debug-panel': 'support',
    'ui-settings': 'support'
    // Add more mappings as needed
  };

  // Static categories for backward compatibility (deprecated but kept for existing data)
  const promptCategories = [
    { value: 'development', label: 'Development' },
    { value: 'legal', label: 'Legal' },
    { value: 'engineering', label: 'Engineering' },
    { value: 'finance', label: 'Finance' },
    { value: 'hr', label: 'HR' },
    { value: 'operations', label: 'Operations' },
    { value: 'default', label: 'Default' }
  ];

  // Fetch organizations from API
  const fetchOrganizations = async () => {
    try {
      const response = await fetch('/api/organizations');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        setOrganizations(data);
      } else if (data && Array.isArray(data.data)) {
        // Handle response format where organizations are in data.data
        setOrganizations(data.data);
      } else {
        console.warn('Organizations data is not an array:', data);
        setOrganizations([]);
      }
    } catch (error) {
      console.error('Error fetching organizations:', error);
      // Only fallback to mock data in development mode
      if (process.env.NODE_ENV === 'development') {
        setOrganizations([
          { id: 'org-default-uuid', name: 'Default Organization' },
          { id: 'org-epcm-uuid', name: 'EPCM Organization' },
          { id: 'org-contractor-uuid', name: 'Contractor Organization' }
        ]);
      } else {
        setOrganizations([]);
      }
    }
  };

  // Fetch sectors from API
  const fetchSectors = async () => {
    console.log('[CLIENT] fetchSectors called - about to fetch /api/sectors');
    try {
      console.log('[CLIENT] Making fetch request to /api/sectors...');
      const response = await fetch('/api/sectors');
      console.log('[CLIENT] Fetch response received, status:', response.status);
      if (!response.ok) {
        console.warn(`Sectors API response not ok: ${response.status}`);
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      console.log('[CLIENT] API response parsed:', result);
      if (result.sectors && Array.isArray(result.sectors)) {
        setSectors(result.sectors);
        console.log('Sectors loaded successfully:', result.sectors.length);
      } else if (Array.isArray(result)) {
        // Handle direct array response
        setSectors(result);
        console.log('Sectors loaded successfully (direct array):', result.length);
      } else {
        console.warn('Sectors data format unexpected:', result);
        setSectors([]);
      }
    } catch (error) {
      console.warn('Error fetching sectors, using fallback:', error.message);
      // Always provide fallback data to prevent UI issues
      setSectors([
        { sector_id: 'epcm-sector-uuid', sector_name: 'EPCM' },
        { sector_id: 'contractor-sector-uuid', sector_name: 'Contractor' },
        { sector_id: 'legal-sector-uuid', sector_name: 'Legal' },
        { sector_id: 'finance-sector-uuid', sector_name: 'Finance' }
      ]);
    }
  };

  // Fetch prompts from API with pagination and filters
  const fetchPrompts = async (page = 1, size = pageSize, search = searchText, filterParams = filters) => {
    setLoading(true);
    try {
      let url, response, result;

      if (search) {
        // Use dedicated search endpoint for text search
        url = `/api/prompts/search?query=${encodeURIComponent(search)}&limit=${size * 5}`; // Search across all, no pagination for search
      } else {
        // Use regular endpoint for filtered results
        url = `/api/prompts?page=${page}&limit=${size}`;

        // Add filters
        Object.keys(filterParams).forEach(key => {
          if (filterParams[key] !== null && filterParams[key] !== undefined) {
            url += `&${key}=${encodeURIComponent(filterParams[key])}`;
          }
        });
      }

      response = await fetch(url);
      result = await response.json();

      if (result.success) {
        if (search) {
          // Apply client-side pagination for search results
          setPrompts(result.data.slice((page - 1) * size, page * size) || []);
          setTotalPrompts(result.count || result.data.length);
        } else {
          setPrompts(result.data || []);
          setTotalPrompts(result.count || 0);
        }
      } else {
        alert('Failed to fetch prompts');
        setPrompts([]);
        setTotalPrompts(0);
      }
    } catch (error) {
      console.error('Error fetching prompts:', error);
      alert('Failed to fetch prompts');
      setPrompts([]);
      setTotalPrompts(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
    fetchSectors();
    fetchPrompts();
  }, []);


  // Refresh organizations periodically to ensure data is up to date
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrganizations();
    }, 300000); // Refresh every 5 minutes

    return () => clearInterval(interval);
  }, []);

  const handleCreate = () => {
    setEditingPrompt(null);
    setFormData({
      name: '',
      type: '',
      organization_id: '',
      category: '',
      sector_id: '',
      is_active: true,
      description: '',
      tags: [],
      content: '',
      metadata: '{}'
    });
    setModalVisible(true);
  };

  const handleEdit = (prompt) => {
    setEditingPrompt(prompt);
    setFormData({
      name: prompt.name,
      content: prompt.content,
      description: prompt.description,
      organization_id: prompt.organization_id,
      sector_id: prompt.sector_id,
      type: prompt.type,
      category: prompt.category,
      tags: prompt.tags || [],
      is_active: prompt.is_active,
      metadata: prompt.metadata ? JSON.stringify(prompt.metadata, null, 2) : '{}'
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/prompts/${id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        alert('Prompt deleted successfully');
        fetchPrompts(currentPage, pageSize);
      } else {
        alert('Failed to delete prompt: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error deleting prompt:', error);
      alert('Failed to delete prompt');
    }
  };

  const handleSave = async (values) => {
    try {
      // Validate and parse metadata JSON
      let parsedMetadata = {};
      if (values.metadata && values.metadata.trim()) {
        try {
          parsedMetadata = JSON.parse(values.metadata);
        } catch (jsonError) {
          console.warn('Invalid JSON in metadata, using empty object:', jsonError);
          alert('Invalid JSON in metadata field, using empty metadata instead');
          parsedMetadata = {};
        }
      }

      // Ensure organization_id is properly handled
      const promptData = {
        ...values,
        organization_id: values.organization_id || null,
        sector_id: values.sector_id || null,
        metadata: parsedMetadata
      };

      console.log('Saving prompt data:', promptData);

      let response, result;

      if (editingPrompt) {
        // Update existing prompt
        response = await fetch(`/api/prompts/${editingPrompt.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(promptData)
        });
      } else {
        // Create new prompt
        response = await fetch('/api/prompts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(promptData)
        });
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      result = await response.json();

      if (result.success) {
        alert(`Prompt ${editingPrompt ? 'updated' : 'created'} successfully`);
        setModalVisible(false);
        setFormData({
          name: '',
          type: '',
          organization_id: '',
          category: '',
          sector_id: '',
          is_active: true,
          description: '',
          tags: [],
          content: '',
          metadata: '{}'
        });
        fetchPrompts(currentPage, pageSize);
      } else {
        throw new Error(result.error || `Failed to ${editingPrompt ? 'update' : 'create'} prompt`);
      }
    } catch (error) {
      console.warn('Error saving prompt:', error.message);
      alert(`Failed to save prompt: ${error.message}`);
    }
  };

  const handleSearch = (value) => {
    setSearchText(value);
    setCurrentPage(1);
    fetchPrompts(1, pageSize, value, filters);
  };

  const handleFilterChange = (filterKey, value) => {
    const newFilters = { ...filters, [filterKey]: value };
    setFilters(newFilters);
    setCurrentPage(1);
    fetchPrompts(1, pageSize, searchText, newFilters);
  };

  const handlePageChange = (page, size) => {
    setCurrentPage(page);
    setPageSize(size);
    fetchPrompts(page, size, searchText, filters);
  };

  const handleRefresh = () => {
    fetchPrompts(currentPage, pageSize, searchText, filters);
  };

  const filteredPrompts = prompts; // Filtering is now handled server-side

  const getOrganizationName = (orgId) => {
    if (!orgId) return 'All Organizations';
    const org = organizations.find(o => o.id === orgId);
    return org ? org.name : 'Unknown Organization';
  };

  const getSectorName = (sectorId) => {
    if (!sectorId) return 'All Sectors';
    const sector = sectors.find(s => s.sector_id === sectorId);
    return sector ? sector.sector_name : 'Unknown Sector';
  };

  const getTypeColor = (type) => {
    const typeInfo = promptTypes.find(t => t.value === type);
    return typeInfo ? typeInfo.color : 'default';
  };

  const getTypeLabel = (type) => {
    const typeInfo = promptTypes.find(t => t.value === type);
    return typeInfo ? typeInfo.label : type;
  };

  const getCategoryLabel = (category) => {
    const disciplineInfo = allDisciplines.find(d => d.value === category);
    return disciplineInfo ? disciplineInfo.label : category;
  };

  // Calculate prompt statistics
  const promptStats = {
    totalPrompts: prompts.length,
    activePrompts: prompts.filter(p => p.is_active).length,
    systemPrompts: prompts.filter(p => p.role_type === 'system').length,
    userPrompts: prompts.filter(p => p.role_type === 'user').length,
    codingPrompts: prompts.filter(p => p.type === 'coding').length,
    analysisPrompts: prompts.filter(p => p.type === 'analysis').length,
  };

  // Custom CSS styles
  const styles = {
    container: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      padding: '20px',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh'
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
    title: {
      margin: 0,
      color: '#333',
      fontWeight: 600
    },
    subtitle: {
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
    '@keyframes spin': {
      '0%': { transform: 'rotate(0deg)' },
      '100%': { transform: 'rotate(360deg)' }
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h4 style={styles.title}>
            <span style={{ marginRight: '8px' }}>🛠️</span>Prompt Management
          </h4>
          <p style={styles.subtitle}>
            Manage AI prompts and templates used for coding, analysis, and agent interactions
          </p>
        </div>
        <div style={styles.buttonGroup}>
          <button
            style={{...styles.button, ...styles.buttonPrimary}}
            onClick={handleCreate}
          >
            <span>➕</span>New Prompt
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div style={styles.statsContainer}>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#007bff'}}>📝</div>
          <h6 style={styles.statTitle}>Total Prompts</h6>
          <h4 style={{...styles.statValue, color: '#007bff'}}>{promptStats.totalPrompts}</h4>
          <small style={styles.statSubtitle}>Prompts available</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#28a745'}}>✅</div>
          <h6 style={styles.statTitle}>Active Prompts</h6>
          <h4 style={{...styles.statValue, color: '#28a745'}}>{promptStats.activePrompts}</h4>
          <small style={styles.statSubtitle}>Currently enabled</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#ffc107'}}>🤖</div>
          <h6 style={styles.statTitle}>System Prompts</h6>
          <h4 style={{...styles.statValue, color: '#ffc107'}}>{promptStats.systemPrompts}</h4>
          <small style={styles.statSubtitle}>System-level templates</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#17a2b8'}}>💻</div>
          <h6 style={styles.statTitle}>Coding Prompts</h6>
          <h4 style={{...styles.statValue, color: '#17a2b8'}}>{promptStats.codingPrompts}</h4>
          <small style={styles.statSubtitle}>Code generation templates</small>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        padding: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '16px',
          alignItems: 'end'
        }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
              Search Prompts
            </label>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: '4px' }}>
              <span style={{ padding: '0 12px', color: '#6c757d', fontSize: '16px' }}>🔍</span>
              <input
                type="text"
                style={{
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: '0 4px 4px 0',
                  fontSize: '14px',
                  flex: 1
                }}
                placeholder="Search by name, content, description..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(e.target.value)}
              />
            </div>
          </div>

          <div style={{ minWidth: '150px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
              Prompt Type
            </label>
            <select
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                backgroundColor: 'white'
              }}
              value={filters.type || ''}
              onChange={(e) => handleFilterChange('type', e.target.value || null)}
            >
              <option value="">All Types</option>
              {promptTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
              Organization
            </label>
            <select
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                backgroundColor: 'white'
              }}
              value={filters.organization_id || ''}
              onChange={(e) => handleFilterChange('organization_id', e.target.value || null)}
            >
              <option value="">All Organizations</option>
              {organizations.map(org => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
              Discipline/Department
            </label>
            <select
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                backgroundColor: 'white'
              }}
              value={filters.category || ''}
              onChange={(e) => handleFilterChange('category', e.target.value || null)}
            >
              <option value="">All Disciplines</option>
              {allDisciplines.slice(0, 20).map(discipline => (
                <option key={discipline.value} value={discipline.value}>
                  {discipline.label}
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: '120px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
              Status
            </label>
            <select
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                backgroundColor: 'white'
              }}
              value={filters.is_active !== null ? filters.is_active.toString() : ''}
              onChange={(e) => handleFilterChange('is_active', e.target.value === '' ? null : e.target.value === 'true')}
            >
              <option value="">All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              style={{...styles.button, ...styles.buttonSecondary}}
              onClick={handleRefresh}
              disabled={loading}
              title="Refresh data"
            >
              <span>🔄</span>
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        <div style={{ fontSize: '12px', color: '#666' }}>
          Showing {filteredPrompts.length} of {totalPrompts} prompts
        </div>
      </div>

      {/* Prompts Table */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        marginBottom: '24px'
      }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <div style={styles.spinner}></div>
            <div style={{ marginTop: '12px', color: '#666' }}>Loading prompts...</div>
          </div>
        ) : filteredPrompts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
            <p style={{ color: '#666', marginBottom: '16px' }}>
              No prompts found matching your criteria.
            </p>
            <button
              style={{...styles.button, ...styles.buttonPrimary}}
              onClick={handleCreate}
            >
              <span>➕</span>Create First Prompt
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead style={styles.tableHeader}>
                <tr>
                  <th style={{...styles.tableHeaderCell, minWidth: '200px'}}>Name</th>
                  <th style={{...styles.tableHeaderCell, minWidth: '120px'}}>Type</th>
                  <th style={{...styles.tableHeaderCell, minWidth: '150px'}}>Category</th>
                  <th style={{...styles.tableHeaderCell, minWidth: '120px'}}>Role</th>
                  <th style={{...styles.tableHeaderCell, minWidth: '150px'}}>Organization</th>
                  <th style={{...styles.tableHeaderCell, minWidth: '120px'}}>Sector</th>
                  <th style={{...styles.tableHeaderCell, minWidth: '100px'}}>Status</th>
                  <th style={{...styles.tableHeaderCell, minWidth: '120px'}}>Created</th>
                  <th style={{...styles.tableHeaderCell, minWidth: '120px'}}>Actions</th>
                </tr>
              </thead>
              <tbody style={styles.tableBody}>
                {filteredPrompts.map((prompt) => (
                  <tr key={prompt.id} style={{
                    ...styles.tableRow,
                    '&:hover': { backgroundColor: '#f8f9fa' }
                  }}>
                    <td style={styles.tableCell}>
                      <div>
                        <strong style={{ color: '#333' }}>{prompt.name}</strong>
                        {prompt.description && (
                          <div style={{ color: '#666', fontSize: '12px', marginTop: '4px' }}>
                            {prompt.description.length > 50 ? `${prompt.description.substring(0, 50)}...` : prompt.description}
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={styles.tableCell}>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: getTypeColor(prompt.type) === 'blue' ? '#d1ecf1' :
                                       getTypeColor(prompt.type) === 'green' ? '#d4edda' :
                                       getTypeColor(prompt.type) === 'purple' ? '#e2d2f9' :
                                       getTypeColor(prompt.type) === 'orange' ? '#fff3cd' : '#e2e3e5',
                        color: getTypeColor(prompt.type) === 'blue' ? '#0c5460' :
                              getTypeColor(prompt.type) === 'green' ? '#155724' :
                              getTypeColor(prompt.type) === 'purple' ? '#23005d' :
                              getTypeColor(prompt.type) === 'orange' ? '#856000' : '#383d41'
                      }}>
                        {getTypeLabel(prompt.type)}
                      </span>
                    </td>
                    <td style={styles.tableCell}>
                      <span style={{...styles.badge, ...styles.badgeInfo}}>
                        {getCategoryLabel(prompt.category)}
                      </span>
                    </td>
                    <td style={styles.tableCell}>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: prompt.role_type === 'system' ? '#f8d7da' : '#d1ecf1',
                        color: prompt.role_type === 'system' ? '#721c24' : '#0c5460'
                      }}>
                        {prompt.role_type === 'system' ? 'System' :
                         prompt.role_type === 'user' ? 'User' : 'Unknown'}
                      </span>
                    </td>
                    <td style={styles.tableCell}>
                      {getOrganizationName(prompt.organization_id)}
                    </td>
                    <td style={styles.tableCell}>
                      {getSectorName(prompt.sector_id)}
                    </td>
                    <td style={styles.tableCell}>
                      <span style={{
                        ...styles.badge,
                        ...(prompt.is_active ? styles.badgeSuccess : styles.badgeDanger)
                      }}>
                        {prompt.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={styles.tableCell}>
                      {new Date(prompt.created_at).toLocaleDateString()}
                    </td>
                    <td style={styles.tableCell}>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          style={{
                            padding: '4px 8px',
                            border: '1px solid #17a2b8',
                            backgroundColor: 'white',
                            color: '#17a2b8',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                          onClick={() => handleEdit(prompt)}
                          title="Edit prompt"
                        >
                          ✏️
                        </button>
                        <button
                          style={{
                            padding: '4px 8px',
                            border: '1px solid #dc3545',
                            backgroundColor: 'white',
                            color: '#dc3545',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this prompt?')) {
                              handleDelete(prompt.id);
                            }
                          }}
                          title="Delete prompt"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredPrompts.length > 0 && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 0'
        }}>
          <div style={{ fontSize: '14px', color: '#666' }}>
            Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalPrompts)} of {totalPrompts} prompts
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              style={{...styles.button, padding: '6px 12px', fontSize: '12px'}}
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1, pageSize)}
            >
              ← Previous
            </button>
            <span style={{ fontSize: '12px', color: '#666' }}>
              Page {currentPage} of {Math.ceil(totalPrompts / pageSize)}
            </span>
            <button
              style={{...styles.button, padding: '6px 12px', fontSize: '12px'}}
              disabled={currentPage === Math.ceil(totalPrompts / pageSize)}
              onClick={() => handlePageChange(currentPage + 1, pageSize)}
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {modalVisible && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h5 style={styles.modalTitle}>
                {editingPrompt ? 'Edit Prompt' : 'Create New Prompt'}
              </h5>
              <button
                style={styles.modalClose}
                onClick={() => setModalVisible(false)}
              >
                ×
              </button>
            </div>
            <div style={styles.modalBody}>
              <form onSubmit={(e) => {
                e.preventDefault();
                handleSave(formData);
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
                      Prompt Name *
                    </label>
                    <input
                      type="text"
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '14px'
                      }}
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
                      Type *
                    </label>
                    <select
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                      <option value="">Select type</option>
                      {promptTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
                      Organization *
                    </label>
                    <select
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                      value={formData.organization_id}
                      onChange={(e) => setFormData({...formData, organization_id: e.target.value})}
                    >
                      <option value="">Select organization</option>
                      {organizations.map(org => (
                        <option key={org.id} value={org.id}>
                          {org.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
                      Discipline/Department *
                    </label>
                    <select
                      required
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '14px',
                        backgroundColor: 'white'
                      }}
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      disabled={!formData.organization_id}
                    >
                      <option value="">Select discipline</option>
                      {getDisciplinesForOrganization(formData.organization_id).map(discipline => (
                        <option key={discipline.value} value={discipline.value}>
                          {discipline.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
                    Description
                  </label>
                  <textarea
                    rows={2}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '14px',
                      resize: 'vertical'
                    }}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}>
                    Prompt Content *
                  </label>
                  <textarea
                    required
                    rows={8}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '14px',
                      fontFamily: 'monospace',
                      resize: 'vertical'
                    }}
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <input
                    type="checkbox"
                    id="is-active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  />
                  <label htmlFor="is-active" style={{ fontSize: '14px' }}>
                    Active
                  </label>
                </div>

                <div style={styles.modalFooter}>
                  <button
                    type="button"
                    style={{...styles.button, ...styles.buttonSecondary}}
                    onClick={() => setModalVisible(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{...styles.button, ...styles.buttonPrimary}}
                  >
                    {editingPrompt ? 'Update Prompt' : 'Create Prompt'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PromptsManagement;
