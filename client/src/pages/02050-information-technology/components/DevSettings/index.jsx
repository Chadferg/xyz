import React, { useState } from 'react';
import { Card, Button, Row, Col, Typography, Divider } from 'antd';
import { 
  SettingOutlined, 
  DatabaseOutlined, 
  ApiOutlined,
  HomeOutlined,
  PhoneOutlined
} from '@ant-design/icons';
import PromptsManagement from './PromptsManagement';
import ExternalApiSettings from './ExternalApiSettings';
import VoiceCallManagement from './VoiceCallManagement';

const { Title, Text } = Typography;

const DevSettingsIndex = () => {
  const [activeSection, setActiveSection] = useState('home');

  const renderContent = () => {
    switch (activeSection) {
      case 'prompts':
        return <PromptsManagement />;
      case 'external-apis':
        return <ExternalApiSettings />;
      case 'voice-calls':
        return <VoiceCallManagement />;
      default:
        return (
          <div style={{ padding: '20px', textAlign: 'center' }}>
            <Title level={4}>Developer Settings Dashboard</Title>
            <Text type="secondary">
              Welcome to the Developer Settings section. Use the navigation buttons above to access different configuration areas.
            </Text>
            <Divider />
            <Row gutter={[16, 16]} justify="center">
              <Col xs={24} sm={12} md={8}>
                <Card 
                  hoverable
                  onClick={() => setActiveSection('prompts')}
                  style={{ textAlign: 'center', height: '150px' }}
                >
                  <DatabaseOutlined style={{ fontSize: '32px', color: '#1890ff', marginBottom: '12px' }} />
                  <Title level={5}>Prompts Management</Title>
                  <Text type="secondary">Manage AI prompts and templates</Text>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Card 
                  hoverable
                  onClick={() => setActiveSection('external-apis')}
                  style={{ textAlign: 'center', height: '150px' }}
                >
                  <ApiOutlined style={{ fontSize: '32px', color: '#52c41a', marginBottom: '12px' }} />
                  <Title level={5}>External APIs</Title>
                  <Text type="secondary">Configure external API connections</Text>
                </Card>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Card 
                  hoverable
                  onClick={() => setActiveSection('voice-calls')}
                  style={{ textAlign: 'center', height: '150px' }}
                >
                  <PhoneOutlined style={{ fontSize: '32px', color: '#722ed1', marginBottom: '12px' }} />
                  <Title level={5}>Voice Call Management</Title>
                  <Text type="secondary">Manage supplier voice call records</Text>
                </Card>
              </Col>
            </Row>
          </div>
        );
    }
  };

  return (
    <div>
      {/* Navigation Bar */}
      <div style={{ marginBottom: '20px', borderBottom: '1px solid #f0f0f0', paddingBottom: '12px' }}>
        <Button.Group>
          <Button 
            type={activeSection === 'home' ? 'primary' : 'default'}
            icon={<HomeOutlined />}
            onClick={() => setActiveSection('home')}
          >
            Dashboard
          </Button>
          <Button 
            type={activeSection === 'prompts' ? 'primary' : 'default'}
            icon={<DatabaseOutlined />}
            onClick={() => setActiveSection('prompts')}
          >
            Prompts Management
          </Button>
          <Button 
            type={activeSection === 'external-apis' ? 'primary' : 'default'}
            icon={<ApiOutlined />}
            onClick={() => setActiveSection('external-apis')}
          >
            External APIs
          </Button>
          <Button 
            type={activeSection === 'voice-calls' ? 'primary' : 'default'}
            icon={<PhoneOutlined />}
            onClick={() => setActiveSection('voice-calls')}
          >
            Voice Calls
          </Button>
        </Button.Group>
      </div>

      {/* Content Area */}
      {renderContent()}
    </div>
  );
};

export default DevSettingsIndex;
