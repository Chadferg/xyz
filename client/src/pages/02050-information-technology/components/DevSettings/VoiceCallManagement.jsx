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
  Pagination,
  DatePicker,
  Descriptions
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SearchOutlined,
  SaveOutlined,
  CloseOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
  PhoneOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined
} from '@ant-design/icons';
import '../../../../common/css/pages/02050-information-technology/02050-voice-call-management.css';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;
const { RangePicker } = DatePicker;

const VoiceCallManagement = () => {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCall, setEditingCall] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();
  const [suppliers, setSuppliers] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCalls, setTotalCalls] = useState(0);
  const [filters, setFilters] = useState({
    status: null,
    purpose: null,
    supplier_id: null,
    user_id: null,
    date_range: null
  });

  const callStatuses = [
    { value: 'pending', label: 'Pending', color: 'default' },
    { value: 'initiated', label: 'Initiated', color: 'processing' },
    { value: 'completed', label: 'Completed', color: 'success' },
    { value: 'failed', label: 'Failed', color: 'error' },
    { value: 'cancelled', label: 'Cancelled', color: 'warning' }
  ];

  const callPurposes = [
    { value: 'price_negotiation', label: 'Price Negotiation' },
    { value: 'contract_discussion', label: 'Contract Discussion' },
    { value: 'delivery_coordination', label: 'Delivery Coordination' },
    { value: 'quality_issues', label: 'Quality Issues' },
    { value: 'compliance_review', label: 'Compliance Review' },
    { value: 'general_inquiry', label: 'General Inquiry' }
  ];

  // Fetch voice calls from API with pagination and filters
  const fetchVoiceCalls = async (page = 1, size = pageSize, search = searchText, filterParams = filters) => {
    setLoading(true);
    try {
      let url = `/api/procurement/voice-calls?page=${page}&limit=${size}`;
      
      // Add search query
      if (search) {
        url += `&search=${encodeURIComponent(search)}`;
      }
      
      // Add filters
      Object.keys(filterParams).forEach(key => {
        if (filterParams[key] !== null && filterParams[key] !== undefined) {
          if (key === 'date_range' && filterParams[key]) {
            const [start, end] = filterParams[key];
            url += `&start_date=${encodeURIComponent(start.format('YYYY-MM-DD'))}`;
            url += `&end_date=${encodeURIComponent(end.format('YYYY-MM-DD'))}`;
          } else {
            url += `&${key}=${encodeURIComponent(filterParams[key])}`;
          }
        }
      });

      const response = await fetch(url);
      const result = await response.json();
      
      if (result.success) {
        setCalls(result.data || []);
        setTotalCalls(result.count || 0);
      } else {
        message.error('Failed to fetch voice calls');
        setCalls([]);
        setTotalCalls(0);
      }
    } catch (error) {
      console.error('Error fetching voice calls:', error);
      message.error('Failed to fetch voice calls');
      setCalls([]);
      setTotalCalls(0);
    } finally {
      setLoading(false);
    }
  };

  // Fetch suppliers for dropdown
  const fetchSuppliers = async () => {
    try {
      const response = await fetch('/api/suppliers');
      const result = await response.json();
      
      if (result.success) {
        setSuppliers(result.data || []);
      } else {
        // Fallback to mock data
        setSuppliers([
          { id: 'sup-001', name: 'ABC Construction Ltd' },
          { id: 'sup-002', name: 'XYZ Materials Corp' },
          { id: 'sup-003', name: 'Global Logistics Inc' }
        ]);
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      // Fallback to mock data
      setSuppliers([
        { id: 'sup-001', name: 'ABC Construction Ltd' },
        { id: 'sup-002', name: 'XYZ Materials Corp' },
        { id: 'sup-003', name: 'Global Logistics Inc' }
      ]);
    }
  };

  // Fetch users for dropdown
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      const result = await response.json();
      
      if (result.success) {
        setUsers(result.data || []);
      } else {
        // Fallback to mock data
        setUsers([
          { id: 'user-001', name: 'John Smith', email: 'john.smith@company.com' },
          { id: 'user-002', name: 'Jane Doe', email: 'jane.doe@company.com' },
          { id: 'user-003', name: 'Bob Johnson', email: 'bob.johnson@company.com' }
        ]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      // Fallback to mock data
      setUsers([
        { id: 'user-001', name: 'John Smith', email: 'john.smith@company.com' },
        { id: 'user-002', name: 'Jane Doe', email: 'jane.doe@company.com' },
        { id: 'user-003', name: 'Bob Johnson', email: 'bob.johnson@company.com' }
      ]);
    }
  };

  useEffect(() => {
    fetchVoiceCalls();
    fetchSuppliers();
    fetchUsers();
  }, []);

  const handleCreate = () => {
    setEditingCall(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (call) => {
    setEditingCall(call);
    form.setFieldsValue({
      supplier_id: call.supplier_id,
      supplier_name: call.supplier_name,
      contact_person: call.contact_person,
      phone: call.phone,
      user_id: call.user_id,
      call_purpose: call.call_purpose,
      call_notes: call.call_notes,
      call_status: call.call_status,
      call_duration: call.call_duration,
      documents: call.documents || []
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/procurement/voice-calls/${id}`, {
        method: 'DELETE'
      });
      
      const result = await response.json();
      
      if (result.success) {
        message.success('Voice call record deleted successfully');
        fetchVoiceCalls(currentPage, pageSize);
      } else {
        message.error('Failed to delete voice call record: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error deleting voice call record:', error);
      message.error('Failed to delete voice call record');
    }
  };

  const handleSave = async (values) => {
    try {
      let response, result;
      
      if (editingCall) {
        // Update existing call record
        response = await fetch(`/api/procurement/voice-calls/${editingCall.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values)
        });
      } else {
        // Create new call record
        response = await fetch('/api/procurement/voice-calls', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values)
        });
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      result = await response.json();
      
      if (result.success) {
        message.success(`Voice call record ${editingCall ? 'updated' : 'created'} successfully`);
        setModalVisible(false);
        form.resetFields();
        fetchVoiceCalls(currentPage, pageSize);
      } else {
        throw new Error(result.error || `Failed to ${editingCall ? 'update' : 'create'} voice call record`);
      }
    } catch (error) {
      console.warn('Error saving voice call record:', error.message);
      message.error(`Failed to save voice call record: ${error.message}`);
    }
  };

  const handleSearch = (value) => {
    setSearchText(value);
    setCurrentPage(1);
    fetchVoiceCalls(1, pageSize, value, filters);
  };

  const handleFilterChange = (filterKey, value) => {
    const newFilters = { ...filters, [filterKey]: value };
    setFilters(newFilters);
    setCurrentPage(1);
    fetchVoiceCalls(1, pageSize, searchText, newFilters);
  };

  const handlePageChange = (page, size) => {
    setCurrentPage(page);
    setPageSize(size);
    fetchVoiceCalls(page, size, searchText, filters);
  };

  const handleRefresh = () => {
    fetchVoiceCalls(currentPage, pageSize, searchText, filters);
  };

  const getSupplierName = (supplierId) => {
    if (!supplierId) return 'Unknown Supplier';
    const supplier = suppliers.find(s => s.id === supplierId);
    return supplier ? supplier.name : 'Unknown Supplier';
  };

  const getUserName = (userId) => {
    if (!userId) return 'Unknown User';
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Unknown User';
  };

  const getStatusColor = (status) => {
    const statusInfo = callStatuses.find(s => s.value === status);
    return statusInfo ? statusInfo.color : 'default';
  };

  const getStatusLabel = (status) => {
    const statusInfo = callStatuses.find(s => s.value === status);
    return statusInfo ? statusInfo.label : status;
  };

  const getPurposeLabel = (purpose) => {
    const purposeInfo = callPurposes.find(p => p.value === purpose);
    return purposeInfo ? purposeInfo.label : purpose;
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <ClockCircleOutlined />;
      case 'initiated':
        return <PlayCircleOutlined />;
      case 'completed':
        return <CheckCircleOutlined />;
      case 'failed':
        return <CloseCircleOutlined />;
      case 'cancelled':
        return <PauseCircleOutlined />;
      default:
        return <PhoneOutlined />;
    }
  };

  return (
    <div className="voice-call-management-page">
      <div className="voice-call-management-container">
        <Card className="voice-call-management-card">
          <div className="voice-call-management-header">
            <Title level={3}>
              <PhoneOutlined /> Voice Call Management
            </Title>
            <Text type="secondary">
              Manage and track voice calls made to suppliers through the procurement system
            </Text>
          </div>

          <div className="voice-call-content-wrapper">
            <div className="voice-call-controls-bar">
              <Space wrap>
                <Input
                  placeholder="Search calls..."
                  prefix={<SearchOutlined />}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  onPressEnter={(e) => handleSearch(e.target.value)}
                  style={{ width: 250 }}
                />
                <Select
                  placeholder="Filter by Status"
                  style={{ width: 150 }}
                  allowClear
                  onChange={(value) => handleFilterChange('status', value)}
                  value={filters.status}
                >
                  {callStatuses.map(status => (
                    <Option key={status.value} value={status.value}>
                      {status.label}
                    </Option>
                  ))}
                </Select>
                <Select
                  placeholder="Filter by Purpose"
                  style={{ width: 200 }}
                  allowClear
                  onChange={(value) => handleFilterChange('purpose', value)}
                  value={filters.purpose}
                >
                  {callPurposes.map(purpose => (
                    <Option key={purpose.value} value={purpose.value}>
                      {purpose.label}
                    </Option>
                  ))}
                </Select>
                <Select
                  placeholder="Filter by Supplier"
                  style={{ width: 200 }}
                  allowClear
                  onChange={(value) => handleFilterChange('supplier_id', value)}
                  value={filters.supplier_id}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {suppliers.map(supplier => (
                    <Option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </Option>
                  ))}
                </Select>
                <RangePicker
                  placeholder={['Start Date', 'End Date']}
                  onChange={(dates) => handleFilterChange('date_range', dates)}
                  value={filters.date_range}
                />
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
                  New Call Record
                </Button>
              </Space>
            </div>

            {loading ? (
              <div className="voice-call-loading-state">
                <Spin size="large" />
                <div style={{ marginTop: 16 }}>Loading voice calls...</div>
              </div>
            ) : calls.length === 0 ? (
              <div className="voice-call-empty-state">
                <Empty 
                  description={
                    <span>
                      No voice calls found. 
                      <Button type="link" onClick={handleCreate} style={{ marginLeft: 8 }}>
                        Create your first call record
                      </Button>
                    </span>
                  }
                />
              </div>
            ) : (
              <div className="voice-call-table-wrapper">
                <Table
                  dataSource={calls}
                  rowKey="id"
                  pagination={false}
                  scroll={{ x: 'max-content' }}
                  rowClassName={(record) => `call-status-${record.call_status}`}
                >
                  <Table.Column
                    title="Supplier"
                    dataIndex="supplier_name"
                    key="supplier"
                    width={200}
                    render={(text, record) => (
                      <div>
                        <strong>{text || getSupplierName(record.supplier_id)}</strong>
                        {record.contact_person && (
                          <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                            {record.contact_person}
                          </div>
                        )}
                        {record.phone && (
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {record.phone}
                          </div>
                        )}
                      </div>
                    )}
                  />
                  <Table.Column
                    title="Purpose"
                    dataIndex="call_purpose"
                    key="purpose"
                    width={150}
                    render={(text) => getPurposeLabel(text)}
                  />
                  <Table.Column
                    title="Status"
                    dataIndex="call_status"
                    key="status"
                    width={120}
                    render={(text) => (
                      <Tag color={getStatusColor(text)} icon={getStatusIcon(text)}>
                        {getStatusLabel(text)}
                      </Tag>
                    )}
                  />
                  <Table.Column
                    title="Duration"
                    dataIndex="call_duration"
                    key="duration"
                    width={100}
                    render={(seconds) => formatDuration(seconds)}
                  />
                  <Table.Column
                    title="User"
                    dataIndex="user_id"
                    key="user"
                    width={150}
                    render={(userId) => getUserName(userId)}
                  />
                  <Table.Column
                    title="Date"
                    dataIndex="created_at"
                    key="created_at"
                    width={150}
                    render={(text) => new Date(text).toLocaleDateString()}
                  />
                  <Table.Column
                    title="Notes"
                    dataIndex="call_notes"
                    key="notes"
                    width={200}
                    render={(text) => (
                      <div style={{ 
                        maxWidth: '200px', 
                        overflow: 'hidden', 
                        textOverflow: 'ellipsis', 
                        whiteSpace: 'nowrap' 
                      }}>
                        {text}
                      </div>
                    )}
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
                        <Popconfirm
                          title="Delete call record"
                          description="Are you sure you want to delete this call record?"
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
                    total={totalCalls}
                    onChange={handlePageChange}
                    showSizeChanger
                    showQuickJumper
                    showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} calls`}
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
            {editingCall ? "Edit Call Record" : "Create New Call Record"}
            <Tooltip title="Voice call records track supplier communications. Enter accurate details for proper documentation and compliance.">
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
        width={800}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          initialValues={{
            call_status: 'pending',
            call_duration: 0
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="supplier_id"
                label="Supplier"
                rules={[{ required: true, message: 'Please select a supplier' }]}
              >
                <Select 
                  placeholder="Select supplier"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {suppliers.map(supplier => (
                    <Option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="user_id"
                label="User"
                rules={[{ required: true, message: 'Please select a user' }]}
              >
                <Select 
                  placeholder="Select user"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {users.map(user => (
                    <Option key={user.id} value={user.id}>
                      {user.name} ({user.email})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="call_purpose"
                label="Call Purpose"
                rules={[{ required: true, message: 'Please select a call purpose' }]}
              >
                <Select placeholder="Select purpose">
                  {callPurposes.map(purpose => (
                    <Option key={purpose.value} value={purpose.value}>
                      {purpose.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="call_status"
                label="Status"
                rules={[{ required: true, message: 'Please select a status' }]}
              >
                <Select placeholder="Select status">
                  {callStatuses.map(status => (
                    <Option key={status.value} value={status.value}>
                      {status.label}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="contact_person"
                label="Contact Person"
              >
                <Input placeholder="Enter contact person name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="Phone Number"
              >
                <Input placeholder="Enter phone number" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="call_duration"
            label="Call Duration (seconds)"
          >
            <InputNumber 
              min={0} 
              max={14400} 
              placeholder="Enter call duration in seconds"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item
            name="call_notes"
            label="Call Notes"
          >
            <TextArea
              placeholder="Enter notes about the call content and outcomes"
              rows={4}
            />
          </Form.Item>

          <Form.Item
            name="documents"
            label="Document References"
          >
            <Select
              mode="tags"
              placeholder="Enter document IDs or URLs (press Enter after each)"
              tokenSeparators={[',']}
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Divider />

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                {editingCall ? "Update Call Record" : "Create Call Record"}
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

export default VoiceCallManagement;
