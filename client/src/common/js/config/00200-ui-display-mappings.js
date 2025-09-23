export const sectionMappings = {
  // Define sectors and their numerical ranges
  sectors: {
    global: { id: "global", title: "Global", rangeStart: 0, rangeEnd: 199 },
    epcm: {
      id: "epcm",
      title: "Engineering Procurement Construction Management",
      rangeStart: 200,
      rangeEnd: 9999,
    },
    epc: {
      id: "epc",
      title: "Engineering Procurement Construction",
      rangeStart: 10000,
      rangeEnd: 19999,
    },
    contractor: {
      id: "contractor",
      title: "Contractor",
      rangeStart: 20000,
      rangeEnd: 29999,
    },
    judicial: {
      id: "judicial",
      title: "Judicial",
      rangeStart: 30000,
      rangeEnd: 39999,
    },
  },

  // Home section (Global range: 00000-00199) - Always first
  "accordion-button-00100": {
    title: "Home",
    optionId: 1,
    links: ["00100-home.html"],
    subsections: {},
    sector: "global",
    allowedOrganizations: ["Simandou", "PropAI", "Organisations - EPCM"], // Available to all organizations
  },

  // Administration section (Global range: 00000-00199)
  "accordion-button-00102": {
    title: "Administration",
    optionId: 2,
    links: [
      "00102-administration.html",
      "00200-all-documents.html",
      "03010-email-management.html",
      "/timesheet", // Updated to use React component
      "/travel-arrangements", // Updated to use React component
    ],
    subsections: {},
    sector: "global",
    allowedOrganizations: ["Simandou", "PropAI", "Organisations - EPCM"],
  },

  // Commercial section (EPCM range: 00200-09999)
  "accordion-button-00200": {
    title: "Commercial",
    optionId: 3,
    links: [
      "00200-commercial.html",
      "00200-all-documents.html",
      "03010-email-management.html",
    ],
    subsections: {},
    sector: "epcm",
    allowedOrganizations: ["Organisations - EPCM", "Organizations - All"], // Template page for EPCM
  },

  // Construction Management section (EPCM range: 00200-09999)
  "accordion-button-00300": {
    title: "Construction mgmt",
    optionId: 4,
    links: [
      "00300-construction.html",
      "00200-all-documents.html",
      "03010-email-management.html",
    ],
    subsections: {},
    sector: "epcm",
    allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
  },

  // Contracts section with subsections (EPCM range: 00200-09999)
  "accordion-button-00400": {
    title: "Contracts",
    optionId: 5,
    subsections: {
      "accordion-button-00425": {
        title: "Pre-award",
        optionId: 501,
        links: [
          "00425-contracts-pre-award.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        subsections: {},
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00435": {
        title: "Post-award",
        optionId: 502,
        links: [
          "00435-contracts-post-award.html",
          "00595-contracts-documents.html",
          "00597-contracts-team-chat.html",
        ],
        subsections: {},
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
    },
    sector: "epcm",
    allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
  },

  // Design section with engineering subsections (EPCM range: 00200-09999)
  "accordion-button-00800": {
    title: "Design",
    optionId: 6,
    subsections: {
      "accordion-button-00825": {
        title: "Architectural",
        optionId: 601,
        links: [
          "00825-architectural.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        subsections: {},
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00835": {
        title: "Chemical engineering",
        optionId: 602,
        links: [
          "00835-chemical-engineering.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        subsections: {},
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00850": {
        title: "Civil engineering",
        optionId: 603,
        links: [
          "00850-civil-engineering.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        subsections: {},
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00860": {
        title: "Electrical engineering",
        optionId: 604,
        links: [
          "00860-electrical-engineering.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        subsections: {},
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00870": {
        title: "Mechanical engineering",
        optionId: 605,
        links: [
          "00870-mechanical-engineering.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        subsections: {},
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
    },
    sector: "epcm",
    allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
  },

  // Developer section (EPCM range: 00200-09999)
  "accordion-button-00872": {
    title: "Developer",
    optionId: 872,
    subsections: {
      "accordion-button-00872-developer": {
        title: "Developer",
        optionId: 87200,
        links: [
          "00872-developer.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00875-sales-subsection": {
        title: "Sales",
        optionId: 87202,
        links: [
          "00875-sales.html",
          "00875-sales-tender-management.html",
          "00875-sales-tender-monitoring.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
    },
    sector: "epcm",
    allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
  },

  // Sales section with tender management (EPCM range: 00200-09999) - as subsection under Developer

  // Directors section with subsections (EPCM range: 00200-09999)
  "accordion-button-00876": {
    title: "Directors",
    optionId: 70,
    subsections: {
      "accordion-button-00880": {
        title: "Board of Directors",
        optionId: 701,
        links: [
          "00880-board-of-directors.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00882": {
        title: "Director: Construction",
        optionId: 702,
        links: [
          "00882-director-construction.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00883": {
        title: "Director: Contracts",
        optionId: 703,
        links: [
          "00883-director-contracts.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00884": {
        title: "Director: Engineering",
        optionId: 704,
        links: [
          "00884-director-engineering.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00884-1": {
        title: "Director: Finance",
        optionId: 705,
        links: [
          "00884-1-director-finance.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00885": {
        title: "Director: HSE",
        optionId: 706,
        links: [
          "00885-director-hse.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00886": {
        title: "Director: Logistics",
        optionId: 707,
        links: [
          "00886-director-logistics.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00888": {
        title: "Director: Procurement",
        optionId: 708,
        links: [
          "00888-director-procurement.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00890": {
        title: "Director: Projects",
        optionId: 709,
        links: [
          "00890-director-projects.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
      "accordion-button-00895": {
        title: "Director: Project",
        optionId: 710,
        links: [
          "00895-director-project.html",
          "00200-all-documents.html",
          "03010-email-management.html",
        ],
        sector: "epcm",
        allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
      },
    },
    sector: "epcm",
    allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
  },

  // Document Control section (EPCM range: 00200-09999)
  "accordion-button-00900": {
    title: "Document control",
    optionId: 8,
    links: [
      "00200-all-documents.html",
      "00200-all-documents.html", // Duplicate, keep for now
      "03010-email-management.html",
    ],
    subsections: {},
    sector: "epcm",
    allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
  },

  // Finance section (EPCM range: 00200-09999)
  "accordion-button-01200": {
    title: "Finance",
    optionId: 9,
    links: [
      "01200-finance.html",
      "/financial-dashboard", // New financial dashboard page
      "00200-all-documents.html",
      "03010-email-management.html",
    ],
    subsections: {},
    sector: "epcm",
    allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
  },

  // Information Technology section (Contractor range: 20000-29999)
  "accordion-button-02050": {
    title: "Information Technology",
    optionId: 15,
    links: [
      "02050-information-technology.html",
      "00200-all-documents.html",
      "03010-email-management.html",
    ],
    subsections: {
      "accordion-button-02050-dev-settings": {
        title: "Developer settings",
        optionId: 1501,
        links: [
          "02050-chatbots.html",
          "00170-modal-management.html",
          "02050-image-theme-settings.html",
          "information-technology/sector-management",
          "information-technology/prompts-management",
          "00165-ui-settings.html",
          "02050-information-technology", // Updated to use the main IT page which now includes Page Management
        ],
        sector: "global",
        allowedOrganizations: ["Simandou", "PropAI", "Organisations - EPCM"],
      },
      "accordion-button-02050-user-settings": {
        title: "User settings",
        optionId: 1502,
        links: [
          "00175-password-reset.html",
          "00155-user-management.html",
          "00150-user-signup.html",
          "information-technology/external-api-settings",
        ],
        sector: "global",
        allowedOrganizations: ["Simandou", "PropAI", "Organisations - EPCM"],
      },
    },
    sector: "contractor",
    allowedOrganizations: ["Simandou", "PropAI"],
  },

  // Procurement section (EPCM range: 00200-09999)
  "accordion-button-01900": {
    title: "Procurement",
    optionId: 10,
    links: [
      "01900-procurement.html",
      "00200-all-documents.html",
      "03010-email-management.html",
      "/supplier-directory", // Supplier Directory link
      "/tender-management", // Tender Management link
    ],
    subsections: {},
    sector: "epcm",
    allowedOrganizations: ["Organisations - EPCM", "Organizations - All"],
  },

  // Settings section (Global)
  "accordion-settings": {
    title: "Settings",
    optionId: 165,
    order: 400,
    sector: "global",
    allowedOrganizations: ["Simandou", "PropAI", "Organisations - EPCM"],
    links: ["00165-user-settings.html"],
    subsections: {
      "accordion-personal-preferences": {
        title: "Personal Preferences",
        optionId: 167,
        order: 167,
        links: ["00165-settings/partials/00165-01-personal-preferences.html"],
      },
      "accordion-display-settings": {
        title: "Display Settings",
        optionId: 168,
        order: 168,
        links: ["00165-settings/partials/00165-02-display-settings.html"],
      },
      "accordion-notification-settings": {
        title: "Notifications",
        optionId: 169,
        order: 169,
        links: ["00165-settings/partials/00165-03-notifications.html"],
      },
    },
  },
};

// LLM Document Type Mappings
export const llmDocumentTypeMappings = {
  contract: {
    analysisTypes: ["ocr", "document_analysis", "metadata_extraction"],
    defaultAnalysisType: "document_analysis",
    supportedFormats: ["pdf", "docx"],
    defaultLoader: "pdf",
  },
  invoice: {
    analysisTypes: ["ocr", "data_extraction"],
    defaultAnalysisType: "ocr",
    supportedFormats: ["pdf", "jpg", "png"],
    defaultLoader: "pdf",
  },
  report: {
    analysisTypes: ["document_analysis", "summarization"],
    defaultAnalysisType: "document_analysis",
    supportedFormats: ["pdf", "docx", "pptx"],
    defaultLoader: "docx",
  },
  specification: {
    analysisTypes: ["document_analysis", "metadata_extraction"],
    defaultAnalysisType: "document_analysis",
    supportedFormats: ["pdf", "docx", "json"],
    defaultLoader: "pdf",
  },
  drawing: {
    analysisTypes: ["ocr", "image_analysis"],
    defaultAnalysisType: "ocr",
    supportedFormats: ["pdf", "jpg", "png", "dwg"],
    defaultLoader: "pdf",
  },
  email: {
    analysisTypes: ["document_analysis", "classification"],
    defaultAnalysisType: "document_analysis",
    supportedFormats: ["eml", "msg", "json"],
    defaultLoader: "json",
  },
  presentation: {
    analysisTypes: ["document_analysis", "summarization"],
    defaultAnalysisType: "document_analysis",
    supportedFormats: ["pptx", "pdf"],
    defaultLoader: "pptx",
  },
  json_data: {
    analysisTypes: ["data_extraction", "validation"],
    defaultAnalysisType: "data_extraction",
    supportedFormats: ["json"],
    defaultLoader: "json",
  },
};

// Default LLM Configurations
export const defaultLLMConfigurations = [
  {
    id: "default-openai",
    name: "Primary OpenAI",
    provider: "OpenAI",
    model: "gpt-4-turbo",
    status: "active",
    purposes: ["general", "document-analysis", "content-generation"],
    documentTypes: [
      { document_type: "contract", analysis_type: "document_analysis" },
      { document_type: "invoice", analysis_type: "ocr" },
    ],
    usage: "1,200 requests",
    lastUsed: "2025-10-06",
  },
  {
    id: "backup-anthropic",
    name: "Backup Claude",
    provider: "Anthropic",
    model: "claude-3-sonnet",
    status: "standby",
    purposes: ["general", "backup"],
    documentTypes: [],
    usage: "490 requests",
    lastUsed: "2025-10-01",
  },
  {
    id: "mistral-large",
    name: "Mistral Large",
    provider: "Mistral",
    model: "mistral-large",
    status: "active",
    purposes: ["translation", "summarization"],
    documentTypes: [
      { document_type: "report", analysis_type: "document_analysis" },
      { document_type: "presentation", analysis_type: "document_analysis" },
    ],
    usage: "850 requests",
    lastUsed: "2025-10-05",
  },
  {
    id: "google-gemini",
    name: "Google Gemini Pro",
    provider: "Google",
    model: "gemini-pro",
    status: "active",
    purposes: ["data-extraction", "code-assistance"],
    documentTypes: [
      { document_type: "specification", analysis_type: "document_analysis" },
      { document_type: "email", analysis_type: "document_analysis" },
    ],
    usage: "620 requests",
    lastUsed: "2025-10-04",
  },
  {
    id: "llama-enterprise",
    name: "Llama 2 Enterprise",
    provider: "Meta",
    model: "llama-2-70b",
    status: "standby",
    purposes: ["general", "backup"],
    documentTypes: [],
    usage: "320 requests",
    lastUsed: "2025-09-28",
  },
  {
    id: "cohere-command",
    name: "Cohere Command",
    provider: "Cohere",
    model: "command-r-plus",
    status: "active",
    purposes: ["chatbot", "customer-support"],
    documentTypes: [],
    usage: "1,050 requests",
    lastUsed: "2025-10-06",
  },
];
