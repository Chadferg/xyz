// Procurement Template Management Page
// Comprehensive template management interface with data sheets integration

import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Button, Input, Select, Tag, Modal, Form, message, Space, Tabs, Badge, Tooltip, Dropdown, Typography, Breadcrumb } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  FilterOutlined,
  EditOutlined,
  DeleteOutlined,
  LinkOutlined,
  FileTextOutlined,
  DatabaseOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  DownloadOutlined,
  SendOutlined
} from '@ant-design/icons';

// Services
const procurementService = {
  getTemplates: async (filters = {}, pagination = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) params.append(key, value);
    });
    Object.entries(pagination).forEach(([key, value]) => params.append(key, value));

    const response = await fetch(`/api/procurement-templates?${params}`);
    return response.json();
  },

  getCategoryHierarchy: async () => {
    const response = await fetch('/api/procurement-templates/categories/hierarchy');
    return response.json();
  },

  createTemplate: async (data) => {
    const response = await fetch('/api/procurement-templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  updateTemplate: async (id, data) => {
    const response = await fetch(`/api/procurement-templates/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  deleteTemplate: async (id) => {
    const response = await fetch(`/api/procurement-templates/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  }
};

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { TextArea } = Input;

const ProcurementTemplateManagementPage = () => {
  // State management
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categoryHierarchy, setCategoryHierarchy] = useState([]);
  const [filters, setFilters] = useState({
    type: null,
    category: null,
    level1Code: null,
    approvalStatus: null,
    searchTerm: ''
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0
  });

  // Modal states
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form references
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();

  // =============================================
  // DATA LOADING
  // =============================================

  const loadTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const result = await procurementService.getTemplates(
        filters,
        { page: pagination.current, limit: pagination.pageSize }
      );

      if (result.success) {
        setTemplates(result.data);
        setPagination(prev => ({
          ...prev,
          total: result.pagination.total
        }));
      } else {
        message.error('Failed to load templates');
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      message.error('Error loading templates');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.current, pagination.pageSize]);

  const loadCategories = useCallback(async () => {
    try {
      const result = await procurementService.getCategoryHierarchy();
      if (result.success) {
        setCategoryHierarchy(result.data);
      }
    } catch (error) {
      console.error('Error loading category hierarchy:', error);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  // =============================================
  // FORM HANDLERS
  // =============================================

  const handleCreateTemplate = async (values) => {
    try {
      setFormLoading(true);
      const result = await procurementService.createTemplate(values);

      if (result.success) {
        message.success('Template created successfully');
        setCreateModalVisible(false);
        createForm.resetFields();
        loadTemplates();
      } else {
        message.error(result.error || 'Failed to create template');
      }
    } catch (error) {
      console.error('Error creating template:', error);
      message.error('Error creating template');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateTemplate = async (values) => {
    try {
      setFormLoading(true);
      const result = await procurementService.updateTemplate(selectedTemplate.id, values);

      if (result.success) {
        message.success('Template updated successfully');
        setEditModalVisible(false);
        loadTemplates();
      } else {
        message.error(result.error || 'Failed to update template');
      }
    } catch (error) {
      console.error('Error updating template:', error);
      message.error('Error updating template');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteTemplate = async (templateId, templateName) => {
    Modal.confirm({
      title: 'Delete Template',
      content: `Are you sure you want to archive the template "${templateName}"? This action cannot be undone.`,
      okType: 'danger',
      onOk: async () => {
        try {
          const result = await procurementService.deleteTemplate(templateId);
          if (result.success) {
            message.success('Template archived successfully');
            loadTemplates();
          } else {
            message.error('Failed to delete template');
          }
        } catch (error) {
          message.error('Error deleting template');
        }
      }
    });
  };

  // =============================================
  // FILTER HANDLERS
  // =============================================

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handleSearch = (value) => {
    handleFilterChange('searchTerm', value);
  };

  // =============================================
  // CATEGORY SELECTION HELPERS
  // =============================================

  const getCategoryOptions = (level = 1) => {
    if (!categoryHierarchy) return [];

    const getUniqueValues = (key, levelKey) => {
      const unique = new Set();
      categoryHierarchy.forEach(item => {
        const value = levelKey ? item[levelKey]?.[key] : item[key];
        if (value) unique.add(value);
      });
      return Array.from(unique).sort();
    };

    if (level === 1) {
      return getUniqueValues('level1_code').map(code => {
        const item = categoryHierarchy.find(cat => cat.level1_code === code);
        return { value: code, label: `${code} - ${item?.level1_name || code}` };
      });
    }

    if (level === 2 && filters.level1Code) {
      return getUniqueValues('level2_name', 'level2').map((name, index) => {
        const codes = getUniqueValues('level2_code');
        return { value: codes[index], label: `${codes[index]} - ${name}` };
      });
    }

    if (level === 3 && filters.level2Code) {
      return getUniqueValues('level3_name', 'level3').map((name, index) => {
        const codes = getUniqueValues('level3_code');
        return { value: codes[index], label: `${codes[index]} - ${name}` };
      });
    }

    return [];
  };

  // =============================================
  // MODAL RENDERERS
  // =============================================

  const renderCreateModal = () => (
    <Modal
      title="Create New Template"
      open={createModalVisible}
      onCancel={() => {
        setCreateModalVisible(false);
        createForm.resetFields();
      }}
      width={800}
      footer={null}
    >
      <Form
        form={createForm}
        layout="vertical"
        onFinish={handleCreateTemplate}
        initialValues={{
          type: 'scope_of_work',
          category: 'A',
          approvalStatus: 'draft'
        }}
      >
        <Form.Item
          name="name"
          label="Template Name"
          rules={[{ required: true, message: 'Please enter template name' }]}
        >
          <Input placeholder="Enter template name" />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
        >
          <TextArea
            placeholder="Enter template description"
            rows={3}
          />
        </Form.Item>

        <Form.Item
          name="type"
          label="Template Type"
          rules={[{ required: true }]}
        >
          <Select>
            <Option value="scope_of_work">Scope of Work</Option>
            <Option value="data_sheet">Data Sheet</Option>
            <Option value="specification">Specification</Option>
            <Option value="certificate">Certificate</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="category"
          label="Category"
          rules={[{ required: true }]}
        >
          <Select
            placeholder="Select category"
            onChange={(value) => handleFilterChange('category', value)}
          >
            {getCategoryOptions(1).map(option => (
              <Option key={option.value} value={option.value}>
                {option.label}
              </Option>
            ))}
          </Select>
        </Form.Item>

        {/* Hierarchical category selection would go here */}

        <Form.Item
          name="content"
          label="Template Content"
          rules={[{ required: true }]}
        >
          <TextArea
            placeholder="Enter template content..."
            rows={10}
          />
        </Form.Item>

        <Form.Item style={{ marginTop: 24 }}>
          <Space>
            <Button type="primary" htmlType="submit" loading={formLoading}>
              Create Template
            </Button>
            <Button
              onClick={() => {
                setCreateModalVisible(false);
                createForm.resetFields();
              }}
            >
              Cancel
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );

  // =============================================
  // TABLE COLUMNS
  // =============================================

  const getStatusTag = (status) => {
    const statusConfig = {
      draft: { color: 'default', icon: <ClockCircleOutlined />, text: 'Draft' },
      pending: { color: 'processing', icon: <ClockCircleOutlined />, text: 'Pending' },
      approved: { color: 'success', icon: <CheckCircleOutlined />, text: 'Approved' },
      rejected: { color: 'error', icon: <CloseCircleOutlined />, text: 'Rejected' },
      archived: { color: 'default', icon: <CloseCircleOutlined />, text: 'Archived' }
    };

    const config = statusConfig[status] || statusConfig.draft;
    return (
      <Tag color={config.color}>
        {config.icon} {config.text}
      </Tag>
    );
  };

  const tableColumns = [
    {
      title: 'Template Name',
      dataIndex: 'template_name',
      key: 'template_name',
      ellipsis: true,
      render: (name, record) => (
        <Space direction="vertical" size={0}>
          <Text strong>{name}</Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.template_description}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'template_type',
      key: 'template_type',
      width: 120,
      render: (type) => {
        const typeLabels = {
          scope_of_work: 'SOW',
          data_sheet: 'Data Sheet',
          specification: 'Spec',
          certificate: 'Cert'
        };
        return typeLabels[type] || type;
      },
    },
    {
      title: 'Category',
      dataIndex: 'level3_code',
      key: 'category',
      width: 100,
      render: (code) => <Text code>{code}</Text>,
    },
    {
      title: 'Version',
      dataIndex: 'version',
      key: 'version',
      width: 80,
      render: (version) => <Badge count={version} />,
    },
    {
      title: 'Status',
      dataIndex: 'approval_status',
      key: 'status',
      width: 120,
      render: getStatusTag,
    },
    {
      title: 'Last Updated',
      dataIndex: 'updated_at',
      key: 'updated_at',
      width: 120,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => {
                setSelectedTemplate(record);
                // Open view modal
              }}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setSelectedTemplate(record);
                editForm.setFieldsValue(record);
                setEditModalVisible(true);
              }}
            />
          </Tooltip>
          <Tooltip title="Link Documents">
            <Button
              type="text"
              size="small"
              icon={<LinkOutlined />}
              onClick={() => {
                setSelectedTemplate(record);
                // Open link documents modal
              }}
            />
          </Tooltip>
          <Dropdown
            menu={{
              items: [
                {
                  key: 'export',
                  label: 'Export',
                  icon: <DownloadOutlined />,
                },
                {
                  key: 'duplicate',
                  label: 'Duplicate',
                  icon: <FileTextOutlined />,
                },
                {
                  key: 'delete',
                  label: 'Archive',
                  icon: <DeleteOutlined />,
                  danger: true,
                  onClick: () => handleDeleteTemplate(record.id, record.template_name),
                },
              ],
            }}
            trigger={['click']}
          >
            <Button type="text" size="small">⋮</Button>
          </Dropdown>
        </Space>
      ),
    },
  ];

  // =============================================
  // MAIN RENDER
  // =============================================

  return (
    <div style={{ padding: '24px' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={2}>Procurement Template Management</Title>
            <Text type="secondary">
              Manage procurement templates, data sheets, and specifications
            </Text>
          </div>
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={() => setCreateModalVisible(true)}
            >
              Create Template
            </Button>
          </Space>
        </div>

        {/* Filters */}
        <Card size="small">
          <Space wrap style={{ marginBottom: '16px' }}>
            <Input
              placeholder="Search templates..."
              prefix={<SearchOutlined />}
              style={{ width: 250 }}
              value={filters.searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              onPressEnter={() => handleSearch(filters.searchTerm)}
            />

            <Select
              placeholder="Template Type"
              style={{ width: 150 }}
              allowClear
              value={filters.type}
              onChange={(value) => handleFilterChange('type', value)}
            >
              <Option value="scope_of_work">Scope of Work</Option>
              <Option value="data_sheet">Data Sheet</Option>
              <Option value="specification">Specification</Option>
              <Option value="certificate">Certificate</Option>
            </Select>

            <Select
              placeholder="Status"
              style={{ width: 120 }}
              allowClear
              value={filters.approvalStatus}
              onChange={(value) => handleFilterChange('approvalStatus', value)}
            >
              <Option value="draft">Draft</Option>
              <Option value="pending">Pending</Option>
              <Option value="approved">Approved</Option>
              <Option value="rejected">Rejected</Option>
              <Option value="archived">Archived</Option>
            </Select>
          </Space>
        </Card>

        {/* Templates Table */}
        <Card>
          <Table
            columns={tableColumns}
            dataSource={templates}
            loading={loading}
            pagination={{
              ...pagination,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} templates`,
            }}
            onChange={(pagination) => {
              setPagination({
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: pagination.total
              });
            }}
            rowKey="id"
            size="middle"
          />
        </Card>
      </Space>

      {/* Modals */}
      {renderCreateModal()}

      {/* Edit Modal */}
      <Modal
        title="Edit Template"
        open={editModalVisible}
        onCancel={() => {
          setEditModalVisible(false);
          editForm.resetFields();
        }}
        width={800}
        footer={null}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleUpdateTemplate}
        >
          <Form.Item
            name="template_name"
            label="Template Name"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="template_description"
            label="Description"
          >
            <TextArea rows={3} />
          </Form.Item>

          <Form.Item
            name="template_content"
            label="Content"
            rules={[{ required: true }]}
          >
            <TextArea rows={10} />
          </Form.Item>

          <Form.Item style={{ marginTop: 24 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={formLoading}>
                Update Template
              </Button>
              <Button
                onClick={() => {
                  setEditModalVisible(false);
                  editForm.resetFields();
                }}
              >
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProcurementTemplateManagementPage;
