import React from 'react';
import { Card, Typography } from 'antd';
import LoaderTemplatesTable from './LoaderTemplatesTable';

const { Title } = Typography;

const DevSettings = () => {
  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Developer Settings</Title>
      <Card 
        title="Document Loader Templates" 
        style={{ marginBottom: 24 }}
      >
        <LoaderTemplatesTable />
      </Card>
    </div>
  );
};

export default DevSettings;
