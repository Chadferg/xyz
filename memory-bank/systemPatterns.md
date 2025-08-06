# System Patterns

This document describes recurring architectural and design patterns observed or implemented within the system.

## Key Architectural Patterns

1.  **Modular, Component-Based Architecture:**
    *   **Description:** The system is fundamentally designed around reusable and independent components, primarily using React for the frontend. This promotes separation of concerns, maintainability, and scalability.
    *   **Evidence:** `docs/0200_SYSTEM_ARCHITECTURE.md`, `docs/1000_CORE_COMPONENTS.md`. Use of React components, Webpack for bundling modules.
    *   **Implications:** Easier to update, test, and scale individual parts of the application. Facilitates team collaboration.

2.  **Layered Architecture:**
    *   **Description:** The system attempts to maintain a separation between Presentation, Application (Business Logic), Data, and Infrastructure layers.
    *   **Evidence:** `docs/0200_SYSTEM_ARCHITECTURE.md` explicitly mentions these layers.
    *   **Implications:** Clearer dependency management and separation of responsibilities.

3.  **Service-Oriented Backend (Implicit):**
    *   **Description:** While not explicitly stated as "microservices," the backend (Supabase) provides distinct services for authentication, database (PostgreSQL), and vector storage. Client-side API interactions suggest a service-oriented approach for accessing these backend capabilities.
    *   **Evidence:** `docs/0500_SUPABASE.md` detailing distinct Supabase features. API endpoints for chatbots in `docs/0900_CHATBOT_IMPLEMENTATION.md`.
    *   **Implications:** Decoupling of backend functionalities, potential for independent scaling of services.

4.  **Dynamic Configuration Management (for Chatbots):**
    *   **Description:** Chatbot configurations (especially Flowise `flow_id`s and related settings like input placeholders) are managed dynamically via a database table (`chatbots`) and accessed through backend API endpoints. This allows for centralized control and updates without frontend redeployments.
    *   **Naming Convention for Chatbot States:**
        *   Generic page-level states: `agent`, `upsert`, `workspace`.
        *   Specific agent states (often triggered by modals): `agent_[descriptive_purpose]` (e.g., `agent_risk_assessment`). This provides clarity on the "Chatbot Configurations" admin page.
    *   **Dynamic Agent Switching Pattern:**
        *   A parent page component (e.g., `SafetyPageComponent`) manages an `activeAgentFlowId` state.
        *   Clicking a generic "Agents" button fetches the `flow_id` for the `page`'s default `agent` state.
        *   Actions within modals (e.g., "Generate" in `SafetyRiskAssessmentModal`) trigger callbacks to the parent page.
        *   The parent page then identifies the required *specific* agent state (e.g., `agent_risk_assessment`), fetches its unique `flow_id` from the `chatbots` table, and updates `activeAgentFlowId`.
        *   A single, reusable agent chatbot component (e.g., `SafetyAgentChatbot`) receives this `activeAgentFlowId` as a `flowId` prop.
        *   The `key` prop on this chatbot component is set to `activeAgentFlowId`. This ensures React unmounts the old instance and mounts a new one when the `flowId` changes, forcing a clean re-initialization with the new agent.
    *   **Initial Message Injection:**
        *   Data resulting from a modal's action can be passed (e.g., via a `chatData` prop) to the specific agent chatbot that loads.
        *   The agent chatbot component can use a `useEffect` hook to detect this `chatData` and, once initialized, use the Flowise instance's `send()` method to submit this data as an initial user message. Programmatically opening the chat window (`instance.openChatWindow()`) before sending may be necessary.
    *   **Evidence:** `docs/0900_CHATBOT_IMPLEMENTATION.md`, `SafetyPageComponent.js`, `SafetyAgentChatbot.js`.
    *   **Implications:** Flexible and centralized management of multiple chatbot types per page, with clear differentiation and the ability for modals to trigger contextually relevant agent interactions.

## Key Design Patterns (Frontend)

1.  **React Components and Hooks:**
    *   **Description:** Extensive use of React functional components and hooks for UI rendering, state management, and side effects.
    *   **Evidence:** `docs/1000_CORE_COMPONENTS.md`, examples in `docs/0900_CHATBOT_IMPLEMENTATION.md`.
    *   **Implications:** Modern, declarative UI development, improved code reusability and readability.

2.  **CSS Modules:**
    *   **Description:** Used for scoped styling of React components, preventing global CSS conflicts.
    *   **Evidence:** `docs/0200_SYSTEM_ARCHITECTURE.md`, `docs/1000_CORE_COMPONENTS.md`.
    *   **Implications:** More maintainable and predictable styling.

3.  **Accordion Navigation:**
    *   **Description:** Mentioned as a primary navigation mechanism for accessing different pages and features.
    *   **Evidence:** User's initial problem description, `docs/1000_CORE_COMPONENTS.md` (though it notes migration to React).
    *   **Implications:** Organizes a potentially large number of pages into a collapsible, hierarchical structure.

4.  **Modal Dialogs for Focused Tasks:**
    *   **Description:** Components like modals are used for specific, focused user interactions such as data upsert or configuration.
    *   **Evidence:** User's initial problem description, `docs/1500_WEBPACK_ARCHITECTURE.md` (example of modal entry point), `docs/0900_CHATBOT_IMPLEMENTATION.md` (text upsert modal).
    *   **Implications:** Provides a clear context for specific actions without navigating away from the main page.

5.  **Standard Page Layout with Fixed Elements:**
    *   **Description:** Core application pages utilize a standard layout comprising fixed-position elements such as a bottom navigation container (with state buttons and a title), a centered action button container above the navigation, a top-right accordion toggle, and a bottom-left logout button. A main content area adapts based on the selected state.
    *   **Evidence:** Described in `docs/1300_0900_DOCUMENT_CONTROL_PAGE.md` ("UI Layout" section) and observed in other pages.
    *   **Implications:** Provides a consistent user experience across different pages, making navigation and core actions predictable regardless of the specific page content.

6.  **UI Element Control Based on User Attributes:**
    *   **Description:** The visibility and behavior of specific UI elements (e.g., buttons, form fields, filter options) are controlled dynamically based on the authenticated user's attributes, such as their assigned discipline(s) and role, leveraging data from the user management tables.
    *   **Evidence:** Implemented in pages like the 0900 Document Control page to control the display of agent buttons and influence filter settings based on the user's discipline.
    *   **Implications:** Provides a tailored user experience, ensuring users only see and can interact with features relevant to their permissions and context, enhancing security and usability.

## Data Management Patterns

1.  **Relational Data Storage (Supabase/PostgreSQL):**
    *   **Description:** Structured data (user profiles, application settings, chatbot configurations, metadata for AI documents) is stored in PostgreSQL tables via Supabase.
    *   **Evidence:** `docs/0500_SUPABASE.md`.
    *   **Implications:** Strong data integrity, transactional capabilities, familiar SQL querying.

2.  **Vector Storage and Semantic Search (Supabase/pgvector):**
    *   **Description:** Text embeddings are stored in specialized vector tables within Supabase, enabling semantic search and similarity matching for AI applications.
    *   **Evidence:** `docs/0500_SUPABASE.md`, `docs/0900_CHATBOT_IMPLEMENTATION.md` (text upsert process).
    *   **Implications:** Powers advanced AI features like RAG, document understanding, and intelligent search.

3.  **Row Level Security (RLS):**
    *   **Description:** Supabase RLS is used to enforce fine-grained access control to data based on user roles and company affiliations.
    *   **Evidence:** `docs/0500_SUPABASE.md`.
    *   **Implications:** Enhanced data security and privacy.

4.  **Discipline/Page-Specific Table Naming Convention:**
    *   **Description:** Tables designed to hold data specific to a particular discipline or page follow the naming convention `a_[page_number]_[purpose]`. This helps organize data by the module or discipline it relates to.
    *   **Evidence:** Existing tables like `a_00102_admin_data`, `a_00900_doccontrol_vector`, and the newly created `a_00900_doccontrol_data`, `a_00900_doccontrol_documents`, `a_00900_doccontrol_document_versions`.
    *   **Implications:** Provides a clear and consistent way to name tables associated with specific parts of the application, improving schema readability and organization.

## Development Workflow Patterns

### Viewing Pages via Webpack Dev Server

*   **Description:** To view a specific client-side page during development, the webpack development server must be used. This server handles hot module replacement, serves the correct HTML and JavaScript bundles, and proxies API requests.
*   **Process:**
    1.  **Consult Documentation:** Refer to `docs/0100_GETTING_STARTED.md` for the most up-to-date and detailed instructions on accessing pages.
    2.  **Identify Page Configuration:**
        *   Open `client/config/webpack.config.js`.
        *   In the `entry` object, find the key for the desired page (e.g., `"0100-home"` for the home page).
        *   In the `plugins` array, locate the `HtmlWebpackPlugin` instance corresponding to this entry key. Note the `filename` property (e.g., `0100-home.html`).
    3.  **Start Webpack Dev Server:**
        *   Navigate to the `client` directory: `cd client`
        *   Run the development server: `npm run dev` (or `pnpm dev`).
        *   Note the URL and port the server starts on from the terminal output (e.g., `http://localhost:8097/`).
    4.  **Construct URL:** Combine the server's base URL with the HTML filename: `http://localhost:[port]/[filename.html]` (e.g., `http://localhost:8097/0100-home.html`).
    5.  **Access in Browser:** Open the constructed URL in a web browser.
*   **Evidence:** `docs/0100_GETTING_STARTED.md` (section "Accessing Specific Pages"), `client/config/webpack.config.js`.
*   **Implications:** Ensures developers are viewing the most current, correctly bundled version of a page with all development server features active. Avoids issues with viewing stale or incorrectly linked static files.

## To Be Further Populated

This document will be updated as more patterns are identified or formally adopted during the project lifecycle.
