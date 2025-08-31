// Comprehensive fallback data for accordion when API is not available
export const masterTemplate = [
  {
    id: 'accordion-button-00100',
    title: 'Home',
    display_order: 100,
    links: [
      { title: 'Home', url: '/' },
      { title: 'All Documents', url: '/all-documents' },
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
      { title: 'All Documents', url: '/all-documents' },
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
      { title: 'All Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-00825': {
        id: 'subsection-00825',
        title: 'Architectural',
        links: [
          { title: 'Architectural', url: '/architectural' },
          { title: 'All Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00850': {
        id: 'subsection-00850',
        title: 'Civil Engineering',
        links: [
          { title: 'Civil Engineering', url: '/civil-engineering' },
          { title: 'All Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00860': {
        id: 'subsection-00860',
        title: 'Electrical Engineering',
        links: [
          { title: 'Electrical Engineering', url: '/electrical-engineering' },
          { title: 'All Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00870': {
        id: 'subsection-00870',
        title: 'Mechanical Engineering',
        links: [
          { title: 'Mechanical Engineering', url: '/mechanical-engineering' },
          { title: 'All Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ],
        subsections: {
          'subsection-00871': {
            id: 'subsection-00871',
            title: 'Process Engineering',
            links: [
              { title: 'Process Engineering', url: '/process-engineering' },
              { title: 'All Documents', url: '/all-documents' },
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
          { title: 'All Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00882': {
        id: 'subsection-00882',
        title: 'Director Construction',
        links: [
          { title: 'Director Construction', url: '/director-construction' },
          { title: 'All Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-00884': {
        id: 'subsection-00884',
        title: 'Director Engineering',
        links: [
          { title: 'Director Engineering', url: '/director-engineering' },
          { title: 'All Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      }
    }
  },
  {
    id: 'accordion-button-00900',
    title: 'Document Control',
    display_order: 900,
    links: [
      { title: 'Document Control', url: '/document-control' },
      { title: 'All Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01000',
    title: 'Environmental',
    display_order: 1000,
    links: [
      { title: 'Environmental', url: '/environmental' },
      { title: 'All Documents', url: '/all-documents' },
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
      { title: 'All Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' },
      { title: 'Financial Dashboard', url: '/financial-dashboard' },
      { title: 'Financial Management', url: '/financial-management' },
      { title: 'Petty Cash Management', url: '/petty-cash' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-01500',
    title: 'Human Resources',
    display_order: 1500,
    links: [
      { title: 'Human Resources', url: '/01500-human-resources' },
      { title: 'CV Processing', url: '/01500-human-resources#cv-processing' },
      { title: 'Final Onboarding', url: '/01500-human-resources#final-onboarding' },
      { title: 'All Documents', url: '/all-documents' },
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
      { title: 'All Documents', url: '/all-documents' },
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
      { title: 'All Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' },
      { title: 'Supplier Directory', url: '/supplier-directory' },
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
      { title: 'All Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-02025': {
        id: 'subsection-02025',
        title: 'Quantity Surveying',
        links: [
          { title: 'Quantity Surveying', url: '/quantity-surveying' },
          { title: 'All Documents', url: '/all-documents' },
          { title: 'Email Management', url: '/email-management' }
        ]
      },
      'subsection-02035': {
        id: 'subsection-02035',
        title: 'Scheduling',
        links: [
          { title: 'Scheduling', url: '/scheduling' },
          { title: 'All Documents', url: '/all-documents' },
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
      { title: 'All Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  },
  {
    id: 'accordion-button-02400',
    title: 'Safety',
    display_order: 2400,
    links: [
      { title: 'Safety', url: '/safety' },
      { title: 'All Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {}
  }
];
