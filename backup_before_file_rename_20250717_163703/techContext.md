# Tech Context

This document outlines the key technologies, frameworks, and platforms used in this project.

## Core Technology Stack

1.  **Frontend:**
    *   **React:** Primary JavaScript library for building user interfaces with a component-based architecture.
        *   *Evidence:* `docs/0200_SYSTEM_ARCHITECTURE.md`, `docs/1000_CORE_COMPONENTS.md`, user's initial description.
    *   **JavaScript (ES6+):** Core programming language for frontend development.
    *   **HTML5 & CSS3:** Standard markup and styling languages.
        *   **CSS Modules:** For scoped styling of React components.
            *   *Evidence:* `docs/0200_SYSTEM_ARCHITECTURE.md`, `docs/1000_CORE_COMPONENTS.md`.
    *   **Webpack:** Module bundler for JavaScript, CSS, and other assets. Manages the build process, including transpilation (Babel), asset copying, and HTML generation.
        *   *Evidence:* `docs/0200_SYSTEM_ARCHITECTURE.md`, `docs/1500_WEBPACK_ARCHITECTURE.md`, user's initial description.
    *   **TypeScript (Potentially/Partially):** While not explicitly stated as a primary language for all new code, some examples in documentation (`docs/1000_CORE_COMPONENTS.md`) use TypeScript syntax for React components. The project may be in transition or using it selectively.
        *   *Evidence:* `docs/1000_CORE_COMPONENTS.md`.

2.  **Backend & Database:**
    *   **Supabase:** Backend-as-a-Service platform providing:
        *   **PostgreSQL Database:** For relational data storage (user profiles, application settings, chatbot configurations, AI document metadata).
        *   **Vector Storage (pgvector):** For storing text embeddings and enabling semantic search capabilities.
        *   **Authentication:** Manages user authentication (e.g., email/password, Google OAuth).
        *   **Real-time Subscriptions:** For real-time data updates.
        *   **Storage:** For file storage (though not explicitly detailed for general files beyond AI document context).
        *   *Evidence:* `docs/0500_SUPABASE.md`, user's initial description.
    *   **Node.js (for backend API/server):** Implied by `server.js`, `package.json` in the root, and API endpoint descriptions for chatbot configurations.
        *   *Evidence:* File structure, `docs/0900_CHATBOT_IMPLEMENTATION.md` (API endpoints).

3.  **AI Agent & Workflow Platforms:**
    *   **Flowise:** Platform for building LLM-based applications. Used for creating AI agents/chatbots and generating text embeddings.
        *   *Evidence:* `docs/0900_CHATBOT_IMPLEMENTATION.md`, user's initial description.
    *   **N8N:** Workflow automation tool. Mentioned as a platform for creating agents.
        *   *Evidence:* User's initial description.

## Development & Operations

1.  **Version Control:**
    *   **Git & GitHub:** For source code management and collaboration.
        *   *Evidence:* `docs/0100_GETTING_STARTED.md` (cloning from GitHub).

2.  **Package Management:**
    *   **npm / pnpm:** For managing project dependencies (both client and server).
        *   *Evidence:* `docs/0100_GETTING_STARTED.md`, `package.json` files.

3.  **Development Environment:**
    *   **Node.js:** Runtime environment for JavaScript.
    *   **Webpack Dev Server:** For local development with features like Hot Module Replacement.
        *   *Evidence:* `docs/0100_GETTING_STARTED.md`, `docs/1500_WEBPACK_ARCHITECTURE.md`.
    *   **Docker (Potentially for local database/services):** Mentioned as a prerequisite.
        *   *Evidence:* `docs/0100_GETTING_STARTED.md`.

## Key Libraries & Tools (Mentioned/Implied)

*   **flowise-embed:** For embedding Flowise chatbots into the frontend.
    *   *Evidence:* `docs/0900_CHATBOT_IMPLEMENTATION.md`.
*   **Babel:** JavaScript transpiler (used by Webpack).
    *   *Evidence:* `docs/1500_WEBPACK_ARCHITECTURE.md`.
*   **ESLint / Prettier:** For code linting and formatting (recommended tools).
    *   *Evidence:* `docs/0100_GETTING_STARTED.md`.
*   **HtmlWebpackPlugin, MiniCssExtractPlugin, CopyWebpackPlugin:** Webpack plugins for build process.
    *   *Evidence:* `docs/1500_WEBPACK_ARCHITECTURE.md`.

## To Be Further Populated

This document will be updated as more specific technologies, libraries, or versions are identified or become critical to the project's context.
