import React from 'react';
import { Card, Typography, Tabs } from 'antd';
import LoaderTemplatesTable from './LoaderTemplatesTable';
import PageManagement from '../../components/02050-page-management';
import LangChainSettingsConfig from '../LangChainSettingsConfig';
import PromptsManagement from './PromptsManagement';
import './DevSettings.css';

const { Title } = Typography;
const { TabPane } = Tabs;

const DevSettings = () => {
  return (
    <div className="dev-settings-page-wrapper">
      <div className="dev-settings-container">
        <Card className="dev-settings-card">
          <Card.Meta 
            title={
              <div className="dev-settings-header" style={{ padding: '16px', margin: '-16px -16px 16px -16px' }}>
                <Title level={3} style={{ margin: 0, color: '#000000 !important' }}>
                  Developer Settings
                </Title>
              </div>
            } 
          />
          
          <Tabs defaultActiveKey="1" className="dev-settings-tabs">
            <TabPane tab="Document Loader Templates" key="1">
              <Card style={{ background: 'transparent', border: 'none', boxShadow: 'none' }}>
                <LoaderTemplatesTable />
              </Card>
            </TabPane>
            <TabPane tab="Page Management" key="2">
              <Card style={{ background: 'transparent', border: 'none', boxShadow: 'none' }}>
                <PageManagement />
              </Card>
            </TabPane>
            <TabPane tab="LangChain Settings" key="3">
              <Card style={{ background: 'transparent', border: 'none', boxShadow: 'none' }}>
                <LangChainSettingsConfig />
              </Card>
            </TabPane>
            <TabPane tab="Prompts Management" key="4">
              <div className="prompts-management-wrapper">
                <PromptsManagement />
              </div>
            </TabPane>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default DevSettings;
