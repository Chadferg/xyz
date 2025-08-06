import React, { useState, useEffect, useMemo } from 'react';
// Import components directly from react-bootstrap main entry
import { Modal, Button, Form, FloatingLabel, Col, Row, Alert } from 'react-bootstrap';
import logger from '@common/js/utils/00200-logger.js';
// Import mappings to calculate next available number/ID
import { sectionMappings } from '@common/js/config/00200-ui-display-mappings.js';

// Helper function to create a URL-friendly slug
const slugify = (text) => {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w-]+/g, '') // Remove all non-word chars
    .replace(/--+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
};

// Helper function to extract all numbers and option IDs
const extractIds = (mappings) => {
  let pageNumbers = [];
  let optionIds = [];

  const traverse = (obj) => {
    Object.keys(obj).forEach(key => {
      const match = key.match(/accordion-button-(\d{4})/);
      if (match && match[1] !== '9999') { // Extract 4-digit number, ignore 9999
        pageNumbers.push(parseInt(match[1], 10));
      }
      const section = obj[key];
      if (section.optionId) {
        optionIds.push(section.optionId);
      }
      if (section.subsections && Object.keys(section.subsections).length > 0) {
        traverse(section.subsections);
      }
    });
  };

  traverse(mappings);
  return { pageNumbers, optionIds };
};

// Helper function to calculate the next available IDs
const calculateNextIds = (mappings) => {
  const { pageNumbers, optionIds } = extractIds(mappings);
  const maxPageNumber = pageNumbers.length > 0 ? Math.max(...pageNumbers) : 100; // Start at 100 if empty
  const maxOptionId = optionIds.length > 0 ? Math.max(...optionIds) : 0; // Start at 0 if empty

  // Increment page number by 10, ensuring it's 4 digits
  const nextPageNumber = (Math.floor(maxPageNumber / 10) * 10 + 10).toString().padStart(4, '0');
  const nextOptionId = maxOptionId + 1;

  return { nextPageNumber, nextOptionId };
};
export const ActivatePageModal = ({ show, handleClose, sections }) => {
  // Removed pageNumber state
  const [pageTitle, setPageTitle] = useState('');
  const [placement, setPlacement] = useState('primary'); // 'primary' or 'submenu'
  const [parentPageId, setParentPageId] = useState('');
  const [includeBackground, setIncludeBackground] = useState(false);
  const [includeChatbots, setIncludeChatbots] = useState(false);
  const [includeModals, setIncludeModals] = useState(true);
  const [includeI18n, setIncludeI18n] = useState(true);
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [primaryPages, setPrimaryPages] = useState([]);

  // Calculate next available IDs using useMemo to avoid recalculation on every render
  const { nextPageNumber, nextOptionId } = useMemo(() => calculateNextIds(sectionMappings), [sectionMappings]);

  useEffect(() => {
    if (sections && sections.length > 0) {
      // Reverted to simpler filter: only exclude IDs containing '_sub_'
      const topLevelPages = sections.filter(s => s.id && s.id.startsWith('accordion-button-') && !s.id.includes('_sub_'));
      setPrimaryPages(topLevelPages);
      if (topLevelPages.length > 0) {
        // Keep default selection logic
        setParentPageId(topLevelPages[0].id); // Default to the first primary page
      }
      logger.info("Primary pages for dropdown:", topLevelPages);
    }
  }, [sections]);
  const generatePrompt = () => {
    // Use calculated nextPageNumber instead of state
    if (!nextPageNumber || !pageTitle) {
      alert('Please enter the Page Title. Page Number is automatically generated.');
      return;
    }
    if (placement === 'submenu' && !parentPageId) {
      alert('Please select a Parent Page for submenu placement.');
      return;
    }

    // Use calculated nextPageNumber and nextOptionId
    const pageNumber = nextPageNumber; // Assign calculated number
    const newOptionId = nextOptionId; // Assign calculated option ID

    const pageTitleSlug = slugify(pageTitle);
    const pageDir = `client/src/pages/${pageNumber}-${pageTitleSlug}`;
    const componentsDir = `${pageDir}/components`;
    const chatbotsDir = `${componentsDir}/chatbots`;
    const parentPageTitle = primaryPages.find(p => p.id === parentPageId)?.title || 'N/A';
    const pageNameCamelCase = `${pageNumber}${pageTitleSlug.replace(/-/g, '')}`; // Keep this convention

    // Build the prompt string step-by-step
    let promptLines = [];
    let currentStep = 1;

    // Initial Details
    promptLines.push(`Create a new page with the following details (Page Number and Option ID automatically determined):`);
    promptLines.push(`- Page Number: ${pageNumber}`);
    promptLines.push(`- Page Title: ${pageTitle}`);
    promptLines.push(`- Page Title Slug: ${pageTitleSlug}`);
    promptLines.push(`- Option ID: ${newOptionId}`); // Add Option ID
    promptLines.push(`- Placement: ${placement === 'primary' ? 'New Primary Page' : `Sub-menu of "${parentPageTitle}" (ID: ${parentPageId})`}`);
    promptLines.push(`- Include Background Component: ${includeBackground ? 'Yes' : 'No'}`);
    promptLines.push(`- Include Standard Chatbots: ${includeChatbots ? 'Yes' : 'No'}`);
    promptLines.push(`- Include Modals Directory: ${includeModals ? 'Yes' : 'No'}`);
    promptLines.push(`- Setup i18n: ${includeI18n ? 'Yes' : 'No'}`);
    promptLines.push(``);
    promptLines.push(`Please execute the following steps:`);
    promptLines.push(``);

    // Step 1: Create Directories
    promptLines.push(`${currentStep++}.  **Create Directories:**`);
    promptLines.push(`    - \`mkdir -p \${componentsDir}\``);
    if (includeChatbots) {
        promptLines.push(`    - \`mkdir -p \${chatbotsDir}\``);
    }
    if (includeModals) {
        promptLines.push(`    - \`mkdir -p \${componentsDir}/modals\``);
    }
    promptLines.push(``);

    // Step 2: Create Index File
    promptLines.push(`${currentStep++}.  **Create Index File (\`\${pageDir}/\${pageNumber}-index.js\`):**`);
    promptLines.push(`    Use the following content:`);
    promptLines.push('    ```javascript');
    promptLines.push(`    /**`);
    promptLines.push(`     * \${pageNumber} - \${pageTitle} Page Index`);
    promptLines.push(`     */`);
    promptLines.push(`    import React from 'react';`);
    promptLines.push(`    import ReactDOM from 'react-dom/client';`);
    promptLines.push(`    import { BrowserRouter } from 'react-router-dom';`);
    promptLines.push(`    import { ModalProvider } from '@components/modal/context/00170-ModalProvider.js';`);
    promptLines.push(`    import { \${pageNameCamelCase}Page } from './components/\${pageNumber}-\${pageTitleSlug}-page.js';`);
    if (includeBackground) {
        promptLines.push(`    import { \${pageNumber}Background } from './components/\${pageNumber}-background.js';`);
    }
    if (includeI18n) {
        promptLines.push(`    import { initializeI18n } from '@common/js/config/00200-i18n-config.js';`);
    }
    if (includeModals) {
        promptLines.push(`    // Import modal components if created`);
        promptLines.push(`    // import './components/modals/xxxx-ModalComponent.js';`);
    }
    promptLines.push(``);
    promptLines.push(`    // --- Style Imports ---`);
    promptLines.push(`    import "@common-css/lib/00200-bootstrap.min.css";`);
    promptLines.push(`    import "@common-css/base/00200-all-base.css";`);
    promptLines.push(`    import "@common-css/components/00200-all-components.css";`);
    promptLines.push(`    import "@common-css/components/00200-all-button-styles.css";`);
    promptLines.push(`    import "@common-css/components/00200-all-modal-styles.css";`);
    promptLines.push(`    import "@common-css/themes/00200-ui-display-settings.css";`);
    promptLines.push(`    import "@common-css/components/00200-all-accordion.css";`);
    promptLines.push(`    import "@common-css/components/00200-all-style.css";`);
    promptLines.push(`    import "@common-css/pages/00200-all-pages-style.css";`);
    promptLines.push(`    import "@common/css/animations/00200-loading-animation.css";`);
    if (includeChatbots) {
        promptLines.push(`    import "@common-css/components/00200-chatbot.css";`);
    }
    promptLines.push(`    // Import page-specific styles (adjust path if needed, ensure file exists)`);
    promptLines.push(`    // import "../../common/css/pages/\${pageNumber}-\${pageTitleSlug}/\${pageNumber}-pages-style.css";`);
    promptLines.push(`    // --- End Style Imports ---`);
    promptLines.push(``);
    promptLines.push(`    // Basic Error Boundary`);
    promptLines.push(`    class ErrorBoundary extends React.Component {`);
    promptLines.push(`      constructor(props) { super(props); this.state = { hasError: false }; }`);
    promptLines.push(`      static getDerivedStateFromError(error) { return { hasError: true }; }`);
    promptLines.push(`      componentDidCatch(error, errorInfo) { console.error("❌ [React Error Boundary] Caught error:", error, errorInfo); }`);
    promptLines.push(`      render() {`);
    promptLines.push(`        if (this.state.hasError) { return <h1>Something went wrong loading the \${pageTitle} page.</h1>; }`);
    promptLines.push(`        return this.props.children;`);
    promptLines.push(`      }`);
    promptLines.push(`    }`);
    promptLines.push(``);
    promptLines.push(`    const \${pageNameCamelCase}PageIndex = () => {`);
    if (includeI18n) {
        promptLines.push(`      initializeI18n({ ns: ['\${pageNumber}-\${pageTitleSlug}'], defaultNS: '\${pageNumber}-\${pageTitleSlug}' });`);
    }
    promptLines.push(`      return (`);
    promptLines.push(`        <>`);
    if (includeBackground) {
        promptLines.push(`          <\${pageNumber}Background />`);
    }
    promptLines.push(`          <\${pageNameCamelCase}Page />`);
    promptLines.push(`        </>`);
    promptLines.push(`      );`);
    promptLines.push(`    };`);
    promptLines.push(``);
    promptLines.push(`    const rootElement = document.getElementById('root');`);
    promptLines.push(`    if (rootElement) {`);
    promptLines.push(`      const root = ReactDOM.createRoot(rootElement);`);
    promptLines.push(`      root.render(`);
    promptLines.push(`        <React.StrictMode>`);
    promptLines.push(`          <BrowserRouter>`);
    promptLines.push(`            <ModalProvider>`);
    promptLines.push(`              <ErrorBoundary>`);
    promptLines.push(`                <\${pageNameCamelCase}PageIndex />`);
    promptLines.push(`              </ErrorBoundary>`);
    promptLines.push(`            </ModalProvider>`);
    promptLines.push(`          </BrowserRouter>`);
    promptLines.push(`        </React.StrictMode>`);
    promptLines.push(`      );`);
    promptLines.push(`    } else {`);
    promptLines.push(`      console.error('Failed to find the root element for \${pageTitle}');`);
    promptLines.push(`    }`);
    promptLines.push('    ```');
    promptLines.push(``);

    // Step 3: Create Main Component File
    promptLines.push(`${currentStep++}.  **Create Main Component File (\`\${componentsDir}/\${pageNumber}-\${pageTitleSlug}-page.js\`):**`);
    promptLines.push(`    Use the following structure (includes basic state management and chatbot rendering if selected):`);
    promptLines.push('    ```javascript');
    promptLines.push(`    /**`);
    promptLines.push(`     * \${pageNumber} - \${pageTitle} Page Component`);
    promptLines.push(`     */`);
    promptLines.push(`    import React\${includeChatbots ? ', { useState, useEffect }' : ''} from 'react';`);
    if (includeBackground) {
        promptLines.push(`    // import { \${pageNumber}Background } from './\${pageNumber}-background.js'; // Background rendered in index`);
    }
    promptLines.push(`    import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";`);
    promptLines.push(`    import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";`);
    promptLines.push(`    import settingsManager from "@common/js/ui/00200-ui-display-settings.js";`);
    if (includeModals) {
        promptLines.push(`    import { useModal } from '@components/modal/hooks/00170-useModal';`);
    }
    if (includeChatbots) {
        promptLines.push(`    // Import chatbot components`);
        promptLines.push(`    import WorkspaceChatbot\${pageNumber} from './chatbots/\${pageNumber}-01-workspace-chatbot.js';`);
        promptLines.push(`    import UpsertChatbot\${pageNumber} from './chatbots/\${pageNumber}-02-upsert-chatbot.js';`);
        promptLines.push(`    import AgentChatbot\${pageNumber} from './chatbots/\${pageNumber}-03-agent-chatbot.js';`);
    }
    if (includeModals) {
        promptLines.push(`    // Import modal components if created`);
    promptLines.push(`    // import './modals/xxxx-ModalComponent.js';`);
    }
    promptLines.push(``);
    promptLines.push(`    export const \${pageNameCamelCase}Page = () => {`);
    if (includeChatbots) {
        promptLines.push(`      const [currentState, setCurrentState] = useState(null); // Default state to null`);
        promptLines.push(`      const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);`);
        promptLines.push(`      const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);`);
    } else {
        promptLines.push(`      // Add state variables if needed`);
    }
    if (includeModals) {
        promptLines.push(`      const { openModal } = useModal();`);
    }
    promptLines.push(``);
    if (includeChatbots) {
        promptLines.push(`      // Effect for initialization (example)`);
        promptLines.push(`      useEffect(() => {`);
        promptLines.push(`        const init = async () => {`);
        promptLines.push(`          try {`);
        promptLines.push(`            await settingsManager.initialize();`);
        promptLines.push(`            await settingsManager.applySettings(); // Ensure settings are applied`);
        promptLines.push(`            setIsSettingsInitialized(true);`);
        promptLines.push(`          } catch (error) {`);
        promptLines.push(`            console.error("[\\\${pageNameCamelCase}Page DEBUG] Error during settings initialization:", error);`);
        promptLines.push(`          }`);
        promptLines.push(`        };`);
        promptLines.push(`        init();`);
        promptLines.push(`      }, []);`);
        promptLines.push(``);
        promptLines.push(`      // Effect for button visibility animation (example)`);
        promptLines.push(`      useEffect(() => {`);
        promptLines.push(`        setIsButtonContainerVisible(false);`);
        promptLines.push(`        const timer = setTimeout(() => setIsButtonContainerVisible(true), 100);`);
        promptLines.push(`        return () => clearTimeout(timer);`);
        promptLines.push(`      }, [currentState]);`);
        promptLines.push(``);
        promptLines.push(`      const handleStateChange = (newState) => {`);
        promptLines.push(`        setCurrentState(prevState => prevState === newState ? null : newState);`);
        promptLines.push(`      };`);
    }
    promptLines.push(``);
    promptLines.push(`      const handleLogout = () => {`);
    promptLines.push(`        if (window.handleLogout) window.handleLogout();`);
    promptLines.push(`        else console.error("Logout function not available.");`);
    promptLines.push(`      };`);
    promptLines.push(``);
    promptLines.push(`      return (`);
    promptLines.push(`        <div className="\${pageNumber}-\${pageTitleSlug}-page"> {/* Page specific class */}`);
    promptLines.push(`          {/* Background is rendered by index.js */}`);
    promptLines.push(`          <div className="content-wrapper">`);
    promptLines.push(`            <div className="main-content">`);
    promptLines.push(`              {/* Navigation Container */}`);
    promptLines.push(`              <div className="A-\${pageNumber}-navigation-container">`);
    promptLines.push(`                <div className="A-\${pageNumber}-nav-row">`);
    promptLines.push(`                  {/* State buttons */}`);
    if (includeChatbots) {
        promptLines.push(`                  <button type="button" className={\`state-button \${currentState === "agents" ? "active" : ""}\`} onClick={() => handleStateChange("agents")}>Agents</button>`);
        promptLines.push(`                  <button type="button" className={\`state-button \${currentState === "upsert" ? "active" : ""}\`} onClick={() => handleStateChange("upsert")}>Upsert</button>`);
        promptLines.push(`                  <button type="button" className={\`state-button \${currentState === "workspace" ? "active" : ""}\`} onClick={() => handleStateChange("workspace")}>Workspace</button>`);
    } else {
        promptLines.push(`                  <!-- Add action buttons if needed -->`);
    }
    promptLines.push(`                </div>`);
    promptLines.push(`                <button className="nav-button primary">\${pageTitle}</button>`);
    promptLines.push(`              </div>`);
    promptLines.push(``);
    promptLines.push(`              {/* Button container */}`);
    promptLines.push(`              <div className={\`A-\${pageNumber}-button-container \${isButtonContainerVisible ? "visible" : ""}\`}>`);
    promptLines.push(`                {/* Add Action buttons specific to each state */}`);
    if (includeChatbots) {
        promptLines.push(`                {currentState === "upsert" && (`);
        promptLines.push(`                  <button type="button" className="A-\${pageNumber}-modal-trigger-button" /* onClick={() => openModal(...)} */ >Open Upsert Modal (Placeholder)</button>`);
        promptLines.push(`                )}`);
        promptLines.push(`                {currentState === "agents" && (`);
        promptLines.push(`                  <button type="button" className="A-\${pageNumber}-modal-trigger-button" /* onClick={() => openModal(...)} */ >Open Agent Modal (Placeholder)</button>`);
        promptLines.push(`                )}`);
        promptLines.push(`                {currentState === "workspace" && (`);
        promptLines.push(`                  <button type="button" className="A-\${pageNumber}-modal-trigger-button">Workspace Action (Placeholder)</button>`);
        promptLines.push(`                )}`);
    } else {
        promptLines.push(`                <!-- Add action buttons if needed -->`);
    }
    promptLines.push(`              </div>`);
    promptLines.push(`            </div> {/* Close main-content */}`);
    promptLines.push(`          </div> {/* Close content-wrapper */}`);
    promptLines.push(``);
    promptLines.push(`          {/* Accordion Component */}`);
    if (includeChatbots) { // Assuming Accordion is usually included when chatbots are
        promptLines.push(`          {isSettingsInitialized ? (`);
        promptLines.push(`            <AccordionProvider>`);
        promptLines.push(`              <AccordionComponent settingsManager={settingsManager} />`);
        promptLines.push(`            </AccordionProvider>`);
        promptLines.push(`          ) : (`);
        promptLines.push(`            <p>Loading Accordion...</p>`);
        promptLines.push(`          )}`);
    } else {
        promptLines.push(`          <!-- Add Accordion if needed -->`);
    }
    promptLines.push(``);
    promptLines.push(``);
    promptLines.push(`          {/* Logout Button */}`);
    promptLines.push(`          <button id="logout-button" onClick={handleLogout} className="A-\${pageNumber}-logout-button">`);
    promptLines.push(`            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">`);
    promptLines.push(`              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />`);
    promptLines.push(`            </svg>`);
    promptLines.push(`          </button>`);
    promptLines.push(``);
    promptLines.push(`          {/* Conditionally Render Chatbots */}`);
    if (includeChatbots) {
        promptLines.push(`          <div className="chatbot-container"> {/* Container class used for structure, NOT positioning */}`);
        promptLines.push(`            {currentState === "workspace" && <WorkspaceChatbot\${pageNumber} />}`);
        promptLines.push(`            {currentState === "upsert" && <UpsertChatbot\${pageNumber} />}`);
        promptLines.push(`            {currentState === "agents" && <AgentChatbot\${pageNumber} />}`);
        promptLines.push(`          </div>`);
    }
    promptLines.push(``);
    promptLines.push(`        </div> // Close page div`);
    promptLines.push(`      );`);
    promptLines.push(`    };`);
    promptLines.push('    ```');
    promptLines.push(``);

    // Step 4: Create Background Component
    if (includeBackground) {
        promptLines.push(`${currentStep++}.  **Create Background Component (\`\${componentsDir}/\${pageNumber}-background.js\`):**`);
        promptLines.push(`    Use the following standard structure. **Note:** Ensure an image file named \`\${pageNumber}.png\` exists in \`client/public/assets/mining/\` for this component to work correctly.`);
        promptLines.push('    ```javascript');
        promptLines.push(`    /**`);
        promptLines.push(`     * \${pageNumber} - \${pageTitle} Background Component`);
        promptLines.push(`     */`);
        promptLines.push(`    import React from 'react';`);
        promptLines.push(`    // Use direct path for webpack asset handling`);
        promptLines.push(`    import backgroundImageUrl from '../../../../public/assets/mining/\${pageNumber}.png'; // Adjust if naming convention differs`);
        promptLines.push(``);
        promptLines.push(`    export const \${pageNumber}Background = () => {`);
        promptLines.push(`      const backgroundStyle = {`);
        promptLines.push(`        backgroundImage: \`url(\${backgroundImageUrl})\`,`);
        promptLines.push(`        backgroundSize: 'cover',`);
        promptLines.push(`        backgroundPosition: 'center',`);
        promptLines.push(`        backgroundRepeat: 'no-repeat',`);
        promptLines.push(`        position: 'fixed',`);
        promptLines.push(`        top: 0,`);
        promptLines.push(`        left: 0,`);
        promptLines.push(`        width: '100%',`);
        promptLines.push(`        height: '100vh',`);
        promptLines.push(`        zIndex: -10, // Ensure it's behind everything`);
        promptLines.push(`        opacity: 0.15, // Standard opacity`);
        promptLines.push(`      };`);
        promptLines.push(`      return <div className="bg-container" style={backgroundStyle}></div>; // Added standard class`);
        promptLines.push(`    };`);
        promptLines.push(``);
        promptLines.push(`    export default \${pageNumber}Background; // Add default export`);
        promptLines.push('    ```');
        promptLines.push(``);
    }

    // Step 5: Create Chatbot Components
    if (includeChatbots) {
        promptLines.push(`${currentStep++}.  **Create Chatbot Components (\`\${chatbotsDir}/\`):**`);
        promptLines.push(`    Create the following three files using the standard Flowise embed structure. **IMPORTANT:** Positioning is handled by the internal \`theme.button\` config, do NOT add external CSS for \`.chatbot-container\`.`);
        promptLines.push(``);
        promptLines.push(`    **a) \`\${chatbotsDir}/\${pageNumber}-01-workspace-chatbot.js\`:**`);
        promptLines.push('    ```javascript');
        promptLines.push(`    import React, { useEffect, useRef } from 'react';`);
        promptLines.push(`    import { getChatbotId } from '../../../../config/chatbot-ids.js';`);
        promptLines.push(``);
        promptLines.push(`    const WorkspaceChatbot\${pageNumber} = () => {`);
        promptLines.push(`      const chatbotContainerRef = useRef(null);`);
        promptLines.push(`      const chatbotInstanceRef = useRef(null);`);
        promptLines.push(`      const resizeHandlerRef = useRef(null);`);
        promptLines.push(`      const getChatbotDimensions = () => { /* Standard dimension logic */`);
        promptLines.push(`        if (typeof window === 'undefined') return { width: 800, height: 600 };`);
        promptLines.push(`        return { width: Math.round(window.innerWidth * 0.9), height: Math.round(window.innerHeight * 0.8) };`);
        promptLines.push(`      };`);
        promptLines.push(`      const getConfig = () => {`);
        promptLines.push(`        const dimensions = getChatbotDimensions();`);
        promptLines.push(`        const chatflowid = getChatbotId("\${pageNumber}", "workspace");`);
        promptLines.push(`        return { chatflowid, apiHost, theme: { button: { backgroundColor: "#FFA500", right: 10, bottom: 10, size: "small", iconColor: "white" }, chatWindow: { /* Standard theme */ welcomeMessage: "Hello! This is the \${pageTitle} Workspace chatbot.", height: dimensions.height, width: dimensions.width, /* ... other theme */ } } };`);
        promptLines.push(`      };`);
        promptLines.push(`      useEffect(() => { /* Standard init and cleanup logic */`);
        promptLines.push(`        let chatbotInstance = null;`);
        promptLines.push(`        const initChatbot = () => { if (chatbotContainerRef.current && !chatbotInstanceRef.current) { try { chatbotInstance = Chatbot.init(getConfig()); chatbotInstanceRef.current = chatbotInstance; } catch (e) { console.error(e); } } };`);
        promptLines.push(`        const timerId = setTimeout(initChatbot, 100);`);
        promptLines.push(`        const handleResize = () => { if (chatbotInstanceRef.current?.updateConfig) { const d = getChatbotDimensions(); chatbotInstanceRef.current.updateConfig({ theme: { chatWindow: { height: d.height, width: d.width } } }); } };`);
        promptLines.push(`        window.addEventListener('resize', handleResize); resizeHandlerRef.current = handleResize;`);
        promptLines.push(`        return () => { clearTimeout(timerId); if (resizeHandlerRef.current) window.removeEventListener('resize', resizeHandlerRef.current); if (chatbotInstanceRef.current?.destroy) chatbotInstanceRef.current.destroy(); chatbotInstanceRef.current = null; };`);
        promptLines.push(`      }, []);`);
        promptLines.push(`    };`);
        promptLines.push(`    export default WorkspaceChatbot\${pageNumber};`);
        promptLines.push('    ```');
        promptLines.push(``);
        promptLines.push(`    **b) \`\${chatbotsDir}/\${pageNumber}-02-upsert-chatbot.js\`:**`);
        promptLines.push(`    *(Use the same structure as workspace, changing component name to \`UpsertChatbot\${pageNumber}\`, \`getChatbotId\` state to "upsert", welcome message, and container ID)*`);
        promptLines.push(``);
        promptLines.push(`    **c) \`\${chatbotsDir}/\${pageNumber}-03-agent-chatbot.js\`:**`);
        promptLines.push(`    *(Use the same structure as workspace, changing component name to \`AgentChatbot\${pageNumber}\`, \`getChatbotId\` state to "agents", welcome message, and container ID)*`);
        promptLines.push(``);
    }

    // Step 6 (or 5): Create Page-Specific CSS
    promptLines.push(`${currentStep++}.  **Create Page-Specific CSS (\`client/src/common/css/pages/\${pageNumber}-\${pageTitleSlug}/\${pageNumber}-pages-style.css\`):**`);
    promptLines.push(`    Create this file. Add page-specific styles as needed (e.g., for \`.\${pageNumber}-\${pageTitleSlug}-page\`, \`.A-\${pageNumber}-...\` classes).`);
    if (includeChatbots) {
        promptLines.push(`    **Do NOT add positioning rules for \`.chatbot-container\` here.**`);
    }
    promptLines.push(`    Example content:`);
    promptLines.push('    ```css');
    promptLines.push(`    /* \${pageNumber} - \${pageTitle} Page Styles */`);
    promptLines.push(`    .\${pageNumber}-\${pageTitleSlug}-page {`);
    promptLines.push(`      /* Add styles for the main page container if needed */`);
    promptLines.push(`    }`);
    promptLines.push(`    .A-\${pageNumber}-navigation-container { /* Standard nav styles likely apply */ }`);
    promptLines.push(`    .A-\${pageNumber}-nav-row { /* Standard nav styles likely apply */ }`);
    promptLines.push(`    .A-\${pageNumber}-button-container { /* Standard button container styles likely apply */ }`);
    promptLines.push(`    .A-\${pageNumber}-modal-trigger-button { /* Standard modal trigger styles likely apply */ }`);
    promptLines.push(`    .A-\${pageNumber}-logout-button { /* Standard logout styles likely apply */ }`);
    promptLines.push('    ```');
    promptLines.push(`    **(Remember to uncomment the import for this file in \`\${pageDir}/\${pageNumber}-index.js\` if you create it)**`);
    promptLines.push(``);

    // Step 7 (or 6): Update Accordion/Navigation Structure
    promptLines.push(`${currentStep++}.  **Update Accordion/Navigation Structure:**`);
    promptLines.push(`    - Modify \`client/src/common/js/ui/00200-ui-display-mappings.js\` to add the new page entry.`);
    promptLines.push(`    - If placement is 'primary', add a new top-level entry.`);
    promptLines.push(`    - If placement is 'submenu', add it to the \`subsections\` of the selected parent page.`);
    promptLines.push(`    - Use the calculated Page Number (${pageNumber}) and Option ID (${newOptionId}).`);
    promptLines.push(``);

    // Final step: Set up webpack entry
    promptLines.push(`${currentStep++}.  **Update Webpack Configuration:**`);
    promptLines.push(`    - Add the new page entry to \`client/config/webpack.config.js\` in the \`entry\` object:`);
    promptLines.push(`    - \`'${pageNumber}-${pageTitleSlug}': './src/pages/${pageNumber}-${pageTitleSlug}/${pageNumber}-index.js',\``);
    promptLines.push(``);

    // Join all lines and set the generated prompt
    const finalPrompt = promptLines.join('\n');
    setGeneratedPrompt(finalPrompt);

    // Log for debugging
    logger.info("Generated prompt:", finalPrompt);
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Activate New Page</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Row className="mb-3">
            <Col md={6}>
              <FloatingLabel controlId="pageTitle" label="Page Title *">
                <Form.Control
                  type="text"
                  placeholder="Enter page title"
                  value={pageTitle}
                  onChange={(e) => setPageTitle(e.target.value)}
                />
              </FloatingLabel>
            </Col>
            <Col md={6}>
              <FloatingLabel controlId="pageNumber" label="Page Number (Auto-generated)">
                <Form.Control
                  type="text"
                  placeholder="Auto-generated"
                  value={nextPageNumber}
                  disabled
                />
              </FloatingLabel>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <FloatingLabel controlId="placement" label="Placement">
                <Form.Select
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value)}
                >
                  <option value="primary">New Primary Page</option>
                  <option value="submenu">Sub-menu of existing page</option>
                </Form.Select>
              </FloatingLabel>
            </Col>
            {placement === 'submenu' && (
              <Col md={6}>
                <FloatingLabel controlId="parentPage" label="Parent Page">
                  <Form.Select
                    value={parentPageId}
                    onChange={(e) => setParentPageId(e.target.value)}
                  >
                    {primaryPages.map((page) => (
                      <option key={page.id} value={page.id}>
                        {page.title}
                      </option>
                    ))}
                  </Form.Select>
                </FloatingLabel>
              </Col>
            )}
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                id="includeBackground"
                label="Include Background Component"
                checked={includeBackground}
                onChange={(e) => setIncludeBackground(e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                id="includeChatbots"
                label="Include Standard Chatbots"
                checked={includeChatbots}
                onChange={(e) => setIncludeChatbots(e.target.checked)}
              />
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                id="includeModals"
                label="Include Modals Directory"
                checked={includeModals}
                onChange={(e) => setIncludeModals(e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                id="includeI18n"
                label="Setup i18n"
                checked={includeI18n}
                onChange={(e) => setIncludeI18n(e.target.checked)}
              />
            </Col>
          </Row>

          <div className="mb-3">
            <Button variant="primary" onClick={generatePrompt} className="me-2">
              Generate Prompt
            </Button>
            {generatedPrompt && (
              <Button
                variant="outline-secondary"
                onClick={() => navigator.clipboard.writeText(generatedPrompt)}
              >
                Copy to Clipboard
              </Button>
            )}
          </div>

          {generatedPrompt && (
            <div>
              <Alert variant="success">
                <Alert.Heading>Generated Prompt</Alert.Heading>
                <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.85em', maxHeight: '400px', overflow: 'auto' }}>
                  {generatedPrompt}
                </pre>
              </Alert>
            </div>
          )}
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
