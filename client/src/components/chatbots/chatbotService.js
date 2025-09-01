import React from "react";
import ChatbotBase from "./base/ChatbotBase.js";
import "./base/chatbot-base.css";

/**
 * Chatbot Service Factory
 * Creates appropriate chatbot components based on type and configuration
 * Replaces Flowise with custom LangChain implementation
 */
class ChatbotService {
  /**
   * Create a chatbot component based on type and discipline
   * @param {string} chatType - Chat type ('document', 'workspace', 'agent', 'upsert')
   * @param {object} config - Chatbot configuration
   * @returns {React.Component} Chatbot component
   */
  static createChatbot(chatType, config = {}) {
    const {
      pageId,
      disciplineCode,
      userId,
      ...otherConfig
    } = config;

    // Validate required props
    if (!pageId || !disciplineCode || !userId) {
      console.error('ChatbotService: pageId, disciplineCode and userId are required');
      return null;
    }

    // Get discipline-specific configuration
    const disciplineConfig = this.getDisciplineConfig(disciplineCode);
    
    // Get chat type specific configuration
    const chatTypeConfig = this.getChatTypeConfig(chatType, disciplineCode);

    // Merge configurations
    const finalConfig = {
      ...disciplineConfig,
      ...chatTypeConfig,
      ...otherConfig,
      pageId,
      disciplineCode,
      userId,
      chatType
    };

    return <ChatbotBase {...finalConfig} />;
  }

  /**
   * Get discipline-specific configuration
   * @param {string} disciplineCode - Discipline code (e.g., '00435', '02250')
   * @returns {object} Discipline configuration
   */
  static getDisciplineConfig(disciplineCode) {
    const disciplineConfigs = {
      '00435': { // Contracts
        theme: {
          primary: "#FF8C00",
          secondary: "#FFA500",
          accent: "#FF4500",
          background: "#FFF8F0",
          border: "#FFE8CC",
          text: "#333",
          welcome: "#8B4513"
        },
        disciplineName: "Contracts",
        className: "chatbot-contracts"
      },
      '02250': { // Quality Control
        theme: {
          primary: "#4CAF50",
          secondary: "#66BB6A",
          accent: "#388E3C",
          background: "#F1F8E9",
          border: "#C8E6C9",
          text: "#333",
          welcome: "#2E7D32"
        },
        disciplineName: "Quality Control",
        className: "chatbot-quality-control"
      },
      '01700': { // Logistics
        theme: {
          primary: "#FFFFFF",
          secondary: "#FFFFFF",
          accent: "#FFFFFF",
          background: "#FFFFFF",
          border: "#FFFFFF",
          text: "#333",
          welcome: "#FFFFFF"
        },
        disciplineName: "Logistics",
        className: "chatbot-logistics"
      },
      '02500': { // Security
        theme: {
          primary: "#F44336",
          secondary: "#EF5350",
          accent: "#D32F2F",
          background: "#FFEBEE",
          border: "#FFCDD2",
          text: "#333",
          welcome: "#C62828"
        },
        disciplineName: "Security",
        className: "chatbot-security"
      },
      '00872': { // Developer
        theme: {
          primary: "#9C27B0",
          secondary: "#AB47BC",
          accent: "#7B1FA2",
          background: "#F3E5F5",
          border: "#E1BEE7",
          text: "#333",
          welcome: "#6A1B9A"
        },
        disciplineName: "Developer",
        className: "chatbot-developer"
      },
      '02050': { // Information Technology
        theme: {
          primary: "#607D8B",
          secondary: "#78909C",
          accent: "#455A64",
          background: "#ECEFF1",
          border: "#CFD8DC",
          text: "#333",
          welcome: "#37474F"
        },
        disciplineName: "Information Technology",
        className: "chatbot-information-technology"
      },
      '01900': { // Procurement
        theme: {
          primary: "#FF8C00",
          secondary: "#FFA500",
          accent: "#FF4500",
          background: "#FFF8F0",
          border: "#FFE8CC",
          text: "#333",
          welcome: "#8B4513"
        },
        disciplineName: "Procurement",
        className: "chatbot-contracts"
      },
      '01800': { // Operations & Maintenance
        theme: {
          primary: "#FF8C00",
          secondary: "#FFA500",
          accent: "#FF4500",
          background: "#FFF8F0",
          border: "#FFE8CC",
          text: "#333",
          welcome: "#8B4513"
        },
        disciplineName: "Operations & Maintenance",
        className: "chatbot-maintenance"
      }
    };

    return disciplineConfigs[disciplineCode] || disciplineConfigs['00435']; // Default to contracts
  }

  /**
   * Get chat type specific configuration with custom welcome messages
   * @param {string} chatType - Chat type
   * @param {string} disciplineCode - Discipline code
   * @returns {object} Chat type configuration
   */
  static getChatTypeConfig(chatType, disciplineCode) {
    const disciplineName = this.getDisciplineConfig(disciplineCode).disciplineName;
    
    // Get discipline-specific welcome messages and placeholders
    const customMessages = this.getCustomMessages(disciplineCode, chatType);
    
    const chatTypeConfigs = {
      document: {
        title: `${disciplineName} Documents`,
        welcomeTitle: `Welcome to ${disciplineName} Document Chat!`,
        welcomeMessage: customMessages.welcomeMessage || `Ask me anything about your ${disciplineName.toLowerCase()} documents. I can help you find information, summarize content, and answer questions about your uploaded files.`,
        placeholder: customMessages.placeholder || `Ask about your ${disciplineName.toLowerCase()} documents...`,
        exampleQueries: [
          "What documents were uploaded today?",
          "Find documents about important terms",
          "Summarize the latest document",
          "Show me all contracts from this month"
        ],
        enableCitations: true,
        enableDocumentCount: true,
        enableConversationHistory: true
      },
      workspace: {
        title: `${disciplineName} Workspace`,
        welcomeTitle: `Welcome to ${disciplineName} Workspace!`,
        welcomeMessage: customMessages.welcomeMessage || `I'm here to help with your ${disciplineName.toLowerCase()} workspace tasks. Ask me about processes, procedures, or general assistance.`,
        placeholder: customMessages.placeholder || `Ask about ${disciplineName.toLowerCase()}...`,
        exampleQueries: [
          "What are the current processes?",
          "Help me with workflow procedures",
          "Show me recent activities",
          "What tasks need attention?"
        ],
        enableCitations: false,
        enableDocumentCount: false,
        enableConversationHistory: true
      },
      agent: {
        title: `${disciplineName} Agent`,
        welcomeTitle: `Welcome to ${disciplineName} Agent Assistant!`,
        welcomeMessage: customMessages.welcomeMessage || `I'm your ${disciplineName.toLowerCase()} agent assistant. I can help you with tasks, provide guidance, and assist with decision-making.`,
        placeholder: customMessages.placeholder || `Ask the agent for assistance...`,
        exampleQueries: [
          "Help me with this task",
          "What should I do next?",
          "Provide guidance on this issue",
          "Analyze this situation"
        ],
        enableCitations: false,
        enableDocumentCount: false,
        enableConversationHistory: true
      },
      upsert: {
        title: `${disciplineName} Data Entry`,
        welcomeTitle: `Welcome to ${disciplineName} Data Entry Assistant!`,
        welcomeMessage: customMessages.welcomeMessage || `I can help you with data entry, updates, and information management for ${disciplineName.toLowerCase()}.`,
        placeholder: customMessages.placeholder || `Provide text or URLs to upsert...`,
        exampleQueries: [
          "Help me add new information",
          "How do I update this record?",
          "What data is required?",
          "Validate this information"
        ],
        enableCitations: false,
        enableDocumentCount: false,
        enableConversationHistory: true
      }
    };

    return chatTypeConfigs[chatType] || chatTypeConfigs.document;
  }

  /**
   * Get custom welcome messages and placeholders
   * @param {string} disciplineCode - Discipline code
   * @param {string} chatType - Chat type
   * @returns {object} Custom messages
   */
  static getCustomMessages(disciplineCode, chatType) {
    const flowiseMessages = {
      // Contracts Post-Award (00435)
      '00435': {
        workspace: {
          welcomeMessage: "Hello! This is the Contracts Post-Award Workspace chatbot.",
          placeholder: "Ask about contracts post-award..."
        },
        upsert: {
          welcomeMessage: "Hello! This is the Contracts Post-Award Upsert chatbot.",
          placeholder: "Provide text or URLs to upsert..."
        },
        agent: {
          welcomeMessage: "Hello! This is the Contracts Post-Award Agent chatbot.",
          placeholder: "Ask the agent for assistance..."
        }
      },
      // Contracts Pre-Award (00425)
      '00425': {
        workspace: {
          welcomeMessage: "Welcome to the Contracts Pre-Award Workspace chatbot. How can I assist with pre-award activities today?",
          placeholder: "Ask about tender documents, bidder queries, evaluation criteria, etc."
        },
        upsert: {
          welcomeMessage: "Welcome to the Contracts Pre-Award Upsert chatbot. How can I help with data entry or updates for pre-award contracts?",
          placeholder: "Ask about adding bidder information, updating tender status, etc."
        },
        agent: {
          welcomeMessage: "Welcome to the Contracts Pre-Award Agent chatbot. Ask me anything about pre-award contract processes.",
          placeholder: "Ask about negotiation strategies, risk analysis, compliance checks, etc."
        }
      },
      // Architectural (00825)
      '00825': {
        workspace: {
          welcomeMessage: "Welcome to the Architectural Workspace chatbot. How can I assist with architectural design and planning today?",
          placeholder: "Ask about design standards, drawing reviews, material specifications, etc."
        },
        upsert: {
          welcomeMessage: "Welcome to the Architectural Upsert chatbot. How can I help with data entry or updates for architectural designs?",
          placeholder: "Ask about adding design revisions, updating drawing logs, etc."
        },
        agent: {
          welcomeMessage: "Welcome to the Architectural Agent chatbot. Ask me anything about architectural principles or design processes.",
          placeholder: "Ask about building codes, sustainable design, spatial planning, etc."
        }
      },
      // Chemical Engineering (00835)
      '00835': {
        workspace: {
          welcomeMessage: "Welcome to the Chemical Engineering Workspace chatbot. How can I assist with process design and analysis today?",
          placeholder: "Ask about process simulations, material balances, safety protocols, etc."
        },
        upsert: {
          welcomeMessage: "Welcome to the Chemical Engineering Upsert chatbot. How can I help with data entry or updates for chemical processes?",
          placeholder: "Ask about adding simulation results, updating process parameters, etc."
        },
        agent: {
          welcomeMessage: "Welcome to the Chemical Engineering Agent chatbot. Ask me anything about chemical engineering principles or process optimization.",
          placeholder: "Ask about reaction kinetics, thermodynamics, process control, etc."
        }
      },
      // Civil Engineering (00850)
      '00850': {
        workspace: {
          welcomeMessage: "Welcome to the Civil Engineering Workspace chatbot. How can I assist with infrastructure design and analysis today?",
          placeholder: "Ask about structural analysis, site surveys, material testing, etc."
        },
        upsert: {
          welcomeMessage: "Welcome to the Civil Engineering Upsert chatbot. How can I help with data entry or updates for civil projects?",
          placeholder: "Ask about adding survey data, updating structural reports, etc."
        },
        agent: {
          welcomeMessage: "Welcome to the Civil Engineering Agent chatbot. Ask me anything about civil engineering principles or project management.",
          placeholder: "Ask about structural integrity, geotechnical surveys, construction methods, etc."
        }
      },
      // Electrical Engineering (00860)
      '00860': {
        workspace: {
          welcomeMessage: "Welcome to the Electrical Engineering Workspace chatbot. How can I assist with electrical systems design and analysis today?",
          placeholder: "Ask about circuit design, power distribution, control systems, etc."
        },
        upsert: {
          welcomeMessage: "Welcome to the Electrical Engineering Upsert chatbot. How can I help with data entry or updates for electrical systems?",
          placeholder: "Ask about adding component data, updating circuit diagrams, etc."
        },
        agent: {
          welcomeMessage: "Welcome to the Electrical Engineering Agent chatbot. Ask me anything about electrical engineering principles or system design.",
          placeholder: "Ask about power systems, control theory, signal processing, etc."
        }
      },
      // Mechanical Engineering (00870)
      '00870': {
        workspace: {
          welcomeMessage: "Welcome to the Mechanical Engineering Workspace chatbot. How can I assist with mechanical design and analysis today?",
          placeholder: "Ask about stress analysis, thermodynamics, fluid dynamics, etc."
        },
        upsert: {
          welcomeMessage: "Welcome to the Mechanical Engineering Upsert chatbot. How can I help with data entry or updates for mechanical systems?",
          placeholder: "Ask about adding component specs, updating maintenance logs, etc."
        },
        agent: {
          welcomeMessage: "Welcome to the Mechanical Engineering Agent chatbot. Ask me anything about mechanical engineering principles or system design.",
          placeholder: "Ask about material science, machine design, robotics, etc."
        }
      },
      // Developer (00872)
      '00872': {
        workspace: {
          welcomeMessage: "Welcome to the Developer Workspace chatbot. How can I assist with development tasks today?",
          placeholder: "Ask about code snippets, debugging tips, API documentation, etc."
        },
        upsert: {
          welcomeMessage: "Welcome to the Developer Upsert chatbot. How can I help with data entry or updates related to development?",
          placeholder: "Ask about adding code snippets, updating documentation links, etc."
        },
        agent: {
          welcomeMessage: "Welcome to the Developer Agent chatbot. Ask me anything about software development principles or best practices.",
          placeholder: "Ask about design patterns, testing strategies, deployment pipelines, etc."
        }
      },
      // Quality Control (02250)
      '02250': {
        workspace: {
          welcomeMessage: "Hello! This is the Quality Control Workspace chatbot.",
          placeholder: "Ask about quality control..."
        },
        upsert: {
          welcomeMessage: "Hello! This is the Quality Control Upsert chatbot.",
          placeholder: "Provide text or URLs to upsert..."
        },
        agent: {
          welcomeMessage: "Hello! This is the Quality Control Agent chatbot.",
          placeholder: "Ask the agent for assistance..."
        }
      },
      // Logistics (01700)
      '01700': {
        workspace: {
          welcomeMessage: "Hello! This is the Logistics Workspace chatbot.",
          placeholder: "Ask about logistics..."
        },
        upsert: {
          welcomeMessage: "Hello! This is the Logistics Upsert chatbot.",
          placeholder: "Provide text or URLs to upsert..."
        },
        agent: {
          welcomeMessage: "Hello! This is the Logistics Agent chatbot.",
          placeholder: "Ask the agent for assistance..."
        }
      },
      // Security (02500)
      '02500': {
        workspace: {
          welcomeMessage: "Hello! This is the Security Workspace chatbot.",
          placeholder: "Ask about security..."
        },
        upsert: {
          welcomeMessage: "Hello! This is the Security Upsert chatbot.",
          placeholder: "Provide text or URLs to upsert..."
        },
        agent: {
          welcomeMessage: "Hello! This is the Security Agent chatbot.",
          placeholder: "Ask the agent for assistance..."
        }
      },
      // Information Technology (02050)
      '02050': {
        workspace: {
          welcomeMessage: "Hello! This is the Information Technology Workspace chatbot.",
          placeholder: "Ask about information technology..."
        },
        upsert: {
          welcomeMessage: "Hello! This is the Information Technology Upsert chatbot.",
          placeholder: "Provide text or URLs to upsert..."
        },
        agent: {
          welcomeMessage: "Hello! This is the Information Technology Agent chatbot.",
          placeholder: "Ask the agent for assistance..."
        }
      },
      // Procurement (01900)
      '01900': {
        workspace: {
          welcomeMessage: "Welcome to the Procurement Workspace chatbot. How can I assist with procurement activities today?",
          placeholder: "Ask about supplier management, procurement processes, vendor relationships, etc."
        },
        upsert: {
          welcomeMessage: "Welcome to the Procurement Upsert chatbot. How can I help with data entry or updates for procurement records?",
          placeholder: "Ask about adding supplier information, updating contract details, etc."
        },
        agent: {
          welcomeMessage: "Welcome to the Procurement Agent chatbot. Ask me anything about procurement strategies or supplier management.",
          placeholder: "Ask about sourcing strategies, supplier evaluation, contract negotiation, etc."
        }
      },
      // Operations & Maintenance (01800)
      '01800': {
        document: {
          welcomeMessage: "Welcome to the Operations & Maintenance Document Chat. How can I assist with your maintenance documentation today?",
          placeholder: "Ask about equipment manuals, maintenance procedures, work orders, safety protocols, etc."
        },
        workspace: {
          welcomeMessage: "Welcome to the Operations & Maintenance Workspace chatbot. How can I assist with your maintenance operations today?",
          placeholder: "Ask about equipment maintenance schedules, asset tracking, work order management, etc."
        },
        upsert: {
          welcomeMessage: "Welcome to the Operations & Maintenance Data Entry chatbot. How can I help with maintenance data entry and updates?",
          placeholder: "Ask about adding equipment data, updating maintenance logs, recording work orders, etc."
        },
        agent: {
          welcomeMessage: "Welcome to the Operations & Maintenance Agent chatbot. Ask me anything about maintenance management and equipment operations.",
          placeholder: "Ask about preventive maintenance strategies, equipment reliability, predictive maintenance, etc."
        }
      }
    };

    return flowiseMessages[disciplineCode]?.[chatType] || {};
  }

  /**
   * Get available chat types
   * @returns {Array<string>} Available chat types
   */
  static getAvailableTypes() {
    return ['document', 'workspace', 'agent', 'upsert'];
  }

  /**
   * Get supported disciplines
   * @returns {Array<string>} Supported discipline codes
   */
  static getSupportedDisciplines() {
    return ['00435', '02250', '01700', '02500', '00872', '02050', '01900', '01800'];
  }

  /**
   * Get chatbot capabilities
   * @param {string} chatType - Chat type
   * @param {string} disciplineCode - Discipline code
   * @returns {object} Capabilities object
   */
  static getCapabilities(chatType, disciplineCode) {
    const baseCapabilities = {
      messaging: true,
      conversationHistory: true,
      customThemes: true,
      responsiveDesign: true,
      keyboardShortcuts: true,
      errorHandling: true
    };

    const typeCapabilities = {
      document: {
        ...baseCapabilities,
        documentSearch: true,
        citations: true,
        documentCount: true,
        fileAnalysis: true
      },
      workspace: {
        ...baseCapabilities,
        processGuidance: true,
        workflowAssistance: true,
        taskManagement: true
      },
      agent: {
        ...baseCapabilities,
        decisionSupport: true,
        taskAssistance: true,
        contextualHelp: true
      },
      upsert: {
        ...baseCapabilities,
        dataValidation: true,
        formAssistance: true,
        recordManagement: true
      }
    };

    return typeCapabilities[chatType] || baseCapabilities;
  }

  /**
   * Validate chatbot configuration
   * @param {string} chatType - Chat type
   * @param {object} config - Configuration object
   * @returns {object} Validation result
   */
  static validateConfig(chatType, config) {
    const errors = [];
    const warnings = [];

    // Check required props
    if (!config.pageId) {
      errors.push('pageId is required');
    }
    if (!config.disciplineCode) {
      errors.push('disciplineCode is required');
    }
    if (!config.userId) {
      errors.push('userId is required');
    }

    // Check chat type
    if (!this.getAvailableTypes().includes(chatType)) {
      errors.push(`Invalid chat type: ${chatType}`);
    }

    // Check discipline code
    if (config.disciplineCode && !this.getSupportedDisciplines().includes(config.disciplineCode)) {
      warnings.push(`Discipline code ${config.disciplineCode} not in supported list, using default theme`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Create chatbot with validation
   * @param {string} chatType - Chat type
   * @param {object} config - Configuration object
   * @returns {object} Result with chatbot component or errors
   */
  static createValidatedChatbot(chatType, config) {
    const validation = this.validateConfig(chatType, config);
    
    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors,
        warnings: validation.warnings,
        chatbot: null
      };
    }

    const chatbot = this.createChatbot(chatType, config);
    
    return {
      success: true,
      errors: [],
      warnings: validation.warnings,
      chatbot
    };
  }
}

/**
 * Convenience functions for specific chatbot types
 */
export const createDocumentChatbot = (config) => ChatbotService.createChatbot('document', config);
export const createWorkspaceChatbot = (config) => ChatbotService.createChatbot('workspace', config);
export const createAgentChatbot = (config) => ChatbotService.createChatbot('agent', config);
export const createUpsertChatbot = (config) => ChatbotService.createChatbot('upsert', config);

/**
 * Legacy compatibility wrapper for existing chatbot usage
 * @param {object} props - Chatbot props
 * @returns {React.Component} ChatbotBase component
 */
export const DocumentChatbot = (props) => {
  return ChatbotService.createChatbot('document', {
    chatType: 'document',
    ...props
  });
};

/**
 * Hook for using chatbot service in functional components
 * @param {string} defaultType - Default chat type
 * @returns {object} Chatbot service functions
 */
export const useChatbotService = (defaultType = 'document') => {
  const createChatbot = (type = defaultType, config = {}) => {
    return ChatbotService.createChatbot(type, config);
  };

  const createValidatedChatbot = (type = defaultType, config = {}) => {
    return ChatbotService.createValidatedChatbot(type, config);
  };

  const getCapabilities = (type = defaultType, disciplineCode) => {
    return ChatbotService.getCapabilities(type, disciplineCode);
  };

  return {
    createChatbot,
    createValidatedChatbot,
    getCapabilities,
    getAvailableTypes: ChatbotService.getAvailableTypes,
    getSupportedDisciplines: ChatbotService.getSupportedDisciplines,
    validateConfig: ChatbotService.validateConfig
  };
};

export default ChatbotService;
