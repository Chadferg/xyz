// 01900-agent-configs.js - Chatbot configurations for Procurement page

export const agentConfigurations = {
  'supplier-analysis': {
    chatType: 'SupplierAnalysisChat',
    title: 'Supplier Analysis Chat',
    welcomeMessage: 'I can help you analyze supplier information, evaluate their capabilities, and provide insights for procurement decisions.',
    exampleQueries: [
      'What factors should I consider when evaluating suppliers?',
      'How do I verify supplier credentials and track record?',
      'Can you help analyze this supplier proposal?',
      'What are common risks in supplier selection?'
    ],
    theme: {
      primary: '#0056b3',
      secondary: '#6c757d',
      accent: '#ffc107',
      background: 'white',
      border: '#dee2e6',
      text: '#333',
      welcome: '#8B4513'
    }
  },
  'report-generation': {
    chatType: 'ProcurementReportChat',
    title: 'Procurement Report Chat',
    welcomeMessage: 'I can assist with generating procurement reports, analyzing tender data, and creating compliance documentation.',
    exampleQueries: [
      'Can you generate a monthly procurement summary?',
      'How do I create a supplier evaluation report?',
      'What are the key procurement metrics I should track?',
      'Help me prepare for a procurement audit'
    ],
    theme: {
      primary: '#0056b3',
      secondary: '#6c757d',
      accent: '#ffc107',
      background: 'white',
      border: '#dee2e6',
      text: '#333',
      welcome: '#8B4513'
    }
  }
};

export const stateConfigurations = {
  upsert: {
    chatType: 'DocumentUpsertChat',
    title: 'Document Upload Chat',
    welcomeMessage: 'I help you with uploading and processing procurement documents, extracting information, and integrating with your database.',
    exampleQueries: [
      'How do I upload supplier documents?',
      'Can you extract information from this tender document?',
      'Help me categorize these procurement files',
      'What documents do I need for this tender process?'
    ],
    theme: {
      primary: '#28a745',
      secondary: '#6c757d',
      accent: '#ffc107',
      background: 'white',
      border: '#dee2e6',
      text: '#333',
      welcome: '#8B4513'
    },
    enableDocumentCount: true
  },
  workspace: {
    chatType: 'ProcurementWorkspaceChat',
    title: 'Procurement Workspace Chat',
    welcomeMessage: 'Welcome to your procurement workspace. I can help you manage supplier relationships, track procurement projects, and optimize your processes.',
    exampleQueries: [
      'Help me set up a new supplier profile',
      'What procurement projects do I have active?',
      'Can you show me supplier performance metrics?',
      'Help me prepare a procurement strategy'
    ],
    theme: {
      primary: '#0056b3',
      secondary: '#6c757d',
      accent: '#ffc107',
      background: 'white',
      border: '#dee2e6',
      text: '#333',
      welcome: '#8B4513'
    }
  }
};
