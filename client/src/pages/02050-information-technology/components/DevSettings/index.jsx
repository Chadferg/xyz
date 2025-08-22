import React from 'react';
import { Card, Typography, Tabs } from 'antd';
import LoaderTemplatesTable from './LoaderTemplatesTable';
import PageManagement from '../../components/02050-page-management';
import LangChainSettingsConfig from '../LangChainSettingsConfig';

const { Title } = Typography;
const { TabPane } = Tabs;

const DevSettings = () => {
  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Developer Settings</Title>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Document Loader Templates" key="1">
          <Card>
            <LoaderTemplatesTable />
          </Card>
        </TabPane>
        <TabPane tab="Page Management" key="2">
          <Card>
            <PageManagement />
          </Card>
        </TabPane>
        <TabPane tab="LangChain Settings" key="3">
          <Card>
            <LangChainSettingsConfig />
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default DevSettings;
