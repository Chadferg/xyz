import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Button, 
  Table, 
  Modal, 
  Form, 
  Input, 
  Select, 
  Tag, 
  Space, 
  message, 
  Spin, 
  Alert,
  Typography,
  Row,
  Col,
  InputNumber,
  Switch,
  Divider,
  Tooltip,
  Popconfirm,
  Empty,
  Pagination
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SearchOutlined,
  SaveOutlined,
  CloseOutlined,
  ReloadOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import '../../../../common/css/pages/02050-information-technology/02050-prompts-management.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const PromptsManagement = () => {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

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
      let url = `/api/prompts?page=${page}&limit=${size}`;
      
      // Add search query
      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }
      
      // Add filters
      Object.keys(filterParams).forEach(key => {
        if (filterParams[key] !== null && filterParams[key] !== undefined) {
          url += `&${key}=${encodeURIComponent(filterParams[key])}`;
        }
      });

      const response = await fetch(url);
      const result = await response.json();
      
      if (result.success) {
        setPrompts(result.data || []);
        setTotalPrompts(result.count || 0);
      } else {
        message.error('Failed to fetch prompts');
        setPrompts([]);
        setTotalPrompts(0);
      }
    } catch (error) {
      console.error('Error fetching prompts:', error);
      message.error('Failed to fetch prompts');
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

  // Ensure form is only rendered when modal is visible to prevent useForm warning
  useEffect(() => {
    if (form && modalVisible) {
      form.validateFields().catch(() => {}); // Prevent useForm warning
    }
  }, [form, modalVisible]);

  // Refresh organizations periodically to ensure data is up to date
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrganizations();
    }, 300000); // Refresh every 5 minutes

    return () => clearInterval(interval);
  }, []);

  const handleCreate = () => {
    setEditingPrompt(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (prompt) => {
    setEditingPrompt(prompt);
    form.setFieldsValue({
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
        message.success('Prompt deleted successfully');
        fetchPrompts(currentPage, pageSize);
      } else {
        message.error('Failed to delete prompt: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error deleting prompt:', error);
      message.error('Failed to delete prompt');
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
          message.warning('Invalid JSON in metadata field, using empty metadata instead');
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
        message.success(`Prompt ${editingPrompt ? 'updated' : 'created'} successfully`);
        setModalVisible(false);
        form.resetFields();
        fetchPrompts(currentPage, pageSize);
      } else {
        throw new Error(result.error || `Failed to ${editingPrompt ? 'update' : 'create'} prompt`);
      }
    } catch (error) {
      console.warn('Error saving prompt:', error.message);
      message.error(`Failed to save prompt: ${error.message}`);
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

  return (
    <div className="prompts-management-page">
      <div className="prompts-management-container">
        <Card className="prompts-management-card">
          <div className="prompts-management-header">
            <Title level={3}>
              Prompts Management
            </Title>
            <Text type="secondary">
              Manage AI prompts and templates used for coding, analysis, and agent interactions
            </Text>
          </div>

          <div className="prompts-content-wrapper">
            <div className="prompts-controls-bar">
              <Space wrap>
                <Input
                  placeholder="Search prompts..."
                  prefix={<SearchOutlined />}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onPressEnter={(e) => handleSearch(e.target.value)}
                  style={{ width: 250 }}
                />
                <Select
                  placeholder="Filter by Type"
                  style={{ width: 150 }}
                  allowClear
                  onChange={(value) => handleFilterChange('type', value)}
                  value={filters.type}
                >
                  {promptTypes.map(type => (
                    <Option key={type.value} value={type.value}>
                      {type.label}
                    </Option>
                  ))}
                </Select>
                <Select
                  placeholder="Filter by Organization"
                  style={{ width: 200 }}
                  allowClear
                  onChange={(value) => handleFilterChange('organization_id', value)}
                  value={filters.organization_id}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {organizations.map(org => (
                    <Option key={org.id} value={org.id}>
                      {org.name}
                    </Option>
                  ))}
                </Select>
                <Select
                  placeholder="Filter by Discipline/Department"
                  style={{ width: 200 }}
                  allowClear
                  onChange={(value) => handleFilterChange('category', value)}
                  value={filters.category}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {allDisciplines.map(discipline => (
                    <Option key={discipline.value} value={discipline.value}>
                      {discipline.label}
                    </Option>
                  ))}
                </Select>
                <Select
                  placeholder="Filter by Category"
                  style={{ width: 150 }}
                  allowClear
                  onChange={(value) => {
                    // Custom filter for discipline categories
                    const newFilters = { ...filters, discipline_category: value };
                    setFilters(newFilters);
                    setCurrentPage(1);
                    fetchPrompts(1, pageSize, searchText, newFilters);
                  }}
                  value={filters.discipline_category}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {disciplineCategories.map(category => (
                    <Option key={category.value} value={category.value}>
                      {category.label}
                    </Option>
                  ))}
                </Select>
                <Select
                  placeholder="Filter by Sector"
                  style={{ width: 150 }}
                  allowClear
                  onChange={(value) => handleFilterChange('sector_id', value)}
                  value={filters.sector_id}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {sectors.map(sector => (
                    <Option key={sector.sector_id} value={sector.sector_id}>
                      {sector.sector_name}
                    </Option>
                  ))}
                </Select>
                <Select
                  placeholder="Prompt Role"
                  style={{ width: 130 }}
                  allowClear
                  onChange={(value) => handleFilterChange('role_type', value)}
                  value={filters.role_type}
                >
                  <Option value="all">All</Option>
                  <Option value="system">
                    <Tag color="red">System</Tag>
                  </Option>
                  <Option value="user">
                    <Tag color="blue">User</Tag>
                  </Option>
                </Select>
                <Select
                  placeholder="Status"
                  style={{ width: 120 }}
                  allowClear
                  onChange={(value) => handleFilterChange('is_active', value)}
                  value={filters.is_active}
                >
                  <Option value={true}>Active</Option>
                  <Option value={false}>Inactive</Option>
                </Select>
                <Button 
                  icon={<ReloadOutlined />}
                  onClick={handleRefresh}
                >
                  Refresh
                </Button>
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />}
                  onClick={handleCreate}
                >
                  New Prompt
                </Button>
              </Space>
            </div>

            {loading ? (
              <div className="prompts-loading-state">
                <Spin size="large" />
                <div style={{ marginTop: 16 }}>Loading prompts...</div>
              </div>
            ) : filteredPrompts.length === 0 ? (
              <div className="prompts-empty-state">
                <Empty 
                  description={
                    <span>
                      No prompts found. 
                      <Button type="link" onClick={handleCreate} style={{ marginLeft: 8 }}>
                        Create your first prompt
                      </Button>
                    </span>
                  }
                />
              </div>
            ) : (
              <div className="prompts-table-wrapper">
                <Table
                  dataSource={filteredPrompts}
                  rowKey="id"
                  pagination={false}
                  scroll={{ x: 'max-content' }}
                  rowClassName={(record) => record.is_active ? '' : 'prompt-inactive-row'}
                >
                  <Table.Column
                    title="Name"
                    dataIndex="name"
                    key="name"
                    width={200}
                    render={(text, record) => (
                      <div>
                        <strong>{text}</strong>
                        {record.description && (
                          <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                            {record.description}
                          </div>
                        )}
                      </div>
                    )}
                  />
                  <Table.Column
                    title="Type"
                    dataIndex="type"
                    key="type"
                    width={120}
                    render={(text) => (
                      <Tag color={getTypeColor(text)}>
                        {getTypeLabel(text)}
                      </Tag>
                    )}
                  />
                  <Table.Column
                    title="Category"
                    dataIndex="category"
                    key="category"
                    width={120}
                    render={(text) => (
                      <Tag color="processing">
                        {getCategoryLabel(text)}
                      </Tag>
                    )}
                  />
                  <Table.Column
                    title="Role"
                    dataIndex="role_type"
                    key="role_type"
                    width={100}
                    render={(roleType) => (
                      roleType === 'system' ? (
                        <Tag color="red">System</Tag>
                      ) : roleType === 'user' ? (
                        <Tag color="blue">User</Tag>
                      ) : (
                        <Tag>Unknown</Tag>
                      )
                    )}
                  />
                  <Table.Column
                    title="Organization"
                    dataIndex="organization_id"
                    key="organization"
                    width={150}
                    render={(orgId) => getOrganizationName(orgId)}
                  />
                  <Table.Column
                    title="Sector"
                    dataIndex="sector_id"
                    key="sector"
                    width={120}
                    render={(sectorId) => getSectorName(sectorId)}
                  />
                  <Table.Column
                    title="Tags"
                    dataIndex="tags"
                    key="tags"
                    width={200}
                    render={(tags) => (
                      <Space wrap>
                        {Array.isArray(tags) && tags.slice(0, 3).map(tag => (
                          <Tag key={tag} color="blue">{tag}</Tag>
                        ))}
                        {Array.isArray(tags) && tags.length > 3 && (
                          <Tooltip title={tags.slice(3).join(', ')}>
                            <Tag>+{tags.length - 3}</Tag>
                          </Tooltip>
                        )}
                      </Space>
                    )}
                  />
                  <Table.Column
                    title="Status"
                    dataIndex="is_active"
                    key="status"
                    width={100}
                    render={(isActive) => (
                      <Tag color={isActive ? 'success' : 'default'}>
                        {isActive ? 'Active' : 'Inactive'}
                      </Tag>
                    )}
                  />
                  <Table.Column
                    title="Created"
                    dataIndex="created_at"
                    key="created_at"
                    width={150}
                    render={(text) => new Date(text).toLocaleDateString()}
                  />
                  <Table.Column
                    title="Actions"
                    key="actions"
                    width={120}
                    fixed="right"
                    render={(_, record) => (
                      <Space>
                        <Tooltip title="Edit">
                          <Button
                            type="primary"
                            icon={<EditOutlined />}
                            size="small"
                            onClick={() => handleEdit(record)}
                          />
                        </Tooltip>
                        <Tooltip title="Enhance Prompt">
                          <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            size="small"
                            onClick={() => props.onEnhancePrompt && props.onEnhancePrompt(record)}
                            style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', marginLeft: 8 }}
                          />
                        </Tooltip>
                        <Popconfirm
                          title="Delete prompt"
                          description="Are you sure you want to delete this prompt?"
                          onConfirm={() => handleDelete(record.id)}
                          okText="Yes"
                          cancelText="No"
                        >
                          <Tooltip title="Delete">
                            <Button
                              danger
                              icon={<DeleteOutlined />}
                              size="small"
                            />
                          </Tooltip>
                        </Popconfirm>
                      </Space>
                    )}
                  />
                </Table>
                
                <div style={{ marginTop: 16, textAlign: 'right' }}>
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={totalPrompts}
                    onChange={handlePageChange}
                    showSizeChanger
                    showQuickJumper
                    showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} prompts`}
                  />
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Modal
        title={
          <div>
            {editingPrompt ? "Edit Prompt" : "Create New Prompt"}
            <Tooltip title="Prompts are used by AI agents and chatbots to generate responses. Choose appropriate type and category for better organization.">
              <InfoCircleOutlined style={{ marginLeft: 8, color: '#1890ff' }} />
            </Tooltip>
          </div>
        }
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={900}
        destroyOnHidden
      >
        {modalVisible && (
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSave}
            initialValues={{
              is_active: true,
              metadata: '{}'
            }}
          >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Prompt Name"
                rules={[{ required: true, message: 'Please enter a prompt name' }]}
              >
                <Input placeholder="Enter prompt name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                label="Type"
                rules={[{ required: true, message: 'Please select a type' }]}
              >
                <Select placeholder="Select type">
                  {promptTypes.map(type => (
                    <Option key={type.value} value={type.value}>
                      {type.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="organization_id"
                label="Organization"
                rules={[{ required: true, message: 'Please select an organization' }]}
              >
                <Select 
                  placeholder="Select organization"
                  allowClear
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                  onChange={(value) => {
                    // Reset category when organization changes
                    form.setFieldsValue({ category: undefined });
                  }}
                >
                  <Option value="">All Organizations</Option>
                  {organizations.map(org => (
                    <Option key={org.id} value={org.id}>{org.name}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label="Discipline/Department"
                rules={[{ required: true, message: 'Please select a discipline/department' }]}
              >
                <Select 
                  placeholder="Select discipline/department"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {getDisciplinesForOrganization(form.getFieldValue('organization_id')).map(discipline => (
                    <Option key={discipline.value} value={discipline.value}>
                      {discipline.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="sector_id"
                label="Sector"
              >
                <Select 
                  placeholder="Select sector (optional)"
                  allowClear
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  <Option value="">All Sectors</Option>
                  {sectors.map(sector => (
                    <Option key={sector.sector_id} value={sector.sector_id}>{sector.sector_name}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="is_active"
                label="Status"
                valuePropName="checked"
              >
                <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="Description"
          >
            <Input.TextArea placeholder="Enter description" rows={2} />
          </Form.Item>

          <Form.Item
            name="tags"
            label="Tags"
          >
            <Select
              mode="tags"
              placeholder="Enter tags (press Enter after each tag)"
              tokenSeparators={[',']}
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            name="content"
            label="Prompt Content"
            rules={[{ required: true, message: 'Please enter prompt content' }]}
          >
            <TextArea
              placeholder="Enter the prompt content/template. This is what the AI will use to generate responses."
              rows={12}
              style={{ fontFamily: 'monospace', fontSize: '14px' }}
            />
          </Form.Item>

          <Form.Item
            name="metadata"
            label="Metadata (JSON)"
          >
            <TextArea
              placeholder='{"key": "value", "settings": {"temperature": 0.7}}'
              rows={4}
              style={{ fontFamily: 'monospace', fontSize: '12px' }}
            />
          </Form.Item>

          <Divider />

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                {editingPrompt ? "Update Prompt" : "Create Prompt"}
              </Button>
              <Button
                icon={<CloseOutlined />}
                onClick={() => {
                  setModalVisible(false);
                  form.resetFields();
                }}
              >
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
        )}
      </Modal>
    </div>
  );
};

export default PromptsManagement;
