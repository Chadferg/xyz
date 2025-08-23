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
  Divider
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SearchOutlined,
  SaveOutlined,
  CloseOutlined
} from '@ant-design/icons';
import '../../../common/css/pages/02050-information-technology/02050-prompts-management.css';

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

  // Mock data for organizations and sectors (in a real app, this would come from API)
  const organizations = [
    { id: 'org-1', name: 'Construction AI' },
    { id: 'org-2', name: 'Legal Partners' },
    { id: 'org-3', name: 'Engineering Solutions' }
  ];

  const sectors = [
    { id: 'sector-1', name: 'Construction' },
    { id: 'sector-2', name: 'Legal' },
    { id: 'sector-3', name: 'Engineering' },
    { id: 'sector-4', name: 'Finance' }
  ];

  const promptTypes = [
    'coding', 'analysis', 'chat', 'template', 'document', 'summary', 'review', 'general'
  ];

  const promptCategories = [
    'development', 'legal', 'engineering', 'finance', 'hr', 'operations', 'default'
  ];

  // Fetch prompts (mock implementation)
  const fetchPrompts = async () => {
    setLoading(true);
    try {
      // In a real implementation, this would be:
      // const response = await fetch('/api/prompts');
      // const data = await response.json();
      
      // Mock data for demonstration
      const mockPrompts = [
        {
          id: '1',
          name: 'Code Review Prompt',
          content: 'Please review the following code and provide feedback on best practices, security, and performance:',
          description: 'Standard code review template',
          organization_id: 'org-1',
          sector_id: 'sector-3',
          type: 'coding',
          category: 'development',
          tags: ['code', 'review', 'best-practices'],
          is_active: true,
          created_at: '2024-01-15T10:30:00Z',
          updated_at: '2024-01-15T10:30:00Z'
        },
        {
          id: '2',
          name: 'Legal Document Analysis',
          content: 'Analyze the following legal document for compliance issues and potential risks:',
          description: 'Legal document analysis template',
          organization_id: 'org-2',
          sector_id: 'sector-2',
          type: 'analysis',
          category: 'legal',
          tags: ['legal', 'compliance', 'analysis'],
          is_active: true,
          created_at: '2024-01-14T09:15:00Z',
          updated_at: '2024-01-14T09:15:00Z'
        }
      ];
      
      setPrompts(mockPrompts);
    } catch (error) {
      message.error('Failed to fetch prompts');
      console.error('Error fetching prompts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrompts();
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
      tags: prompt.tags,
      is_active: prompt.is_active
    });
    setModalVisible(true);
  };

  const handleDelete = (id) => {
    Modal.confirm({
      title: 'Delete Prompt',
      content: 'Are you sure you want to delete this prompt?',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          // In a real implementation:
          // await fetch(`/api/prompts/${id}`, { method: 'DELETE' });
          
          setPrompts(prompts.filter(prompt => prompt.id !== id));
          message.success('Prompt deleted successfully');
        } catch (error) {
          message.error('Failed to delete prompt');
          console.error('Error deleting prompt:', error);
        }
      }
    });
  };

  const handleSave = async (values) => {
    try {
      if (editingPrompt) {
        // Update existing prompt
        // In a real implementation:
        // const response = await fetch(`/api/prompts/${editingPrompt.id}`, {
        //   method: 'PUT',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(values)
        // });
        
        setPrompts(prompts.map(prompt => 
          prompt.id === editingPrompt.id 
            ? { ...prompt, ...values, updated_at: new Date().toISOString() }
            : prompt
        ));
        message.success('Prompt updated successfully');
      } else {
        // Create new prompt
        // In a real implementation:
        // const response = await fetch('/api/prompts', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(values)
        // });
        
        const newPrompt = {
          id: Date.now().toString(),
          ...values,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        setPrompts([...prompts, newPrompt]);
        message.success('Prompt created successfully');
      }
      
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      message.error('Failed to save prompt');
      console.error('Error saving prompt:', error);
    }
  };

  const filteredPrompts = prompts.filter(prompt =>
    prompt.name.toLowerCase().includes(searchText.toLowerCase()) ||
    prompt.content.toLowerCase().includes(searchText.toLowerCase()) ||
    prompt.description.toLowerCase().includes(searchText.toLowerCase()) ||
    prompt.tags.some(tag => tag.toLowerCase().includes(searchText.toLowerCase()))
  );

  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o.id === orgId);
    return org ? org.name : 'All Organizations';
  };

  const getSectorName = (sectorId) => {
    const sector = sectors.find(s => s.id === sectorId);
    return sector ? sector.name : 'All Sectors';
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
              <Input
                placeholder="Search prompts..."
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 300 }}
              />
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                onClick={handleCreate}
              >
                New Prompt
              </Button>
            </div>

            {loading ? (
              <div className="prompts-loading-state">
                <Spin size="large" />
              </div>
            ) : (
              <div className="prompts-table-wrapper">
                <Table
                  dataSource={filteredPrompts}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: 'max-content' }}
                >
                <Table.Column
                  title="Name"
                  dataIndex="name"
                  key="name"
                  width={200}
                  render={(text) => <strong>{text}</strong>}
                />
                <Table.Column
                  title="Type"
                  dataIndex="type"
                  key="type"
                  width={120}
                  render={(text) => (
                    <Tag color={
                      text === 'coding' ? 'blue' :
                      text === 'analysis' ? 'green' :
                      text === 'chat' ? 'purple' :
                      text === 'template' ? 'orange' : 'default'
                    }>
                      {text}
                    </Tag>
                  )}
                />
                <Table.Column
                  title="Category"
                  dataIndex="category"
                  key="category"
                  width={120}
                  render={(text) => <Tag>{text}</Tag>}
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
                      {tags.map(tag => (
                        <Tag key={tag} color="blue">{tag}</Tag>
                      ))}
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
                  title="Actions"
                  key="actions"
                  width={120}
                  fixed="right"
                  render={(_, record) => (
                    <Space>
                      <Button
                        type="primary"
                        icon={<EditOutlined />}
                        size="small"
                        onClick={() => handleEdit(record)}
                      />
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                        size="small"
                        onClick={() => handleDelete(record.id)}
                      />
                    </Space>
                  )}
                />
                </Table>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Modal
        title={editingPrompt ? "Edit Prompt" : "Create New Prompt"}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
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
                    <Option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="category"
                label="Category"
                rules={[{ required: true, message: 'Please select a category' }]}
              >
                <Select placeholder="Select category">
                  {promptCategories.map(category => (
                    <Option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Option>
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
                <Switch checkedChildren="Active" unCheckedChildren="Inactive" defaultChecked />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="organization_id"
                label="Organization"
              >
                <Select placeholder="Select organization (optional)">
                  <Option value="">All Organizations</Option>
                  {organizations.map(org => (
                    <Option key={org.id} value={org.id}>{org.name}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="sector_id"
                label="Sector"
              >
                <Select placeholder="Select sector (optional)">
                  <Option value="">All Sectors</Option>
                  {sectors.map(sector => (
                    <Option key={sector.id} value={sector.id}>{sector.name}</Option>
                  ))}
                </Select>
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
            />
          </Form.Item>

          <Form.Item
            name="content"
            label="Prompt Content"
            rules={[{ required: true, message: 'Please enter prompt content' }]}
          >
            <TextArea
              placeholder="Enter the prompt content/template"
              rows={8}
              style={{ fontFamily: 'monospace' }}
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
      </Modal>
    </div>
  );
};

export default PromptsManagement;
