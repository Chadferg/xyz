import React, { useEffect, useState } from 'react';
import { Table, Tag, Space, Typography } from 'antd';
import documentStoreService from '../../../../services/documentStoreService';

const { Text } = Typography;

const LoaderTemplatesTable = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const stores = await documentStoreService.getDocumentStores();
        const allTemplates = stores.flatMap(store => {
          return (store.loaders || [])
            .filter(loader => 
              loader.name.toLowerCase().endsWith('file') || 
              loader.name === 'Plain Text loader'
            )
            .map(loader => ({
              ...loader,
              storeName: store.name,
              storeId: store.id,
              key: `${store.id}-${loader.name}`
            }));
        });
        setTemplates(allTemplates);
      } catch (error) {
        console.error('Error fetching loader templates:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, []);

  const columns = [
    {
      title: 'Loader Name',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'Document Store',
      dataIndex: 'storeName',
      key: 'storeName',
    },
    {
      title: 'Type',
      dataIndex: 'name',
      key: 'type',
      render: (name) => {
        if (name === 'Plain Text loader') return <Tag color="blue">Plain Text</Tag>;
        const type = name.split(' ')[0]; // Extract first word as type
        return <Tag color="green">{type}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <a>Apply</a>
          <a>Configure</a>
        </Space>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={templates}
      loading={loading}
      pagination={false}
      bordered
      title={() => <Text strong>Loader Templates</Text>}
    />
  );
};

export default LoaderTemplatesTable;
