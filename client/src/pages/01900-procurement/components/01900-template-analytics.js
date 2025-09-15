// Procurement Template Analytics Dashboard
// Comprehensive analytics for template and data sheet usage

import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  DatePicker,
  Select,
  Button,
  Space,
  Typography,
  Progress,
  List,
  Tag,
  Tabs,
  Chart
} from 'antd';
import {
  BarChartOutlined,
  PieChartOutlined,
  LineChartOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  DownloadOutlined,
  FilterOutlined,
  ReloadOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { TabPane } = Tabs;

// Services
const analyticsService = {
  getUsageAnalytics: async (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) queryParams.append(key, value);
    });

    const response = await fetch(`/api/procurement-templates/analytics/usage?${queryParams}`);
    return response.json();
  },

  getPopularTemplates: async (params = {}) => {
    const queryParams = new URLSearchParams(params);
    const response = await fetch(`/api/procurement-templates/analytics/popular?${queryParams}`);
    return response.json();
  },

  getTemplateMetrics: async () => {
    const response = await fetch('/api/procurement-templates/analytics/metrics');
    return response.json();
  }
};

const TemplateAnalytics = () => {
  // State management
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState(null);
  const [organizationId, setOrganizationId] = useState(null);
  const [groupBy, setGroupBy] = useState('template');

  // Analytics data
  const [usageData, setUsageData] = useState({});
  const [popularTemplates, setPopularTemplates] = useState([]);
  const [metrics, setMetrics] = useState({
    totalTemplates: 0,
    totalDataSheets: 0,
    totalUsage: 0,
    activeUsers: 0
  });

  // Load analytics data
  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);

      const params = {};
      if (dateRange && dateRange.length === 2) {
        params.startDate = dateRange[0].format('YYYY-MM-DD');
        params.endDate = dateRange[1].format('YYYY-MM-DD');
      }
      if (organizationId) {
        params.organizationId = organizationId;
      }
      params.groupBy = groupBy;

      const [usageResult, popularResult, metricsResult] = await Promise.all([
        analyticsService.getUsageAnalytics(params),
        analyticsService.getPopularTemplates({ organizationId }),
        analyticsService.getTemplateMetrics()
      ]);

      if (usageResult.success) {
        setUsageData(usageResult.data);
      }

      if (popularResult.success) {
        setPopularTemplates(popularResult.data);
      }

      if (metricsResult.success) {
        setMetrics(metricsResult.data);
      }
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  }, [dateRange, organizationId, groupBy]);

  // Load data on mount and when filters change
  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  // Prepare chart data for usage analytics
  const getChartData = () => {
    const labels = Object.keys(usageData);
    const counts = Object.values(usageData).map(item =>
      Array.isArray(item.actions) ? item.count : item.count || 0
    );

    return {
      labels,
      datasets: [{
        label: 'Usage Count',
        data: counts,
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      }]
    };
  };

  // Prepare table data for detailed usage
  const getUsageTableData = () => {
    return Object.entries(usageData).map(([key, value]) => ({
      key,
      name: groupBy === 'template' ? (value.template_name || key) : key,
      count: value.count || 0,
      createdCount: value.actions?.['created'] || 0,
      usedCount: value.actions?.['used'] || 0,
      viewedCount: value.actions?.['viewed'] || 0,
      exportedCount: value.actions?.['exported'] || 0
    }));
  };

  // Columns for usage table
  const usageTableColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      render: (name, record) => (
        <Space>
          {groupBy === 'template' && <FileTextOutlined />}
          {groupBy === 'category' && <DatabaseOutlined />}
          {groupBy === 'action' && <BarChartOutlined />}
          <Text strong>{name}</Text>
        </Space>
      )
    },
    {
      title: 'Total Usage',
      dataIndex: 'count',
      key: 'count',
      sorter: (a, b) => a.count - b.count,
      render: (count) => <Text strong>{count.toLocaleString()}</Text>
    },
    {
      title: 'Created',
      dataIndex: 'createdCount',
      key: 'createdCount',
      render: (count) => <Tag color="green">{count}</Tag>
    },
    {
      title: 'Used',
      dataIndex: 'usedCount',
      key: 'usedCount',
      render: (count) => <Tag color="blue">{count}</Tag>
    },
    {
      title: 'Viewed',
      dataIndex: 'viewedCount',
      key: 'viewedCount',
      render: (count) => <Tag color="orange">{count}</Tag>
    },
    {
      title: 'Exported',
      dataIndex: 'exportedCount',
      key: 'exportedCount',
      render: (count) => <Tag color="purple">{count}</Tag>
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* Header */}
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>Template Analytics Dashboard</Title>
            <Text type="secondary">
              Comprehensive analytics for procurement templates and data sheets
            </Text>
          </Col>
          <Col>
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={loadAnalytics}
                loading={loading}
              >
                Refresh
              </Button>
              <Button icon={<DownloadOutlined />}>
                Export Report
              </Button>
            </Space>
          </Col>
        </Row>

        {/* Filters */}
        <Card size="small">
          <Row gutter={16} align="middle">
            <Col>
              <Text strong>Date Range:</Text>
            </Col>
            <Col>
              <RangePicker
                value={dateRange}
                onChange={setDateRange}
                format="YYYY-MM-DD"
              />
            </Col>
            <Col>
              <Text strong>Organization:</Text>
            </Col>
            <Col>
              <Select
                placeholder="All Organizations"
                style={{ width: 200 }}
                allowClear
                value={organizationId}
                onChange={setOrganizationId}
              >
                <Option value="all">All Organizations</Option>
                {/* Add dynamic organization options */}
              </Select>
            </Col>
            <Col>
              <Text strong>Group By:</Text>
            </Col>
            <Col>
              <Select
                style={{ width: 150 }}
                value={groupBy}
                onChange={setGroupBy}
              >
                <Option value="template">Template</Option>
                <Option value="category">Category</Option>
                <Option value="action">Action Type</Option>
              </Select>
            </Col>
          </Row>
        </Card>

        {/* Key Metrics */}
        <Row gutter={16}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Templates"
                value={metrics.totalTemplates}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Data Sheets"
                value={metrics.totalDataSheets}
                prefix={<DatabaseOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Usage"
                value={metrics.totalUsage}
                prefix={<BarChartOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Active Users"
                value={metrics.activeUsers}
                prefix={<LineChartOutlined />}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Analytics Tabs */}
        <Card>
          <Tabs defaultActiveKey="usage" type="card">
            <TabPane
              tab={
                <span>
                  <BarChartOutlined />
                  Usage Analytics
                </span>
              }
              key="usage"
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Card title="Usage Distribution" size="small">
                    {/* Placeholder for chart */}
                    <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Text type="secondary">Chart visualization would go here</Text>
                    </div>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="Top Activities" size="small">
                    <List
                      size="small"
                      dataSource={Object.entries(usageData).slice(0, 5)}
                      renderItem={([key, value]) => (
                        <List.Item>
                          <Space>
                            <Text>{key}</Text>
                            <Tag>{value.count} uses</Tag>
                          </Space>
                        </List.Item>
                      )}
                    />
                  </Card>
                </Col>
              </Row>
            </TabPane>

            <TabPane
              tab={
                <span>
                  <PieChartOutlined />
                  Popular Templates
                </span>
              }
              key="popular"
            >
              <Card title="Most Used Templates" size="small">
                <List
                  dataSource={popularTemplates}
                  renderItem={(template, index) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={<Text strong>#{index + 1}</Text>}
                        title={template.template_name}
                        description={
                          <Space>
                            <Tag>{template.template_type}</Tag>
                            <Text>{template.use_count} uses</Text>
                            <Tag color={
                              template.approval_status === 'approved' ? 'green' :
                              template.approval_status === 'pending' ? 'orange' : 'default'
                            }>
                              {template.approval_status}
                            </Tag>
                          </Space>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>
            </TabPane>

            <TabPane
              tab={
                <span>
                  <DatabaseOutlined />
                  Detailed Usage
                </span>
              }
              key="detailed"
            >
              <Card title="Detailed Usage Table" size="small">
                <Table
                  columns={usageTableColumns}
                  dataSource={getUsageTableData()}
                  loading={loading}
                  pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} records`
                  }}
                  size="small"
                />
              </Card>
            </TabPane>
          </Tabs>
        </Card>

        {/* Additional Insights */}
        <Row gutter={16}>
          <Col span={12}>
            <Card title="Category Distribution" size="small">
              <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Text type="secondary">Category distribution chart</Text>
              </div>
            </Card>
          </Col>
          <Col span={12}>
            <Card title="Template Health" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Text>Approved Templates</Text>
                  <Progress percent={75} size="small" status="success" />
                </div>
                <div>
                  <Text>Pending Approval</Text>
                  <Progress percent={15} size="small" status="active" />
                </div>
                <div>
                  <Text>Draft Templates</Text>
                  <Progress percent={10} size="small" />
                </div>
              </Space>
            </Card>
          </Col>
        </Row>
      </Space>
    </div>
  );
};

export default TemplateAnalytics;
