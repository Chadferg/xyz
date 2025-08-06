# Project Brief: AI Agent & Function Management Platform

## High-Level Overview

The project aims to develop a robust, modular, and scalable enterprise-grade platform for centrally accessing, managing, and utilizing AI agents and AI-driven functions. This system is designed to be adaptable for various team structures and industries, with an initial focus on supporting construction teams on large engineering projects. The architecture leverages modern web technologies, including React for frontend components and Webpack for module bundling, with a Supabase backend providing PostgreSQL database services and vector storage capabilities for AI features.

## Core Requirements and Goals

1.  **Centralized AI Asset Management:**
    *   Provide a unified interface for enterprises to manage their portfolio of AI agents (e.g., Flowise, N8N based) and AI-powered functionalities.
    *   Categorize AI activities within bespoke departmental or disciplinary pages into three primary states:
        *   **Workspace:** For ongoing development, testing, and interaction with AI models in a sandboxed environment.
        *   **Upsert:** For processes related to data ingestion, embedding generation, and updating vector stores or knowledge bases used by AI agents.
        *   **Agents:** For deployed and operational AI agents accessible to end-users.

2.  **Team and Department-Specific Customization:**
    *   Enable the creation of tailored pages for different enterprise departments or disciplines, ensuring relevant AI tools and information are readily accessible.
    *   Support customization of UI and functionality to meet the specific needs of diverse user groups.

3.  **Modular and Component-Based Architecture:**
    *   Design the system with a highly modular structure, utilizing reusable React components (e.g., for modals, accordions, chatbots, UI elements).
    *   Ensure components can be easily added, deleted, copied, and modified to facilitate rapid development, customization, and maintenance.
    *   Leverage Webpack for efficient bundling of JavaScript, CSS, and other assets, supporting a modern development workflow.

4.  **Intuitive Navigation and User Experience:**
    *   Implement a clear navigation system, potentially utilizing an accordion structure with main and sub-buttons, to link to various pages and features.
    *   Integrate key functionalities such as a document control system interface and direct chat interfaces with AI agents.

5.  **Scalable and Secure Backend:**
    *   Utilize Supabase as the backend, leveraging its PostgreSQL capabilities for structured data storage (e.g., user profiles, application settings, chatbot configurations).
    *   Employ Supabase's vector database features (pgvector) for storing and querying embeddings, enabling semantic search and other AI-driven functionalities.
    *   Implement robust authentication and authorization mechanisms, leveraging Supabase Auth with Row Level Security (RLS) to ensure data privacy and controlled access.

6.  **Configurable for Diverse Enterprises:**
    *   Develop a settings management system to allow for quick customization and deployment of the platform for different enterprises and use cases beyond construction.

7.  **Integration with AI Tools:**
    *   Support AI agents and workflows created in platforms like Flowise and N8N.
    *   Manage Flowise `flow_id` configurations dynamically via a database and backend API for flexible chatbot integration.

8.  **Focus on Construction and Engineering (Initial):**
    *   The initial design and feature set will be tailored to the needs of construction teams on large engineering projects, addressing their specific AI agent and data management requirements.
    *   The system's modularity will allow for future adaptation to general commercial enterprises and other sectors.
