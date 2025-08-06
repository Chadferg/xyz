#!/usr/bin/env node

/**
 * Tools for managing pages and modals in the modular structure
 * Provides functionality for:
 * 1. Creating new pages with proper structure
 * 2. Copying modals between pages
 * 3. Managing page-specific resources
 */

import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CLIENT_DIR = path.join(__dirname, 'client/public');
const PAGES_DIR = path.join(CLIENT_DIR, 'pages');

// Template for new pages
const PAGE_TEMPLATE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{TITLE}</title>

    <!-- Environment Setup - Must be first -->
    <script
      type="module"
      src="../../js/0200-all-common/0200-environment.js"
    ></script>

    <!-- Core dependencies -->
    <script src="../../js/lib/jquery.min.js"></script>
    <script src="../../js/lib/popper.min.js"></script>
    <script src="../../js/lib/bootstrap.min.js"></script>
    <link href="../../css/lib/bootstrap.min.css" rel="stylesheet" />

    <!-- Load Supabase -->
    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.0/dist/umd/supabase.min.js"></script>

    <!-- i18next dependencies -->
    <script src="https://cdn.jsdelivr.net/npm/i18next@22.5.0/dist/umd/i18next.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/i18next-http-backend@2.2.2/i18nextHttpBackend.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jquery-i18next@1.2.1/jquery-i18next.min.js"></script>

    <!-- Initialize i18n -->
    <script
      type="module"
      src="../../js/0200-all-common/0200-i18n-config.js"
    ></script>

    <!-- Common Stylesheets -->
    <link href="../../css/0200-all-common/0200-all-base.css" rel="stylesheet" />
    <link href="../../css/0200-all-common/0200-all-components.css" rel="stylesheet" />
    <link href="../../css/0200-all-common/0200-all-button-styles.css" rel="stylesheet" />
    <link href="../../css/0200-all-common/0200-all-modal-styles.css" rel="stylesheet" />
    <link href="../../css/0200-all-common/0200-all-style.css" rel="stylesheet" />

    <!-- Page Specific Styles -->
    <link href="css/{PAGE_NUMBER}-style.css" rel="stylesheet" />

    <!-- Accordion styles must be loaded last -->
    <link href="../../css/0200-all-common/0200-all-accordion.css" rel="stylesheet" />
  </head>
  <body>
    <!-- Environment Indicator -->
    <div id="env-indicator"></div>
    <div id="toastContainer" class="position-fixed bottom-0 end-0 p-3"></div>

    <!-- Toggle Button -->
    <button id="toggle-accordion" type="button">
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
      </svg>
    </button>

    <!-- Menu Container -->
    <div class="menu-container">
      <div id="accordion-container" class="accordion-container">
        <!-- Accordion menu will be dynamically loaded here -->
      </div>
    </div>

    <!-- Main Content -->
    <div class="content-wrapper">
      <div class="main-content">
        <div class="container">
          <div class="header">
            <h1>{TITLE}</h1>
          </div>
          <div class="content">
            <!-- Page content goes here -->
          </div>
        </div>
      </div>
    </div>

    <!-- Core Scripts -->
    <script type="module">
      import { log } from "../../js/0200-all-common/0200-all-common.js";
      import authCore from "../../js/0200-all-common/auth/0175-auth-core.js";
      import { initializeAccordion } from "../../js/0200-all-common/ui/0200-all-accordion.js";
      import { initializeI18n } from "../../js/0200-all-common/0200-i18n-config.js";

      // Initialize when DOM is ready
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
      } else {
        init();
      }

      async function init() {
        try {
          await initializeI18n();
          await initializeAccordion();
          log("✅ [{PAGE_NUMBER}] Page initialized");
        } catch (error) {
          log("❌ [{PAGE_NUMBER}] Error initializing page:", error);
        }
      }
    </script>

    <!-- Page Specific Scripts -->
    <script type="module" src="js/{PAGE_NUMBER}-main.js"></script>
  </body>
</html>`;

// Template for page-specific CSS
const CSS_TEMPLATE = `/* Styles for {TITLE} ({PAGE_NUMBER}) */

.{PAGE_NUMBER}-container {
    padding: 20px;
}

/* Add page-specific styles below */
`;

// Template for page-specific JS
const JS_TEMPLATE = `// Main JavaScript for {TITLE} ({PAGE_NUMBER})

import { log } from "../../js/0200-all-common/0200-all-common.js";
import authCore from "../../js/0200-all-common/auth/0175-auth-core.js";

// Initialize page-specific features
async function initializePageFeatures() {
    try {
        log("🔄 [{PAGE_NUMBER}] Initializing page features");
        
        // Add page-specific initialization here
        
        log("✅ [{PAGE_NUMBER}] Page features initialized");
    } catch (error) {
        log("❌ [{PAGE_NUMBER}] Error initializing page features:", error);
        console.error(error);
    }
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePageFeatures);
} else {
    initializePageFeatures();
}
`;

// Template for modal HTML
const MODAL_TEMPLATE = `<!--
  Modal Component: {MODAL_NAME}
  Purpose: {MODAL_TITLE}
  Usage: This modal is used within {PAGE_NUMBER} for {MODAL_TITLE} operations
  Key Features:
    - Form-based input collection
    - Validation handling
    - Data persistence
  Dependencies:
    - Modal2700FormHandlingMixin
    - Modal2700StateMixin
-->
<div class="modal fade" id="{MODAL_ID}" tabindex="-1" role="dialog" aria-labelledby="{MODAL_ID}Label" aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <!-- Modal Header -->
            <div class="modal-header">
                <h5 class="modal-title" id="{MODAL_ID}Label" data-i18n="{PAGE_NUMBER}:modals.{MODAL_ID}.title">{MODAL_TITLE}</h5>
                <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                    <span aria-hidden="true">&times;</span>
                </button>
            </div>

            <!-- Form Container: Main input form -->
            <div class="modal-body">
                <form id="{MODAL_ID}Form">
                    <!-- Form fields will be added here -->
                </form>
            </div>

            <!-- Action Buttons: Modal controls -->
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-dismiss="modal" data-i18n="common:buttons.close">Close</button>
                <button type="button" class="btn btn-primary" id="{MODAL_ID}Save" data-i18n="common:buttons.save">Save changes</button>
            </div>
        </div>
    </div>
</div>`;

// Template for modal JavaScript
const MODAL_JS_TEMPLATE = `// {MODAL_NAME} Controller
import { Modal2700FormHandlingMixin } from '../../js/0200-all-common/mixins/Modal2700FormHandlingMixin.js';
import { Modal2700StateMixin } from '../../js/0200-all-common/mixins/Modal2700StateMixin.js';
import { log } from '../../js/0200-all-common/0200-all-common.js';

class {MODAL_CLASS} {
    constructor() {
        // Apply mixins
        Object.assign(this, Modal2700FormHandlingMixin);
        Object.assign(this, Modal2700StateMixin);
        
        // Initialize modal
        this.modalId = '{MODAL_ID}';
        this.formId = '{MODAL_ID}Form';
        
        // Initialize state
        this.state = {
            isProcessing: false,
            hasErrors: false,
            isDirty: false
        };
        
        this.initialize();
    }
    
    async initialize() {
        try {
            log('🔄 [{PAGE_NUMBER}] Initializing {MODAL_NAME} modal');
            
            // Initialize form handling
            this.initializeForm();
            
            // Initialize event listeners
            this.initializeEventListeners();
            
            log('✅ [{PAGE_NUMBER}] {MODAL_NAME} modal initialized');
        } catch (error) {
            log('❌ [{PAGE_NUMBER}] Error initializing {MODAL_NAME} modal:', error);
            console.error(error);
        }
    }
    
    initializeEventListeners() {
        // Save button handler
        document.getElementById('{MODAL_ID}Save').addEventListener('click', () => this.handleSave());
        
        // Form change handler
        document.getElementById(this.formId).addEventListener('change', () => this.handleFormChange());
    }
    
    async handleSave() {
        try {
            if (!this.validateForm()) {
                return;
            }
            
            this.setState({ isProcessing: true });
            
            // TODO: Implement save logic
            
            this.setState({ isProcessing: false, isDirty: false });
            $(\`#\${this.modalId}\`).modal('hide');
            
        } catch (error) {
            log('❌ [{PAGE_NUMBER}] Error saving {MODAL_NAME}:', error);
            this.setState({ isProcessing: false, hasErrors: true });
        }
    }
    
    handleFormChange() {
        this.setState({ isDirty: true });
    }
}

// Initialize modal controller
const {MODAL_VAR} = new {MODAL_CLASS}();
export default {MODAL_VAR};
`;

// Template for modal CSS
const MODAL_CSS_TEMPLATE = `/* Styles for {MODAL_NAME} Modal */
#{MODAL_ID} {
    /* Modal specific styles */
}

#{MODAL_ID}Form {
    /* Form specific styles */
}

/* State-based styles */
#{MODAL_ID}.processing {
    cursor: wait;
}

#{MODAL_ID} .error-message {
    color: var(--danger);
    font-size: 0.875rem;
    margin-top: 0.25rem;
}
`;

async function createPage(pageNumber, title) {
    try {
        // Create page directory structure
        const pageDir = path.join(PAGES_DIR, `${pageNumber}-${title.toLowerCase().replace(/\s+/g, '-')}`);
        const cssDir = path.join(pageDir, 'css');
        const jsDir = path.join(pageDir, 'js');
        const modalsDir = path.join(pageDir, 'modals');

        await fs.mkdir(pageDir, { recursive: true });
        await fs.mkdir(cssDir, { recursive: true });
        await fs.mkdir(jsDir, { recursive: true });
        await fs.mkdir(modalsDir, { recursive: true });

        // Create files from templates
        const replacements = {
            '{PAGE_NUMBER}': pageNumber,
            '{TITLE}': title
        };

        // Create HTML file
        const htmlContent = Object.entries(replacements).reduce(
            (content, [key, value]) => content.replace(new RegExp(key, 'g'), value),
            PAGE_TEMPLATE
        );
        await fs.writeFile(
            path.join(pageDir, `${pageNumber}-${title.toLowerCase().replace(/\s+/g, '-')}.html`),
            htmlContent
        );

        // Create CSS file
        const cssContent = Object.entries(replacements).reduce(
            (content, [key, value]) => content.replace(new RegExp(key, 'g'), value),
            CSS_TEMPLATE
        );
        await fs.writeFile(
            path.join(cssDir, `${pageNumber}-style.css`),
            cssContent
        );

        // Create JS file
        const jsContent = Object.entries(replacements).reduce(
            (content, [key, value]) => content.replace(new RegExp(key, 'g'), value),
            JS_TEMPLATE
        );
        await fs.writeFile(
            path.join(jsDir, `${pageNumber}-main.js`),
            jsContent
        );

        console.log(`✅ Created new page: ${pageNumber}-${title}`);
        return pageDir;
    } catch (error) {
        console.error('❌ Error creating page:', error);
        throw error;
    }
}

async function createModal(pageDir, modalName, modalTitle) {
    try {
        const modalId = modalName.toLowerCase().replace(/\s+/g, '-');
        const pageNumber = path.basename(pageDir).split('-')[0];
        const modalClass = `${modalName.replace(/[^a-zA-Z0-9]/g, '')}Modal`;
        const modalVar = `${modalName.charAt(0).toLowerCase() + modalName.slice(1).replace(/[^a-zA-Z0-9]/g, '')}Modal`;
        
        const replacements = {
            '{MODAL_NAME}': modalName,
            '{MODAL_ID}': modalId,
            '{MODAL_TITLE}': modalTitle,
            '{PAGE_NUMBER}': pageNumber,
            '{MODAL_CLASS}': modalClass,
            '{MODAL_VAR}': modalVar
        };

        // Create modal directories
        const partialsDir = path.join(pageDir, 'partials');
        const jsDir = path.join(pageDir, 'js');
        const cssDir = path.join(pageDir, 'css');
        
        await fs.mkdir(partialsDir, { recursive: true });
        await fs.mkdir(jsDir, { recursive: true });
        await fs.mkdir(cssDir, { recursive: true });

        // Create modal HTML
        const modalContent = Object.entries(replacements).reduce(
            (content, [key, value]) => content.replace(new RegExp(key, 'g'), value),
            MODAL_TEMPLATE
        );
        const modalPath = path.join(partialsDir, `${modalId}.html`);
        await fs.writeFile(modalPath, modalContent);

        // Create modal JavaScript
        const jsContent = Object.entries(replacements).reduce(
            (content, [key, value]) => content.replace(new RegExp(key, 'g'), value),
            MODAL_JS_TEMPLATE
        );
        const jsPath = path.join(jsDir, `${modalId}.js`);
        await fs.writeFile(jsPath, jsContent);

        // Create modal CSS
        const cssContent = Object.entries(replacements).reduce(
            (content, [key, value]) => content.replace(new RegExp(key, 'g'), value),
            MODAL_CSS_TEMPLATE
        );
        const cssPath = path.join(cssDir, `${modalId}.css`);
        await fs.writeFile(cssPath, cssContent);

        // Create i18n entries for supported languages
        const i18nDir = path.join(process.cwd(), 'client/public/locales');
        const languages = ['en', 'es', 'fr', 'de', 'pt', 'ar'];
        
        for (const lang of languages) {
            const i18nPath = path.join(i18nDir, lang, `${pageNumber}.json`);
            let i18nContent = {};
            
            try {
                i18nContent = JSON.parse(await fs.readFile(i18nPath, 'utf8'));
            } catch (error) {
                // File doesn't exist or is invalid, start fresh
            }

            // Add modal translations
            i18nContent.modals = i18nContent.modals || {};
            i18nContent.modals[modalId] = {
                title: modalTitle,
                buttons: {
                    save: lang === 'en' ? 'Save changes' : `[${lang}] Save changes`,
                    close: lang === 'en' ? 'Close' : `[${lang}] Close`
                }
            };

            await fs.writeFile(i18nPath, JSON.stringify(i18nContent, null, 2));
        }

        console.log(`✅ Created modal: ${modalId}`);
        console.log(`   📄 HTML: ${modalPath}`);
        console.log(`   📄 JS: ${jsPath}`);
        console.log(`   📄 CSS: ${cssPath}`);
        console.log('   🌐 Added i18n entries');
        
        return {
            html: modalPath,
            js: jsPath,
            css: cssPath
        };
    } catch (error) {
        console.error('❌ Error creating modal:', error);
        throw error;
    }
}

async function copyModal(sourcePage, targetPage, modalName) {
    try {
        const sourcePageDir = path.join(PAGES_DIR, sourcePage);
        const targetPageDir = path.join(PAGES_DIR, targetPage);
        const modalId = modalName.toLowerCase().replace(/\s+/g, '-');

        // Copy HTML
        const sourceModalPath = path.join(sourcePageDir, 'partials', `${modalId}.html`);
        const targetModalPath = path.join(targetPageDir, 'partials', `${modalId}.html`);
        await fs.mkdir(path.dirname(targetModalPath), { recursive: true });
        await fs.copyFile(sourceModalPath, targetModalPath);

        // Copy JS
        const sourceJsPath = path.join(sourcePageDir, 'js', `${modalId}.js`);
        const targetJsPath = path.join(targetPageDir, 'js', `${modalId}.js`);
        await fs.mkdir(path.dirname(targetJsPath), { recursive: true });
        await fs.copyFile(sourceJsPath, targetJsPath);

        // Copy CSS
        const sourceCssPath = path.join(sourcePageDir, 'css', `${modalId}.css`);
        const targetCssPath = path.join(targetPageDir, 'css', `${modalId}.css`);
        await fs.mkdir(path.dirname(targetCssPath), { recursive: true });
        await fs.copyFile(sourceCssPath, targetCssPath);

        // Update page numbers in copied files
        const sourcePageNumber = sourcePage.split('-')[0];
        const targetPageNumber = targetPage.split('-')[0];

        // Update JS file
        let jsContent = await fs.readFile(targetJsPath, 'utf8');
        jsContent = jsContent.replace(
            new RegExp(sourcePageNumber, 'g'),
            targetPageNumber
        );
        await fs.writeFile(targetJsPath, jsContent);

        // Copy i18n entries
        const i18nDir = path.join(process.cwd(), 'client/public/locales');
        const languages = ['en', 'es', 'fr', 'de', 'pt', 'ar'];
        
        for (const lang of languages) {
            const sourceI18nPath = path.join(i18nDir, lang, `${sourcePageNumber}.json`);
            const targetI18nPath = path.join(i18nDir, lang, `${targetPageNumber}.json`);
            
            try {
                // Read source and target i18n files
                const sourceI18n = JSON.parse(await fs.readFile(sourceI18nPath, 'utf8'));
                let targetI18n = {};
                try {
                    targetI18n = JSON.parse(await fs.readFile(targetI18nPath, 'utf8'));
                } catch {
                    // Target file doesn't exist, start fresh
                }

                // Copy modal translations
                if (sourceI18n.modals?.[modalId]) {
                    targetI18n.modals = targetI18n.modals || {};
                    targetI18n.modals[modalId] = sourceI18n.modals[modalId];
                }

                await fs.writeFile(targetI18nPath, JSON.stringify(targetI18n, null, 2));
            } catch (error) {
                console.log(`⚠️ Warning: Could not copy i18n entries for ${lang}`);
            }
        }

        console.log(`✅ Copied modal ${modalName} from ${sourcePage} to ${targetPage}`);
        console.log(`   📄 HTML: ${targetModalPath}`);
        console.log(`   📄 JS: ${targetJsPath}`);
        console.log(`   📄 CSS: ${targetCssPath}`);
        console.log('   🌐 Copied i18n entries');

        return {
            html: targetModalPath,
            js: targetJsPath,
            css: targetCssPath
        };
    } catch (error) {
        console.error('❌ Error copying modal:', error);
        throw error;
    }
}

// Export functions for CLI and module use
export {
    createPage,
    createModal,
    copyModal
};

// CLI handling
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const command = process.argv[2];
    
    switch (command) {
        case 'create-page': {
            const pageNumber = process.argv[3];
            const pageTitle = process.argv[4];
            if (!pageNumber || !pageTitle) {
                console.error('Usage: node page_tools.js create-page <page-number> <page-title>');
                process.exit(1);
            }
            createPage(pageNumber, pageTitle);
            break;
        }

        case 'create-modal': {
            const pageDir = process.argv[3];
            const modalName = process.argv[4];
            const modalTitle = process.argv[5];
            if (!pageDir || !modalName || !modalTitle) {
                console.error('Usage: node page_tools.js create-modal <page-dir> <modal-name> <modal-title>');
                process.exit(1);
            }
            createModal(pageDir, modalName, modalTitle);
            break;
        }

        case 'copy-modal': {
            const sourcePage = process.argv[3];
            const targetPage = process.argv[4];
            const modalToCopy = process.argv[5];
            if (!sourcePage || !targetPage || !modalToCopy) {
                console.error('Usage: node page_tools.js copy-modal <source-page> <target-page> <modal-name>');
                process.exit(1);
            }
            copyModal(sourcePage, targetPage, modalToCopy);
            break;
        }

        default:
            console.log(`
Page Tools Usage:
  create-page <page-number> <page-title>
    Creates a new page with the specified number and title
    Example: node page_tools.js create-page 0165 "UI Settings"

  create-modal <page-dir> <modal-name> <modal-title>
    Creates a new modal in the specified page
    Example: node page_tools.js create-modal "0165-ui-settings" "theme-settings" "Theme Settings"

  copy-modal <source-page> <target-page> <modal-name>
    Copies a modal from one page to another
    Example: node page_tools.js copy-modal "0165-ui-settings" "0166-display-settings" "theme-settings"
`);
            break;
    }
}
