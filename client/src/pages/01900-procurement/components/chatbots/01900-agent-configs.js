/**
 * Agent Configurations for 01900 Procurement Page
 * Defines available agents and their configurations
 * Mirrors the structure of 00435 agent configurations
 */

// Import agent classes
import SupplierAnalysisAgent from '../agents/01900-supplier-analysis-agent.js';

// Agent configuration registry
const agentConfigs = {
  // Supplier Analysis Agent - Primary procurement analysis tool
  'supplier-analysis': {
    id: 'supplier-analysis',
    name: 'Supplier Analysis Agent',
    icon: '🏪',
    description: 'Analyze supplier data, research vendors, and provide procurement recommendations',
    className: 'SupplierAnalysisAgent',
    importPath: '../agents/01900-supplier-analysis-agent.js',
    agentClass: SupplierAnalysisAgent,
    config: {
      pageId: '01900',
      disciplineCode: 'PROCUREMENT',
      projectName: 'Construction Project',
      projectContext: 'Procurement and supplier management activities'
    },
    exampleQueries: [
      "Find suppliers for construction materials in our region",
      "Analyze vendor pricing trends for the past quarter", 
      "Research potential suppliers for specialized equipment",
      "Compare supplier ratings and performance metrics",
      "Generate supplier risk assessment report"
    ],
    capabilities: [
      'Supplier data analysis',
      'Vendor research and intelligence',
      'Procurement recommendations',
      'Risk assessment',
      'Performance metrics calculation'
    ],
    limitations: [
      'Full market intelligence API pending implementation',
      'Advanced predictive analytics not yet available',
      'Financial health assessment requires external data sources'
    ],
    chatType: 'agent-supplier-analysis',
    title: 'Supplier Analysis Assistant',
    welcomeMessage: 'I\'ll help you analyze suppliers, research vendors, and provide procurement recommendations. What supplier information do you need?',
    theme: {
      primary: '#FF6B35',
      secondary: '#FF8C42'
    }
  },

  // Report Generation Agent - Secondary reporting tool
  'report-generation': {
    id: 'report-generation',
    name: 'Report Generation Agent', 
    icon: '📊',
    description: 'Generate procurement reports and analyze spending patterns',
    className: 'ReportGenerationAgent',
    importPath: '../agents/01900-report-generation-agent.js',
    config: {
      pageId: '01900',
      disciplineCode: 'PROCUREMENT',
      projectName: 'Construction Project',
      projectContext: 'Procurement reporting and analytics'
    },
    exampleQueries: [
      "Generate monthly procurement spending report",
      "Create supplier performance dashboard",
      "Analyze quarterly procurement trends",
      "Export supplier data for compliance review",
      "Create procurement budget variance analysis"
    ],
    capabilities: [
      'Automated report generation',
      'Data visualization and dashboards',
      'Trend analysis',
      'Compliance reporting',
      'Budget analysis'
    ],
    limitations: [
      'Advanced visualization features pending implementation',
      'Real-time data integration not yet available',
      'External reporting standards require configuration'
    ],
    chatType: 'agent-report-generation',
    title: 'Report Generation Assistant',
    welcomeMessage: 'I can help you generate procurement reports and analyze spending patterns. What type of report would you like to create?',
    theme: {
      primary: '#28a745',
      secondary: '#20c997'
    }
  }
};

// Export configuration registry
export default agentConfigs;

// Export individual agent configurations for direct access
export const supplierAnalysisAgent = agentConfigs['supplier-analysis'];
export const reportGenerationAgent = agentConfigs['report-generation'];
export const marketIntelligenceAgent = agentConfigs['agent-market-intelligence'];

// Export agent types for validation
export const agentTypes = Object.keys(agentConfigs);

// Export function to get agent configuration by ID
export function getAgentConfig(agentId) {
  return agentConfigs[agentId] || null;
}

// Export function to validate agent ID
export function isValidAgent(agentId) {
  return agentTypes.includes(agentId);
}

// Export function to get all agent capabilities
export function getAllCapabilities() {
  const allCaps = new Set();
  Object.values(agentConfigs).forEach(agent => {
    if (agent.capabilities) {
      agent.capabilities.forEach(cap => allCaps.add(cap));
    }
  });
  return Array.from(allCaps);
}

// Agent configurations for dynamic chatbot rendering
export const agentConfigurations = {
  'supplier-analysis': {
    chatType: 'agent-supplier-analysis',
    title: 'Supplier Analysis Assistant',
    welcomeMessage: 'I\'ll help you analyze suppliers, research vendors, and provide procurement recommendations. What supplier information do you need?',
    exampleQueries: [
      "Find suppliers for construction materials in our region",
      "Analyze vendor pricing trends for the past quarter", 
      "Research potential suppliers for specialized equipment",
      "Compare supplier ratings and performance metrics"
    ],
    theme: {
      primary: '#FF6B35',
      secondary: '#FF8C42'
    }
  },
  'report-generation': {
    chatType: 'agent-report-generation',
    title: 'Report Generation Assistant',
    welcomeMessage: 'I can help you generate procurement reports and analyze spending patterns. What type of report would you like to create?',
    exampleQueries: [
      "Generate monthly procurement spending report",
      "Create supplier performance dashboard",
      "Analyze quarterly procurement trends"
    ],
    theme: {
      primary: '#28a745',
      secondary: '#20c997'
    }
  }
};

// State configurations for upserts and workspace states
export const stateConfigurations = {
  upsert: {
    chatType: 'upsert-procurement',
    title: 'Procurement Document Assistant',
    welcomeMessage: 'I can help you manage procurement documents. You can upload files, import from URLs, or process bulk documents. What would you like to do?',
    exampleQueries: [
      "Upload procurement documents for processing",
      "Import supplier contracts from URLs",
      "Process bulk procurement files",
      "Check document processing status"
    ],
    theme: {
      primary: '#007bff',
      secondary: '#6c757d'
    }
  },
  workspace: {
    chatType: 'workspace-procurement',
    title: 'Procurement Workspace Assistant',
    welcomeMessage: 'I can help you manage your procurement workspace. You can set up dashboards, track working procurements, and analyze procurement data. How can I assist you?',
    exampleQueries: [
      "Set up procurement dashboard configuration",
      "Track current working procurements",
      "Analyze procurement performance metrics",
      "Generate procurement comparison reports"
    ],
    theme: {
      primary: '#6f42c1',
      secondary: '#e83e8c'
    }
  }
};
