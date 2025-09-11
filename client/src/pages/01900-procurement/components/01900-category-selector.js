// Procurement Category Selector Component
// Hierarchical category browsing with data sheet integration

import React, { useState, useEffect, useCallback } from 'react';
import {
  Tree,
  Input,
  Button,
  Card,
  List,
  Tag,
  Divider,
  Typography,
  Space,
  Breadcrumb,
  Alert,
  Modal,
  Form,
  Select
} from 'antd';
import {
  SearchOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  LinkOutlined,
  PlusOutlined,
  EyeOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

// Services
const procurementService = {
  getCategoryHierarchy: async () => {
    const response = await fetch('/api/procurement-templates/categories/hierarchy');
    return response.json();
  },

  getDataSheetsForCategory: async (categoryCode) => {
    const response = await fetch(`/api/procurement-templates/data-sheets/${categoryCode}`);
    return response.json();
  },

  getTemplatesForCategory: async (categoryCode) => {
    const response = await fetch(`/api/procurement-templates?level3Code=${categoryCode}&limit=50`);
    return response.json();
  },

  validateCategoryCode: async (code) => {
    const response = await fetch('/api/procurement-templates/categories/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    return response.json();
  }
};

const CategorySelector = ({
  onCategorySelect,
  onTemplateSelect,
  onDataSheetSelect,
  showDataSheets = true,
  showTemplates = true,
  multipleSelection = false,
  selectedCategories = [],
  selectedTemplates = [],
  selectedDataSheets = []
}) => {
  // State management
  const [categoryTree, setCategoryTree] = useState([]);
  const [categoryFlat, setCategoryFlat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategoryInfo, setSelectedCategoryInfo] = useState(null);
  const [availableTemplates, setAvailableTemplates] = useState([]);
  const [availableDataSheets, setAvailableDataSheets] = useState([]);
  const [filteredTree, setFilteredTree] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedKeys, setExpandedKeys] = useState(['A', 'B', 'C']);

  // Load category hierarchy
  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      const result = await procurementService.getCategoryHierarchy();

      if (result.success) {
        const treeData = transformCategoriesToTree(result.data);
        setCategoryTree(treeData);
        setFilteredTree(treeData);
        setCategoryFlat(flattenCategories(result.data));
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Transform flat category data to tree structure
  const transformCategoriesToTree = (categories) => {
    const level1Map = {};

    categories.forEach(cat => {
      const level1Code = cat.level1_code;

      if (!level1Map[level1Code]) {
        level1Map[level1Code] = {
          title: `${level1Code} - ${cat.level1_name}`,
          key: level1Code,
          children: [],
          categoryInfo: {
            type: 'level1',
            code: level1Code,
            name: cat.level1_name,
            nameFr: cat.level1_name_fr
          }
        };
      }

      // Add level 2 if exists
      if (cat.level2_code) {
        const level1 = level1Map[level1Code];
        let level2Node = level1.children.find(child => child.key === cat.level2_code);

        if (!level2Node) {
          level2Node = {
            title: `${cat.level2_code} - ${cat.level2_name}`,
            key: cat.level2_code,
            children: [],
            categoryInfo: {
              type: 'level2',
              code: cat.level2_code,
              name: cat.level2_name,
              nameFr: cat.level2_name_fr,
              level1Code: level1Code
            }
          };
          level1.children.push(level2Node);
        }

        // Add level 3 if exists
        if (cat.level3_code) {
          let level3Node = level2Node.children.find(child => child.key === cat.level3_code);

          if (!level3Node) {
            level3Node = {
              title: `${cat.level3_code} - ${cat.level3_name}`,
              key: cat.level3_code,
              isLeaf: true,
              categoryInfo: {
                type: 'level3',
                code: cat.level3_code,
                name: cat.level3_name,
                nameFr: cat.level3_name_fr,
                level1Code: level1Code,
                level2Code: cat.level2_code
              }
            };
            level2Node.children.push(level3Node);
          }
        }
      }
    });

    return Object.values(level1Map);
  };

  // Flatten categories for search
  const flattenCategories = (categories) => {
    const flat = [];
    categories.forEach(cat => {
      if (cat.level1_code) {
        flat.push({
          ...cat,
          searchText: `${cat.level1_code} ${cat.level1_name} ${cat.level1_name_fr || ''}`.toLowerCase()
        });
      }
      if (cat.level2_code) {
        flat.push({
          ...cat,
          level1_code: cat.level1_code,
          level1_name: cat.level1_name,
          searchText: `${cat.level2_code} ${cat.level2_name} ${cat.level2_name_fr || ''}`.toLowerCase()
        });
      }
      if (cat.level3_code) {
        flat.push({
          ...cat,
          searchText: `${cat.level3_code} ${cat.level3_name} ${cat.level3_name_fr || ''}`.toLowerCase()
        });
      }
    });
    return flat;
  };

  // Load initial data
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Handle category selection
  const handleCategorySelect = async (selectedKeys, { selected, selectedNodes }) => {
    if (selected && selectedNodes.length > 0) {
      const node = selectedNodes[0];
      const categoryInfo = node.categoryInfo;

      setSelectedCategoryInfo(categoryInfo);

      // Load templates and data sheets for this category
      if (categoryInfo.type === 'level3' && categoryInfo.code) {
        await loadTemplatesForCategory(categoryInfo.code);
        await loadDataSheetsForCategory(categoryInfo.code);
      }

      onCategorySelect && onCategorySelect(categoryInfo);
    }
  };

  // Load templates for category
  const loadTemplatesForCategory = async (categoryCode) => {
    try {
      const result = await procurementService.getTemplatesForCategory(categoryCode);
      if (result.success) {
        setAvailableTemplates(result.data);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  // Load data sheets for category
  const loadDataSheetsForCategory = async (categoryCode) => {
    try {
      const result = await procurementService.getDataSheetsForCategory(categoryCode);
      if (result.success) {
        setAvailableDataSheets(result.data);
      }
    } catch (error) {
      console.error('Error loading data sheets:', error);
    }
  };

  // Search functionality
  useEffect(() => {
    if (!searchTerm) {
      setFilteredTree(categoryTree);
      return;
    }

    const filtered = categoryFlat
      .filter(cat => cat.searchText.includes(searchTerm.toLowerCase()))
      .reduce((acc, cat) => {
        // Build tree structure for filtered results
        const level1Key = cat.level1_code;
        if (!acc[level1Key]) {
          acc[level1Key] = {
            title: `${level1Key} - ${cat.level1_name}`,
            key: level1Key,
            children: []
          };
        }

        if (cat.level3_code || cat.level2_code) {
          // Add to children if matches
          const childKey = cat.level3_code || cat.level2_code;
          const childTitle = `${childKey} - ${cat.level3_name || cat.level2_name}`;
          acc[level1Key].children.push({
            title: childTitle,
            key: childKey,
            isLeaf: !!cat.level3_code,
            categoryInfo: {
              code: cat.level3_code || cat.level2_code,
              name: cat.level3_name || cat.level2_name
            }
          });
        }

        return acc;
      }, {});

    setFilteredTree(Object.values(filtered));
  }, [searchTerm, categoryFlat, categoryTree]);

  // Breadcrumb generation
  const getBreadcrumbItems = () => {
    if (!selectedCategoryInfo) return [];

    const items = [];

    if (selectedCategoryInfo.level1Code) {
      const level1 = categoryFlat.find(cat =>
        cat.level1_code === selectedCategoryInfo.level1Code &&
        !cat.level2_code
      );
      if (level1) {
        items.push({ title: `${level1.level1_code} - ${level1.level1_name}` });
      }
    }

    if (selectedCategoryInfo.level2Code) {
      const level2 = categoryFlat.find(cat =>
        cat.level2_code === selectedCategoryInfo.level2Code
      );
      if (level2) {
        items.push({ title: `${level2.level2_code} - ${level2.level2_name}` });
      }
    }

    if (selectedCategoryInfo.code && selectedCategoryInfo.type === 'level3') {
      items.push({ title: `${selectedCategoryInfo.code} - ${selectedCategoryInfo.name}` });
    }

    return items;
  };

  // Template selection handler
  const handleTemplateSelect = (template) => {
    onTemplateSelect && onTemplateSelect(template);
  };

  // Data sheet selection handler
  const handleDataSheetSelect = (dataSheet) => {
    onDataSheetSelect && onDataSheetSelect(dataSheet);
  };

  return (
    <div style={{ display: 'flex', height: '600px', gap: '16px' }}>
      {/* Category Tree */}
      <Card
        title="Procurement Categories"
        size="small"
        style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        <Space direction="vertical" style={{ marginBottom: '16px', width: '100%' }}>
          <Input
            placeholder="Search categories..."
            prefix={<SearchOutlined />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </Space>

        <div style={{ flex: 1, overflow: 'auto' }}>
          <Tree
            treeData={filteredTree}
            onSelect={handleCategorySelect}
            expandedKeys={expandedKeys}
            onExpand={setExpandedKeys}
            selectedKeys={selectedCategoryInfo ? [selectedCategoryInfo.code] : []}
            defaultExpandAll={false}
          />
        </div>
      </Card>

      {/* Selection Details */}
      <Card
        title="Selection Details"
        size="small"
        style={{ flex: 2, display: 'flex', flexDirection: 'column' }}
      >
        {!selectedCategoryInfo ? (
          <Alert
            message="No Category Selected"
            description="Please select a category from the tree to view available templates and data sheets."
            type="info"
            showIcon
            style={{ margin: '24px 0' }}
          />
        ) : (
          <>
            {/* Breadcrumb */}
            <Breadcrumb style={{ marginBottom: '16px' }}>
              {getBreadcrumbItems().map((item, index) => (
                <Breadcrumb.Item key={index}>{item.title}</Breadcrumb.Item>
              ))}
            </Breadcrumb>

            {/* Category Info */}
            <div style={{ marginBottom: '24px' }}>
              <Space direction="vertical">
                <Title level={4}>
                  {selectedCategoryInfo.name}
                  <Text type="secondary" style={{ marginLeft: '8px' }}>
                    ({selectedCategoryInfo.code})
                  </Text>
                </Title>
                {selectedCategoryInfo.nameFr && (
                  <Text type="secondary">{selectedCategoryInfo.nameFr}</Text>
                )}
              </Space>
            </div>

            <Divider />

            {/* Available Templates */}
            {showTemplates && (
              <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <Title level={5}>
                    <FileTextOutlined style={{ marginRight: '8px' }} />
                    Available Templates
                  </Title>
                  <Badge count={availableTemplates.length} />
                </div>

                {availableTemplates.length > 0 ? (
                  <List
                    size="small"
                    dataSource={availableTemplates}
                    renderItem={(template) => (
                      <List.Item
                        actions={[
                          <Button
                            type="link"
                            size="small"
                            onClick={() => handleTemplateSelect(template)}
                          >
                            Select
                          </Button>
                        ]}
                      >
                        <List.Item.Meta
                          title={template.template_name}
                          description={
                            <Space>
                              <Tag>{template.template_type}</Tag>
                              <Text type="secondary">v{template.version}</Text>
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
                    style={{ maxHeight: '200px', overflow: 'auto' }}
                  />
                ) : (
                  <Text type="secondary">No templates available for this category</Text>
                )}
              </div>
            )}

            <Divider />

            {/* Available Data Sheets */}
            {showDataSheets && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <Title level={5}>
                    <DatabaseOutlined style={{ marginRight: '8px' }} />
                    Available Data Sheets
                  </Title>
                  <Badge count={availableDataSheets.length} />
                </div>

                {availableDataSheets.length > 0 ? (
                  <List
                    size="small"
                    dataSource={availableDataSheets}
                    renderItem={(dataSheet) => (
                      <List.Item
                        actions={[
                          <Button
                            type="link"
                            size="small"
                            onClick={() => handleDataSheetSelect(dataSheet)}
                          >
                            Select
                          </Button>
                        ]}
                      >
                        <List.Item.Meta
                          title={dataSheet.spec_name}
                          description={
                            <Space>
                              <Tag>{dataSheet.spec_type}</Tag>
                              <Text type="secondary">Rev {dataSheet.revision_number}</Text>
                              {dataSheet.expiry_date && (
                                <Text type="danger">
                                  Expires: {new Date(dataSheet.expiry_date).toLocaleDateString()}
                                </Text>
                              )}
                            </Space>
                          }
                        />
                      </List.Item>
                    )}
                    style={{ maxHeight: '200px', overflow: 'auto' }}
                  />
                ) : (
                  <Text type="secondary">No data sheets available for this category</Text>
                )}
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
};

export default CategorySelector;
