import React from 'react';
import { Tabs } from 'antd';
import DevSettings from './components/DevSettings';

const { TabPane } = Tabs;

const InformationTechnologyPage = () => {
  return (
    <div style={{ padding: 24 }}>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Dashboard" key="1">
          {/* Main dashboard content */}
        </TabPane>
        <TabPane tab="Dev Settings" key="2">
          <DevSettings />
        </TabPane>
      </Tabs>
    </div>
  );
};

export default InformationTechnologyPage;
