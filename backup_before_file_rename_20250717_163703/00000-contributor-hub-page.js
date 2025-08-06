import React, { useState } from 'react';
import { useModal } from '@components/modal/hooks/0170-useModal';
import { useAuth } from '@components/auth/hooks/0170-useAuth';
import './00000-contributor-hub-page.css';

const ContributorHubPage = () => {
  const { user } = useAuth();
  const { openModal } = useModal();
  const [selectedContributor, setSelectedContributor] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');

  const contributors = [
    { name: 'chad', displayName: 'Chad', agentTypes: ['legal', 'financial', 'risk', 'test', 'compliance', 'security'] }
  ];

  const documentationFiles = [
    { name: 'CONTRIBUTOR_GUIDELINES.md', description: 'Structure requirements and naming conventions' },
    { name: 'CONTRIBUTOR_TASK_SWITCHER.md', description: 'Task switching and build commands' },
    { name: 'CHAD_ONBOARDING_CHECKLIST.md', description: 'Quick start guide for new contributors' },
    { name: 'LANGCHAIN_FLOWISE_SETUP.md', description: 'Multi-tool agent architecture' }
  ];

  const tools = [
    { name: 'task-switcher.sh', description: 'One command for all tasks' },
    { name: 'validate-contributor-structure.sh', description: 'Structure validation tool' },
    { name: 'build_and_serve.sh', description: 'Build and serve functionality' }
  ];

  const handleCreateBranch = () => {
    if (!selectedContributor || !selectedAgent) {
      alert('Please select both contributor and agent type');
      return;
    }

    const branchName = `${selectedContributor}-00435-${selectedAgent}`;
    openModal('A-00000-01-001-create-branch', {
      branchName,
      contributor: selectedContributor,
      agentType: selectedAgent,
      pageType: 'contributor-hub'
    });
  };

  const handleDownloadFile = (filename) => {
    // Simulate file download
    const fileContent = getFileContent(filename);
    const blob = new Blob([fileContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getFileContent = (filename) => {
    // This would fetch actual file content from server
    return `# ${filename}\n\nContent for ${filename} would be downloaded here...`;
  };

  return (
    <div className="contributor-hub-page">
      <header className="page-header">
        <h1>🎯 Contributor Development Hub</h1>
        <p>Centralized resources for 00435 agent development</p>
      </header>

      <div className="contributor-grid">
        {/* Contributor Selection */}
        <section className="contributor-section">
          <h2>👥 Select Contributor</h2>
          <div className="contributor-cards">
            {contributors.map(contributor => (
              <div 
                key={contributor.name} 
                className={`contributor-card ${selectedContributor === contributor.name ? 'selected' : ''}`}
                onClick={() => setSelectedContributor(contributor.name)}
              >
                <h3>{contributor.displayName}</h3>
                <p>Agent Types: {contributor.agentTypes.join(', ')}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Agent Type Selection */}
        <section className="agent-section">
          <h2>🤖 Select Agent Type</h2>
          <div className="agent-types">
            {selectedContributor && contributors
              .find(c => c.name === selectedContributor)?.agentTypes
              .map(agentType => (
                <button
                  key={agentType}
                  className={`agent-button ${selectedAgent === agentType ? 'selected' : ''}`}
                  onClick={() => setSelectedAgent(agentType)}
                >
                  {agentType}
                </button>
              ))}
          </div>
        </section>

        {/* Branch Creation */}
        <section className="branch-section">
          <h2>🌿 Branch Management</h2>
          <div className="branch-controls">
            <button 
              className="create-branch-btn"
              onClick={handleCreateBranch}
              disabled={!selectedContributor || !selectedAgent}
            >
              Create {selectedContributor}-00435-{selectedAgent} Branch
            </button>
          </div>
        </section>

        {/* Documentation */}
        <section className="documentation-section">
          <h2>📚 Documentation</h2>
          <div className="documentation-grid">
            {documentationFiles.map(file => (
              <div key={file.name} className="documentation-card">
                <h3>{file.name}</h3>
                <p>{file.description}</p>
                <button 
                  className="download-btn"
                  onClick={() => handleDownloadFile(file.name)}
                >
                  📥 Download
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Tools */}
        <section className="tools-section">
          <h2>🛠️ Development Tools</h2>
          <div className="tools-grid">
            {tools.map(tool => (
              <div key={tool.name} className="tool-card">
                <h3>{tool.name}</h3>
                <p>{tool.description}</p>
                <button 
                  className="download-btn"
                  onClick={() => handleDownloadFile(tool.name)}
                >
                  📥 Download
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="quick-actions">
          <h2>⚡ Quick Actions</h2>
          <div className="action-buttons">
            <button 
              className="action-btn"
              onClick={() => window.open('/api/contributor/validate', '_blank')}
            >
              🔍 Validate Structure
            </button>
            <button 
              className="action-btn"
              onClick={() => window.open('/api/contributor/switch-task', '_blank')}
            >
              🔄 Switch Task
            </button>
            <button 
              className="action-btn"
              onClick={() => window.open('/api/contributor/build', '_blank')}
            >
              🔨 Build & Serve
            </button>
          </div>
        </section>
      </div>

      <footer className="page-footer">
        <p>💡 Use the task switcher: ./task-switcher.sh</p>
        <p>📋 Validate structure: ./scripts/validate-contributor-structure.sh [name] [type]</p>
      </footer>
    </div>
  );
};

export default ContributorHubPage;
