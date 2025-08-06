export const sectionMappings = {
  'accordion-home': {
    title: 'Home',
    optionId: 100,
    order: 100, // Lowest order number ensures it appears first
    sector: 'shared',
    allowedOrganizations: ['all'],
    links: ['00100-home/00100-home.html']
  },
  'accordion-document-control': {
    title: 'Document Control',
    optionId: 900,
    order: 200,
    sector: 'shared',
    allowedOrganizations: ['all'],
    links: [
      '00900-document-control.html',
      { url: '0200-all-documents', title: 'Document Management Hub', component: 'ModernAllDocumentsPage' },
      '03010-email-management.html',
      '00900-document-numbering.html',
      '00900-path-generation.html',
      { url: '00900-entities-active', title: 'Active Entities' }
    ],
    subsections: {}
  },
  'accordion-information-technology': {
    title: 'Information Technology',
    optionId: 2050,
    order: 300,
    sector: 'shared',
    allowedOrganizations: ['all'],
    links: [
      '02050-information-technology.html'
    ],
    subsections: {
      'accordion-ai-services': {
        title: 'AI Services',
        optionId: 1501,
        order: 1501,
        links: [
          { url: '00165-llm-settings.html', title: 'LLM Settings' },
          { url: '00165-langchain-settings.html', title: 'LangChain' },
          '02050-information-technology/02050-ocr-settings.html'
        ]
      },
      'accordion-development-tools': {
        title: 'Developer Tools',
        optionId: 1502,
        order: 1502,
        links: [
          { url: '00165-page-settings.html', title: 'Pages' },
          '00170-modal-management.html'
        ]
      },
      'accordion-it-operations': {
        title: 'IT Operations',
        optionId: 1503,
        order: 1503,
        links: [
          '02050-chatbots.html',
          '02050-image-theme-settings.html'
        ]
      },
      'accordion-user-management': {
        title: 'User Management',
        optionId: 1504,
        order: 1504,
        links: [
          '00155-user-management.html'
        ]
      },
      'accordion-sector-management': {
        title: 'Sector Management',
        optionId: 1505,
        order: 1505,
        links: [
          '02050-sector-management.html'
        ]
      }
    }
  },
  'accordion-settings': {
    title: 'Settings',
    optionId: 165,
    order: 400,
    sector: 'shared',
    allowedOrganizations: ['all'],
    links: [
      '00165-user-settings.html'
    ],
    subsections: {
      'accordion-personal-preferences': {
        title: 'Personal Preferences',
        optionId: 167,
        order: 167,
        links: ['00165-settings/partials/00165-01-personal-preferences.html']
      },
      'accordion-display-settings': {
        title: 'Display Settings',
        optionId: 168,
        order: 168,
        links: ['00165-settings/partials/00165-02-display-settings.html']
      },
      'accordion-notification-settings': {
        title: 'Notifications',
        optionId: 169,
        order: 169,
        links: ['00165-settings/partials/00165-03-notifications.html']
      }
    },
    // Add this to make Settings appear under IT as well
    appearsInSections: ['accordion-information-technology']
  },
  // Business-specific sections removed - now managed in database
};

// LLM Document Type Mappings
export const llmDocumentTypeMappings = {
  contract: {
    analysisTypes: ['ocr', 'document_analysis', 'metadata_extraction'],
    defaultAnalysisType: 'document_analysis',
    supportedFormats: ['pdf', 'docx'],
    defaultLoader: 'pdf'
  },
  invoice: {
    analysisTypes: ['ocr', 'data_extraction'],
    defaultAnalysisType: 'ocr',
    supportedFormats: ['pdf', 'jpg', 'png'],
    defaultLoader: 'pdf'
  },
  report: {
    analysisTypes: ['document_analysis', 'summarization'],
    defaultAnalysisType: 'document_analysis',
    supportedFormats: ['pdf', 'docx', 'pptx'],
    defaultLoader: 'docx'
  },
  specification: {
    analysisTypes: ['document_analysis', 'metadata_extraction'],
    defaultAnalysisType: 'document_analysis',
    supportedFormats: ['pdf', 'docx', 'json'],
    defaultLoader: 'pdf'
  },
  drawing: {
    analysisTypes: ['ocr', 'image_analysis'],
    defaultAnalysisType: 'ocr',
    supportedFormats: ['pdf', 'jpg', 'png', 'dwg'],
    defaultLoader: 'pdf'
  },
  email: {
    analysisTypes: ['document_analysis', 'classification'],
    defaultAnalysisType: 'document_analysis',
    supportedFormats: ['eml', 'msg', 'json'],
    defaultLoader: 'json'
  },
  presentation: {
    analysisTypes: ['document_analysis', 'summarization'],
    defaultAnalysisType: 'document_analysis',
    supportedFormats: ['pptx', 'pdf'],
    defaultLoader: 'pptx'
  },
  json_data: {
    analysisTypes: ['data_extraction', 'validation'],
    defaultAnalysisType: 'data_extraction',
    supportedFormats: ['json'],
    defaultLoader: 'json'
  }
};

// Default LLM Configurations
export const defaultLLMConfigurations = [
  {
    id: 'default-openai',
    name: 'Primary OpenAI',
    provider: 'OpenAI',
    model: 'gpt-4-turbo',
    status: 'active',
    purposes: ['general', 'document-analysis', 'content-generation'],
    documentTypes: [
      { document_type: 'contract', analysis_type: 'document_analysis' },
      { document_type: 'invoice', analysis_type: 'ocr' }
    ],
    usage: '1,200 requests',
    lastUsed: '2025-10-06'
  },
  {
    id: 'backup-anthropic',
    name: 'Backup Claude',
    provider: 'Anthropic',
    model: 'claude-3-sonnet',
    status: 'standby',
    purposes: ['general', 'backup'],
    documentTypes: [],
    usage: '490 requests',
    lastUsed: '2025-10-01'
  },
  {
    id: 'mistral-large',
    name: 'Mistral Large',
    provider: 'Mistral',
    model: 'mistral-large',
    status: 'active',
    purposes: ['translation', 'summarization'],
    documentTypes: [
      { document_type: 'report', analysis_type: 'document_analysis' },
      { document_type: 'presentation', analysis_type: 'document_analysis' }
    ],
    usage: '850 requests',
    lastUsed: '2025-10-05'
  },
  {
    id: 'google-gemini',
    name: 'Google Gemini Pro',
    provider: 'Google',
    model: 'gemini-pro',
    status: 'active',
    purposes: ['data-extraction', 'code-assistance'],
    documentTypes: [
      { document_type: 'specification', analysis_type: 'document_analysis' },
      { document_type: 'email', analysis_type: 'document_analysis' }
    ],
    usage: '620 requests',
    lastUsed: '2025-10-04'
  },
  {
    id: 'llama-enterprise',
    name: 'Llama 2 Enterprise',
    provider: 'Meta',
    model: 'llama-2-70b',
    status: 'standby',
    purposes: ['general', 'backup'],
    documentTypes: [],
    usage: '320 requests',
    lastUsed: '2025-09-28'
  },
  {
    id: 'cohere-command',
    name: 'Cohere Command',
    provider: 'Cohere',
    model: 'command-r-plus',
    status: 'active',
    purposes: ['chatbot', 'customer-support'],
    documentTypes: [],
    usage: '1,050 requests',
    lastUsed: '2025-10-06'
  }
];
