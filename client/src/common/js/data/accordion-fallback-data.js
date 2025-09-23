// Comprehensive fallback data for accordion when API is not available
export const masterTemplate = [
  {
    id: 'accordion-button-00100',
    title: 'Home',
    display_order: 100,
    links: [
      { title: 'Home', url: '/' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-00300',
    title: 'Construction',
    display_order: 300,
    links: [
      { title: 'Construction', url: '/construction' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-00800',
    title: 'Design',
    display_order: 800,
    links: [
      { title: 'Design', url: '/design' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-00825': {
        id: 'subsection-00825',
        title: 'Architectural',
        links: [
          { title: 'Architectural', url: '/architectural' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00850': {
        id: 'subsection-00850',
        title: 'Civil Engineering',
        links: [
          { title: 'Civil Engineering', url: '/civil-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00860': {
        id: 'subsection-00860',
        title: 'Electrical Engineering',
        links: [
          { title: 'Electrical Engineering', url: '/electrical-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00870': {
        id: 'subsection-00870',
        title: 'Mechanical Engineering',
        links: [
          { title: 'Mechanical Engineering', url: '/mechanical-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ],
        subsections: {
          'subsection-00871': {
            id: 'subsection-00871',
            title: 'Process Engineering',
            links: [
              { title: 'Process Engineering', url: '/process-engineering' },
              { title: 'Documents', url: '/all-documents' },
              { title: 'Email Management', url: '/email-management' }
            ]
          }
        }
      }
    }
  },
  {
    id: 'accordion-button-00876',
    title: 'Directors',
    display_order: 876,
    links: [],
    subsections: {
      'subsection-00880': {
        id: 'subsection-00880',
        title: 'Board of Directors',
        links: [
          { title: 'Board of Directors', url: '/board-of-directors' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00882': {
        id: 'subsection-00882',
        title: 'Director Construction',
        links: [
          { title: 'Director Construction', url: '/director-construction' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00884': {
        id: 'subsection-00884',
        title: 'Director Engineering',
        links: [
          { title: 'Director Engineering', url: '/director-engineering' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-00900',
    title: 'Document Control',
    display_order: 900,
    sector: 'global',
    links: [
      { title: 'Document Control', url: '/document-control' },
      { title: 'Document Approval', url: '/01300-document-approval' },
      { title: 'Document Management ', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' },
      { title: 'Version Management', url: '/document-version-management' }

    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01000',
    title: 'Environmental',
    display_order: 1000,
    links: [
      { title: 'Environmental', url: '/environmental' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01200',
    title: 'Finance',
    display_order: 1200,
    links: [
      { title: 'Finance', url: '/finance' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' },
      { title: 'Financial Dashboard', url: '/financial-dashboard' },
      { title: 'Financial Management', url: '/financial-management' },
      { title: 'Petty Cash Management', url: '/petty-cash' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01300',
    title: 'Governance',
    display_order: 1300,
    sector: 'global',
    links: [
      { title: 'Governance', url: '/governance' },
      { title: 'Form Creation', url: '/form-creation' },
      { title: 'Approval Workflow Builder', url: '/01300-approval-workflow-builder' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01700',
    title: 'Logistics',
    display_order: 1700,
    links: [
      { title: 'Logistics', url: '/logistics' },
      { title: 'Logistics Tracking', url: '/logistics-tracking' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01900',
    title: 'Procurement',
    display_order: 1900,
    links: [
      { title: 'Procurement', url: '/procurement' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' },
      { title: 'Supplier Directory', url: '/supplier-directory' },
      {
        title: 'Procurement Platform',
        url: 'https://construct-ai-platform.onrender.com',
        description: 'Enterprise Procurement Platform (E-Signature & Document Management)',
        icon: 'shopping_cart',
        isExternal: true,
        requiredPermissions: ['procurement_read'],
        sector: 'procurement',
        page_prefix: '01900',
        highlight: true,
        target: '_blank',
        secureAccess: true
      },
      {
        title: 'Scope of Work Generation',
        url: '/scope-of-work',
        icon: 'assignment',
        requiredPermissions: ['procurement_write']
      }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-02000',
    title: 'Project Controls',
    display_order: 2000,
    links: [
      { title: 'Project Controls', url: '/project-controls' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-02025': {
        id: 'subsection-02025',
        title: 'Quantity Surveying',
        links: [
          { title: 'Quantity Surveying', url: '/quantity-surveying' },
          { title: 'Drawing Management', url: '/drawing-measurements' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-02035': {
        id: 'subsection-02035',
        title: 'Scheduling',
        links: [
          { title: 'Scheduling', url: '/scheduling' },
          { title: 'Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-02050',
    title: 'Information Technology',
    display_order: 1550,
    links: [
      { title: 'Information Technology', url: '/information-technology' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-02051': {
        id: 'subsection-02051',
        title: 'Developer settings',
        links: [
          { title: 'Chatbot management', url: '/chatbot-management' },
          { title: 'Contributor hub', url: '/contributor-hub' },
          { title: 'UI settings', url: '/ui-settings' },
          { title: 'Modal Management', url: '/modal-management' },
          { title: 'Accordion Management', url: '/accordion-management' },
          { title: 'Prompts Management', url: '/information-technology/prompts-management' },
          { title: 'Voice Call Management', url: '/information-technology/voice-call-management' },
          { title: 'Pages Management', url: '/pages/02050-page-management' }
        ]
      },
      'subsection-02052': {
        id: 'subsection-02052',
        title: 'User settings',
        links: [
          { title: 'Password reset', url: '/password-reset' },
          { title: 'Pages', url: '/pages' },
          { title: 'UserManagement', url: '/user-management' },
          { title: 'User signup', url: '/user-signup' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-02400',
    title: 'Safety',
    display_order: 2400,
    links: [
      { title: 'Safety', url: '/safety' },
      { title: 'Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  }
];
