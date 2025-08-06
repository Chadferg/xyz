/**
 * Chatbot configuration file
 * Organizes chatbot IDs by page and state
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 * @chatbot - Points to src/modules/chat
 * @assets - Points to src/common/assets
 */

export const chatbotConfig = {
  // Home page chatbot
  home: {
    main: {
      id: "68d0aed3-0e29-4f79-a0c0-41507423d913",
      welcomeMessage: "Welcome to Construct.AI! How can I assist you today?",
      placeholder: "Ask about construction projects..."
    }
  },
  // Safety page chatbots
  safety: {
    specialists: {
      minutes: {
        id: "6739d9dd-d3d4-44a0-87c9-c87bffc664ad",
        welcomeMessage:
          "Hello! I am your Specialist for Minutes of Meetings. How can I help you today?",
        placeholder: "Type your minutes-related question...",
      },
      methodStatements: {
        id: "314c0511-6692-4b7c-be84-48720a648d94",
        welcomeMessage:
          "Hello! I am your Specialist for Method Statements. How can I help you today?",
        placeholder: "Type your method statement question...",
      },
      riskAssessments: {
        id: "d6cc6ec4-25f4-4664-b839-a57faaca16d6",
        welcomeMessage:
          "Hello! I am your Specialist for Risk Assessments. How can I help you today?",
        placeholder: "Type your risk assessment question...",
      },
    },
    workspace: {
      id: "68d0aed3-0e29-4f79-a0c0-41507423d913",
      welcomeMessage:
        "Welcome to the Workspace area for Safety! How can I assist you?",
      placeholder: "Type your workspace-related question...",
    },
    upsert: {
      id: "f7c27879-6cfe-48a3-a21a-bbd39a5a8150",
      welcomeMessage:
        "Welcome to the Upsert area for Safety! How can I help you today?",
      placeholder: "Type your upsert-related question...",
    },
  },
};

/**
 * Get chatbot configuration by page, state, and optionally substate
 * @param {string} page - The page identifier (e.g., 'safety')
 * @param {string} state - The state identifier (e.g., 'specialists', 'workspace', 'upsert')
 * @param {string} [substate] - The substate identifier for specialists (e.g., 'minutes', 'methodStatements', 'riskAssessments')
 * @returns {Object} The chatbot configuration for the specified page, state, and substate
 */
export function getChatbotConfig(page, state, substate) {
  if (!chatbotConfig[page]) {
    throw new Error(`Configuration not found for page: ${page}`);
  }
  if (!chatbotConfig[page][state]) {
    throw new Error(
      `Configuration not found for state: ${state} in page: ${page}`
    );
  }

  // If it's the specialists state and a substate is provided, return that specific config
  if (state === "specialists" && substate) {
    if (!chatbotConfig[page][state][substate]) {
      throw new Error(
        `Configuration not found for substate: ${substate} in state: ${state}`
      );
    }
    return chatbotConfig[page][state][substate];
  }

  // Otherwise return the state config
  return chatbotConfig[page][state];
}

/**
 * Get chatbot ID by page, state, and optionally substate
 * @param {string} page - The page identifier (e.g., 'safety')
 * @param {string} state - The state identifier (e.g., 'specialists', 'workspace', 'upsert')
 * @param {string} [substate] - The substate identifier for specialists (e.g., 'minutes', 'methodStatements', 'riskAssessments')
 * @returns {string} The chatbot ID for the specified page, state, and substate
 */
export function getChatbotId(page, state, substate) {
  return getChatbotConfig(page, state, substate).id;
}
